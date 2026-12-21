import crypto from "node:crypto";
import type { PoolClient } from "pg";
import type {
  AccountDeletionRequestRecord,
  ConsentRecord,
  ContactShareField,
  ContactShareRequestRecord,
  FamilyDelegationRecord,
  InterestRecord,
  MaritalStatus,
  MatchmakerCaseNoteRecord,
  MatchmakerCaseRecord,
  NotificationPreferenceRecord,
  NotificationRecord,
  OnboardingDraftRecord,
  OrderRecord,
  OtpChallengeRecord,
  PaymentRecord,
  PhotoRevealGrantRecord,
  PlanRecord,
  ProfileCreatedBy,
  ProfileDraftRecord,
  ProfilePhotoRecord,
  ProfilePrivateRecord,
  ReportRecord,
  SessionRecord,
  ShortlistRecord,
  SubscriptionRecord,
  SupportTicketRecord,
  UserAccountRecord,
  UserRoleCode,
  WebhookEventRecord,
} from "@/types/database";
import { getPostgresPool, isPostgresConfigured } from "@/services/persistence/postgres-client";
import type { DevStoreSnapshot } from "@/services/persistence/dev-store";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string | null | undefined): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

function toIso(value: unknown, fallback: string = new Date().toISOString()): string {
  if (!value) return fallback;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return fallback;
}

function toNullableIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return null;
}

function toDateOnly(value: unknown, fallback: string = "1995-01-01"): string {
  if (!value) return fallback;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  }
  return fallback;
}

function toNullableDateOnly(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  return null;
}

interface AuthCredentialMeta {
  email: string;
  phone: string | null;
  fullName: string;
  dateOfBirth: string;
  passwordHash: string;
}

interface RuntimeSupplementalState {
  authCredentials: Record<string, AuthCredentialMeta>;
  userRoles: Record<string, UserRoleCode[]>;
  sessions: Record<string, SessionRecord>;
  otpChallenges: Record<string, OtpChallengeRecord>;
  onboardingDrafts: Record<string, OnboardingDraftRecord>;
  shortlists: Record<string, ShortlistRecord>;
  photoRevealGrants: Record<string, PhotoRevealGrantRecord>;
  notificationPreferences: Record<string, NotificationPreferenceRecord>;
  adminMfaVerifiedSessions: Record<string, string>;
  photoMeta: Record<string, { mimeType: string; sizeBytes: number }>;
  orderMeta: Record<string, { planCode: string; receiptNumber: string }>;
  subscriptionMeta: Record<string, { planCode: string }>;
  matchmakerCurated: Record<string, string[]>;
  supportResolutionNotes: Record<string, string | null>;
  deletionMeta: Record<string, { retentionDays: number; scheduledFor: string }>;
  contactShareMeta: Record<string, { requesterConsentedAt: string }>;
  pendingDelegations: Record<string, FamilyDelegationRecord>;
}

function defaultFeaturesForPlan(planCode: string): PlanRecord["features"] {
  if (planCode === "ELITE_3M") {
    return {
      activeInterestLimit: 100,
      contactRequestLimit: 50,
      advancedSearch: true,
      prioritySupport: true,
      dedicatedMatchmaker: true,
    };
  }
  if (planCode === "PREMIUM_3M") {
    return {
      activeInterestLimit: 50,
      contactRequestLimit: 25,
      advancedSearch: true,
      prioritySupport: true,
      dedicatedMatchmaker: false,
    };
  }
  return {
    activeInterestLimit: 10,
    contactRequestLimit: 3,
    advancedSearch: false,
    prioritySupport: false,
    dedicatedMatchmaker: false,
  };
}

async function ensureRuntimeStateTable(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.app_runtime_state (
      state_key TEXT PRIMARY KEY,
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

function extractSupplementalState(store: DevStoreSnapshot): RuntimeSupplementalState {
  const authCredentials: Record<string, AuthCredentialMeta> = {};
  for (const [uid, acc] of Object.entries(store.userAccounts)) {
    authCredentials[uid] = {
      email: acc.email,
      phone: acc.phone,
      fullName: acc.fullName,
      dateOfBirth: acc.dateOfBirth,
      passwordHash: acc.passwordHash,
    };
  }

  const photoMeta: RuntimeSupplementalState["photoMeta"] = {};
  for (const [id, p] of Object.entries(store.profilePhotos)) {
    photoMeta[id] = { mimeType: p.mimeType, sizeBytes: p.sizeBytes };
  }

  const orderMeta: RuntimeSupplementalState["orderMeta"] = {};
  for (const [id, o] of Object.entries(store.orders)) {
    orderMeta[id] = { planCode: o.planCode, receiptNumber: o.receiptNumber };
  }

  const subscriptionMeta: RuntimeSupplementalState["subscriptionMeta"] = {};
  for (const [id, s] of Object.entries(store.subscriptions)) {
    subscriptionMeta[id] = { planCode: s.planCode };
  }

  const matchmakerCurated: RuntimeSupplementalState["matchmakerCurated"] = {};
  for (const [id, c] of Object.entries(store.matchmakerCases)) {
    matchmakerCurated[id] = c.curatedProfileIds;
  }

  const supportResolutionNotes: RuntimeSupplementalState["supportResolutionNotes"] = {};
  for (const [id, t] of Object.entries(store.supportTickets)) {
    supportResolutionNotes[id] = t.resolutionNote;
  }

  const deletionMeta: RuntimeSupplementalState["deletionMeta"] = {};
  for (const [id, d] of Object.entries(store.accountDeletionRequests)) {
    deletionMeta[id] = {
      retentionDays: d.retentionDays,
      scheduledFor: d.scheduledFor,
    };
  }

  const contactShareMeta: RuntimeSupplementalState["contactShareMeta"] = {};
  for (const [id, c] of Object.entries(store.contactShareRequests)) {
    contactShareMeta[id] = { requesterConsentedAt: c.requesterConsentedAt };
  }

  const pendingDelegations: Record<string, FamilyDelegationRecord> = {};
  for (const [id, d] of Object.entries(store.familyDelegations)) {
    // Preserve full delegation metadata (ownerEmail, managerEmail, plus invites where managerUserId is null)
    pendingDelegations[id] = d;
  }

  const nowMs = Date.now();
  const SESSION_PRUNE_GRACE_MS = 24 * 60 * 60 * 1000;
  const OTP_PRUNE_GRACE_MS = 60 * 60 * 1000;
  const MFA_PRUNE_TTL_MS = 30 * 60 * 1000;

  // QA-28: Prune expired/revoked sessions, stale OTP challenges, and expired MFA markers
  const prunedSessions: Record<string, SessionRecord> = {};
  for (const [sid, s] of Object.entries(store.sessions)) {
    const expMs = Date.parse(s.expiresAt);
    const revMs = s.revokedAt ? Date.parse(s.revokedAt) : NaN;
    if (
      (Number.isFinite(expMs) && expMs + SESSION_PRUNE_GRACE_MS < nowMs) ||
      (Number.isFinite(revMs) && revMs + SESSION_PRUNE_GRACE_MS < nowMs)
    ) {
      continue;
    }
    prunedSessions[sid] = s;
  }

  const prunedOtps: Record<string, OtpChallengeRecord> = {};
  for (const [cid, c] of Object.entries(store.otpChallenges)) {
    const expMs = Date.parse(c.expiresAt);
    if (Number.isFinite(expMs) && expMs + OTP_PRUNE_GRACE_MS < nowMs) {
      continue;
    }
    prunedOtps[cid] = c;
  }

  const prunedMfa: Record<string, string> = {};
  for (const [sid, verifiedAt] of Object.entries(store.adminMfaVerifiedSessions)) {
    const verMs = Date.parse(verifiedAt);
    if (
      prunedSessions[sid] &&
      Number.isFinite(verMs) &&
      verMs + MFA_PRUNE_TTL_MS >= nowMs
    ) {
      prunedMfa[sid] = verifiedAt;
    }
  }

  return {
    authCredentials,
    userRoles: store.userRoles,
    sessions: prunedSessions,
    otpChallenges: prunedOtps,
    onboardingDrafts: store.onboardingDrafts,
    shortlists: store.shortlists,
    photoRevealGrants: store.photoRevealGrants,
    notificationPreferences: store.notificationPreferences,
    adminMfaVerifiedSessions: prunedMfa,
    photoMeta,
    orderMeta,
    subscriptionMeta,
    matchmakerCurated,
    supportResolutionNotes,
    deletionMeta,
    contactShareMeta,
    pendingDelegations,
  };
}

/**
 * Loads the complete application state from PostgreSQL normalized public.* tables
 * plus the companion public.app_runtime_state table.
 */
export async function loadSnapshotFromPostgres(
  baseEmptyStore: DevStoreSnapshot
): Promise<DevStoreSnapshot> {
  if (!isPostgresConfigured()) {
    return baseEmptyStore;
  }

  const pool = getPostgresPool();
  const client = await pool.connect();

  try {
    await ensureRuntimeStateTable(client);

    const runtimeRes = await client.query<{ payload: Partial<RuntimeSupplementalState> }>(
      `SELECT payload FROM public.app_runtime_state WHERE state_key = 'saanjh_runtime_v1'`
    );
    const sup: Partial<RuntimeSupplementalState> = runtimeRes.rows[0]?.payload ?? {};

    const snapshot: DevStoreSnapshot = {
      ...baseEmptyStore,
      userRoles: sup.userRoles ?? {},
      sessions: sup.sessions ?? {},
      otpChallenges: sup.otpChallenges ?? {},
      onboardingDrafts: sup.onboardingDrafts ?? {},
      shortlists: sup.shortlists ?? {},
      photoRevealGrants: sup.photoRevealGrants ?? {},
      notificationPreferences: sup.notificationPreferences ?? {},
      adminMfaVerifiedSessions: sup.adminMfaVerifiedSessions ?? {},
    };

    // 1. Plans & Plan Features (read live from public.plans)
    const plansRes = await client.query<{
      id: string;
      plan_code: string;
      plan_name: string;
      description: string | null;
      price_paise: string | number;
      currency: string;
      duration_days: number | null;
      is_active: boolean;
      display_order: number;
      updated_at: Date;
    }>(`SELECT * FROM public.plans ORDER BY display_order ASC`);

    const featuresRes = await client.query<{
      plan_id: string;
      feature_code: string;
      feature_limit: number | null;
      enabled: boolean;
    }>(`SELECT plan_id, feature_code, feature_limit, enabled FROM public.plan_features`);

    const featuresByPlanId = new Map<string, PlanRecord["features"]>();
    for (const p of plansRes.rows) {
      featuresByPlanId.set(p.id, defaultFeaturesForPlan(p.plan_code));
    }
    for (const f of featuresRes.rows) {
      const target = featuresByPlanId.get(f.plan_id);
      if (!target) continue;
      if (f.feature_code === "active_interest_limit" && f.feature_limit !== null) {
        target.activeInterestLimit = f.feature_limit;
      } else if (f.feature_code === "contact_request_limit" && f.feature_limit !== null) {
        target.contactRequestLimit = f.feature_limit;
      } else if (f.feature_code === "advanced_search") {
        target.advancedSearch = Boolean(f.enabled);
      } else if (f.feature_code === "priority_support") {
        target.prioritySupport = Boolean(f.enabled);
      } else if (f.feature_code === "dedicated_matchmaker") {
        target.dedicatedMatchmaker = Boolean(f.enabled);
      }
    }

    if (plansRes.rows.length > 0) {
      snapshot.plans = {};
      for (const row of plansRes.rows) {
        snapshot.plans[row.plan_code] = {
          id: row.id,
          planCode: row.plan_code,
          planName: row.plan_name,
          description: row.description ?? "",
          pricePaise: Number(row.price_paise),
          currency: "INR",
          durationDays: row.duration_days,
          isActive: row.is_active,
          displayOrder: row.display_order,
          features: featuresByPlanId.get(row.id) ?? defaultFeaturesForPlan(row.plan_code),
          updatedAt: toIso(row.updated_at),
        };
      }
    }

    // 2. User Accounts
    const accountsRes = await client.query<{
      user_id: string;
      email_verified: boolean;
      phone_verified: boolean;
      account_status: UserAccountRecord["accountStatus"];
      preferred_language: string;
      terms_version: string | null;
      privacy_version: string | null;
      accepted_terms_at: Date | null;
      accepted_privacy_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.user_accounts`);

    for (const row of accountsRes.rows) {
      const creds = sup.authCredentials?.[row.user_id];
      snapshot.userAccounts[row.user_id] = {
        userId: row.user_id,
        email: creds?.email ?? `user-${row.user_id.slice(0, 8)}@saanjh.local`,
        phone: creds?.phone ?? null,
        fullName: creds?.fullName ?? "SAANJH Member",
        dateOfBirth: creds?.dateOfBirth ?? "1995-01-01",
        passwordHash: creds?.passwordHash ?? "",
        emailVerified: row.email_verified,
        phoneVerified: row.phone_verified,
        accountStatus: row.account_status,
        preferredLanguage: row.preferred_language,
        termsVersion: row.terms_version ?? "2026-12-v1",
        privacyVersion: row.privacy_version ?? "2026-12-v1",
        acceptedTermsAt: toIso(row.accepted_terms_at ?? row.created_at),
        acceptedPrivacyAt: toIso(row.accepted_privacy_at ?? row.created_at),
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 3. Profiles
    const profilesRes = await client.query<{
      id: string;
      owner_user_id: string;
      profile_code: string | null;
      display_name: string;
      profile_created_by: ProfileCreatedBy;
      gender: string | null;
      seeking: string | null;
      marital_status: MaritalStatus;
      city: string | null;
      state: string | null;
      country: string;
      mother_tongue: string | null;
      religion: string | null;
      community: string | null;
      sub_community: string | null;
      education_level: string | null;
      profession_category: string | null;
      height_cm: number | null;
      profile_summary: string | null;
      profile_status: ProfileDraftRecord["profileStatus"];
      discoverable: boolean;
      profile_completion: number;
      published_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.profiles`);

    for (const row of profilesRes.rows) {
      snapshot.profiles[row.id] = {
        id: row.id,
        ownerUserId: row.owner_user_id,
        profileCode: row.profile_code ?? undefined,
        displayName: row.display_name,
        profileCreatedBy: row.profile_created_by,
        gender: row.gender ?? undefined,
        seeking: row.seeking ?? "",
        maritalStatus: row.marital_status,
        city: row.city ?? "",
        state: row.state ?? "",
        country: row.country,
        motherTongue: row.mother_tongue ?? undefined,
        religion: row.religion ?? undefined,
        community: row.community ?? undefined,
        subCommunity: row.sub_community ?? undefined,
        educationLevel: row.education_level ?? undefined,
        professionCategory: row.profession_category ?? undefined,
        heightCm: row.height_cm,
        profileSummary: row.profile_summary ?? "",
        profileStatus: row.profile_status,
        discoverable: row.discoverable,
        profileCompletion: row.profile_completion,
        publishedAt: toNullableIso(row.published_at),
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 4. Profile Private
    const privateRes = await client.query<{
      profile_id: string;
      legal_name: string | null;
      contact_email: string | null;
      contact_phone: string | null;
      exact_date_of_birth: Date | string | null;
      exact_address: string | null;
      family_details_private: ProfilePrivateRecord["familyDetailsPrivate"] | null;
      income_private: string | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.profile_private`);

    for (const row of privateRes.rows) {
      snapshot.profilePrivate[row.profile_id] = {
        profileId: row.profile_id,
        legalName: row.legal_name ?? "",
        contactEmail: row.contact_email ?? "",
        contactPhone: row.contact_phone ?? "",
        exactDateOfBirth: row.exact_date_of_birth
          ? toDateOnly(row.exact_date_of_birth)
          : "",
        exactAddress: row.exact_address ?? "",
        familyDetailsPrivate: row.family_details_private ?? {},
        incomePrivate: row.income_private ?? "",
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 5. Profile Preferences
    const prefsRes = await client.query<{
      profile_id: string;
      age_min: number | null;
      age_max: number | null;
      preferred_countries: string[];
      preferred_states: string[];
      preferred_cities: string[];
      marital_statuses: MaritalStatus[];
      education_preferences: string[];
      profession_preferences: string[];
      religion_preferences: string[];
      community_preferences: string[];
      height_min_cm: number | null;
      height_max_cm: number | null;
      relocation_open: boolean;
      children_preference: string | null;
      other_preferences: string | null;
      updated_at: Date;
    }>(`SELECT * FROM public.profile_preferences`);

    for (const row of prefsRes.rows) {
      snapshot.profilePreferences[row.profile_id] = {
        profileId: row.profile_id,
        ageMin: row.age_min,
        ageMax: row.age_max,
        preferredCountries: row.preferred_countries ?? ["India"],
        preferredStates: row.preferred_states ?? [],
        preferredCities: row.preferred_cities ?? [],
        maritalStatuses: row.marital_statuses ?? [],
        educationPreferences: row.education_preferences ?? [],
        professionPreferences: row.profession_preferences ?? [],
        religionPreferences: row.religion_preferences ?? [],
        communityPreferences: row.community_preferences ?? [],
        heightMinCm: row.height_min_cm,
        heightMaxCm: row.height_max_cm,
        relocationOpen: row.relocation_open,
        childrenPreference: row.children_preference ?? "",
        otherPreferences: row.other_preferences ?? "",
        updatedAt: toIso(row.updated_at),
      };
    }

    // 6. Profile Photos
    const photosRes = await client.query<{
      id: string;
      profile_id: string;
      storage_path: string;
      blurred_storage_path: string | null;
      display_order: number;
      photo_status: ProfilePhotoRecord["photoStatus"];
      visibility: ProfilePhotoRecord["visibility"];
      is_primary: boolean;
      created_at: Date;
    }>(`SELECT * FROM public.profile_photos`);

    for (const row of photosRes.rows) {
      const meta = sup.photoMeta?.[row.id];
      snapshot.profilePhotos[row.id] = {
        id: row.id,
        profileId: row.profile_id,
        storagePath: row.storage_path,
        blurredStoragePath: row.blurred_storage_path ?? "",
        mimeType: meta?.mimeType ?? "image/webp",
        sizeBytes: meta?.sizeBytes ?? 0,
        displayOrder: row.display_order,
        photoStatus: row.photo_status,
        visibility: row.visibility,
        isPrimary: row.is_primary,
        createdAt: toIso(row.created_at),
      };
    }

    // 7. Family Delegations (merge DB rows + pending email invites)
    if (sup.pendingDelegations) {
      Object.assign(snapshot.familyDelegations, sup.pendingDelegations);
    }
    const delRes = await client.query<{
      id: string;
      profile_id: string;
      manager_user_id: string;
      relationship: string;
      status: FamilyDelegationRecord["status"];
      can_edit_basic_profile: boolean;
      can_manage_preferences: boolean;
      can_upload_photos: boolean;
      can_send_interests: boolean;
      can_approve_contact_sharing: boolean;
      invited_at: Date;
      owner_approved_at: Date | null;
      revoked_at: Date | null;
    }>(`SELECT * FROM public.family_delegations`);

    for (const row of delRes.rows) {
      const existing = snapshot.familyDelegations[row.id];
      const profile = snapshot.profiles[row.profile_id];
      const ownerAcc = profile ? snapshot.userAccounts[profile.ownerUserId] : undefined;
      const managerAcc = snapshot.userAccounts[row.manager_user_id];
      snapshot.familyDelegations[row.id] = {
        id: row.id,
        profileId: row.profile_id,
        ownerUserId: existing?.ownerUserId ?? profile?.ownerUserId ?? "",
        ownerEmail: existing?.ownerEmail ?? ownerAcc?.email ?? "",
        ownerDisplayName: existing?.ownerDisplayName ?? profile?.displayName ?? "",
        managerUserId: row.manager_user_id,
        managerEmail: existing?.managerEmail ?? managerAcc?.email ?? "",
        relationship: row.relationship,
        status: row.status,
        permissions: {
          canEditBasicProfile: row.can_edit_basic_profile,
          canManagePreferences: row.can_manage_preferences,
          canUploadPhotos: row.can_upload_photos,
          canSendInterests: row.can_send_interests,
          canApproveContactSharing: row.can_approve_contact_sharing,
        },
        invitedAt: toIso(row.invited_at),
        ownerApprovedAt: toNullableIso(row.owner_approved_at),
        revokedAt: toNullableIso(row.revoked_at),
      };
    }

    // 8. Consent Records
    const consentRes = await client.query<{
      id: string;
      actor_user_id: string;
      profile_id: string | null;
      purpose: string;
      consent_version: string;
      decision: ConsentRecord["decision"];
      scope: Record<string, unknown>;
      occurred_at: Date;
    }>(`SELECT * FROM public.consent_records ORDER BY occurred_at ASC`);

    snapshot.consentRecords = consentRes.rows.map((row) => ({
      id: row.id,
      actorUserId: row.actor_user_id,
      profileId: row.profile_id,
      purpose: row.purpose,
      consentVersion: row.consent_version,
      decision: row.decision,
      scope: row.scope ?? {},
      occurredAt: toIso(row.occurred_at),
    }));

    // 9. Interests
    const interestsRes = await client.query<{
      id: string;
      sender_profile_id: string;
      recipient_profile_id: string;
      status: InterestRecord["status"];
      message: string | null;
      expires_at: Date | null;
      responded_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.interests`);

    for (const row of interestsRes.rows) {
      snapshot.interests[row.id] = {
        id: row.id,
        senderProfileId: row.sender_profile_id,
        recipientProfileId: row.recipient_profile_id,
        status: row.status,
        message: row.message ?? "",
        expiresAt: toIso(row.expires_at ?? row.created_at),
        respondedAt: toNullableIso(row.responded_at),
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 10. Contact Share Requests
    const csrRes = await client.query<{
      id: string;
      requester_profile_id: string;
      recipient_profile_id: string;
      requested_fields: ContactShareField[];
      approved_fields: ContactShareField[];
      status: ContactShareRequestRecord["status"];
      recipient_decided_by: string | null;
      consent_version: string;
      expires_at: Date | null;
      decided_at: Date | null;
      revoked_at: Date | null;
      created_at: Date;
    }>(`SELECT * FROM public.contact_share_requests`);

    for (const row of csrRes.rows) {
      snapshot.contactShareRequests[row.id] = {
        id: row.id,
        requesterProfileId: row.requester_profile_id,
        recipientProfileId: row.recipient_profile_id,
        requestedFields: row.requested_fields ?? [],
        approvedFields: row.approved_fields ?? [],
        status: row.status,
        requesterConsentedAt:
          sup.contactShareMeta?.[row.id]?.requesterConsentedAt ?? toIso(row.created_at),
        recipientDecidedBy: row.recipient_decided_by,
        consentVersion: row.consent_version,
        expiresAt: toIso(row.expires_at ?? row.created_at),
        decidedAt: toNullableIso(row.decided_at),
        revokedAt: toNullableIso(row.revoked_at),
        createdAt: toIso(row.created_at),
      };
    }

    // 11. Blocks
    const blocksRes = await client.query<{
      id: string;
      blocker_profile_id: string;
      blocked_profile_id: string;
      reason_category: string | null;
      created_at: Date;
    }>(`SELECT * FROM public.blocks`);

    for (const row of blocksRes.rows) {
      snapshot.blocks[row.id] = {
        id: row.id,
        blockerProfileId: row.blocker_profile_id,
        blockedProfileId: row.blocked_profile_id,
        reasonCategory: row.reason_category ?? "",
        createdAt: toIso(row.created_at),
      };
    }

    // 12. Reports
    const reportsRes = await client.query<{
      id: string;
      reporter_profile_id: string | null;
      reported_profile_id: string | null;
      category: string;
      description: string | null;
      status: ReportRecord["status"];
      assigned_admin_user_id: string | null;
      resolution_note: string | null;
      created_at: Date;
      resolved_at: Date | null;
    }>(`SELECT * FROM public.reports`);

    for (const row of reportsRes.rows) {
      snapshot.reports[row.id] = {
        id: row.id,
        reporterProfileId: row.reporter_profile_id ?? "",
        reportedProfileId: row.reported_profile_id ?? "",
        category: row.category,
        description: row.description ?? "",
        status: row.status,
        assignedAdminUserId: row.assigned_admin_user_id,
        resolutionNote: row.resolution_note,
        createdAt: toIso(row.created_at),
        resolvedAt: toNullableIso(row.resolved_at),
      };
    }

    // 13. Orders
    const planCodeById = new Map<string, string>();
    for (const p of Object.values(snapshot.plans)) {
      planCodeById.set(p.id, p.planCode);
    }

    const ordersRes = await client.query<{
      id: string;
      user_id: string;
      plan_id: string | null;
      order_type: OrderRecord["orderType"];
      amount_paise: string | number;
      tax_paise: string | number;
      currency: string;
      status: OrderRecord["status"];
      gateway_order_id: string | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.orders`);

    for (const row of ordersRes.rows) {
      const amountPaise = Number(row.amount_paise);
      const taxPaise = Number(row.tax_paise);
      const meta = sup.orderMeta?.[row.id];
      snapshot.orders[row.id] = {
        id: row.id,
        userId: row.user_id,
        planId: row.plan_id ?? "",
        planCode:
          meta?.planCode ?? (row.plan_id ? planCodeById.get(row.plan_id) ?? "BASIC" : "BASIC"),
        orderType: row.order_type,
        amountPaise,
        taxPaise,
        totalPaise: amountPaise + taxPaise,
        currency: "INR",
        status: row.status,
        gatewayOrderId: row.gateway_order_id ?? "",
        receiptNumber: meta?.receiptNumber ?? `SAANJH-${row.id.slice(0, 8).toUpperCase()}`,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 14. Payments
    const paymentsRes = await client.query<{
      id: string;
      order_id: string;
      gateway_name: string;
      gateway_payment_id: string | null;
      gateway_signature_verified: boolean;
      amount_paise: string | number;
      currency: string;
      status: PaymentRecord["status"];
      failure_code: string | null;
      failure_description: string | null;
      paid_at: Date | null;
      created_at: Date;
    }>(`SELECT * FROM public.payments`);

    for (const row of paymentsRes.rows) {
      snapshot.payments[row.id] = {
        id: row.id,
        orderId: row.order_id,
        gatewayName: row.gateway_name,
        gatewayPaymentId: row.gateway_payment_id ?? "",
        gatewaySignatureVerified: row.gateway_signature_verified,
        amountPaise: Number(row.amount_paise),
        currency: "INR",
        status: row.status,
        failureCode: row.failure_code,
        failureDescription: row.failure_description,
        paidAt: toNullableIso(row.paid_at),
        createdAt: toIso(row.created_at),
      };
    }

    // 15. Subscriptions
    const subsRes = await client.query<{
      id: string;
      user_id: string;
      plan_id: string;
      order_id: string | null;
      status: SubscriptionRecord["status"];
      starts_at: Date | null;
      ends_at: Date | null;
      entitlements_snapshot: PlanRecord["features"];
      auto_renew: boolean;
      created_at: Date;
    }>(`SELECT * FROM public.subscriptions`);

    for (const row of subsRes.rows) {
      const planCode =
        sup.subscriptionMeta?.[row.id]?.planCode ??
        planCodeById.get(row.plan_id) ??
        "BASIC";
      snapshot.subscriptions[row.id] = {
        id: row.id,
        userId: row.user_id,
        planId: row.plan_id,
        planCode,
        orderId: row.order_id ?? "",
        status: row.status,
        startsAt: toIso(row.starts_at ?? row.created_at),
        endsAt: toIso(row.ends_at ?? row.created_at),
        entitlementsSnapshot:
          row.entitlements_snapshot && Object.keys(row.entitlements_snapshot).length > 0
            ? row.entitlements_snapshot
            : defaultFeaturesForPlan(planCode),
        autoRenew: row.auto_renew,
        createdAt: toIso(row.created_at),
      };
    }

    // 16. Matchmaker Cases & Notes
    const casesRes = await client.query<{
      id: string;
      customer_profile_id: string;
      assigned_matchmaker_user_id: string | null;
      order_id: string | null;
      service_scope: string;
      status: MatchmakerCaseRecord["status"];
      starts_at: Date | null;
      ends_at: Date | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.matchmaker_cases`);

    for (const row of casesRes.rows) {
      snapshot.matchmakerCases[row.id] = {
        id: row.id,
        customerProfileId: row.customer_profile_id,
        assignedMatchmakerUserId: row.assigned_matchmaker_user_id,
        orderId: row.order_id,
        serviceScope: row.service_scope,
        status: row.status,
        curatedProfileIds: sup.matchmakerCurated?.[row.id] ?? [],
        startsAt: toNullableIso(row.starts_at),
        endsAt: toNullableIso(row.ends_at),
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    const notesRes = await client.query<{
      id: string;
      case_id: string;
      author_user_id: string;
      note: string;
      visibility: MatchmakerCaseNoteRecord["visibility"];
      created_at: Date;
    }>(`SELECT * FROM public.matchmaker_case_notes`);

    for (const row of notesRes.rows) {
      snapshot.matchmakerCaseNotes[row.id] = {
        id: row.id,
        caseId: row.case_id,
        authorUserId: row.author_user_id,
        note: row.note,
        visibility: row.visibility,
        createdAt: toIso(row.created_at),
      };
    }

    // 17. Notifications
    const notifRes = await client.query<{
      id: string;
      user_id: string;
      notification_type: string;
      channel: NotificationRecord["channel"];
      safe_payload: NotificationRecord["safePayload"];
      status: NotificationRecord["status"];
      created_at: Date;
      sent_at: Date | null;
      read_at: Date | null;
    }>(`SELECT * FROM public.notifications ORDER BY created_at ASC`);

    snapshot.notifications = notifRes.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      notificationType: row.notification_type,
      channel: row.channel,
      safePayload: row.safe_payload ?? { title: "", body: "" },
      status: row.status,
      createdAt: toIso(row.created_at),
      sentAt: toNullableIso(row.sent_at),
      readAt: toNullableIso(row.read_at),
    }));

    // 18. Support Tickets
    const ticketsRes = await client.query<{
      id: string;
      user_id: string | null;
      category: string;
      subject: string;
      description: string;
      priority: SupportTicketRecord["priority"];
      status: SupportTicketRecord["status"];
      assigned_agent_user_id: string | null;
      created_at: Date;
      updated_at: Date;
    }>(`SELECT * FROM public.support_tickets`);

    for (const row of ticketsRes.rows) {
      snapshot.supportTickets[row.id] = {
        id: row.id,
        userId: row.user_id ?? "",
        category: row.category,
        subject: row.subject,
        description: row.description,
        priority: row.priority,
        status: row.status,
        assignedAgentUserId: row.assigned_agent_user_id,
        resolutionNote: sup.supportResolutionNotes?.[row.id] ?? null,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    }

    // 19. Audit Logs
    const auditRes = await client.query<{
      id: string;
      actor_user_id: string | null;
      action: string;
      target_type: string | null;
      target_id: string | null;
      reason: string | null;
      metadata: Record<string, unknown>;
      ip_hash: string | null;
      created_at: Date;
    }>(`SELECT * FROM public.audit_logs ORDER BY created_at ASC`);

    snapshot.auditLogs = auditRes.rows.map((row) => ({
      id: row.id,
      actorUserId: row.actor_user_id,
      action: row.action,
      targetType: row.target_type,
      targetId:
        row.target_id ??
        (typeof row.metadata?.rawTargetId === "string"
          ? row.metadata.rawTargetId
          : null),
      reason: row.reason,
      metadata: row.metadata ?? {},
      ipHash: row.ip_hash,
      createdAt: toIso(row.created_at),
    }));

    // 20. CMS Pages
    const cmsRes = await client.query<{
      id: string;
      slug: string;
      title: string;
      content: { summary?: string; bodyMarkdown?: string };
      is_published: boolean;
      updated_by: string | null;
      updated_at: Date;
    }>(`SELECT * FROM public.cms_pages`);

    for (const row of cmsRes.rows) {
      snapshot.cmsPages[row.slug] = {
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.content?.summary ?? "",
        bodyMarkdown: row.content?.bodyMarkdown ?? "",
        isPublished: row.is_published,
        updatedBy: row.updated_by,
        updatedAt: toIso(row.updated_at),
      };
    }

    // 21. Testimonials
    const testRes = await client.query<{
      id: string;
      display_name: string;
      story: string;
      publication_consent_record_id: string | null;
      is_approved: boolean;
      is_published: boolean;
      created_at: Date;
    }>(`SELECT * FROM public.testimonials`);

    for (const row of testRes.rows) {
      snapshot.testimonials[row.id] = {
        id: row.id,
        displayName: row.display_name,
        story: row.story,
        publicationConsentRecordId: row.publication_consent_record_id,
        isApproved: row.is_approved,
        isPublished: row.is_published,
        createdAt: toIso(row.created_at),
      };
    }

    // 22. Webhook Events
    const webhookRes = await client.query<{
      id: string;
      provider: string;
      provider_event_id: string;
      event_type: string;
      processing_status: WebhookEventRecord["processingStatus"];
      received_at: Date;
      processed_at: Date | null;
      error_summary: string | null;
    }>(`SELECT * FROM public.webhook_events`);

    for (const row of webhookRes.rows) {
      const dedupeKey = `${row.provider}:${row.provider_event_id}`;
      snapshot.webhookEvents[dedupeKey] = {
        id: row.id,
        provider: row.provider,
        providerEventId: row.provider_event_id,
        eventType: row.event_type,
        processingStatus: row.processing_status,
        receivedAt: toIso(row.received_at),
        processedAt: toNullableIso(row.processed_at),
        errorSummary: row.error_summary,
      };
    }

    // 23. Account Deletion Requests
    const delReqRes = await client.query<{
      id: string;
      user_id: string;
      reason: string | null;
      status: AccountDeletionRequestRecord["status"];
      requested_at: Date;
      completed_at: Date | null;
      resolution_note: string | null;
    }>(`SELECT * FROM public.account_deletion_requests`);

    for (const row of delReqRes.rows) {
      const meta = sup.deletionMeta?.[row.id];
      snapshot.accountDeletionRequests[row.id] = {
        id: row.id,
        userId: row.user_id,
        reason: row.reason ?? "",
        status: row.status,
        retentionDays: meta?.retentionDays ?? 30,
        scheduledFor: meta?.scheduledFor ?? toIso(row.requested_at),
        requestedAt: toIso(row.requested_at),
        completedAt: toNullableIso(row.completed_at),
        resolutionNote: row.resolution_note,
      };
    }

    return snapshot;
  } finally {
    client.release();
  }
}

/**
 * Persists the in-memory store into PostgreSQL normalized tables inside a single
 * ACID transaction, preserving all foreign-key and check constraints.
 */
export async function syncSnapshotToPostgres(
  store: DevStoreSnapshot
): Promise<void> {
  if (!isPostgresConfigured()) {
    return;
  }

  const pool = getPostgresPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await ensureRuntimeStateTable(client);

    const validUserIds = new Set<string>();
    const validProfileIds = new Set<string>();
    const planIdByCode = new Map<string, string>();
    const validOrderIds = new Set<string>();
    const validConsentIds = new Set<string>();
    const validCaseIds = new Set<string>();

    // 1. auth.users + public.user_accounts
    for (const acc of Object.values(store.userAccounts)) {
      if (!isUuid(acc.userId)) continue;
      validUserIds.add(acc.userId);
      await client.query(
        `INSERT INTO auth.users (id) VALUES ($1) ON CONFLICT (id) DO NOTHING`,
        [acc.userId]
      );
      await client.query(
        `INSERT INTO public.user_accounts (
           user_id, email_verified, phone_verified, account_status,
           preferred_language, terms_version, privacy_version,
           accepted_terms_at, accepted_privacy_at, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (user_id) DO UPDATE SET
           email_verified = EXCLUDED.email_verified,
           phone_verified = EXCLUDED.phone_verified,
           account_status = EXCLUDED.account_status,
           preferred_language = EXCLUDED.preferred_language,
           terms_version = EXCLUDED.terms_version,
           privacy_version = EXCLUDED.privacy_version,
           accepted_terms_at = EXCLUDED.accepted_terms_at,
           accepted_privacy_at = EXCLUDED.accepted_privacy_at,
           updated_at = EXCLUDED.updated_at`,
        [
          acc.userId,
          acc.emailVerified,
          acc.phoneVerified,
          acc.accountStatus,
          acc.preferredLanguage,
          acc.termsVersion,
          acc.privacyVersion,
          acc.acceptedTermsAt,
          acc.acceptedPrivacyAt,
          acc.createdAt,
          acc.updatedAt,
        ]
      );
    }

    // 2. public.plans & public.plan_features
    for (const plan of Object.values(store.plans)) {
      const res = await client.query<{ id: string }>(
        `INSERT INTO public.plans (
           plan_code, plan_name, description, price_paise, currency,
           duration_days, is_active, display_order, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (plan_code) DO UPDATE SET
           plan_name = EXCLUDED.plan_name,
           description = EXCLUDED.description,
           price_paise = EXCLUDED.price_paise,
           duration_days = EXCLUDED.duration_days,
           is_active = EXCLUDED.is_active,
           display_order = EXCLUDED.display_order,
           updated_at = EXCLUDED.updated_at
         RETURNING id`,
        [
          plan.planCode,
          plan.planName,
          plan.description,
          Math.max(0, Math.round(plan.pricePaise)),
          plan.currency,
          plan.durationDays,
          plan.isActive,
          plan.displayOrder,
          plan.updatedAt,
        ]
      );
      const dbPlanId = res.rows[0].id;
      planIdByCode.set(plan.planCode, dbPlanId);
      plan.id = dbPlanId;

      const featureRows: Array<[string, number | null, boolean]> = [
        ["active_interest_limit", plan.features.activeInterestLimit, true],
        ["contact_request_limit", plan.features.contactRequestLimit, true],
        ["advanced_search", null, plan.features.advancedSearch],
        ["priority_support", null, plan.features.prioritySupport],
        ["dedicated_matchmaker", null, plan.features.dedicatedMatchmaker],
      ];
      for (const [code, limit, enabled] of featureRows) {
        await client.query(
          `INSERT INTO public.plan_features (plan_id, feature_code, feature_limit, enabled)
           VALUES ($1,$2,$3,$4)
           ON CONFLICT (plan_id, feature_code) DO UPDATE SET
             feature_limit = EXCLUDED.feature_limit,
             enabled = EXCLUDED.enabled`,
          [dbPlanId, code, limit, enabled]
        );
      }
    }

    // 3. public.profiles
    for (const p of Object.values(store.profiles)) {
      if (!isUuid(p.id) || !validUserIds.has(p.ownerUserId)) continue;
      validProfileIds.add(p.id);
      const dob =
        toNullableDateOnly(store.profilePrivate[p.id]?.exactDateOfBirth) ??
        toNullableDateOnly(store.userAccounts[p.ownerUserId]?.dateOfBirth) ??
        "1995-01-01";
      const safeHeight =
        typeof p.heightCm === "number" && p.heightCm >= 100 && p.heightCm <= 250
          ? Math.round(p.heightCm)
          : null;
      const safeCompletion = Math.min(100, Math.max(0, Math.round(p.profileCompletion ?? 0)));

      await client.query(
        `INSERT INTO public.profiles (
           id, owner_user_id, profile_code, display_name, profile_created_by,
           gender, seeking, date_of_birth, marital_status, city, state, country,
           mother_tongue, religion, community, sub_community,
           education_level, profession_category, height_cm, profile_summary,
           profile_status, discoverable, profile_completion, published_at,
           created_at, updated_at
         ) VALUES (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26
         )
         ON CONFLICT (id) DO UPDATE SET
           profile_code = EXCLUDED.profile_code,
           display_name = EXCLUDED.display_name,
           profile_created_by = EXCLUDED.profile_created_by,
           gender = EXCLUDED.gender,
           seeking = EXCLUDED.seeking,
           date_of_birth = EXCLUDED.date_of_birth,
           marital_status = EXCLUDED.marital_status,
           city = EXCLUDED.city,
           state = EXCLUDED.state,
           country = EXCLUDED.country,
           mother_tongue = EXCLUDED.mother_tongue,
           religion = EXCLUDED.religion,
           community = EXCLUDED.community,
           sub_community = EXCLUDED.sub_community,
           education_level = EXCLUDED.education_level,
           profession_category = EXCLUDED.profession_category,
           height_cm = EXCLUDED.height_cm,
           profile_summary = EXCLUDED.profile_summary,
           profile_status = EXCLUDED.profile_status,
           discoverable = EXCLUDED.discoverable,
           profile_completion = EXCLUDED.profile_completion,
           published_at = EXCLUDED.published_at,
           updated_at = EXCLUDED.updated_at`,
        [
          p.id,
          p.ownerUserId,
          p.profileCode ?? null,
          p.displayName,
          p.profileCreatedBy,
          p.gender ?? null,
          p.seeking,
          dob,
          p.maritalStatus,
          p.city,
          p.state,
          p.country || "India",
          p.motherTongue ?? null,
          p.religion ?? null,
          p.community ?? null,
          p.subCommunity ?? null,
          p.educationLevel ?? null,
          p.professionCategory ?? null,
          safeHeight,
          p.profileSummary,
          p.profileStatus,
          p.discoverable,
          safeCompletion,
          p.publishedAt ?? null,
          p.createdAt,
          p.updatedAt,
        ]
      );
    }

    // 4. public.profile_private
    for (const priv of Object.values(store.profilePrivate)) {
      if (!validProfileIds.has(priv.profileId)) continue;
      await client.query(
        `INSERT INTO public.profile_private (
           profile_id, legal_name, contact_email, contact_phone,
           exact_date_of_birth, exact_address, family_details_private,
           income_private, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10)
         ON CONFLICT (profile_id) DO UPDATE SET
           legal_name = EXCLUDED.legal_name,
           contact_email = EXCLUDED.contact_email,
           contact_phone = EXCLUDED.contact_phone,
           exact_date_of_birth = EXCLUDED.exact_date_of_birth,
           exact_address = EXCLUDED.exact_address,
           family_details_private = EXCLUDED.family_details_private,
           income_private = EXCLUDED.income_private,
           updated_at = EXCLUDED.updated_at`,
        [
          priv.profileId,
          priv.legalName,
          priv.contactEmail,
          priv.contactPhone,
          toNullableDateOnly(priv.exactDateOfBirth),
          priv.exactAddress,
          JSON.stringify(priv.familyDetailsPrivate ?? {}),
          priv.incomePrivate,
          priv.createdAt,
          priv.updatedAt,
        ]
      );
    }

    // 5. public.profile_preferences
    for (const pref of Object.values(store.profilePreferences)) {
      if (!validProfileIds.has(pref.profileId)) continue;
      const safeAgeMin =
        pref.ageMin !== null && pref.ageMin >= 18 ? pref.ageMin : null;
      const safeAgeMax =
        pref.ageMax !== null &&
        pref.ageMax >= 18 &&
        (safeAgeMin === null || pref.ageMax >= safeAgeMin)
          ? pref.ageMax
          : null;
      await client.query(
        `INSERT INTO public.profile_preferences (
           profile_id, age_min, age_max, preferred_countries, preferred_states,
           preferred_cities, marital_statuses, education_preferences,
           profession_preferences, religion_preferences, community_preferences,
           height_min_cm, height_max_cm, relocation_open,
           children_preference, other_preferences, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
         ON CONFLICT (profile_id) DO UPDATE SET
           age_min = EXCLUDED.age_min,
           age_max = EXCLUDED.age_max,
           preferred_countries = EXCLUDED.preferred_countries,
           preferred_states = EXCLUDED.preferred_states,
           preferred_cities = EXCLUDED.preferred_cities,
           marital_statuses = EXCLUDED.marital_statuses,
           education_preferences = EXCLUDED.education_preferences,
           profession_preferences = EXCLUDED.profession_preferences,
           religion_preferences = EXCLUDED.religion_preferences,
           community_preferences = EXCLUDED.community_preferences,
           height_min_cm = EXCLUDED.height_min_cm,
           height_max_cm = EXCLUDED.height_max_cm,
           relocation_open = EXCLUDED.relocation_open,
           children_preference = EXCLUDED.children_preference,
           other_preferences = EXCLUDED.other_preferences,
           updated_at = EXCLUDED.updated_at`,
        [
          pref.profileId,
          safeAgeMin,
          safeAgeMax,
          pref.preferredCountries ?? ["India"],
          pref.preferredStates ?? [],
          pref.preferredCities ?? [],
          pref.maritalStatuses ?? [],
          pref.educationPreferences ?? [],
          pref.professionPreferences ?? [],
          pref.religionPreferences ?? [],
          pref.communityPreferences ?? [],
          pref.heightMinCm,
          pref.heightMaxCm,
          pref.relocationOpen,
          pref.childrenPreference,
          pref.otherPreferences,
          pref.updatedAt,
        ]
      );
    }

    // 6. public.profile_photos
    for (const photo of Object.values(store.profilePhotos)) {
      if (!isUuid(photo.id) || !validProfileIds.has(photo.profileId)) continue;
      await client.query(
        `INSERT INTO public.profile_photos (
           id, profile_id, storage_path, blurred_storage_path,
           display_order, photo_status, visibility, is_primary, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (id) DO UPDATE SET
           blurred_storage_path = EXCLUDED.blurred_storage_path,
           display_order = EXCLUDED.display_order,
           photo_status = EXCLUDED.photo_status,
           visibility = EXCLUDED.visibility,
           is_primary = EXCLUDED.is_primary`,
        [
          photo.id,
          photo.profileId,
          photo.storagePath,
          photo.blurredStoragePath || null,
          photo.displayOrder,
          photo.photoStatus,
          photo.visibility,
          photo.isPrimary,
          photo.createdAt,
        ]
      );
    }

    // 7. public.family_delegations (only rows whose manager_user_id exists in user_accounts)
    // Sort chronologically so re-invitations after revocation overwrite cleanly on UNIQUE(profile_id, manager_user_id)
    const sortedDelegations = Object.values(store.familyDelegations).sort(
      (a, b) => Date.parse(a.invitedAt) - Date.parse(b.invitedAt)
    );
    for (const del of sortedDelegations) {
      if (
        !isUuid(del.id) ||
        !validProfileIds.has(del.profileId) ||
        !del.managerUserId ||
        !validUserIds.has(del.managerUserId)
      ) {
        continue;
      }
      await client.query(
        `INSERT INTO public.family_delegations (
           id, profile_id, manager_user_id, relationship, status,
           can_edit_basic_profile, can_manage_preferences, can_upload_photos,
           can_send_interests, can_approve_contact_sharing,
           invited_at, owner_approved_at, revoked_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (profile_id, manager_user_id) DO UPDATE SET
           id = EXCLUDED.id,
           relationship = EXCLUDED.relationship,
           status = EXCLUDED.status,
           can_edit_basic_profile = EXCLUDED.can_edit_basic_profile,
           can_manage_preferences = EXCLUDED.can_manage_preferences,
           can_upload_photos = EXCLUDED.can_upload_photos,
           can_send_interests = EXCLUDED.can_send_interests,
           can_approve_contact_sharing = EXCLUDED.can_approve_contact_sharing,
           invited_at = EXCLUDED.invited_at,
           owner_approved_at = EXCLUDED.owner_approved_at,
           revoked_at = EXCLUDED.revoked_at`,
        [
          del.id,
          del.profileId,
          del.managerUserId,
          del.relationship,
          del.status,
          del.permissions.canEditBasicProfile,
          del.permissions.canManagePreferences,
          del.permissions.canUploadPhotos,
          del.permissions.canSendInterests,
          del.permissions.canApproveContactSharing,
          del.invitedAt,
          del.ownerApprovedAt,
          del.revokedAt,
        ]
      );
    }

    // 8. public.consent_records
    for (const cr of store.consentRecords) {
      if (!isUuid(cr.id) || !validUserIds.has(cr.actorUserId)) continue;
      validConsentIds.add(cr.id);
      const profileId =
        cr.profileId && validProfileIds.has(cr.profileId) ? cr.profileId : null;
      await client.query(
        `INSERT INTO public.consent_records (
           id, actor_user_id, profile_id, purpose, consent_version,
           decision, scope, occurred_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8)
         ON CONFLICT (id) DO NOTHING`,
        [
          cr.id,
          cr.actorUserId,
          profileId,
          cr.purpose,
          cr.consentVersion,
          cr.decision,
          JSON.stringify(cr.scope ?? {}),
          cr.occurredAt,
        ]
      );
    }

    // 9. public.interests (sort chronologically so re-sent interests overwrite cleanly on UNIQUE(sender, recipient))
    const sortedInterests = Object.values(store.interests).sort(
      (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
    );
    for (const i of sortedInterests) {
      if (
        !isUuid(i.id) ||
        !validProfileIds.has(i.senderProfileId) ||
        !validProfileIds.has(i.recipientProfileId) ||
        i.senderProfileId === i.recipientProfileId
      ) {
        continue;
      }
      await client.query(
        `INSERT INTO public.interests (
           id, sender_profile_id, recipient_profile_id, status,
           message, expires_at, responded_at, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (sender_profile_id, recipient_profile_id) DO UPDATE SET
           id = EXCLUDED.id,
           status = EXCLUDED.status,
           message = EXCLUDED.message,
           expires_at = EXCLUDED.expires_at,
           responded_at = EXCLUDED.responded_at,
           created_at = EXCLUDED.created_at,
           updated_at = EXCLUDED.updated_at`,
        [
          i.id,
          i.senderProfileId,
          i.recipientProfileId,
          i.status,
          i.message,
          i.expiresAt,
          i.respondedAt,
          i.createdAt,
          i.updatedAt,
        ]
      );
    }

    // 10. public.contact_share_requests
    for (const csr of Object.values(store.contactShareRequests)) {
      if (
        !isUuid(csr.id) ||
        !validProfileIds.has(csr.requesterProfileId) ||
        !validProfileIds.has(csr.recipientProfileId) ||
        csr.requesterProfileId === csr.recipientProfileId
      ) {
        continue;
      }
      const decidedBy =
        csr.recipientDecidedBy && validUserIds.has(csr.recipientDecidedBy)
          ? csr.recipientDecidedBy
          : null;
      await client.query(
        `INSERT INTO public.contact_share_requests (
           id, requester_profile_id, recipient_profile_id, requested_fields,
           approved_fields, status, recipient_decided_by, consent_version,
           expires_at, decided_at, revoked_at, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (id) DO UPDATE SET
           approved_fields = EXCLUDED.approved_fields,
           status = EXCLUDED.status,
           recipient_decided_by = EXCLUDED.recipient_decided_by,
           decided_at = EXCLUDED.decided_at,
           revoked_at = EXCLUDED.revoked_at`,
        [
          csr.id,
          csr.requesterProfileId,
          csr.recipientProfileId,
          csr.requestedFields,
          csr.approvedFields,
          csr.status,
          decidedBy,
          csr.consentVersion,
          csr.expiresAt,
          csr.decidedAt,
          csr.revokedAt,
          csr.createdAt,
        ]
      );
    }

    // 11. public.blocks (delete stale/unblocked rows FIRST so re-blocking the same profile never violates UNIQUE)
    const validBlocks = Object.values(store.blocks).filter(
      (b) =>
        isUuid(b.id) &&
        validProfileIds.has(b.blockerProfileId) &&
        validProfileIds.has(b.blockedProfileId) &&
        b.blockerProfileId !== b.blockedProfileId
    );
    const activeBlockIds = validBlocks.map((b) => b.id);
    if (activeBlockIds.length === 0) {
      await client.query(`DELETE FROM public.blocks`);
    } else {
      await client.query(`DELETE FROM public.blocks WHERE NOT (id = ANY($1::uuid[]))`, [
        activeBlockIds,
      ]);
    }
    for (const b of validBlocks) {
      await client.query(
        `INSERT INTO public.blocks (
           id, blocker_profile_id, blocked_profile_id, reason_category, created_at
         ) VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (blocker_profile_id, blocked_profile_id) DO NOTHING`,
        [b.id, b.blockerProfileId, b.blockedProfileId, b.reasonCategory, b.createdAt]
      );
    }

    // 12. public.reports
    for (const r of Object.values(store.reports)) {
      if (!isUuid(r.id)) continue;
      const reporter = validProfileIds.has(r.reporterProfileId)
        ? r.reporterProfileId
        : null;
      const reported = validProfileIds.has(r.reportedProfileId)
        ? r.reportedProfileId
        : null;
      const assignedAdmin =
        r.assignedAdminUserId && validUserIds.has(r.assignedAdminUserId)
          ? r.assignedAdminUserId
          : null;
      await client.query(
        `INSERT INTO public.reports (
           id, reporter_profile_id, reported_profile_id, category, description,
           status, assigned_admin_user_id, resolution_note, created_at, resolved_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           assigned_admin_user_id = EXCLUDED.assigned_admin_user_id,
           resolution_note = EXCLUDED.resolution_note,
           resolved_at = EXCLUDED.resolved_at`,
        [
          r.id,
          reporter,
          reported,
          r.category,
          r.description,
          r.status,
          assignedAdmin,
          r.resolutionNote,
          r.createdAt,
          r.resolvedAt,
        ]
      );
    }

    // 13. public.orders
    for (const o of Object.values(store.orders)) {
      if (!isUuid(o.id) || !validUserIds.has(o.userId)) continue;
      const resolvedPlanId =
        planIdByCode.get(o.planCode) ?? (isUuid(o.planId) ? o.planId : null);
      validOrderIds.add(o.id);
      await client.query(
        `INSERT INTO public.orders (
           id, user_id, plan_id, order_type, amount_paise, tax_paise,
           currency, status, gateway_order_id, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           updated_at = EXCLUDED.updated_at`,
        [
          o.id,
          o.userId,
          resolvedPlanId,
          o.orderType,
          Math.max(0, Math.round(o.amountPaise)),
          Math.max(0, Math.round(o.taxPaise)),
          o.currency,
          o.status,
          o.gatewayOrderId || null,
          o.createdAt,
          o.updatedAt,
        ]
      );
    }

    // 14. public.payments (QA-07: handle UNIQUE(gateway_payment_id) cleanly)
    for (const pay of Object.values(store.payments)) {
      if (!isUuid(pay.id) || !validOrderIds.has(pay.orderId)) continue;
      if (pay.gatewayPaymentId) {
        await client.query(
          `INSERT INTO public.payments (
             id, order_id, gateway_name, gateway_payment_id,
             gateway_signature_verified, amount_paise, currency, status,
             failure_code, failure_description, paid_at, created_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           ON CONFLICT (gateway_payment_id) DO UPDATE SET
             gateway_signature_verified = EXCLUDED.gateway_signature_verified,
             status = EXCLUDED.status,
             failure_code = EXCLUDED.failure_code,
             failure_description = EXCLUDED.failure_description,
             paid_at = EXCLUDED.paid_at`,
          [
            pay.id,
            pay.orderId,
            pay.gatewayName,
            pay.gatewayPaymentId,
            pay.gatewaySignatureVerified,
            Math.max(0, Math.round(pay.amountPaise)),
            pay.currency,
            pay.status,
            pay.failureCode,
            pay.failureDescription,
            pay.paidAt,
            pay.createdAt,
          ]
        );
      } else {
        await client.query(
          `INSERT INTO public.payments (
             id, order_id, gateway_name, gateway_payment_id,
             gateway_signature_verified, amount_paise, currency, status,
             failure_code, failure_description, paid_at, created_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           ON CONFLICT (id) DO UPDATE SET
             gateway_signature_verified = EXCLUDED.gateway_signature_verified,
             status = EXCLUDED.status,
             failure_code = EXCLUDED.failure_code,
             failure_description = EXCLUDED.failure_description,
             paid_at = EXCLUDED.paid_at`,
          [
            pay.id,
            pay.orderId,
            pay.gatewayName,
            null,
            pay.gatewaySignatureVerified,
            Math.max(0, Math.round(pay.amountPaise)),
            pay.currency,
            pay.status,
            pay.failureCode,
            pay.failureDescription,
            pay.paidAt,
            pay.createdAt,
          ]
        );
      }
    }

    // 15. public.subscriptions
    for (const sub of Object.values(store.subscriptions)) {
      const resolvedPlanId =
        planIdByCode.get(sub.planCode) ?? (isUuid(sub.planId) ? sub.planId : null);
      if (!isUuid(sub.id) || !validUserIds.has(sub.userId) || !resolvedPlanId) continue;
      const orderId = validOrderIds.has(sub.orderId) ? sub.orderId : null;
      await client.query(
        `INSERT INTO public.subscriptions (
           id, user_id, plan_id, order_id, status, starts_at, ends_at,
           entitlements_snapshot, auto_renew, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           starts_at = EXCLUDED.starts_at,
           ends_at = EXCLUDED.ends_at,
           entitlements_snapshot = EXCLUDED.entitlements_snapshot,
           auto_renew = EXCLUDED.auto_renew`,
        [
          sub.id,
          sub.userId,
          resolvedPlanId,
          orderId,
          sub.status,
          sub.startsAt,
          sub.endsAt,
          JSON.stringify(sub.entitlementsSnapshot ?? {}),
          sub.autoRenew,
          sub.createdAt,
        ]
      );
    }

    // 16. public.matchmaker_cases & notes
    for (const c of Object.values(store.matchmakerCases)) {
      if (!isUuid(c.id) || !validProfileIds.has(c.customerProfileId)) continue;
      validCaseIds.add(c.id);
      const assignee =
        c.assignedMatchmakerUserId && validUserIds.has(c.assignedMatchmakerUserId)
          ? c.assignedMatchmakerUserId
          : null;
      const orderId = c.orderId && validOrderIds.has(c.orderId) ? c.orderId : null;
      await client.query(
        `INSERT INTO public.matchmaker_cases (
           id, customer_profile_id, assigned_matchmaker_user_id, order_id,
           service_scope, status, starts_at, ends_at, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id) DO UPDATE SET
           assigned_matchmaker_user_id = EXCLUDED.assigned_matchmaker_user_id,
           service_scope = EXCLUDED.service_scope,
           status = EXCLUDED.status,
           starts_at = EXCLUDED.starts_at,
           ends_at = EXCLUDED.ends_at,
           updated_at = EXCLUDED.updated_at`,
        [
          c.id,
          c.customerProfileId,
          assignee,
          orderId,
          c.serviceScope,
          c.status,
          c.startsAt,
          c.endsAt,
          c.createdAt,
          c.updatedAt,
        ]
      );

      // Sync curated matchmaker picks into public.recommendations
      for (const suggestedProfileId of c.curatedProfileIds ?? []) {
        if (
          validProfileIds.has(suggestedProfileId) &&
          suggestedProfileId !== c.customerProfileId
        ) {
          await client.query(
            `INSERT INTO public.recommendations (
               source_profile_id, suggested_profile_id, score, explanation, status
             ) VALUES ($1,$2,$3,$4::jsonb,'suggested')
             ON CONFLICT (source_profile_id, suggested_profile_id) DO NOTHING`,
            [
              c.customerProfileId,
              suggestedProfileId,
              95.0,
              JSON.stringify({ source: "matchmaker_curated", caseId: c.id }),
            ]
          );
        }
      }
    }

    for (const note of Object.values(store.matchmakerCaseNotes)) {
      if (
        !isUuid(note.id) ||
        !validCaseIds.has(note.caseId) ||
        !validUserIds.has(note.authorUserId)
      ) {
        continue;
      }
      await client.query(
        `INSERT INTO public.matchmaker_case_notes (
           id, case_id, author_user_id, note, visibility, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (id) DO NOTHING`,
        [
          note.id,
          note.caseId,
          note.authorUserId,
          note.note,
          note.visibility,
          note.createdAt,
        ]
      );
    }

    // 17. public.notifications
    for (const n of store.notifications) {
      if (!isUuid(n.id) || !validUserIds.has(n.userId)) continue;
      await client.query(
        `INSERT INTO public.notifications (
           id, user_id, notification_type, channel, safe_payload,
           status, created_at, sent_at, read_at
         ) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           sent_at = EXCLUDED.sent_at,
           read_at = EXCLUDED.read_at`,
        [
          n.id,
          n.userId,
          n.notificationType,
          n.channel,
          JSON.stringify(n.safePayload ?? {}),
          n.status,
          n.createdAt,
          n.sentAt,
          n.readAt,
        ]
      );
    }

    // 18. public.support_tickets
    for (const t of Object.values(store.supportTickets)) {
      if (!isUuid(t.id)) continue;
      const uid = validUserIds.has(t.userId) ? t.userId : null;
      const agent =
        t.assignedAgentUserId && validUserIds.has(t.assignedAgentUserId)
          ? t.assignedAgentUserId
          : null;
      await client.query(
        `INSERT INTO public.support_tickets (
           id, user_id, category, subject, description, priority,
           status, assigned_agent_user_id, created_at, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id) DO UPDATE SET
           priority = EXCLUDED.priority,
           status = EXCLUDED.status,
           assigned_agent_user_id = EXCLUDED.assigned_agent_user_id,
           updated_at = EXCLUDED.updated_at`,
        [
          t.id,
          uid,
          t.category,
          t.subject,
          t.description,
          t.priority,
          t.status,
          agent,
          t.createdAt,
          t.updatedAt,
        ]
      );
    }

    // 19. public.audit_logs
    for (const a of store.auditLogs) {
      if (!isUuid(a.id)) continue;
      const actor =
        a.actorUserId && validUserIds.has(a.actorUserId) ? a.actorUserId : null;
      const targetUuid = isUuid(a.targetId) ? a.targetId : null;
      const metadata =
        a.targetId && !targetUuid
          ? { ...(a.metadata ?? {}), rawTargetId: a.targetId }
          : a.metadata ?? {};
      await client.query(
        `INSERT INTO public.audit_logs (
           id, actor_user_id, action, target_type, target_id,
           reason, metadata, ip_hash, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9)
         ON CONFLICT (id) DO NOTHING`,
        [
          a.id,
          actor,
          a.action,
          a.targetType,
          targetUuid,
          a.reason,
          JSON.stringify(metadata),
          a.ipHash,
          a.createdAt,
        ]
      );
    }

    // 20. public.cms_pages
    for (const page of Object.values(store.cmsPages)) {
      const updatedBy =
        page.updatedBy && validUserIds.has(page.updatedBy) ? page.updatedBy : null;
      const res = await client.query<{ id: string }>(
        `INSERT INTO public.cms_pages (
           id, slug, title, content, is_published, updated_by, updated_at
         ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           content = EXCLUDED.content,
           is_published = EXCLUDED.is_published,
           updated_by = EXCLUDED.updated_by,
           updated_at = EXCLUDED.updated_at
         RETURNING id`,
        [
          isUuid(page.id) ? page.id : crypto.randomUUID(),
          page.slug,
          page.title,
          JSON.stringify({ summary: page.summary, bodyMarkdown: page.bodyMarkdown }),
          page.isPublished,
          updatedBy,
          page.updatedAt,
        ]
      );
      page.id = res.rows[0].id;
    }

    // 21. public.testimonials
    for (const t of Object.values(store.testimonials)) {
      if (!isUuid(t.id)) continue;
      const consentId =
        t.publicationConsentRecordId &&
        validConsentIds.has(t.publicationConsentRecordId)
          ? t.publicationConsentRecordId
          : null;
      await client.query(
        `INSERT INTO public.testimonials (
           id, display_name, story, publication_consent_record_id,
           is_approved, is_published, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           story = EXCLUDED.story,
           publication_consent_record_id = EXCLUDED.publication_consent_record_id,
           is_approved = EXCLUDED.is_approved,
           is_published = EXCLUDED.is_published`,
        [
          t.id,
          t.displayName,
          t.story,
          consentId,
          t.isApproved,
          t.isPublished,
          t.createdAt,
        ]
      );
    }

    // 22. public.webhook_events
    for (const w of Object.values(store.webhookEvents)) {
      const wid = isUuid(w.id) ? w.id : crypto.randomUUID();
      await client.query(
        `INSERT INTO public.webhook_events (
           id, provider, provider_event_id, event_type,
           processing_status, received_at, processed_at, error_summary
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (provider, provider_event_id) DO UPDATE SET
           processing_status = EXCLUDED.processing_status,
           processed_at = EXCLUDED.processed_at,
           error_summary = EXCLUDED.error_summary`,
        [
          wid,
          w.provider,
          w.providerEventId,
          w.eventType,
          w.processingStatus,
          w.receivedAt,
          w.processedAt,
          w.errorSummary,
        ]
      );
    }

    // 23. public.account_deletion_requests
    for (const d of Object.values(store.accountDeletionRequests)) {
      if (!isUuid(d.id) || !validUserIds.has(d.userId)) continue;
      await client.query(
        `INSERT INTO public.account_deletion_requests (
           id, user_id, reason, status, requested_at, completed_at, resolution_note
         ) VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           completed_at = EXCLUDED.completed_at,
           resolution_note = EXCLUDED.resolution_note`,
        [
          d.id,
          d.userId,
          d.reason,
          d.status,
          d.requestedAt,
          d.completedAt,
          d.resolutionNote,
        ]
      );
    }

    // 23b. Optional public.user_roles sync (QA-16: when Supabase migration schema table exists)
    const hasUserRolesRes = await client.query<{ exists: boolean }>(
      `SELECT to_regclass('public.user_roles') IS NOT NULL AS exists`
    );
    if (hasUserRolesRes.rows[0]?.exists) {
      for (const [uid, roles] of Object.entries(store.userRoles)) {
        if (!validUserIds.has(uid)) continue;
        for (const roleCode of roles) {
          await client.query(
            `INSERT INTO public.user_roles (user_id, role_code)
             VALUES ($1, $2)
             ON CONFLICT (user_id, role_code) DO UPDATE SET revoked_at = NULL`,
            [uid, roleCode]
          );
        }
      }
    }

    // 24. Companion runtime auth/session state
    const supplemental = extractSupplementalState(store);
    await client.query(
      `INSERT INTO public.app_runtime_state (state_key, payload, updated_at)
       VALUES ('saanjh_runtime_v1', $1::jsonb, NOW())
       ON CONFLICT (state_key) DO UPDATE SET
         payload = EXCLUDED.payload,
         updated_at = NOW()`,
      [JSON.stringify(supplemental)]
    );

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
