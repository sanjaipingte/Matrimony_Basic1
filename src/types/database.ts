export type AccountStatus =
  | "pending_verification"
  | "active"
  | "suspended"
  | "closed";

export type UserRoleCode =
  | "member"
  | "family_manager"
  | "support_agent"
  | "matchmaker"
  | "moderator"
  | "super_admin";

export type ProfileStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "paused"
  | "hidden"
  | "suspended"
  | "deletion_requested"
  | "deleted";

export type ProfileCreatedBy =
  | "self"
  | "father"
  | "mother"
  | "son"
  | "daughter"
  | "brother"
  | "sister"
  | "spouse_partner"
  | "relative"
  | "friend"
  | "guardian"
  | "other";

export type MaritalStatus =
  | "never_married"
  | "divorced"
  | "widowed"
  | "separated"
  | "awaiting_divorce"
  | "other"
  | "prefer_not_to_say";

export type LookupType =
  | "single_select"
  | "multi_select"
  | "dependent"
  | "admin_managed"
  | "system_status"
  | "static_enum"
  | "reference_data";

export type OtpChannel = "email" | "phone";

export type OtpPurpose =
  | "verify_email"
  | "verify_phone"
  | "password_recovery"
  | "admin_mfa";

export type OnboardingMode = "individual" | "family_manager";

export type DelegationStatus =
  | "invited"
  | "pending_owner_approval"
  | "active"
  | "revoked"
  | "expired"
  | "declined";

export interface DelegationPermissions {
  canEditBasicProfile: boolean;
  canManagePreferences: boolean;
  canUploadPhotos: boolean;
  canSendInterests: boolean;
  canApproveContactSharing: boolean;
}

export interface UserAccountRecord {
  userId: string;
  email: string;
  phone: string | null;
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  passwordHash: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  accountStatus: AccountStatus;
  preferredLanguage: string;
  termsVersion: string;
  privacyVersion: string;
  acceptedTermsAt: string;
  acceptedPrivacyAt: string;
  createdAt: string;
  updatedAt: string;
}

export type PhotoStatus = "pending" | "approved" | "rejected" | "removed";

export type PhotoVisibility =
  | "hidden"
  | "blurred"
  | "after_mutual_interest"
  | "by_owner_approval";

export type DeletionRequestStatus =
  | "requested"
  | "under_review"
  | "scheduled"
  | "completed"
  | "rejected";

export interface ProfileDraftRecord {
  id: string;
  ownerUserId: string;
  profileCode?: string;
  displayName: string;
  profileCreatedBy: ProfileCreatedBy;
  gender?: string;
  seeking: string;
  maritalStatus: MaritalStatus;
  city: string;
  state: string;
  country: string;
  motherTongue?: string;
  religion?: string;
  community?: string;
  subCommunity?: string;
  educationLevel?: string;
  professionCategory?: string;
  heightCm?: number | null;
  profileSummary: string;
  profileStatus: ProfileStatus;
  discoverable: boolean;
  profileCompletion?: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Restricted personal & contact fields — NEVER returned on public or limited discovery views.
 */
export interface ProfilePrivateRecord {
  profileId: string;
  legalName: string;
  contactEmail: string;
  contactPhone: string;
  exactDateOfBirth: string;
  exactAddress: string;
  familyDetailsPrivate: {
    fatherOccupation?: string;
    motherOccupation?: string;
    siblingsSummary?: string;
    familyValuesNote?: string;
  };
  incomePrivate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfilePreferencesRecord {
  profileId: string;
  ageMin: number | null;
  ageMax: number | null;
  preferredCountries: string[];
  preferredStates: string[];
  preferredCities: string[];
  maritalStatuses: MaritalStatus[];
  educationPreferences: string[];
  professionPreferences: string[];
  religionPreferences: string[];
  communityPreferences: string[];
  heightMinCm: number | null;
  heightMaxCm: number | null;
  relocationOpen: boolean;
  childrenPreference: string;
  otherPreferences: string;
  updatedAt: string;
}

export interface ProfilePhotoRecord {
  id: string;
  profileId: string;
  storagePath: string;
  blurredStoragePath: string;
  mimeType: string;
  sizeBytes: number;
  displayOrder: number;
  photoStatus: PhotoStatus;
  visibility: PhotoVisibility;
  isPrimary: boolean;
  createdAt: string;
}

export interface AccountDeletionRequestRecord {
  id: string;
  userId: string;
  reason: string;
  status: DeletionRequestStatus;
  retentionDays: number;
  scheduledFor: string;
  requestedAt: string;
  completedAt: string | null;
  resolutionNote: string | null;
}

export type InterestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "withdrawn"
  | "expired";

export type ReportStatus = "open" | "investigating" | "resolved" | "dismissed";

export type NotificationChannel =
  | "in_app"
  | "email"
  | "sms"
  | "whatsapp"
  | "push";

export interface ShortlistRecord {
  id: string;
  ownerProfileId: string;
  shortlistedProfileId: string;
  createdAt: string;
}

export interface InterestRecord {
  id: string;
  senderProfileId: string;
  recipientProfileId: string;
  status: InterestStatus;
  message: string;
  expiresAt: string;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlockRecord {
  id: string;
  blockerProfileId: string;
  blockedProfileId: string;
  reasonCategory: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  reporterProfileId: string;
  reportedProfileId: string;
  category: string;
  description: string;
  status: ReportStatus;
  assignedAdminUserId: string | null;
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  notificationType: string;
  channel: NotificationChannel;
  safePayload: {
    title: string;
    body: string;
    actionPath?: string;
    relatedEntityId?: string;
  };
  status: "queued" | "sent" | "delivered" | "failed" | "read";
  createdAt: string;
  sentAt: string | null;
  readAt: string | null;
}

// --- Phase 5: Mutual Contact Sharing & Photo Reveal ---
export type ContactShareField =
  | "contact_phone"
  | "contact_email"
  | "exact_address"
  | "family_details_private";

export type ContactShareStatus =
  | "pending"
  | "approved"
  | "partially_approved"
  | "declined"
  | "revoked"
  | "expired";

export interface ContactShareRequestRecord {
  id: string;
  requesterProfileId: string;
  recipientProfileId: string;
  requestedFields: ContactShareField[];
  approvedFields: ContactShareField[];
  status: ContactShareStatus;
  requesterConsentedAt: string;
  recipientDecidedBy: string | null;
  consentVersion: string;
  expiresAt: string;
  decidedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface PhotoRevealGrantRecord {
  id: string;
  ownerProfileId: string;
  viewerProfileId: string;
  status: "active" | "revoked";
  grantedAt: string;
  revokedAt: string | null;
}

// --- Phase 6: Commerce, Plans, Payments, Subscriptions & Webhooks ---
export interface PlanRecord {
  id: string;
  planCode: string;
  planName: string;
  description: string;
  pricePaise: number;
  currency: "INR";
  durationDays: number | null;
  isActive: boolean;
  displayOrder: number;
  features: {
    activeInterestLimit: number;
    contactRequestLimit: number;
    advancedSearch: boolean;
    prioritySupport: boolean;
    dedicatedMatchmaker: boolean;
  };
  updatedAt: string;
}

export type OrderStatus =
  | "created"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded"
  | "disputed";

export interface OrderRecord {
  id: string;
  userId: string;
  planId: string;
  planCode: string;
  orderType: "subscription" | "assisted_matchmaking";
  amountPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: "INR";
  status: OrderStatus;
  gatewayOrderId: string;
  receiptNumber: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  gatewayName: string;
  gatewayPaymentId: string;
  gatewaySignatureVerified: boolean;
  amountPaise: number;
  currency: "INR";
  status:
    | "created"
    | "pending"
    | "authorized"
    | "captured"
    | "failed"
    | "refunded"
    | "partially_refunded"
    | "disputed";
  failureCode: string | null;
  failureDescription: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  planId: string;
  planCode: string;
  orderId: string;
  status:
    | "pending"
    | "active"
    | "expired"
    | "cancelled"
    | "refunded"
    | "payment_failed"
    | "disputed";
  startsAt: string;
  endsAt: string;
  entitlementsSnapshot: PlanRecord["features"];
  autoRenew: boolean;
  createdAt: string;
}

export interface WebhookEventRecord {
  id: string;
  provider: string;
  providerEventId: string;
  eventType: string;
  processingStatus: "received" | "processing" | "processed" | "failed";
  receivedAt: string;
  processedAt: string | null;
  errorSummary: string | null;
}

// --- Phase 7: Admin, Assisted Matchmaking, Support & CMS ---
export interface MatchmakerCaseRecord {
  id: string;
  customerProfileId: string;
  assignedMatchmakerUserId: string | null;
  orderId: string | null;
  serviceScope: string;
  status:
    | "new"
    | "assigned"
    | "in_progress"
    | "waiting_for_customer"
    | "completed"
    | "cancelled";
  curatedProfileIds: string[];
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MatchmakerCaseNoteRecord {
  id: string;
  caseId: string;
  authorUserId: string;
  note: string;
  visibility: "internal" | "customer_visible";
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  userId: string;
  category: string;
  subject: string;
  description: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: "open" | "assigned" | "waiting" | "resolved" | "closed";
  assignedAgentUserId: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsPageRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  bodyMarkdown: string;
  isPublished: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export interface TestimonialRecord {
  id: string;
  displayName: string;
  story: string;
  publicationConsentRecordId: string | null;
  isApproved: boolean;
  isPublished: boolean;
  createdAt: string;
}

// --- Phase 8: Multi-channel Notification Preferences ---
export interface NotificationPreferenceRecord {
  userId: string;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsappOptIn: boolean;
  whatsappOptInAt: string | null;
  updatedAt: string;
}

export interface OnboardingDraftRecord {
  userId: string;
  onboardingMode: OnboardingMode;
  currentStep: number;
  adultEligibilityConfirmed: boolean;
  privacyDefaultsAcknowledged: boolean;
  draftPayload: {
    displayName: string;
    maritalStatus: MaritalStatus;
    city: string;
    state: string;
    country: string;
    seeking: string;
    profileCreatedBy: ProfileCreatedBy;
    profileSummary: string;
    photoVisibilityDefault: "blurred" | "hidden";
    wantAssistedInfo: boolean;
  };
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyDelegationRecord {
  id: string;
  profileId: string;
  ownerUserId: string;
  ownerEmail: string;
  ownerDisplayName: string;
  managerUserId: string | null;
  managerEmail: string;
  relationship: string;
  status: DelegationStatus;
  permissions: DelegationPermissions;
  invitedAt: string;
  ownerApprovedAt: string | null;
  revokedAt: string | null;
}

export interface ConsentRecord {
  id: string;
  actorUserId: string;
  profileId: string | null;
  purpose: string;
  consentVersion: string;
  decision: "granted" | "withdrawn" | "denied";
  scope: Record<string, unknown>;
  occurredAt: string;
}

export interface OtpChallengeRecord {
  id: string;
  userId: string | null;
  channel: OtpChannel;
  targetNormalized: string;
  purpose: OtpPurpose;
  codeHmac: string;
  attempts: number;
  maxAttempts: number;
  resendAvailableAt: string;
  expiresAt: string;
  consumedAt: string | null;
  invalidatedAt: string | null;
  requestIpHash: string | null;
  createdAt: string;
}

export interface SessionRecord {
  sessionId: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface AuditLogRecord {
  id: string;
  actorUserId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  reason: string | null;
  metadata: Record<string, unknown>;
  ipHash: string | null;
  createdAt: string;
}

export interface LookupCategoryRecord {
  id: string;
  categoryCode: string;
  categoryName: string;
  description: string;
  lookupType: LookupType;
  parentCategoryCode: string | null;
  isSystem: boolean;
  allowCustomOther: boolean;
  sourceReference: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LookupValueRecord {
  id: string;
  categoryId: string;
  categoryCode: string;
  lookupCode: string;
  displayValue: string;
  parentLookupId: string | null;
  displayOrder: number;
  isActive: boolean;
  isSystem: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
