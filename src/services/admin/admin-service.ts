import crypto from "node:crypto";
import { z } from "zod";
import type {
  AuditLogRecord,
  CmsPageRecord,
  MatchmakerCaseNoteRecord,
  MatchmakerCaseRecord,
  ReportRecord,
  SupportTicketRecord,
  TestimonialRecord,
  UserRoleCode,
} from "@/types/database";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import {
  issueOtpChallenge,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { updateConfigurablePlan } from "@/services/commerce/commerce-service";
import { getStore, persistStore } from "@/services/persistence/dev-store";

export const createSupportTicketSchema = z
  .object({
    category: z.enum([
      "account_help",
      "privacy_question",
      "billing_and_refund",
      "assisted_matchmaking",
      "safety_escalation",
      "technical_issue",
    ]),
    subject: z.string().trim().min(5).max(140),
    description: z.string().trim().min(10).max(1500),
    priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  })
  .strict();

export const updateSupportTicketSchema = z
  .object({
    status: z.enum(["open", "assigned", "waiting", "resolved", "closed"]),
    resolutionNote: z.string().trim().max(1000).optional(),
  })
  .strict();

export const resolveReportSchema = z
  .object({
    status: z.enum(["investigating", "resolved", "dismissed"]),
    resolutionNote: z.string().trim().min(5).max(800),
  })
  .strict();

export const assignMatchmakerSchema = z
  .object({
    matchmakerUserId: z.string().uuid(),
    status: z
      .enum([
        "assigned",
        "in_progress",
        "waiting_for_customer",
        "completed",
        "cancelled",
      ])
      .default("assigned"),
  })
  .strict();

export const addMatchmakerNoteSchema = z
  .object({
    note: z.string().trim().min(3).max(1200),
    visibility: z.enum(["internal", "customer_visible"]).default("internal"),
    curatedProfileId: z.string().uuid().optional(),
  })
  .strict();

export const upsertCmsPageSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens."),
    title: z.string().trim().min(3).max(120),
    summary: z.string().trim().min(5).max(300),
    bodyMarkdown: z.string().trim().min(10).max(5000),
    isPublished: z.boolean().default(false),
  })
  .strict();

export const publishTestimonialSchema = z
  .object({
    displayName: z.string().trim().min(2).max(100),
    story: z.string().trim().min(20).max(2000),
    publicationConsentRecordId: z.string().uuid(
      "Genuine recorded consent ID is required before publishing any testimonial."
    ),
  })
  .strict();

function appendAudit(
  actorUserId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  metadata: Record<string, unknown>,
  ip?: string | null
): void {
  const store = getStore();
  store.auditLogs.push({
    id: crypto.randomUUID(),
    actorUserId,
    action,
    targetType,
    targetId,
    reason: null,
    metadata,
    ipHash: hashIpAddress(ip),
    createdAt: new Date().toISOString(),
  });
}

export function getUserRoles(userId: string): UserRoleCode[] {
  const store = getStore();
  return store.userRoles[userId] ?? ["member"];
}

export function hasRole(userId: string, role: UserRoleCode): boolean {
  return getUserRoles(userId).includes(role);
}

export function requireAnyRole(
  userId: string,
  allowedRoles: UserRoleCode[]
): void {
  const roles = getUserRoles(userId);
  if (!allowedRoles.some((r) => roles.includes(r))) {
    throw new AppServiceError(
      "Insufficient privileges for this operation.",
      403,
      "ROLE_FORBIDDEN"
    );
  }
}

export function grantStaffRoleInternal(
  actorAdminUserId: string | null,
  targetUserId: string,
  role: UserRoleCode,
  ip?: string | null
): UserRoleCode[] {
  const store = getStore();
  if (!store.userAccounts[targetUserId]) {
    throw new AppServiceError("Target user not found.", 404, "ACCOUNT_NOT_FOUND");
  }
  const current = new Set<UserRoleCode>(store.userRoles[targetUserId] ?? ["member"]);
  current.add(role);
  const next = Array.from(current);
  store.userRoles[targetUserId] = next;

  if (actorAdminUserId) {
    appendAudit(
      actorAdminUserId,
      "admin.role_granted",
      "user_roles",
      targetUserId,
      { role },
      ip
    );
  }
  persistStore(store);
  return next;
}

const ADMIN_MFA_TTL_MS = 30 * 60 * 1000; // 30-minute step-up TTL (QA-08)

// --- Admin MFA Step-Up ---
export async function issueAdminMfaOtp(
  adminUserId: string,
  ip?: string | null
) {
  requireAnyRole(adminUserId, ["super_admin", "moderator"]);
  return issueOtpChallenge({
    userId: adminUserId,
    rawInput: { channel: "email", purpose: "admin_mfa" },
    ip,
  });
}

export function verifyAdminMfaStepUp(params: {
  adminUserId: string;
  sessionId: string;
  challengeId: string;
  code: string;
  ip?: string | null;
}): { mfaVerified: true } {
  requireAnyRole(params.adminUserId, ["super_admin", "moderator"]);
  verifyOtpChallenge({
    userId: params.adminUserId,
    rawInput: {
      challengeId: params.challengeId,
      channel: "email",
      purpose: "admin_mfa",
      code: params.code,
    },
    ip: params.ip,
  });

  const store = getStore();
  store.adminMfaVerifiedSessions[params.sessionId] = new Date().toISOString();
  appendAudit(
    params.adminUserId,
    "admin.mfa_verified",
    "sessions",
    params.sessionId,
    {},
    params.ip
  );
  persistStore(store);
  return { mfaVerified: true };
}

export function isSessionAdminMfaVerified(
  sessionId: string,
  nowMs: number = Date.now()
): boolean {
  const store = getStore();
  const verifiedAt = store.adminMfaVerifiedSessions[sessionId];
  if (!verifiedAt) return false;
  const verMs = Date.parse(verifiedAt);
  if (!Number.isFinite(verMs) || verMs + ADMIN_MFA_TTL_MS < nowMs) {
    return false;
  }
  return true;
}

export function requireAdminMfa(
  adminUserId: string,
  sessionId: string,
  nowMs: number = Date.now()
): void {
  requireAnyRole(adminUserId, ["super_admin", "moderator"]);
  if (!isSessionAdminMfaVerified(sessionId, nowMs)) {
    throw new AppServiceError(
      "Admin MFA verification is required (or expired after 30 minutes) before performing privileged configuration actions.",
      403,
      "ADMIN_MFA_REQUIRED"
    );
  }
}

// --- Matchmaker Assigned-Case Workspace (STRICT LEAST PRIVILEGE) ---
export function assignMatchmakerCase(
  adminUserId: string,
  caseId: string,
  rawInput: unknown,
  ip?: string | null
): MatchmakerCaseRecord {
  requireAnyRole(adminUserId, ["super_admin"]);
  const parsed = assignMatchmakerSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid matchmaker assignment.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const mc = store.matchmakerCases[caseId];
  if (!mc) {
    throw new AppServiceError("Matchmaker case not found.", 404, "CASE_NOT_FOUND");
  }
  if (!hasRole(parsed.data.matchmakerUserId, "matchmaker")) {
    throw new AppServiceError(
      "Assignee must hold an active matchmaker role.",
      400,
      "INVALID_MATCHMAKER_ROLE"
    );
  }

  mc.assignedMatchmakerUserId = parsed.data.matchmakerUserId;
  mc.status = parsed.data.status;
  mc.updatedAt = new Date().toISOString();

  appendAudit(
    adminUserId,
    "matchmaker_case.assigned",
    "matchmaker_cases",
    mc.id,
    { assignedMatchmakerUserId: mc.assignedMatchmakerUserId, status: mc.status },
    ip
  );
  persistStore(store);
  return mc;
}

export function listScopedMatchmakerCases(
  actorUserId: string
): MatchmakerCaseRecord[] {
  const store = getStore();
  const roles = getUserRoles(actorUserId);

  if (roles.includes("super_admin")) {
    return Object.values(store.matchmakerCases);
  }

  if (roles.includes("matchmaker")) {
    // STRICT: matchmaker sees ONLY cases explicitly assigned to them
    return Object.values(store.matchmakerCases).filter(
      (c) => c.assignedMatchmakerUserId === actorUserId
    );
  }

  // Regular customer sees ONLY their own assisted case
  const myProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === actorUserId
  );
  if (!myProfile) return [];
  return Object.values(store.matchmakerCases).filter(
    (c) => c.customerProfileId === myProfile.id
  );
}

export function getScopedMatchmakerCaseDetail(
  actorUserId: string,
  caseId: string
): {
  caseRecord: MatchmakerCaseRecord;
  customerSummary: { displayName: string; city: string; state: string; profileCode: string } | null;
  notes: MatchmakerCaseNoteRecord[];
} {
  const store = getStore();
  const mc = store.matchmakerCases[caseId];
  if (!mc) {
    throw new AppServiceError("Matchmaker case not found.", 404, "CASE_NOT_FOUND");
  }

  const isSuperAdmin = hasRole(actorUserId, "super_admin");
  const isAssignedMatchmaker =
    hasRole(actorUserId, "matchmaker") &&
    mc.assignedMatchmakerUserId === actorUserId;
  const customerProfile = store.profiles[mc.customerProfileId];
  const isCustomerOwner = customerProfile?.ownerUserId === actorUserId;

  if (!isSuperAdmin && !isAssignedMatchmaker && !isCustomerOwner) {
    throw new AppServiceError(
      "Matchmakers may access only cases explicitly assigned to them.",
      403,
      "MATCHMAKER_CASE_FORBIDDEN"
    );
  }

  const allNotes = Object.values(store.matchmakerCaseNotes)
    .filter((n) => n.caseId === mc.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  // Customer never sees internal staff notes
  const notes =
    isSuperAdmin || isAssignedMatchmaker
      ? allNotes
      : allNotes.filter((n) => n.visibility === "customer_visible");

  return {
    caseRecord: mc,
    customerSummary: customerProfile
      ? {
          displayName: customerProfile.displayName,
          city: customerProfile.city,
          state: customerProfile.state,
          profileCode: customerProfile.profileCode ?? "SNJ",
        }
      : null,
    notes,
  };
}

export function addMatchmakerCaseNote(
  actorUserId: string,
  caseId: string,
  rawInput: unknown,
  ip?: string | null
): MatchmakerCaseNoteRecord {
  const parsed = addMatchmakerNoteSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid case note.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const mc = store.matchmakerCases[caseId];
  if (!mc) {
    throw new AppServiceError("Matchmaker case not found.", 404, "CASE_NOT_FOUND");
  }

  const isSuperAdmin = hasRole(actorUserId, "super_admin");
  const isAssignedMatchmaker =
    hasRole(actorUserId, "matchmaker") &&
    mc.assignedMatchmakerUserId === actorUserId;

  if (!isSuperAdmin && !isAssignedMatchmaker) {
    throw new AppServiceError(
      "Only the assigned matchmaker (or super_admin) can update this case.",
      403,
      "MATCHMAKER_CASE_FORBIDDEN"
    );
  }

  if (parsed.data.curatedProfileId) {
    // QA-27: Validate curated profile exists, is published/discoverable, is not self, and is not blocked
    const curated = store.profiles[parsed.data.curatedProfileId];
    if (!curated || curated.profileStatus !== "published" || !curated.discoverable) {
      throw new AppServiceError(
        "Curated profile must exist and be published & discoverable.",
        400,
        "INVALID_CURATED_PROFILE"
      );
    }
    if (curated.id === mc.customerProfileId) {
      throw new AppServiceError(
        "Cannot recommend a customer's own profile.",
        400,
        "SELF_RECOMMENDATION_INVALID"
      );
    }
    const isBlocked = Object.values(store.blocks).some(
      (b) =>
        (b.blockerProfileId === mc.customerProfileId &&
          b.blockedProfileId === curated.id) ||
        (b.blockerProfileId === curated.id &&
          b.blockedProfileId === mc.customerProfileId)
    );
    if (isBlocked) {
      throw new AppServiceError(
        "Cannot curate a profile that has an active block with this customer.",
        403,
        "BLOCKED_INTERACTION"
      );
    }
    if (!mc.curatedProfileIds.includes(curated.id)) {
      mc.curatedProfileIds.push(curated.id);
    }
  }
  mc.status = mc.status === "assigned" ? "in_progress" : mc.status;
  mc.updatedAt = new Date().toISOString();

  const noteRecord: MatchmakerCaseNoteRecord = {
    id: crypto.randomUUID(),
    caseId: mc.id,
    authorUserId: actorUserId,
    note: parsed.data.note,
    visibility: parsed.data.visibility,
    createdAt: new Date().toISOString(),
  };
  store.matchmakerCaseNotes[noteRecord.id] = noteRecord;

  appendAudit(
    actorUserId,
    "matchmaker_case.note_added",
    "matchmaker_cases",
    mc.id,
    { visibility: noteRecord.visibility },
    ip
  );
  persistStore(store);
  return noteRecord;
}

// --- Support Desk (STRICT: Support Agent CANNOT Read Private Profile Details) ---
export function createSupportTicket(
  userId: string,
  rawInput: unknown,
  ip?: string | null
): SupportTicketRecord {
  const parsed = createSupportTicketSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid support ticket.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const nowIso = new Date().toISOString();
  const ticket: SupportTicketRecord = {
    id: crypto.randomUUID(),
    userId,
    category: parsed.data.category,
    subject: parsed.data.subject,
    description: parsed.data.description,
    priority: parsed.data.priority,
    status: "open",
    assignedAgentUserId: null,
    resolutionNote: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  store.supportTickets[ticket.id] = ticket;
  appendAudit(userId, "support.ticket_created", "support_tickets", ticket.id, {
    category: ticket.category,
  }, ip);
  persistStore(store);
  return ticket;
}

export function listSupportTickets(actorUserId: string): SupportTicketRecord[] {
  const store = getStore();
  const isStaff =
    hasRole(actorUserId, "support_agent") || hasRole(actorUserId, "super_admin");
  const all = Object.values(store.supportTickets).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
  return isStaff ? all : all.filter((t) => t.userId === actorUserId);
}

export function updateSupportTicket(
  staffUserId: string,
  ticketId: string,
  rawInput: unknown,
  ip?: string | null
): SupportTicketRecord {
  requireAnyRole(staffUserId, ["support_agent", "super_admin"]);
  const parsed = updateSupportTicketSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError("Invalid ticket update.", 400, "VALIDATION_ERROR");
  }

  const store = getStore();
  const ticket = store.supportTickets[ticketId];
  if (!ticket) {
    throw new AppServiceError("Support ticket not found.", 404, "TICKET_NOT_FOUND");
  }

  ticket.status = parsed.data.status;
  ticket.assignedAgentUserId = ticket.assignedAgentUserId ?? staffUserId;
  if (parsed.data.resolutionNote !== undefined) {
    ticket.resolutionNote = parsed.data.resolutionNote;
  }
  ticket.updatedAt = new Date().toISOString();

  appendAudit(
    staffUserId,
    "support.ticket_updated",
    "support_tickets",
    ticket.id,
    { status: ticket.status },
    ip
  );
  persistStore(store);
  return ticket;
}

/**
 * Least-privilege member lookup for support agents: returns ONLY safe account
 * lifecycle status — NEVER returns profile_private phone/email/address/notes.
 */
export function getSupportSafeMemberSummary(
  staffUserId: string,
  targetUserId: string
): {
  userId: string;
  accountStatus: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  profileStatus: string | null;
  privateFieldsAccessible: false;
} {
  requireAnyRole(staffUserId, ["support_agent", "super_admin"]);
  const store = getStore();
  const acc = store.userAccounts[targetUserId];
  if (!acc) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }
  const profile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === targetUserId
  );

  return {
    userId: acc.userId,
    accountStatus: acc.accountStatus,
    emailVerified: acc.emailVerified,
    phoneVerified: acc.phoneVerified,
    profileStatus: profile?.profileStatus ?? null,
    privateFieldsAccessible: false,
  };
}

/**
 * Explicit guard proving support_agent role CANNOT read profile_private by default.
 */
export function assertStaffCannotReadPrivateProfile(
  staffUserId: string,
  targetProfileId: string
): never {
  const store = getStore();
  const target = store.profiles[targetProfileId];
  if (target && target.ownerUserId === staffUserId) {
    throw new AppServiceError(
      "Use owner profile endpoints for your own profile.",
      400,
      "USE_OWNER_ENDPOINT"
    );
  }
  throw new AppServiceError(
    "Support and staff roles cannot read private profile contact details by default.",
    403,
    "SUPPORT_PRIVATE_DATA_DENIED"
  );
}

// --- Moderation Queue (Reports) ---
export function listModerationReports(staffUserId: string): ReportRecord[] {
  requireAnyRole(staffUserId, ["moderator", "super_admin"]);
  const store = getStore();
  return Object.values(store.reports).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}

export function resolveModerationReport(
  staffUserId: string,
  reportId: string,
  rawInput: unknown,
  ip?: string | null
): ReportRecord {
  requireAnyRole(staffUserId, ["moderator", "super_admin"]);
  const parsed = resolveReportSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid moderation update.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const report = store.reports[reportId];
  if (!report) {
    throw new AppServiceError("Report not found.", 404, "REPORT_NOT_FOUND");
  }

  const nowIso = new Date().toISOString();
  report.status = parsed.data.status;
  report.assignedAdminUserId = staffUserId;
  report.resolutionNote = parsed.data.resolutionNote;
  if (parsed.data.status === "resolved" || parsed.data.status === "dismissed") {
    report.resolvedAt = nowIso;
  }

  appendAudit(
    staffUserId,
    "moderation.report_updated",
    "reports",
    report.id,
    { status: report.status },
    ip
  );
  persistStore(store);
  return report;
}

// --- Admin Plan Configuration, CMS, Consented Testimonials & Audit Logs ---
export function adminUpdateCommercialPlan(params: {
  adminUserId: string;
  sessionId: string;
  planCode: string;
  rawInput: unknown;
  ip?: string | null;
}) {
  requireAdminMfa(params.adminUserId, params.sessionId);
  return updateConfigurablePlan(
    params.adminUserId,
    params.planCode,
    params.rawInput,
    params.ip
  );
}

export function upsertCmsPage(
  adminUserId: string,
  sessionId: string,
  rawInput: unknown,
  ip?: string | null
): CmsPageRecord {
  requireAdminMfa(adminUserId, sessionId);
  const parsed = upsertCmsPageSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid CMS page content.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const existing = store.cmsPages[parsed.data.slug];
  const record: CmsPageRecord = {
    id: existing?.id ?? crypto.randomUUID(),
    slug: parsed.data.slug,
    title: parsed.data.title,
    summary: parsed.data.summary,
    bodyMarkdown: parsed.data.bodyMarkdown,
    isPublished: parsed.data.isPublished,
    updatedBy: adminUserId,
    updatedAt: new Date().toISOString(),
  };
  store.cmsPages[record.slug] = record;

  appendAudit(
    adminUserId,
    "cms.page_upserted",
    "cms_pages",
    record.id,
    { slug: record.slug, isPublished: record.isPublished },
    ip
  );
  persistStore(store);
  return record;
}

export function publishConsentedTestimonial(
  adminUserId: string,
  sessionId: string,
  rawInput: unknown,
  ip?: string | null
): TestimonialRecord {
  requireAdminMfa(adminUserId, sessionId);
  const parsed = publishTestimonialSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid testimonial.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const consentExists = store.consentRecords.some(
    (c) =>
      c.id === parsed.data.publicationConsentRecordId && c.decision === "granted"
  );
  if (!consentExists) {
    throw new AppServiceError(
      "Cannot publish a testimonial without an active recorded publication consent ID.",
      400,
      "PUBLICATION_CONSENT_REQUIRED"
    );
  }

  const record: TestimonialRecord = {
    id: crypto.randomUUID(),
    displayName: parsed.data.displayName,
    story: parsed.data.story,
    publicationConsentRecordId: parsed.data.publicationConsentRecordId,
    isApproved: true,
    isPublished: true,
    createdAt: new Date().toISOString(),
  };
  store.testimonials[record.id] = record;

  appendAudit(
    adminUserId,
    "cms.testimonial_published",
    "testimonials",
    record.id,
    { consentRecordId: record.publicationConsentRecordId },
    ip
  );
  persistStore(store);
  return record;
}

export function getAdminDashboardOverview(staffUserId: string): {
  roles: UserRoleCode[];
  metrics: {
    totalAccounts: number;
    publishedProfiles: number;
    openReports: number;
    openSupportTickets: number;
    activeSubscriptions: number;
    matchmakerCasesCount: number;
  };
  reports: ReportRecord[];
  tickets: SupportTicketRecord[];
  matchmakerCases: MatchmakerCaseRecord[];
  cmsPages: CmsPageRecord[];
  auditLogs: AuditLogRecord[];
} {
  requireAnyRole(staffUserId, [
    "super_admin",
    "moderator",
    "matchmaker",
    "support_agent",
  ]);
  const store = getStore();
  const roles = getUserRoles(staffUserId);

  return {
    roles,
    metrics: {
      totalAccounts: Object.keys(store.userAccounts).length,
      publishedProfiles: Object.values(store.profiles).filter(
        (p) => p.profileStatus === "published" && p.discoverable
      ).length,
      openReports: Object.values(store.reports).filter((r) => r.status === "open")
        .length,
      openSupportTickets: Object.values(store.supportTickets).filter(
        (t) => t.status === "open" || t.status === "assigned"
      ).length,
      activeSubscriptions: Object.values(store.subscriptions).filter(
        (s) => s.status === "active"
      ).length,
      matchmakerCasesCount: listScopedMatchmakerCases(staffUserId).length,
    },
    reports:
      roles.includes("moderator") || roles.includes("super_admin")
        ? listModerationReports(staffUserId)
        : [],
    tickets:
      roles.includes("support_agent") || roles.includes("super_admin")
        ? listSupportTickets(staffUserId)
        : [],
    matchmakerCases: listScopedMatchmakerCases(staffUserId),
    cmsPages: roles.includes("super_admin") ? Object.values(store.cmsPages) : [],
    auditLogs: roles.includes("super_admin")
      ? store.auditLogs.slice(-50).reverse()
      : [],
  };
}
