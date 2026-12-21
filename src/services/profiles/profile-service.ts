import crypto from "node:crypto";
import type {
  AccountDeletionRequestRecord,
  DelegationPermissions,
  ProfileDraftRecord,
  ProfilePhotoRecord,
  ProfilePreferencesRecord,
  ProfilePrivateRecord,
  UserAccountRecord,
} from "@/types/database";
import { calculateAgeYears } from "@/lib/validation/auth";
import {
  accountDeletionSchema,
  photoUpdateSchema,
  profileBasicsSchema,
  profileLifecycleSchema,
  profilePreferencesSchema,
  profilePrivateSchema,
} from "@/lib/validation/profile";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { canManagerPerformProfileAction } from "@/services/auth/auth-service";
import { hasAuthorizedPhotoReveal } from "@/services/consent/consent-service";
import {
  PHOTO_UPLOAD_RULES,
  createSignedPhotoUrl,
  deletePrivatePhotoBinary,
  generatePhotoId,
  processAndStorePrivatePhoto,
  readPrivatePhotoBinary,
  verifySignedPhotoToken,
  type PhotoVariant,
} from "@/services/profiles/photo-storage";
import { getStore, persistStore } from "@/services/persistence/dev-store";

export interface LimitedDiscoverableProfile {
  id: string;
  profileCode: string;
  displayName: string;
  profileCreatedBy: ProfileDraftRecord["profileCreatedBy"];
  ageYears: number;
  gender: string;
  seeking: string;
  maritalStatus: ProfileDraftRecord["maritalStatus"];
  city: string;
  state: string;
  country: string;
  motherTongue: string;
  religion: string;
  community: string;
  educationLevel: string;
  professionCategory: string;
  heightCm: number | null;
  profileSummary: string;
  profileCompletion: number;
  primaryPhotoBlurredUrl: string | null;
  photoPrivacyLabel: string;
}

export interface SignedPhotoSummary {
  id: string;
  visibility: ProfilePhotoRecord["visibility"];
  photoStatus: ProfilePhotoRecord["photoStatus"];
  isPrimary: boolean;
  displayOrder: number;
  blurredUrl: string;
  originalUrl: string | null;
  createdAt: string;
}

const DELETION_RETENTION_DAYS = 30;

function generateProfileCode(): string {
  const store = getStore();
  const existingCodes = new Set(
    Object.values(store.profiles)
      .map((p) => p.profileCode)
      .filter((c): c is string => Boolean(c))
  );
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const candidate = `SNJ-${crypto.randomInt(100000, 999999)}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `SNJ-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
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

function ensureProfilePrivateRecord(
  profile: ProfileDraftRecord,
  owner: UserAccountRecord
): ProfilePrivateRecord {
  const store = getStore();
  const existing = store.profilePrivate[profile.id];
  if (existing) {
    return existing;
  }

  const nowIso = new Date().toISOString();
  const created: ProfilePrivateRecord = {
    profileId: profile.id,
    legalName: owner.fullName,
    contactEmail: owner.email,
    contactPhone: owner.phone ?? "",
    exactDateOfBirth: owner.dateOfBirth,
    exactAddress: "",
    familyDetailsPrivate: {},
    incomePrivate: "",
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  store.profilePrivate[profile.id] = created;
  persistStore(store);
  return created;
}

function ensureProfilePreferencesRecord(
  profileId: string
): ProfilePreferencesRecord {
  const store = getStore();
  const existing = store.profilePreferences[profileId];
  if (existing) {
    return existing;
  }

  const created: ProfilePreferencesRecord = {
    profileId,
    ageMin: 21,
    ageMax: 45,
    preferredCountries: ["India"],
    preferredStates: [],
    preferredCities: [],
    maritalStatuses: [],
    educationPreferences: [],
    professionPreferences: [],
    religionPreferences: [],
    communityPreferences: [],
    heightMinCm: null,
    heightMaxCm: null,
    relocationOpen: false,
    childrenPreference: "",
    otherPreferences: "",
    updatedAt: new Date().toISOString(),
  };
  store.profilePreferences[profileId] = created;
  persistStore(store);
  return created;
}

export function calculateProfileCompletion(
  profile: ProfileDraftRecord,
  preferences: ProfilePreferencesRecord | undefined,
  activePhotoCount: number
): number {
  let score = 0;

  // Core searchable basics (35%)
  if (profile.displayName.trim().length >= 2) score += 10;
  if (profile.city.trim().length >= 2 && profile.state.trim().length >= 2) {
    score += 10;
  }
  if (profile.maritalStatus) score += 8;
  if ((profile.gender ?? "").trim().length > 0 && profile.seeking.trim().length > 0) {
    score += 7;
  }

  // Background details (25%)
  if ((profile.educationLevel ?? "").trim().length > 0) score += 8;
  if ((profile.professionCategory ?? "").trim().length > 0) score += 8;
  if ((profile.motherTongue ?? "").trim().length > 0 || (profile.community ?? "").trim().length > 0) {
    score += 5;
  }
  if (typeof profile.heightCm === "number" && profile.heightCm >= 100) {
    score += 4;
  }

  // Personal introduction (15%)
  if (profile.profileSummary.trim().length >= 20) score += 15;

  // Partner preferences (15%)
  if (
    preferences &&
    (preferences.ageMin !== null ||
      preferences.preferredCities.length > 0 ||
      preferences.maritalStatuses.length > 0)
  ) {
    score += 15;
  }

  // Private photos (10%)
  if (activePhotoCount > 0) score += 10;

  return Math.min(100, score);
}

function getActivePhotosForProfile(profileId: string): ProfilePhotoRecord[] {
  const store = getStore();
  return Object.values(store.profilePhotos)
    .filter((p) => p.profileId === profileId && p.photoStatus !== "removed")
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.displayOrder - b.displayOrder);
}

function resolveManagedOrOwnedProfile(
  actorUserId: string,
  targetProfileId?: string
): {
  profile: ProfileDraftRecord;
  owner: UserAccountRecord;
  isOwner: boolean;
  delegatedPermissions: DelegationPermissions | null;
} {
  const store = getStore();
  let profile: ProfileDraftRecord | undefined;

  if (targetProfileId) {
    profile = store.profiles[targetProfileId];
  } else {
    profile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === actorUserId
    );
  }

  if (!profile) {
    throw new AppServiceError(
      "Profile not found. Complete individual registration or select an approved delegated profile.",
      404,
      "PROFILE_NOT_FOUND"
    );
  }

  const owner = store.userAccounts[profile.ownerUserId];
  if (!owner) {
    throw new AppServiceError("Profile owner account not found.", 404, "OWNER_NOT_FOUND");
  }

  if (profile.ownerUserId === actorUserId) {
    return { profile, owner, isOwner: true, delegatedPermissions: null };
  }

  const activeDelegation = Object.values(store.familyDelegations).find(
    (d) =>
      d.profileId === profile.id &&
      d.managerUserId === actorUserId &&
      d.status === "active" &&
      d.ownerApprovedAt !== null &&
      d.revokedAt === null
  );

  if (!activeDelegation) {
    throw new AppServiceError(
      "You are not authorized to access this profile.",
      403,
      "FORBIDDEN"
    );
  }

  return {
    profile,
    owner,
    isOwner: false,
    delegatedPermissions: activeDelegation.permissions,
  };
}

export function buildLimitedDiscoverableProfile(
  profile: ProfileDraftRecord,
  owner: UserAccountRecord,
  viewerUserId: string,
  nowMs?: number
): LimitedDiscoverableProfile {
  const photos = getActivePhotosForProfile(profile.id);
  const primary = photos[0] ?? null;

  let primaryPhotoBlurredUrl: string | null = null;
  let photoPrivacyLabel = "No photo uploaded yet";

  if (primary) {
    if (primary.visibility === "hidden") {
      photoPrivacyLabel = "Photo hidden by member privacy setting";
    } else {
      primaryPhotoBlurredUrl = createSignedPhotoUrl({
        photoId: primary.id,
        variant: "blurred",
        viewerUserId,
        nowMs,
      }).url;
      photoPrivacyLabel =
        primary.visibility === "blurred"
          ? "Blurred teaser preview — clear reveal requires member approval"
          : primary.visibility === "after_mutual_interest"
            ? "Blurred preview — clears only after mutual interest"
            : "Blurred preview — clears only by explicit owner approval";
    }
  }

  return {
    id: profile.id,
    profileCode: profile.profileCode ?? "SNJ-DRAFT",
    displayName: profile.displayName,
    profileCreatedBy: profile.profileCreatedBy,
    ageYears: calculateAgeYears(owner.dateOfBirth),
    gender: profile.gender ?? "",
    seeking: profile.seeking,
    maritalStatus: profile.maritalStatus,
    city: profile.city,
    state: profile.state,
    country: profile.country,
    motherTongue: profile.motherTongue ?? "",
    religion: profile.religion ?? "",
    community: profile.community ?? "",
    educationLevel: profile.educationLevel ?? "",
    professionCategory: profile.professionCategory ?? "",
    heightCm: profile.heightCm ?? null,
    profileSummary: profile.profileSummary,
    profileCompletion: profile.profileCompletion ?? 0,
    primaryPhotoBlurredUrl,
    photoPrivacyLabel,
  };
}

export function getEditableProfileBundle(
  actorUserId: string,
  targetProfileId?: string
): {
  accessRole: "owner" | "family_manager";
  delegatedPermissions: DelegationPermissions | null;
  accountVerified: boolean;
  profile: ProfileDraftRecord;
  privateDetails: ProfilePrivateRecord | null;
  preferences: ProfilePreferencesRecord;
  photos: SignedPhotoSummary[];
  limitedPreview: LimitedDiscoverableProfile;
  deletionRequest: AccountDeletionRequestRecord | null;
} {
  const store = getStore();
  const { profile, owner, isOwner, delegatedPermissions } =
    resolveManagedOrOwnedProfile(actorUserId, targetProfileId);

  if (!profile.profileCode) {
    profile.profileCode = generateProfileCode();
    persistStore(store);
  }

  const preferences = ensureProfilePreferencesRecord(profile.id);
  const photos = getActivePhotosForProfile(profile.id);
  profile.profileCompletion = calculateProfileCompletion(
    profile,
    preferences,
    photos.length
  );
  persistStore(store);

  // Private details are strictly OWNER-ONLY (never returned to family managers by default)
  const privateDetails = isOwner
    ? ensureProfilePrivateRecord(profile, owner)
    : null;

  const canViewOriginal =
    isOwner || Boolean(delegatedPermissions?.canUploadPhotos);

  const signedPhotos: SignedPhotoSummary[] = photos.map((photo) => ({
    id: photo.id,
    visibility: photo.visibility,
    photoStatus: photo.photoStatus,
    isPrimary: photo.isPrimary,
    displayOrder: photo.displayOrder,
    blurredUrl: createSignedPhotoUrl({
      photoId: photo.id,
      variant: "blurred",
      viewerUserId: actorUserId,
    }).url,
    originalUrl: canViewOriginal
      ? createSignedPhotoUrl({
          photoId: photo.id,
          variant: "original",
          viewerUserId: actorUserId,
        }).url
      : null,
    createdAt: photo.createdAt,
  }));

  const deletionRequest = isOwner
    ? Object.values(store.accountDeletionRequests)
        .filter((r) => r.userId === owner.userId)
        .sort((a, b) => Date.parse(b.requestedAt) - Date.parse(a.requestedAt))[0] ??
      null
    : null;

  const accountVerified =
    owner.accountStatus === "active" &&
    (owner.emailVerified || owner.phoneVerified);

  return {
    accessRole: isOwner ? "owner" : "family_manager",
    delegatedPermissions,
    accountVerified,
    profile,
    privateDetails,
    preferences,
    photos: signedPhotos,
    limitedPreview: buildLimitedDiscoverableProfile(profile, owner, actorUserId),
    deletionRequest,
  };
}

/**
 * Safe server-side view of ANOTHER member's profile.
 * Strictly returns ONLY approved searchable fields + calculated age + blurred photo URL.
 * NEVER returns phone, email, exact DOB, exact address, or private family/income notes.
 */
export function getMemberLimitedProfileView(
  viewerUserId: string | null,
  targetProfileId: string,
  nowMs?: number
): LimitedDiscoverableProfile {
  if (!viewerUserId) {
    throw new AppServiceError(
      "Authentication required to view member profiles.",
      401,
      "UNAUTHORIZED"
    );
  }

  const store = getStore();
  const viewer = store.userAccounts[viewerUserId];
  if (!viewer || viewer.accountStatus !== "active") {
    throw new AppServiceError(
      "Verify your account before discovering member profiles.",
      403,
      "VIEWER_UNVERIFIED"
    );
  }

  const profile = store.profiles[targetProfileId];
  if (!profile) {
    throw new AppServiceError("Profile is not available.", 404, "PROFILE_NOT_FOUND");
  }

  const owner = store.userAccounts[profile.ownerUserId];
  const isOwner = profile.ownerUserId === viewerUserId;
  const viewerProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === viewerUserId
  );
  const blocked =
    !isOwner &&
    viewerProfile &&
    Object.values(store.blocks).some(
      (b) =>
        (b.blockerProfileId === viewerProfile.id &&
          b.blockedProfileId === profile.id) ||
        (b.blockerProfileId === profile.id &&
          b.blockedProfileId === viewerProfile.id)
    );

  const isDiscoverable =
    !blocked &&
    owner?.accountStatus === "active" &&
    profile.profileStatus === "published" &&
    profile.discoverable === true;

  if (!isOwner && !isDiscoverable) {
    throw new AppServiceError("Profile is not available.", 404, "PROFILE_NOT_DISCOVERABLE");
  }

  return buildLimitedDiscoverableProfile(profile, owner!, viewerUserId, nowMs);
}

export function updateProfileBasics(
  actorUserId: string,
  rawInput: unknown,
  targetProfileId?: string,
  ip?: string | null
): ProfileDraftRecord {
  const parsed = profileBasicsSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid profile basics.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile, isOwner } = resolveManagedOrOwnedProfile(
    actorUserId,
    targetProfileId
  );

  if (
    !isOwner &&
    !canManagerPerformProfileAction(actorUserId, profile.id, "canEditBasicProfile")
  ) {
    throw new AppServiceError(
      "Family manager does not have active permission to edit basic profile details.",
      403,
      "DELEGATION_PERMISSION_DENIED"
    );
  }

  const store = getStore();
  const data = parsed.data;
  profile.profileCode = profile.profileCode ?? generateProfileCode();
  profile.displayName = data.displayName;
  profile.profileCreatedBy = data.profileCreatedBy;
  profile.gender = data.gender;
  profile.seeking = data.seeking;
  profile.maritalStatus = data.maritalStatus;
  profile.city = data.city;
  profile.state = data.state;
  profile.country = data.country;
  profile.motherTongue = data.motherTongue;
  profile.religion = data.religion;
  profile.community = data.community;
  profile.subCommunity = data.subCommunity;
  profile.educationLevel = data.educationLevel;
  profile.professionCategory = data.professionCategory;
  profile.heightCm = data.heightCm ?? null;
  profile.profileSummary = data.profileSummary;
  profile.updatedAt = new Date().toISOString();

  const prefs = store.profilePreferences[profile.id];
  const photoCount = getActivePhotosForProfile(profile.id).length;
  profile.profileCompletion = calculateProfileCompletion(profile, prefs, photoCount);

  appendAudit(
    actorUserId,
    "profile.basics_updated",
    "profiles",
    profile.id,
    { byFamilyManager: !isOwner, completion: profile.profileCompletion },
    ip
  );
  persistStore(store);
  return profile;
}

export function updateProfilePrivateDetails(
  actorUserId: string,
  rawInput: unknown,
  targetProfileId?: string,
  ip?: string | null
): ProfilePrivateRecord {
  const parsed = profilePrivateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid private profile details.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile, owner, isOwner } = resolveManagedOrOwnedProfile(
    actorUserId,
    targetProfileId
  );

  if (!isOwner) {
    throw new AppServiceError(
      "Only the adult profile owner can view or modify private contact and personal details.",
      403,
      "OWNER_ONLY_PRIVATE_DATA"
    );
  }

  const store = getStore();
  const record = ensureProfilePrivateRecord(profile, owner);
  const data = parsed.data;
  record.legalName = data.legalName;
  record.contactEmail = data.contactEmail;
  record.contactPhone = data.contactPhone;
  record.exactAddress = data.exactAddress;
  record.incomePrivate = data.incomePrivate;
  record.familyDetailsPrivate = data.familyDetailsPrivate;
  record.updatedAt = new Date().toISOString();

  appendAudit(
    actorUserId,
    "profile_private.updated",
    "profile_private",
    profile.id,
    { fieldsUpdated: ["legalName", "contactEmail", "contactPhone", "exactAddress", "incomePrivate"] },
    ip
  );
  persistStore(store);
  return record;
}

export function updateProfilePreferences(
  actorUserId: string,
  rawInput: unknown,
  targetProfileId?: string,
  ip?: string | null
): ProfilePreferencesRecord {
  const parsed = profilePreferencesSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid partner preferences.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile, isOwner } = resolveManagedOrOwnedProfile(
    actorUserId,
    targetProfileId
  );

  if (
    !isOwner &&
    !canManagerPerformProfileAction(actorUserId, profile.id, "canManagePreferences")
  ) {
    throw new AppServiceError(
      "Family manager does not have active permission to manage partner preferences.",
      403,
      "DELEGATION_PERMISSION_DENIED"
    );
  }

  const store = getStore();
  const updated: ProfilePreferencesRecord = {
    profileId: profile.id,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  store.profilePreferences[profile.id] = updated;

  const photoCount = getActivePhotosForProfile(profile.id).length;
  profile.profileCompletion = calculateProfileCompletion(profile, updated, photoCount);

  appendAudit(
    actorUserId,
    "profile_preferences.updated",
    "profile_preferences",
    profile.id,
    { byFamilyManager: !isOwner },
    ip
  );
  persistStore(store);
  return updated;
}

export function changeProfileLifecycle(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null
): ProfileDraftRecord {
  const parsed = profileLifecycleSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid lifecycle action.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { profile, owner, isOwner } = resolveManagedOrOwnedProfile(actorUserId);
  if (!isOwner) {
    throw new AppServiceError(
      "Only the adult profile owner can publish, pause, or hide their profile.",
      403,
      "OWNER_ONLY"
    );
  }

  const store = getStore();
  const { action } = parsed.data;
  const nowIso = new Date().toISOString();

  if (action === "publish" || action === "resume") {
    // QA-03: Suspended, deletion-requested, or deleted profiles cannot self-publish back to discovery
    if (
      profile.profileStatus === "suspended" ||
      profile.profileStatus === "deletion_requested" ||
      profile.profileStatus === "deleted"
    ) {
      throw new AppServiceError(
        `Profiles in '${profile.profileStatus}' status cannot be self-published. Please contact SAANJH Support.`,
        403,
        "PROFILE_LIFECYCLE_LOCKED"
      );
    }

    const isVerified =
      owner.accountStatus === "active" &&
      (owner.emailVerified || owner.phoneVerified);
    if (!isVerified) {
      throw new AppServiceError(
        "Unverified accounts cannot publish a profile. Complete email or mobile OTP verification first.",
        403,
        "UNVERIFIED_ACCOUNT_CANNOT_PUBLISH"
      );
    }

    if (
      profile.displayName.trim().length < 2 ||
      profile.city.trim().length < 2 ||
      profile.profileSummary.trim().length < 20
    ) {
      throw new AppServiceError(
        "Complete your display name, city, and a short introduction (at least 20 characters) before publishing.",
        400,
        "PROFILE_INCOMPLETE_FOR_PUBLISH"
      );
    }

    profile.profileStatus = "published";
    profile.discoverable = true;
    profile.publishedAt = profile.publishedAt ?? nowIso;
  } else if (action === "pause") {
    profile.profileStatus = "paused";
    profile.discoverable = false;
  } else if (action === "hide") {
    profile.profileStatus = "hidden";
    profile.discoverable = false;
  }

  profile.updatedAt = nowIso;
  appendAudit(
    actorUserId,
    `profile.lifecycle_${action}`,
    "profiles",
    profile.id,
    { status: profile.profileStatus, discoverable: profile.discoverable },
    ip
  );
  persistStore(store);
  return profile;
}

export async function uploadProfilePhoto(params: {
  actorUserId: string;
  targetProfileId?: string;
  buffer: Buffer;
  mimeType: string;
  visibility?: ProfilePhotoRecord["visibility"];
  ip?: string | null;
}): Promise<SignedPhotoSummary> {
  const { profile, isOwner } = resolveManagedOrOwnedProfile(
    params.actorUserId,
    params.targetProfileId
  );

  if (
    !isOwner &&
    !canManagerPerformProfileAction(params.actorUserId, profile.id, "canUploadPhotos")
  ) {
    throw new AppServiceError(
      "Family manager does not have active permission to upload profile photos.",
      403,
      "DELEGATION_PERMISSION_DENIED"
    );
  }

  const existing = getActivePhotosForProfile(profile.id);
  if (existing.length >= PHOTO_UPLOAD_RULES.maxPhotosPerProfile) {
    throw new AppServiceError(
      `Maximum ${PHOTO_UPLOAD_RULES.maxPhotosPerProfile} photos allowed per profile.`,
      400,
      "PHOTO_LIMIT_REACHED"
    );
  }

  const photoId = generatePhotoId();
  const stored = await processAndStorePrivatePhoto({
    profileId: profile.id,
    photoId,
    buffer: params.buffer,
    declaredMimeType: params.mimeType,
  });

  const store = getStore();
  const record: ProfilePhotoRecord = {
    id: photoId,
    profileId: profile.id,
    storagePath: stored.storagePath,
    blurredStoragePath: stored.blurredStoragePath,
    mimeType: stored.mimeType,
    sizeBytes: stored.sizeBytes,
    displayOrder: existing.length,
    photoStatus: "approved",
    // Blurred teaser preview by default
    visibility: params.visibility ?? "blurred",
    isPrimary: existing.length === 0,
    createdAt: new Date().toISOString(),
  };

  store.profilePhotos[photoId] = record;
  const prefs = store.profilePreferences[profile.id];
  profile.profileCompletion = calculateProfileCompletion(
    profile,
    prefs,
    existing.length + 1
  );

  appendAudit(
    params.actorUserId,
    "profile_photo.uploaded",
    "profile_photos",
    photoId,
    { visibility: record.visibility, sizeBytes: record.sizeBytes },
    params.ip
  );
  persistStore(store);

  return {
    id: record.id,
    visibility: record.visibility,
    photoStatus: record.photoStatus,
    isPrimary: record.isPrimary,
    displayOrder: record.displayOrder,
    blurredUrl: createSignedPhotoUrl({
      photoId: record.id,
      variant: "blurred",
      viewerUserId: params.actorUserId,
    }).url,
    originalUrl: createSignedPhotoUrl({
      photoId: record.id,
      variant: "original",
      viewerUserId: params.actorUserId,
    }).url,
    createdAt: record.createdAt,
  };
}

export function updateProfilePhotoSettings(
  actorUserId: string,
  photoId: string,
  rawInput: unknown,
  ip?: string | null
): ProfilePhotoRecord {
  const parsed = photoUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid photo update.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const photo = store.profilePhotos[photoId];
  if (!photo || photo.photoStatus === "removed") {
    throw new AppServiceError("Photo not found.", 404, "PHOTO_NOT_FOUND");
  }

  const { profile, isOwner } = resolveManagedOrOwnedProfile(
    actorUserId,
    photo.profileId
  );

  if (
    !isOwner &&
    !canManagerPerformProfileAction(actorUserId, profile.id, "canUploadPhotos")
  ) {
    throw new AppServiceError(
      "Not authorized to modify this photo.",
      403,
      "FORBIDDEN"
    );
  }

  if (parsed.data.visibility) {
    photo.visibility = parsed.data.visibility;
  }

  if (parsed.data.isPrimary) {
    for (const p of getActivePhotosForProfile(profile.id)) {
      p.isPrimary = p.id === photo.id;
    }
  }

  appendAudit(
    actorUserId,
    "profile_photo.updated",
    "profile_photos",
    photo.id,
    { visibility: photo.visibility, isPrimary: photo.isPrimary },
    ip
  );
  persistStore(store);
  return photo;
}

export function removeProfilePhoto(
  actorUserId: string,
  photoId: string,
  ip?: string | null
): void {
  const store = getStore();
  const photo = store.profilePhotos[photoId];
  if (!photo || photo.photoStatus === "removed") {
    throw new AppServiceError("Photo not found.", 404, "PHOTO_NOT_FOUND");
  }

  const { profile, isOwner } = resolveManagedOrOwnedProfile(
    actorUserId,
    photo.profileId
  );
  if (
    !isOwner &&
    !canManagerPerformProfileAction(actorUserId, profile.id, "canUploadPhotos")
  ) {
    throw new AppServiceError("Not authorized to delete this photo.", 403, "FORBIDDEN");
  }

  photo.photoStatus = "removed";
  photo.isPrimary = false;
  deletePrivatePhotoBinary(photo.storagePath);
  deletePrivatePhotoBinary(photo.blurredStoragePath);

  const remaining = getActivePhotosForProfile(profile.id);
  if (remaining.length > 0 && !remaining.some((p) => p.isPrimary)) {
    remaining[0].isPrimary = true;
  }

  const prefs = store.profilePreferences[profile.id];
  profile.profileCompletion = calculateProfileCompletion(
    profile,
    prefs,
    remaining.length
  );

  appendAudit(actorUserId, "profile_photo.removed", "profile_photos", photo.id, {}, ip);
  persistStore(store);
}

export function authorizeAndFetchPrivatePhoto(params: {
  photoId: string;
  variant: PhotoVariant;
  uid: string;
  exp: string;
  sig: string;
  authenticatedUserId: string | null;
  nowMs?: number;
}): { buffer: Buffer; mimeType: string } {
  verifySignedPhotoToken(params);

  const store = getStore();
  const photo = store.profilePhotos[params.photoId];
  if (!photo || photo.photoStatus === "removed") {
    throw new AppServiceError("Photo not found.", 404, "PHOTO_NOT_FOUND");
  }

  const profile = store.profiles[photo.profileId];
  if (!profile) {
    throw new AppServiceError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const viewerId = params.authenticatedUserId!;
  const isOwner = profile.ownerUserId === viewerId;
  const isAuthorizedManager = canManagerPerformProfileAction(
    viewerId,
    profile.id,
    "canUploadPhotos"
  );

  if (params.variant === "original") {
    // QA-11: Enforce photo approval + viewer/owner/profile eligibility for third-party original access
    if (!isOwner && !isAuthorizedManager) {
      if (photo.photoStatus !== "approved") {
        throw new AppServiceError("Photo not available.", 404, "PHOTO_NOT_AVAILABLE");
      }
      const viewer = store.userAccounts[viewerId];
      const owner = store.userAccounts[profile.ownerUserId];
      if (!viewer || viewer.accountStatus !== "active") {
        throw new AppServiceError("Verified member account required.", 403, "FORBIDDEN");
      }
      if (
        !owner ||
        owner.accountStatus !== "active" ||
        profile.profileStatus !== "published" ||
        !profile.discoverable
      ) {
        throw new AppServiceError("Photo not available.", 404, "PHOTO_NOT_AVAILABLE");
      }
    }

    // Original unblurred photo requires owner, photo-delegated manager, OR explicit Phase 5 photo reveal consent
    const viewerProfile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === viewerId
    );
    const hasPhotoConsent =
      viewerProfile !== undefined &&
      hasAuthorizedPhotoReveal(profile.id, viewerProfile.id, photo.visibility);

    if (!isOwner && !isAuthorizedManager && !hasPhotoConsent) {
      throw new AppServiceError(
        "Unblurred member photos require explicit member privacy authorization.",
        403,
        "ORIGINAL_PHOTO_FORBIDDEN"
      );
    }
    return {
      buffer: readPrivatePhotoBinary(photo.storagePath),
      mimeType: photo.mimeType,
    };
  }

  // Blurred teaser preview authorization
  if (!isOwner && !isAuthorizedManager) {
    if (photo.photoStatus !== "approved") {
      throw new AppServiceError("Photo not available.", 404, "PHOTO_NOT_AVAILABLE");
    }
    const viewer = store.userAccounts[viewerId];
    const owner = store.userAccounts[profile.ownerUserId];
    if (!viewer || viewer.accountStatus !== "active") {
      throw new AppServiceError("Verified member account required.", 403, "FORBIDDEN");
    }
    if (!owner || owner.accountStatus !== "active") {
      throw new AppServiceError("Photo not available.", 404, "PHOTO_NOT_AVAILABLE");
    }
    const viewerProfile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === viewerId
    );
    const blocked =
      viewerProfile &&
      Object.values(store.blocks).some(
        (b) =>
          (b.blockerProfileId === viewerProfile.id &&
            b.blockedProfileId === profile.id) ||
          (b.blockerProfileId === profile.id &&
            b.blockedProfileId === viewerProfile.id)
      );
    if (blocked) {
      throw new AppServiceError("Photo not available.", 403, "BLOCKED_INTERACTION");
    }
    if (profile.profileStatus !== "published" || !profile.discoverable) {
      throw new AppServiceError("Photo not available.", 404, "PHOTO_NOT_AVAILABLE");
    }
    if (photo.visibility === "hidden") {
      throw new AppServiceError("Photo is hidden by member.", 403, "PHOTO_HIDDEN");
    }
  }

  return {
    buffer: readPrivatePhotoBinary(photo.blurredStoragePath),
    mimeType: "image/webp",
  };
}

export function requestAccountDeletion(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): AccountDeletionRequestRecord {
  const parsed = accountDeletionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid deletion request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const account = store.userAccounts[actorUserId];
  if (!account) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }

  // QA-03: Prevent duplicate active deletion requests
  const existingDeletion = Object.values(store.accountDeletionRequests).find(
    (d) =>
      d.userId === actorUserId &&
      (d.status === "requested" ||
        d.status === "under_review" ||
        d.status === "scheduled")
  );
  if (existingDeletion) {
    throw new AppServiceError(
      "An account deletion request is already scheduled for this account.",
      409,
      "DELETION_ALREADY_SCHEDULED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  const scheduledFor = new Date(
    nowMs + DELETION_RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const profile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === actorUserId
  );
  if (profile) {
    profile.profileStatus = "deletion_requested";
    profile.discoverable = false;
    profile.updatedAt = nowIso;

    // Immediately revoke any active family delegations
    for (const del of Object.values(store.familyDelegations)) {
      if (del.profileId === profile.id && del.status !== "revoked") {
        del.status = "revoked";
        del.revokedAt = nowIso;
        del.permissions = {
          canEditBasicProfile: false,
          canManagePreferences: false,
          canUploadPhotos: false,
          canSendInterests: false,
          canApproveContactSharing: false,
        };
      }
    }

    // QA-03: Immediately revoke active contact-share requests and photo-reveal grants
    for (const req of Object.values(store.contactShareRequests)) {
      if (
        (req.requesterProfileId === profile.id ||
          req.recipientProfileId === profile.id) &&
        (req.status === "pending" ||
          req.status === "approved" ||
          req.status === "partially_approved")
      ) {
        req.status = "revoked";
        req.approvedFields = [];
        req.revokedAt = nowIso;
      }
    }

    for (const grant of Object.values(store.photoRevealGrants)) {
      if (
        (grant.ownerProfileId === profile.id ||
          grant.viewerProfileId === profile.id) &&
        grant.status === "active"
      ) {
        grant.status = "revoked";
        grant.revokedAt = nowIso;
      }
    }
  }

  const requestRecord: AccountDeletionRequestRecord = {
    id: crypto.randomUUID(),
    userId: actorUserId,
    reason: parsed.data.reason,
    status: "scheduled",
    retentionDays: DELETION_RETENTION_DAYS,
    scheduledFor,
    requestedAt: nowIso,
    completedAt: null,
    resolutionNote:
      "Profile hidden immediately; permanent purge scheduled after 30-day retention window unless cancelled via Support.",
  };

  store.accountDeletionRequests[requestRecord.id] = requestRecord;
  store.consentRecords.push({
    id: crypto.randomUUID(),
    actorUserId,
    profileId: profile?.id ?? null,
    purpose: "account_deletion_requested",
    consentVersion: "1.0",
    decision: "withdrawn",
    scope: { retentionDays: DELETION_RETENTION_DAYS, scheduledFor },
    occurredAt: nowIso,
  });

  appendAudit(
    actorUserId,
    "account.deletion_requested",
    "account_deletion_requests",
    requestRecord.id,
    { retentionDays: DELETION_RETENTION_DAYS },
    ip
  );
  persistStore(store);

  return requestRecord;
}
