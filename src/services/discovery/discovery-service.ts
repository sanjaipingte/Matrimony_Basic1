import crypto from "node:crypto";
import type {
  BlockRecord,
  InterestRecord,
  NotificationRecord,
  ProfileDraftRecord,
  ReportRecord,
} from "@/types/database";
import { calculateAgeYears } from "@/lib/validation/auth";
import {
  blockProfileSchema,
  discoveryFilterSchema,
  reportProfileSchema,
  respondInterestSchema,
  sendInterestSchema,
  shortlistToggleSchema,
} from "@/lib/validation/discovery";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { canManagerPerformProfileAction } from "@/services/auth/auth-service";
import { getEffectiveEntitlements } from "@/services/commerce/commerce-service";
import {
  buildLimitedDiscoverableProfile,
  type LimitedDiscoverableProfile,
} from "@/services/profiles/profile-service";
import { getStore, persistStore } from "@/services/persistence/dev-store";

export const INTEREST_RULES = {
  expiryDays: 30,
  basicActiveSentLimit: 10,
} as const;

export interface DiscoveryResultItem {
  profile: LimitedDiscoverableProfile;
  isShortlisted: boolean;
  interestRelation: {
    interestId: string;
    direction: "sent" | "received";
    status: InterestRecord["status"];
  } | null;
}

export interface RecommendationItem extends DiscoveryResultItem {
  score: number;
  matchReasons: string[];
}

export interface EnrichedInterestItem {
  interest: InterestRecord;
  direction: "sent" | "received";
  counterparty: LimitedDiscoverableProfile | null;
  contactDisclosureNotice: string;
}

export function isBlockedBetween(profileAId: string, profileBId: string): boolean {
  const store = getStore();
  return Object.values(store.blocks).some(
    (b) =>
      (b.blockerProfileId === profileAId && b.blockedProfileId === profileBId) ||
      (b.blockerProfileId === profileBId && b.blockedProfileId === profileAId)
  );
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

function emitSafeNotification(params: {
  userId: string;
  notificationType: string;
  title: string;
  body: string;
  actionPath?: string;
  relatedEntityId?: string;
}): NotificationRecord {
  const store = getStore();
  const nowIso = new Date().toISOString();
  const record: NotificationRecord = {
    id: crypto.randomUUID(),
    userId: params.userId,
    notificationType: params.notificationType,
    channel: "in_app",
    safePayload: {
      title: params.title,
      body: params.body,
      actionPath: params.actionPath,
      relatedEntityId: params.relatedEntityId,
    },
    status: "delivered",
    createdAt: nowIso,
    sentAt: nowIso,
    readAt: null,
  };
  store.notifications.push(record);
  return record;
}

function requireActiveMemberWithProfile(
  actorUserId: string,
  sourceProfileId?: string,
  requireInterestDelegation: boolean = false
): {
  profile: ProfileDraftRecord;
  isOwner: boolean;
} {
  const store = getStore();
  const actor = store.userAccounts[actorUserId];
  if (
    !actor ||
    actor.accountStatus !== "active" ||
    (!actor.emailVerified && !actor.phoneVerified)
  ) {
    throw new AppServiceError(
      "Verify your email or phone channel via OTP before using discovery or interests.",
      403,
      "ACCOUNT_NOT_VERIFIED"
    );
  }

  let profile: ProfileDraftRecord | undefined;
  if (sourceProfileId) {
    profile = store.profiles[sourceProfileId];
  } else {
    profile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === actorUserId
    );
  }

  if (!profile) {
    throw new AppServiceError(
      "Create your adult profile first to explore matches.",
      404,
      "PROFILE_NOT_FOUND"
    );
  }

  // QA-03: Suspended, deletion-requested, or deleted profiles cannot participate in discovery or interests
  if (
    profile.profileStatus === "suspended" ||
    profile.profileStatus === "deletion_requested" ||
    profile.profileStatus === "deleted"
  ) {
    throw new AppServiceError(
      "Discovery and interest actions are unavailable while your profile is suspended or scheduled for deletion.",
      403,
      "PROFILE_INELIGIBLE"
    );
  }

  const isOwner = profile.ownerUserId === actorUserId;
  if (!isOwner) {
    if (
      requireInterestDelegation &&
      !canManagerPerformProfileAction(actorUserId, profile.id, "canSendInterests")
    ) {
      throw new AppServiceError(
        "Family manager does not have active adult-approved permission to send or respond to interests.",
        403,
        "DELEGATION_INTEREST_PERMISSION_DENIED"
      );
    }
    if (!requireInterestDelegation) {
      const hasAnyActive = Object.values(store.familyDelegations).some(
        (d) =>
          d.profileId === profile.id &&
          d.managerUserId === actorUserId &&
          d.status === "active" &&
          d.revokedAt === null
      );
      if (!hasAnyActive) {
        throw new AppServiceError("Not authorized for this profile.", 403, "FORBIDDEN");
      }
    }
  }

  return { profile, isOwner };
}

function expireOverdueInterests(nowMs: number = Date.now()): void {
  const store = getStore();
  let changed = false;
  for (const interest of Object.values(store.interests)) {
    if (interest.status === "pending" && Date.parse(interest.expiresAt) <= nowMs) {
      interest.status = "expired";
      interest.updatedAt = new Date(nowMs).toISOString();
      changed = true;
    }
  }
  if (changed) {
    persistStore(store);
  }
}

function getEligibleCandidateProfiles(viewerProfileId: string): ProfileDraftRecord[] {
  const store = getStore();
  return Object.values(store.profiles).filter((candidate) => {
    if (candidate.id === viewerProfileId) return false;
    if (candidate.profileStatus !== "published" || !candidate.discoverable) {
      return false;
    }
    const owner = store.userAccounts[candidate.ownerUserId];
    if (
      !owner ||
      owner.accountStatus !== "active" ||
      (!owner.emailVerified && !owner.phoneVerified)
    ) {
      return false;
    }
    if (isBlockedBetween(viewerProfileId, candidate.id)) {
      return false;
    }
    return true;
  });
}

function enrichDiscoveryItem(
  viewerUserId: string,
  viewerProfileId: string,
  candidate: ProfileDraftRecord,
  nowMs?: number
): DiscoveryResultItem {
  const store = getStore();
  const owner = store.userAccounts[candidate.ownerUserId]!;

  const isShortlisted = Object.values(store.shortlists).some(
    (s) =>
      s.ownerProfileId === viewerProfileId &&
      s.shortlistedProfileId === candidate.id
  );

  // QA-26: Match the active or most recent interest instead of a stale declined record
  const interest =
    Object.values(store.interests)
      .filter(
        (i) =>
          (i.senderProfileId === viewerProfileId &&
            i.recipientProfileId === candidate.id) ||
          (i.senderProfileId === candidate.id &&
            i.recipientProfileId === viewerProfileId)
      )
      .sort((a, b) => {
        const rank = (s: InterestRecord["status"]) =>
          s === "accepted" ? 3 : s === "pending" ? 2 : 1;
        return (
          rank(b.status) - rank(a.status) ||
          Date.parse(b.createdAt) - Date.parse(a.createdAt)
        );
      })[0] ?? undefined;

  return {
    profile: buildLimitedDiscoverableProfile(candidate, owner, viewerUserId, nowMs),
    isShortlisted,
    interestRelation: interest
      ? {
          interestId: interest.id,
          direction:
            interest.senderProfileId === viewerProfileId ? "sent" : "received",
          status: interest.status,
        }
      : null,
  };
}

const WILDCARD_FILTER_VALUES = new Set([
  "any",
  "no preference",
  "no bar",
  "open to discussion",
  "not specified",
  "no_preference",
  "no_bar",
  "open_to_discussion",
  "not_specified",
]);

function isWildcardFilter(val: string | undefined): boolean {
  if (!val) return true;
  return WILDCARD_FILTER_VALUES.has(val.trim().toLowerCase());
}

export function searchDiscoverableProfiles(
  actorUserId: string,
  rawFilters: Record<string, unknown>,
  nowMs: number = Date.now()
): {
  items: DiscoveryResultItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
} {
  expireOverdueInterests(nowMs);
  const { profile: viewerProfile } = requireActiveMemberWithProfile(actorUserId);

  const parsed = discoveryFilterSchema.safeParse(rawFilters);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid search filters.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const f = parsed.data;
  const store = getStore();
  const candidates = getEligibleCandidateProfiles(viewerProfile.id).filter(
    (candidate) => {
      const owner = store.userAccounts[candidate.ownerUserId]!;
      const age = calculateAgeYears(owner.dateOfBirth, new Date(nowMs));

      if (f.ageMin !== undefined && age < f.ageMin) return false;
      if (f.ageMax !== undefined && age > f.ageMax) return false;
      if (
        !isWildcardFilter(f.country) &&
        !(candidate.country ?? "")
          .toLowerCase()
          .includes(f.country!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.city) &&
        !candidate.city.toLowerCase().includes(f.city!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.state) &&
        !candidate.state.toLowerCase().includes(f.state!.toLowerCase())
      ) {
        return false;
      }
      if (f.maritalStatus && candidate.maritalStatus !== f.maritalStatus) {
        return false;
      }
      if (
        !isWildcardFilter(f.religion) &&
        !(candidate.religion ?? "")
          .toLowerCase()
          .includes(f.religion!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.community) &&
        !(candidate.community ?? "")
          .toLowerCase()
          .includes(f.community!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.subCommunity) &&
        !(candidate.subCommunity ?? "")
          .toLowerCase()
          .includes(f.subCommunity!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.motherTongue) &&
        !(candidate.motherTongue ?? "")
          .toLowerCase()
          .includes(f.motherTongue!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.educationLevel) &&
        !(candidate.educationLevel ?? "")
          .toLowerCase()
          .includes(f.educationLevel!.toLowerCase())
      ) {
        return false;
      }
      if (
        !isWildcardFilter(f.professionCategory) &&
        !(candidate.professionCategory ?? "")
          .toLowerCase()
          .includes(f.professionCategory!.toLowerCase())
      ) {
        return false;
      }
      if (f.query) {
        const q = f.query.toLowerCase();
        const haystack = [
          candidate.displayName,
          candidate.city,
          candidate.state,
          candidate.country,
          candidate.religion ?? "",
          candidate.community ?? "",
          candidate.subCommunity ?? "",
          candidate.motherTongue ?? "",
          candidate.educationLevel ?? "",
          candidate.professionCategory ?? "",
          candidate.profileSummary,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    }
  );

  // Order newest published first
  candidates.sort(
    (a, b) =>
      Date.parse(b.publishedAt ?? b.updatedAt) -
      Date.parse(a.publishedAt ?? a.updatedAt)
  );

  const total = candidates.length;
  const totalPages = Math.max(1, Math.ceil(total / f.pageSize));
  const offset = (f.page - 1) * f.pageSize;
  const pageSlice = candidates.slice(offset, offset + f.pageSize);

  return {
    items: pageSlice.map((c) =>
      enrichDiscoveryItem(actorUserId, viewerProfile.id, c, nowMs)
    ),
    pagination: {
      page: f.page,
      pageSize: f.pageSize,
      total,
      totalPages,
    },
  };
}

export function getPreferenceRecommendations(
  actorUserId: string,
  limit: number = 6,
  nowMs: number = Date.now()
): RecommendationItem[] {
  expireOverdueInterests(nowMs);
  const { profile: viewerProfile } = requireActiveMemberWithProfile(actorUserId);
  const store = getStore();
  const prefs = store.profilePreferences[viewerProfile.id];

  const scored: RecommendationItem[] = getEligibleCandidateProfiles(
    viewerProfile.id
  ).map((candidate) => {
    const owner = store.userAccounts[candidate.ownerUserId]!;
    const age = calculateAgeYears(owner.dateOfBirth, new Date(nowMs));
    let score = 20;
    const matchReasons: string[] = [];

    if (prefs) {
      if (
        (prefs.ageMin === null || age >= prefs.ageMin) &&
        (prefs.ageMax === null || age <= prefs.ageMax)
      ) {
        score += 25;
        matchReasons.push("Within preferred age range");
      }

      if (
        prefs.preferredCities.some(
          (c) => c.toLowerCase() === candidate.city.toLowerCase()
        )
      ) {
        score += 25;
        matchReasons.push(`Matches preferred city (${candidate.city})`);
      } else if (
        prefs.preferredStates.some(
          (s) => s.toLowerCase() === candidate.state.toLowerCase()
        )
      ) {
        score += 15;
        matchReasons.push(`Matches preferred state (${candidate.state})`);
      }

      if (
        prefs.maritalStatuses.length === 0 ||
        prefs.maritalStatuses.includes(candidate.maritalStatus)
      ) {
        score += 15;
        matchReasons.push("Aligns with marital status preference");
      }

      // QA-41: Incorporate remaining saved partner preference fields into recommendation scoring
      if (
        typeof candidate.heightCm === "number" &&
        (prefs.heightMinCm !== null || prefs.heightMaxCm !== null) &&
        (prefs.heightMinCm === null || candidate.heightCm >= prefs.heightMinCm) &&
        (prefs.heightMaxCm === null || candidate.heightCm <= prefs.heightMaxCm)
      ) {
        score += 5;
        matchReasons.push("Matches preferred height range");
      }

      if (
        prefs.educationPreferences.length > 0 &&
        candidate.educationLevel &&
        prefs.educationPreferences.some(
          (e) => e.toLowerCase() === candidate.educationLevel!.toLowerCase()
        )
      ) {
        score += 5;
        matchReasons.push("Aligns with education preference");
      }

      if (
        prefs.professionPreferences.length > 0 &&
        candidate.professionCategory &&
        prefs.professionPreferences.some(
          (p) => p.toLowerCase() === candidate.professionCategory!.toLowerCase()
        )
      ) {
        score += 5;
        matchReasons.push("Aligns with profession preference");
      }
    }

    if ((candidate.profileCompletion ?? 0) >= 60) {
      score += 10;
      matchReasons.push("Well-completed profile");
    }

    if (matchReasons.length === 0) {
      matchReasons.push("Active verified SAANJH member");
    }

    return {
      ...enrichDiscoveryItem(actorUserId, viewerProfile.id, candidate, nowMs),
      score: Math.min(100, score),
      matchReasons,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(1, Math.min(20, limit)));
}

export function toggleShortlist(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null
): { shortlisted: boolean; targetProfileId: string } {
  const parsed = shortlistToggleSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError("Invalid shortlist target.", 400, "VALIDATION_ERROR");
  }

  const { profile: viewerProfile } = requireActiveMemberWithProfile(actorUserId);
  const { targetProfileId } = parsed.data;

  if (targetProfileId === viewerProfile.id) {
    throw new AppServiceError(
      "You cannot shortlist your own profile.",
      400,
      "SELF_SHORTLIST_FORBIDDEN"
    );
  }

  const store = getStore();
  const target = store.profiles[targetProfileId];
  if (!target || target.profileStatus !== "published" || !target.discoverable) {
    throw new AppServiceError("Profile is not available.", 404, "PROFILE_NOT_FOUND");
  }

  if (isBlockedBetween(viewerProfile.id, targetProfileId)) {
    throw new AppServiceError(
      "Interaction with this profile is blocked.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  const existing = Object.values(store.shortlists).find(
    (s) =>
      s.ownerProfileId === viewerProfile.id &&
      s.shortlistedProfileId === targetProfileId
  );

  if (existing) {
    delete store.shortlists[existing.id];
    persistStore(store);
    return { shortlisted: false, targetProfileId };
  }

  const id = crypto.randomUUID();
  store.shortlists[id] = {
    id,
    ownerProfileId: viewerProfile.id,
    shortlistedProfileId: targetProfileId,
    createdAt: new Date().toISOString(),
  };
  appendAudit(
    actorUserId,
    "shortlist.added",
    "shortlists",
    id,
    { targetProfileId },
    ip
  );
  persistStore(store);
  return { shortlisted: true, targetProfileId };
}

export function listShortlistedProfiles(
  actorUserId: string,
  nowMs: number = Date.now()
): DiscoveryResultItem[] {
  expireOverdueInterests(nowMs);
  const { profile: viewerProfile } = requireActiveMemberWithProfile(actorUserId);
  const store = getStore();

  const shortlistRows = Object.values(store.shortlists)
    .filter((s) => s.ownerProfileId === viewerProfile.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const results: DiscoveryResultItem[] = [];
  for (const row of shortlistRows) {
    const candidate = store.profiles[row.shortlistedProfileId];
    if (
      !candidate ||
      candidate.profileStatus !== "published" ||
      !candidate.discoverable ||
      isBlockedBetween(viewerProfile.id, candidate.id)
    ) {
      continue;
    }
    results.push(
      enrichDiscoveryItem(actorUserId, viewerProfile.id, candidate, nowMs)
    );
  }
  return results;
}

export function sendInterest(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): InterestRecord {
  expireOverdueInterests(nowMs);
  const parsed = sendInterestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid interest request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { recipientProfileId, message, sourceProfileId } = parsed.data;
  const { profile: senderProfile } = requireActiveMemberWithProfile(
    actorUserId,
    sourceProfileId,
    true
  );

  if (senderProfile.profileStatus !== "published" || !senderProfile.discoverable) {
    throw new AppServiceError(
      "Publish your profile first before sending interests to other members.",
      403,
      "SENDER_PROFILE_NOT_PUBLISHED"
    );
  }

  if (senderProfile.id === recipientProfileId) {
    throw new AppServiceError(
      "You cannot send an interest to your own profile.",
      400,
      "SELF_INTEREST_FORBIDDEN"
    );
  }

  const store = getStore();
  const recipient = store.profiles[recipientProfileId];
  if (
    !recipient ||
    recipient.profileStatus !== "published" ||
    !recipient.discoverable
  ) {
    throw new AppServiceError(
      "Recipient profile is not available for interaction.",
      404,
      "PROFILE_NOT_AVAILABLE"
    );
  }

  if (isBlockedBetween(senderProfile.id, recipientProfileId)) {
    throw new AppServiceError(
      "Cannot send interest because a block exists between these profiles.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  const existing = Object.values(store.interests).find(
    (i) =>
      i.senderProfileId === senderProfile.id &&
      i.recipientProfileId === recipientProfileId &&
      (i.status === "pending" || i.status === "accepted")
  );
  if (existing) {
    throw new AppServiceError(
      "An active or accepted interest already exists with this member.",
      409,
      "INTEREST_ALREADY_EXISTS"
    );
  }

  // QA-26: Prevent duplicate reverse pending interest when the other member already sent one
  const reverseActive = Object.values(store.interests).find(
    (i) =>
      i.senderProfileId === recipientProfileId &&
      i.recipientProfileId === senderProfile.id &&
      (i.status === "pending" || i.status === "accepted")
  );
  if (reverseActive) {
    throw new AppServiceError(
      reverseActive.status === "accepted"
        ? "You already have a mutual accepted interest with this member."
        : "This member has already sent you a pending interest. Review and accept it in your Interests tab.",
      409,
      "REVERSE_INTEREST_EXISTS"
    );
  }

  // Enforce effective subscription plan interest allowance (Basic / Premium / Elite)
  const entitlements = getEffectiveEntitlements(senderProfile.ownerUserId, nowMs);
  const interestLimit = entitlements.features.activeInterestLimit;
  const activeSentCount = Object.values(store.interests).filter(
    (i) =>
      i.senderProfileId === senderProfile.id &&
      (i.status === "pending" || i.status === "accepted")
  ).length;
  if (activeSentCount >= interestLimit) {
    throw new AppServiceError(
      `You have reached your ${entitlements.planName} active interest limit (${interestLimit}). Withdraw older pending interests or upgrade your plan in Billing.`,
      403,
      "INTEREST_LIMIT_REACHED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  const expiresAt = new Date(
    nowMs + INTEREST_RULES.expiryDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const record: InterestRecord = {
    id: crypto.randomUUID(),
    senderProfileId: senderProfile.id,
    recipientProfileId,
    status: "pending",
    message,
    expiresAt,
    respondedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.interests[record.id] = record;

  // Privacy-safe notification — NEVER leaks private contact details or sensitive info
  emitSafeNotification({
    userId: recipient.ownerUserId,
    notificationType: "interest_received",
    title: "New Interest Received",
    body: `You received a new interest from a member in ${senderProfile.city || "India"}. Sign in to SAANJH to review.`,
    actionPath: "/interests",
    relatedEntityId: record.id,
  });

  appendAudit(
    actorUserId,
    "interest.sent",
    "interests",
    record.id,
    { senderProfileId: senderProfile.id, recipientProfileId },
    ip
  );
  persistStore(store);
  return record;
}

export function respondToInterest(
  actorUserId: string,
  interestId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): {
  interest: InterestRecord;
  contactDisclosureNotice: string;
} {
  expireOverdueInterests(nowMs);
  const parsed = respondInterestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid interest action.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const interest = store.interests[interestId];
  if (!interest) {
    throw new AppServiceError("Interest not found.", 404, "INTEREST_NOT_FOUND");
  }

  // QA-13: Require active verified actor account before responding to any interest
  const actorAccount = store.userAccounts[actorUserId];
  if (!actorAccount || actorAccount.accountStatus !== "active") {
    throw new AppServiceError(
      "Verify your account before responding to interests.",
      403,
      "ACCOUNT_NOT_VERIFIED"
    );
  }

  if (isBlockedBetween(interest.senderProfileId, interest.recipientProfileId)) {
    throw new AppServiceError(
      "Cannot update interest because a block exists between these profiles.",
      403,
      "BLOCKED_INTERACTION"
    );
  }

  const senderProfile = store.profiles[interest.senderProfileId];
  const recipientProfile = store.profiles[interest.recipientProfileId];
  if (!senderProfile || !recipientProfile) {
    throw new AppServiceError("Associated profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const isSenderActor =
    senderProfile.ownerUserId === actorUserId ||
    canManagerPerformProfileAction(actorUserId, senderProfile.id, "canSendInterests");

  const isRecipientActor =
    recipientProfile.ownerUserId === actorUserId ||
    canManagerPerformProfileAction(
      actorUserId,
      recipientProfile.id,
      "canSendInterests"
    );

  const { action } = parsed.data;
  if (action === "withdraw") {
    if (!isSenderActor) {
      throw new AppServiceError(
        "Only the sender (or authorized family manager) can withdraw this interest.",
        403,
        "FORBIDDEN"
      );
    }
    if (interest.status !== "pending") {
      throw new AppServiceError(
        `Cannot withdraw an interest with status '${interest.status}'.`,
        400,
        "INVALID_STATE_TRANSITION"
      );
    }
    interest.status = "withdrawn";
  } else {
    if (!isRecipientActor) {
      throw new AppServiceError(
        "Only the recipient (or authorized family manager) can accept or decline this interest.",
        403,
        "FORBIDDEN"
      );
    }
    if (interest.status === "expired") {
      throw new AppServiceError(
        "This interest has expired and can no longer be accepted.",
        400,
        "INTEREST_EXPIRED"
      );
    }
    if (interest.status !== "pending") {
      throw new AppServiceError(
        `Cannot ${action} an interest with status '${interest.status}'.`,
        400,
        "INVALID_STATE_TRANSITION"
      );
    }
    interest.status = action === "accept" ? "accepted" : "declined";
  }

  const nowIso = new Date(nowMs).toISOString();
  interest.respondedAt = nowIso;
  interest.updatedAt = nowIso;

  if (action === "accept") {
    emitSafeNotification({
      userId: senderProfile.ownerUserId,
      notificationType: "interest_accepted",
      title: "Interest Accepted",
      body: "Your interest was accepted. Contact details remain private until both members approve a separate contact-sharing request.",
      actionPath: "/interests",
      relatedEntityId: interest.id,
    });
  }

  appendAudit(
    actorUserId,
    `interest.${action}`,
    "interests",
    interest.id,
    { status: interest.status },
    ip
  );
  persistStore(store);

  return {
    interest,
    contactDisclosureNotice:
      "Interest acceptance is NOT consent to share phone, email, or private details. Contact sharing requires a separate mutual field-by-field approval.",
  };
}

export function listMemberInterests(
  actorUserId: string,
  sourceProfileId?: string,
  nowMs: number = Date.now()
): {
  sent: EnrichedInterestItem[];
  received: EnrichedInterestItem[];
  mutual: EnrichedInterestItem[];
} {
  expireOverdueInterests(nowMs);
  const { profile: viewerProfile } = requireActiveMemberWithProfile(
    actorUserId,
    sourceProfileId,
    false
  );
  const store = getStore();

  const related = Object.values(store.interests)
    .filter(
      (i) =>
        (i.senderProfileId === viewerProfile.id ||
          i.recipientProfileId === viewerProfile.id) &&
        !isBlockedBetween(i.senderProfileId, i.recipientProfileId)
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const sent: EnrichedInterestItem[] = [];
  const received: EnrichedInterestItem[] = [];
  const mutual: EnrichedInterestItem[] = [];

  for (const interest of related) {
    const direction =
      interest.senderProfileId === viewerProfile.id ? "sent" : "received";
    const otherProfileId =
      direction === "sent"
        ? interest.recipientProfileId
        : interest.senderProfileId;
    const otherProfile = store.profiles[otherProfileId];
    const otherOwner = otherProfile
      ? store.userAccounts[otherProfile.ownerUserId]
      : undefined;

    // QA-10: Never expose paused, hidden, suspended, or deletion-requested profiles in interest lists
    const counterpartyEligible =
      otherProfile &&
      otherOwner &&
      otherProfile.profileStatus === "published" &&
      otherProfile.discoverable &&
      otherOwner.accountStatus === "active";

    const item: EnrichedInterestItem = {
      interest,
      direction,
      counterparty: counterpartyEligible
        ? buildLimitedDiscoverableProfile(
            otherProfile,
            otherOwner,
            actorUserId,
            nowMs
          )
        : null,
      contactDisclosureNotice:
        "Contact details stay hidden until both members approve a separate contact-sharing request in your Consent Centre.",
    };

    if (direction === "sent") sent.push(item);
    else received.push(item);

    if (interest.status === "accepted") {
      mutual.push(item);
    }
  }

  return { sent, received, mutual };
}

export function blockProfile(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null
): BlockRecord {
  const parsed = blockProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid block request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile: blockerProfile, isOwner } =
    requireActiveMemberWithProfile(actorUserId);
  if (!isOwner) {
    throw new AppServiceError(
      "Only the adult profile owner can manage blocks.",
      403,
      "OWNER_ONLY"
    );
  }

  const { targetProfileId, reasonCategory } = parsed.data;
  if (targetProfileId === blockerProfile.id) {
    throw new AppServiceError("You cannot block your own profile.", 400, "INVALID_BLOCK");
  }

  const store = getStore();
  if (!store.profiles[targetProfileId]) {
    throw new AppServiceError("Target profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const existing = Object.values(store.blocks).find(
    (b) =>
      b.blockerProfileId === blockerProfile.id &&
      b.blockedProfileId === targetProfileId
  );
  if (existing) {
    return existing;
  }

  const record: BlockRecord = {
    id: crypto.randomUUID(),
    blockerProfileId: blockerProfile.id,
    blockedProfileId: targetProfileId,
    reasonCategory,
    createdAt: new Date().toISOString(),
  };
  store.blocks[record.id] = record;

  // Remove any mutual shortlists immediately
  for (const shortlist of Object.values(store.shortlists)) {
    if (
      (shortlist.ownerProfileId === blockerProfile.id &&
        shortlist.shortlistedProfileId === targetProfileId) ||
      (shortlist.ownerProfileId === targetProfileId &&
        shortlist.shortlistedProfileId === blockerProfile.id)
    ) {
      delete store.shortlists[shortlist.id];
    }
  }

  // QA-26: Permanently revoke any active contact-share requests and photo-reveal grants
  // so unblocking later can NEVER silently resurrect old consent without fresh approval.
  const blockNowIso = record.createdAt;
  for (const req of Object.values(store.contactShareRequests)) {
    if (
      ((req.requesterProfileId === blockerProfile.id &&
        req.recipientProfileId === targetProfileId) ||
        (req.requesterProfileId === targetProfileId &&
          req.recipientProfileId === blockerProfile.id)) &&
      (req.status === "pending" ||
        req.status === "approved" ||
        req.status === "partially_approved")
    ) {
      req.status = "revoked";
      req.approvedFields = [];
      req.revokedAt = blockNowIso;
    }
  }
  for (const grant of Object.values(store.photoRevealGrants)) {
    if (
      ((grant.ownerProfileId === blockerProfile.id &&
        grant.viewerProfileId === targetProfileId) ||
        (grant.ownerProfileId === targetProfileId &&
          grant.viewerProfileId === blockerProfile.id)) &&
      grant.status === "active"
    ) {
      grant.status = "revoked";
      grant.revokedAt = blockNowIso;
    }
  }

  appendAudit(
    actorUserId,
    "safety.profile_blocked",
    "blocks",
    record.id,
    { blockedProfileId: targetProfileId, reasonCategory },
    ip
  );
  persistStore(store);
  return record;
}

export function unblockProfile(
  actorUserId: string,
  targetProfileId: string,
  ip?: string | null
): void {
  const { profile: blockerProfile, isOwner } =
    requireActiveMemberWithProfile(actorUserId);
  if (!isOwner) {
    throw new AppServiceError("Only the adult profile owner can unblock.", 403, "OWNER_ONLY");
  }
  const store = getStore();
  const existing = Object.values(store.blocks).find(
    (b) =>
      b.blockerProfileId === blockerProfile.id &&
      b.blockedProfileId === targetProfileId
  );
  if (existing) {
    delete store.blocks[existing.id];
    appendAudit(
      actorUserId,
      "safety.profile_unblocked",
      "blocks",
      existing.id,
      { unblockedProfileId: targetProfileId },
      ip
    );
    persistStore(store);
  }
}

export function listBlockedProfiles(actorUserId: string): Array<{
  block: BlockRecord;
  displayName: string;
  profileCode: string;
}> {
  const { profile: viewerProfile } = requireActiveMemberWithProfile(actorUserId);
  const store = getStore();
  return Object.values(store.blocks)
    .filter((b) => b.blockerProfileId === viewerProfile.id)
    .map((block) => {
      const target = store.profiles[block.blockedProfileId];
      return {
        block,
        displayName: target?.displayName ?? "Member",
        profileCode: target?.profileCode ?? "SNJ",
      };
    });
}

export function submitSafetyReport(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null
): ReportRecord {
  const parsed = reportProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid safety report.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile: reporterProfile } = requireActiveMemberWithProfile(actorUserId);
  const { reportedProfileId, category, description } = parsed.data;
  if (reportedProfileId === reporterProfile.id) {
    throw new AppServiceError("You cannot report your own profile.", 400, "INVALID_REPORT");
  }

  const store = getStore();
  if (!store.profiles[reportedProfileId]) {
    throw new AppServiceError("Reported profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const record: ReportRecord = {
    id: crypto.randomUUID(),
    reporterProfileId: reporterProfile.id,
    reportedProfileId,
    category,
    description,
    status: "open",
    assignedAdminUserId: null,
    resolutionNote: null,
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  };

  store.reports[record.id] = record;
  appendAudit(
    actorUserId,
    "safety.report_submitted",
    "reports",
    record.id,
    { reportedProfileId, category },
    ip
  );
  persistStore(store);
  return record;
}

export function listSafeNotifications(actorUserId: string): NotificationRecord[] {
  const store = getStore();
  return store.notifications
    .filter((n) => n.userId === actorUserId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 30);
}

export function markNotificationRead(
  actorUserId: string,
  notificationId: string
): NotificationRecord {
  const store = getStore();
  const notif = store.notifications.find(
    (n) => n.id === notificationId && n.userId === actorUserId
  );
  if (!notif) {
    throw new AppServiceError("Notification not found.", 404, "NOT_FOUND");
  }
  notif.status = "read";
  notif.readAt = new Date().toISOString();
  persistStore(store);
  return notif;
}
