import crypto from "node:crypto";
import { z } from "zod";
import type {
  ConsentRecord,
  ContactShareRequestRecord,
  PhotoRevealGrantRecord,
  ProfilePrivateRecord,
} from "@/types/database";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { canManagerPerformProfileAction } from "@/services/auth/auth-service";
import { getEffectiveEntitlements } from "@/services/commerce/commerce-service";
import { isBlockedBetween } from "@/services/discovery/discovery-service";
import { getStore, persistStore } from "@/services/persistence/dev-store";

const CONTACT_FIELD_ENUM = z.enum([
  "contact_phone",
  "contact_email",
  "exact_address",
  "family_details_private",
]);

export const createContactRequestSchema = z
  .object({
    recipientProfileId: z.string().uuid("Invalid recipient profile ID."),
    requestedFields: z
      .array(CONTACT_FIELD_ENUM)
      .min(1, "Select at least one exact contact field to request.")
      .max(4),
  })
  .strict();

export const decideContactRequestSchema = z
  .object({
    action: z.enum(["approve", "decline", "revoke"]),
    approvedFields: z.array(CONTACT_FIELD_ENUM).optional(),
  })
  .strict();

export const photoRevealSchema = z
  .object({
    viewerProfileId: z.string().uuid("Invalid viewer profile ID."),
    action: z.enum(["grant", "revoke"]),
  })
  .strict();

export interface ReleasedContactFields {
  contact_phone?: string;
  contact_email?: string;
  exact_address?: string;
  family_details_private?: ProfilePrivateRecord["familyDetailsPrivate"];
}

function appendAudit(
  actorUserId: string,
  action: string,
  targetType: string,
  targetId: string,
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

function appendConsent(
  actorUserId: string,
  profileId: string,
  purpose: string,
  decision: ConsentRecord["decision"],
  scope: Record<string, unknown>
): void {
  const store = getStore();
  store.consentRecords.push({
    id: crypto.randomUUID(),
    actorUserId,
    profileId,
    purpose,
    consentVersion: "1.0",
    decision,
    scope,
    occurredAt: new Date().toISOString(),
  });
}

function hasMutualAcceptedInterest(profileAId: string, profileBId: string): boolean {
  const store = getStore();
  return Object.values(store.interests).some(
    (i) =>
      i.status === "accepted" &&
      ((i.senderProfileId === profileAId && i.recipientProfileId === profileBId) ||
        (i.senderProfileId === profileBId && i.recipientProfileId === profileAId))
  );
}

function expireOverdueContactRequests(nowMs: number = Date.now()): void {
  const store = getStore();
  let mutated = false;
  for (const req of Object.values(store.contactShareRequests)) {
    if (req.status === "pending" && Date.parse(req.expiresAt) <= nowMs) {
      req.status = "expired";
      mutated = true;
    }
  }
  if (mutated) {
    persistStore(store);
  }
}

export function requestContactShare(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): ContactShareRequestRecord {
  const parsed = createContactRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid contact-sharing request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  expireOverdueContactRequests(nowMs);
  const store = getStore();
  const actor = store.userAccounts[actorUserId];
  if (!actor || actor.accountStatus !== "active") {
    throw new AppServiceError(
      "Verify your account before requesting contact exchange.",
      403,
      "ACCOUNT_NOT_VERIFIED"
    );
  }

  const requesterProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === actorUserId
  );
  if (
    !requesterProfile ||
    requesterProfile.profileStatus === "suspended" ||
    requesterProfile.profileStatus === "deletion_requested" ||
    requesterProfile.profileStatus === "deleted"
  ) {
    throw new AppServiceError(
      "Your profile must remain active before requesting contact exchange.",
      403,
      "PROFILE_INELIGIBLE"
    );
  }

  const { recipientProfileId } = parsed.data;
  const requestedFields = Array.from(new Set(parsed.data.requestedFields));

  if (requesterProfile.id === recipientProfileId) {
    throw new AppServiceError(
      "Cannot request contact sharing with your own profile.",
      400,
      "INVALID_REQUEST"
    );
  }

  const recipientProfile = store.profiles[recipientProfileId];
  if (
    !recipientProfile ||
    recipientProfile.profileStatus !== "published" ||
    !recipientProfile.discoverable
  ) {
    throw new AppServiceError(
      "Recipient profile is not available.",
      404,
      "PROFILE_NOT_AVAILABLE"
    );
  }

  if (isBlockedBetween(requesterProfile.id, recipientProfileId)) {
    throw new AppServiceError(
      "Cannot request contact sharing because a block exists.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  if (!hasMutualAcceptedInterest(requesterProfile.id, recipientProfileId)) {
    throw new AppServiceError(
      "Mutual accepted interest is required before submitting a contact-sharing request.",
      403,
      "MUTUAL_INTEREST_REQUIRED"
    );
  }

  // QA-25: Prevent duplicate active/pending contact requests to the same recipient
  const duplicateActive = Object.values(store.contactShareRequests).find(
    (r) =>
      r.requesterProfileId === requesterProfile.id &&
      r.recipientProfileId === recipientProfileId &&
      (r.status === "pending" ||
        r.status === "approved" ||
        r.status === "partially_approved")
  );
  if (duplicateActive) {
    throw new AppServiceError(
      "An active or pending contact-sharing request already exists for this member.",
      409,
      "CONTACT_REQUEST_ALREADY_EXISTS"
    );
  }

  // Enforce effective subscription plan contact-request allowance
  const entitlements = getEffectiveEntitlements(actorUserId, nowMs);
  const contactLimit = entitlements.features.contactRequestLimit;
  const activeSentContactReqs = Object.values(store.contactShareRequests).filter(
    (r) =>
      r.requesterProfileId === requesterProfile.id &&
      (r.status === "pending" ||
        r.status === "approved" ||
        r.status === "partially_approved")
  ).length;
  if (activeSentContactReqs >= contactLimit) {
    throw new AppServiceError(
      `You have reached your ${entitlements.planName} contact-sharing request limit (${contactLimit}). Upgrade your plan in Billing for higher allowances.`,
      403,
      "CONTACT_REQUEST_LIMIT_REACHED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + 14 * 24 * 60 * 60 * 1000).toISOString();

  const record: ContactShareRequestRecord = {
    id: crypto.randomUUID(),
    requesterProfileId: requesterProfile.id,
    recipientProfileId,
    requestedFields,
    approvedFields: [],
    status: "pending",
    requesterConsentedAt: nowIso,
    recipientDecidedBy: null,
    consentVersion: "1.0",
    expiresAt,
    decidedAt: null,
    revokedAt: null,
    createdAt: nowIso,
  };

  store.contactShareRequests[record.id] = record;
  appendConsent(
    actorUserId,
    requesterProfile.id,
    "contact_share_requested",
    "granted",
    { requestId: record.id, recipientProfileId, requestedFields }
  );

  // Privacy-safe notification (zero private fields)
  store.notifications.push({
    id: crypto.randomUUID(),
    userId: recipientProfile.ownerUserId,
    notificationType: "contact_share_requested",
    channel: "in_app",
    safePayload: {
      title: "Contact-Sharing Request Received",
      body: "A mutually matched member requested specific contact details. Review and choose exact fields on SAANJH.",
      actionPath: "/consent",
      relatedEntityId: record.id,
    },
    status: "delivered",
    createdAt: nowIso,
    sentAt: nowIso,
    readAt: null,
  });

  appendAudit(
    actorUserId,
    "contact_share.requested",
    "contact_share_requests",
    record.id,
    { requestedFields },
    ip
  );
  persistStore(store);
  return record;
}

export function decideContactShareRequest(
  actorUserId: string,
  requestId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): ContactShareRequestRecord {
  const parsed = decideContactRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid decision payload.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const req = store.contactShareRequests[requestId];
  if (!req) {
    throw new AppServiceError(
      "Contact-sharing request not found.",
      404,
      "NOT_FOUND"
    );
  }

  const recipientProfile = store.profiles[req.recipientProfileId];
  const requesterProfile = store.profiles[req.requesterProfileId];
  if (!recipientProfile || !requesterProfile) {
    throw new AppServiceError("Associated profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const isRecipientOwner = recipientProfile.ownerUserId === actorUserId;
  const isRequesterOwner = requesterProfile.ownerUserId === actorUserId;
  const isDelegatedContactManager = canManagerPerformProfileAction(
    actorUserId,
    recipientProfile.id,
    "canApproveContactSharing"
  );

  const { action } = parsed.data;
  const nowIso = new Date(nowMs).toISOString();

  if (action === "revoke") {
    if (!isRecipientOwner && !isRequesterOwner) {
      throw new AppServiceError(
        "Only the involved adult profile owners can revoke contact-sharing consent.",
        403,
        "FORBIDDEN"
      );
    }
    // QA-25: Prevent re-revoking already declined, expired, or revoked requests
    if (
      req.status !== "pending" &&
      req.status !== "approved" &&
      req.status !== "partially_approved"
    ) {
      throw new AppServiceError(
        `Cannot revoke a contact request that is already '${req.status}'.`,
        400,
        "INVALID_STATE"
      );
    }
    req.status = "revoked";
    req.approvedFields = [];
    req.revokedAt = nowIso;

    appendConsent(
      actorUserId,
      isRecipientOwner ? recipientProfile.id : requesterProfile.id,
      "contact_share_revoked",
      "withdrawn",
      { requestId: req.id }
    );
    appendAudit(
      actorUserId,
      "contact_share.revoked",
      "contact_share_requests",
      req.id,
      {},
      ip
    );
    persistStore(store);
    return req;
  }

  // Approve or decline requires recipient adult owner OR manager with explicit contact-sharing delegation
  if (!isRecipientOwner && !isDelegatedContactManager) {
    throw new AppServiceError(
      "Only the recipient adult owner (or a family manager explicitly delegated contact-sharing authority) can approve or decline.",
      403,
      "CONTACT_APPROVAL_FORBIDDEN"
    );
  }

  if (isBlockedBetween(req.requesterProfileId, req.recipientProfileId)) {
    throw new AppServiceError(
      "Cannot approve contact sharing while a block exists.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  if (Date.parse(req.expiresAt) <= nowMs) {
    req.status = "expired";
    persistStore(store);
    throw new AppServiceError(
      "Contact-sharing request has expired.",
      400,
      "REQUEST_EXPIRED"
    );
  }

  if (req.status !== "pending") {
    throw new AppServiceError(
      `Cannot ${action} a contact request with status '${req.status}'.`,
      400,
      "INVALID_STATE"
    );
  }

  if (action === "decline") {
    req.status = "declined";
    req.approvedFields = [];
    req.recipientDecidedBy = actorUserId;
    req.decidedAt = nowIso;

    appendConsent(
      actorUserId,
      recipientProfile.id,
      "contact_share_declined",
      "denied",
      { requestId: req.id }
    );
  } else {
    const requestedSet = new Set(req.requestedFields);
    const chosen = Array.from(new Set(parsed.data.approvedFields ?? []));
    if (chosen.length === 0) {
      throw new AppServiceError(
        "Select at least one exact field to approve, or choose Decline.",
        400,
        "NO_APPROVED_FIELDS"
      );
    }

    // Strict subset check: cannot approve fields that were not requested
    for (const field of chosen) {
      if (!requestedSet.has(field)) {
        throw new AppServiceError(
          `Field '${field}' was not part of the original contact request.`,
          400,
          "INVALID_APPROVED_FIELD"
        );
      }
    }

    req.approvedFields = chosen;
    req.status =
      chosen.length === req.requestedFields.length
        ? "approved"
        : "partially_approved";
    req.recipientDecidedBy = actorUserId;
    req.decidedAt = nowIso;

    appendConsent(
      actorUserId,
      recipientProfile.id,
      "contact_share_approved",
      "granted",
      {
        requestId: req.id,
        approvedFields: chosen,
        byDelegatedManager: !isRecipientOwner,
      }
    );

    // Safe notification — NEVER includes the actual phone/email in the alert!
    store.notifications.push({
      id: crypto.randomUUID(),
      userId: requesterProfile.ownerUserId,
      notificationType: "contact_share_approved",
      channel: "in_app",
      safePayload: {
        title: "Contact-Sharing Request Updated",
        body: "Your contact-sharing request was approved for specific fields. Sign in to SAANJH Consent Centre to view.",
        actionPath: "/consent",
        relatedEntityId: req.id,
      },
      status: "delivered",
      createdAt: nowIso,
      sentAt: nowIso,
      readAt: null,
    });
  }

  appendAudit(
    actorUserId,
    `contact_share.${action}`,
    "contact_share_requests",
    req.id,
    { status: req.status, approvedFields: req.approvedFields },
    ip
  );
  persistStore(store);
  return req;
}

/**
 * Authoritative server-side release of ONLY the exact mutually approved contact fields.
 * Verifies mutual approval, active non-revoked consent, eligible profiles, and zero blocks.
 */
export function getReleasedContactFields(
  viewerUserId: string,
  requestId: string
): {
  request: ContactShareRequestRecord;
  releasedFields: ReleasedContactFields;
} {
  const store = getStore();
  const req = store.contactShareRequests[requestId];
  if (!req) {
    throw new AppServiceError("Contact request not found.", 404, "NOT_FOUND");
  }

  const requesterProfile = store.profiles[req.requesterProfileId];
  const recipientProfile = store.profiles[req.recipientProfileId];
  if (!requesterProfile || !recipientProfile) {
    throw new AppServiceError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const isParty =
    requesterProfile.ownerUserId === viewerUserId ||
    recipientProfile.ownerUserId === viewerUserId;
  if (!isParty) {
    throw new AppServiceError(
      "You are not authorized to access this contact exchange.",
      403,
      "FORBIDDEN"
    );
  }

  if (
    req.revokedAt !== null ||
    (req.status !== "approved" && req.status !== "partially_approved")
  ) {
    throw new AppServiceError(
      "Contact details are not accessible because mutual consent is not active or was revoked.",
      403,
      "CONSENT_NOT_ACTIVE"
    );
  }

  if (isBlockedBetween(req.requesterProfileId, req.recipientProfileId)) {
    throw new AppServiceError(
      "Contact access is blocked because a block exists between these profiles.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  const recipientOwner = store.userAccounts[recipientProfile.ownerUserId];
  const requesterOwner = store.userAccounts[requesterProfile.ownerUserId];
  const ineligibleStatuses = new Set([
    "deleted",
    "suspended",
    "deletion_requested",
  ]);
  if (
    recipientOwner?.accountStatus !== "active" ||
    requesterOwner?.accountStatus !== "active" ||
    ineligibleStatuses.has(recipientProfile.profileStatus) ||
    ineligibleStatuses.has(requesterProfile.profileStatus)
  ) {
    throw new AppServiceError(
      "Both profiles must remain eligible to access released contact fields.",
      403,
      "PROFILE_INELIGIBLE"
    );
  }

  const priv = store.profilePrivate[recipientProfile.id];
  const releasedFields: ReleasedContactFields = {};

  if (priv) {
    for (const field of req.approvedFields) {
      if (field === "contact_phone") {
        releasedFields.contact_phone = priv.contactPhone;
      } else if (field === "contact_email") {
        releasedFields.contact_email = priv.contactEmail;
      } else if (field === "exact_address") {
        releasedFields.exact_address = priv.exactAddress;
      } else if (field === "family_details_private") {
        releasedFields.family_details_private = priv.familyDetailsPrivate;
      }
    }
  }

  return { request: req, releasedFields };
}

export function managePhotoRevealConsent(
  ownerUserId: string,
  rawInput: unknown,
  ip?: string | null
): PhotoRevealGrantRecord {
  const parsed = photoRevealSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid photo consent payload.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const ownerProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === ownerUserId
  );
  if (!ownerProfile) {
    throw new AppServiceError("Owner profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const { viewerProfileId, action } = parsed.data;
  if (ownerProfile.id === viewerProfileId) {
    throw new AppServiceError("Invalid viewer profile.", 400, "INVALID_REQUEST");
  }
  if (action === "grant" && isBlockedBetween(ownerProfile.id, viewerProfileId)) {
    throw new AppServiceError(
      "Cannot grant photo reveal to a blocked profile.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  const nowIso = new Date().toISOString();
  const existing = Object.values(store.photoRevealGrants).find(
    (g) =>
      g.ownerProfileId === ownerProfile.id &&
      g.viewerProfileId === viewerProfileId
  );

  let grant: PhotoRevealGrantRecord;
  if (existing) {
    existing.status = action === "grant" ? "active" : "revoked";
    existing.revokedAt = action === "revoke" ? nowIso : null;
    if (action === "grant") existing.grantedAt = nowIso;
    grant = existing;
  } else {
    const id = crypto.randomUUID();
    grant = {
      id,
      ownerProfileId: ownerProfile.id,
      viewerProfileId,
      status: action === "grant" ? "active" : "revoked",
      grantedAt: nowIso,
      revokedAt: action === "revoke" ? nowIso : null,
    };
    store.photoRevealGrants[id] = grant;
  }

  appendConsent(
    ownerUserId,
    ownerProfile.id,
    action === "grant" ? "photo_reveal_granted" : "photo_reveal_revoked",
    action === "grant" ? "granted" : "withdrawn",
    { viewerProfileId }
  );
  appendAudit(
    ownerUserId,
    `photo_consent.${action}`,
    "photo_reveal_grants",
    grant.id,
    { viewerProfileId },
    ip
  );
  persistStore(store);
  return grant;
}

export function hasAuthorizedPhotoReveal(
  ownerProfileId: string,
  viewerProfileId: string,
  photoVisibility: "hidden" | "blurred" | "after_mutual_interest" | "by_owner_approval"
): boolean {
  if (isBlockedBetween(ownerProfileId, viewerProfileId)) {
    return false;
  }
  if (photoVisibility === "hidden") {
    return false;
  }

  const store = getStore();
  const explicitGrant = Object.values(store.photoRevealGrants).some(
    (g) =>
      g.ownerProfileId === ownerProfileId &&
      g.viewerProfileId === viewerProfileId &&
      g.status === "active" &&
      g.revokedAt === null
  );
  if (explicitGrant) {
    return true;
  }

  if (photoVisibility === "after_mutual_interest") {
    return hasMutualAcceptedInterest(ownerProfileId, viewerProfileId);
  }

  return false;
}

export function getConsentDashboard(userId: string): {
  sentRequests: Array<{
    request: ContactShareRequestRecord;
    counterpartyName: string;
    releasedFields: ReleasedContactFields | null;
  }>;
  receivedRequests: Array<{
    request: ContactShareRequestRecord;
    counterpartyName: string;
  }>;
  photoGrants: Array<{
    grant: PhotoRevealGrantRecord;
    viewerDisplayName: string;
  }>;
  consentLedger: ConsentRecord[];
} {
  expireOverdueContactRequests();
  const store = getStore();
  const myProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === userId
  );

  // QA-25: Include profiles where this user has explicit active contact-sharing delegation
  const delegatedRecipientProfileIds = new Set<string>(
    Object.values(store.familyDelegations)
      .filter(
        (d) =>
          d.managerUserId === userId &&
          d.status === "active" &&
          d.revokedAt === null &&
          d.permissions.canApproveContactSharing === true
      )
      .map((d) => d.profileId)
  );

  const sentRequests: Array<{
    request: ContactShareRequestRecord;
    counterpartyName: string;
    releasedFields: ReleasedContactFields | null;
  }> = [];
  const receivedRequests: Array<{
    request: ContactShareRequestRecord;
    counterpartyName: string;
  }> = [];

  for (const req of Object.values(store.contactShareRequests)) {
    if (myProfile && req.requesterProfileId === myProfile.id) {
      const other = store.profiles[req.recipientProfileId];
      let releasedFields: ReleasedContactFields | null = null;
      if (
        (req.status === "approved" || req.status === "partially_approved") &&
        !req.revokedAt &&
        !isBlockedBetween(req.requesterProfileId, req.recipientProfileId)
      ) {
        try {
          releasedFields = getReleasedContactFields(userId, req.id).releasedFields;
        } catch {
          // QA-12: One ineligible/suspended counterparty must never crash the whole Consent Centre
          releasedFields = null;
        }
      }
      sentRequests.push({
        request: req,
        counterpartyName: other?.displayName ?? "SAANJH Member",
        releasedFields,
      });
    } else if (
      (myProfile && req.recipientProfileId === myProfile.id) ||
      delegatedRecipientProfileIds.has(req.recipientProfileId)
    ) {
      const other = store.profiles[req.requesterProfileId];
      receivedRequests.push({
        request: req,
        counterpartyName: other?.displayName ?? "SAANJH Member",
      });
    }
  }

  const photoGrants = myProfile
    ? Object.values(store.photoRevealGrants)
        .filter((g) => g.ownerProfileId === myProfile.id)
        .map((grant) => ({
          grant,
          viewerDisplayName:
            store.profiles[grant.viewerProfileId]?.displayName ?? "Member",
        }))
    : [];

  const consentLedger = store.consentRecords
    .filter((c) => c.actorUserId === userId)
    .slice()
    .reverse();

  return {
    sentRequests,
    receivedRequests,
    photoGrants,
    consentLedger,
  };
}
