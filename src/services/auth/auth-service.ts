import crypto from "node:crypto";
import { isAuthVerificationDisabled } from "@/config/features";
import type {
  ConsentRecord,
  DelegationPermissions,
  FamilyDelegationRecord,
  OnboardingDraftRecord,
  OtpChannel,
  OtpPurpose,
  ProfileDraftRecord,
  UserAccountRecord,
  UserRoleCode,
} from "@/types/database";
import {
  CONSENT_VERSIONS,
  createDelegationSchema,
  loginSchema,
  normalizeIndianPhone,
  onboardingSaveSchema,
  recoveryRequestSchema,
  recoveryResetSchema,
  registerSchema,
  sendOtpSchema,
  updateDelegationSchema,
  verifyOtpSchema,
} from "@/lib/validation/auth";
import {
  AppServiceError,
  computeOtpHmac,
  generateNumericOtp,
  hashIpAddress,
  hashPassword,
  isDevAdapterAllowed,
  maskChannelTarget,
  runDummyPasswordCheck,
  verifyOtpHmac,
  verifyPassword,
} from "@/services/auth/crypto";
import { checkRateLimit } from "@/services/auth/rate-limiter";
import { deliverOtp } from "@/services/auth/otp-provider";
import {
  createServerSession,
  revokeAllUserSessions,
  revokeServerSession,
} from "@/services/auth/session";
import { getStore, persistStore } from "@/services/persistence/dev-store";
import { isPostgresConfigured } from "@/services/persistence/postgres-client";

export const OTP_CONFIG = {
  ttlMs: 5 * 60 * 1000, // 5 minutes
  resendCooldownMs: 60 * 1000, // 60 seconds
  maxAttempts: 5,
  rateLimitMaxPerWindow: 5,
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
} as const;

export interface SafeAccountSummary {
  userId: string;
  email: string;
  phoneMasked: string | null;
  fullName: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  accountStatus: UserAccountRecord["accountStatus"];
  roles: UserRoleCode[];
  termsVersion: string;
  privacyVersion: string;
  adapterMode: "postgresql" | "development" | "supabase";
}

function appendAudit(
  actorUserId: string | null,
  action: string,
  targetType: string | null,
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

function appendConsent(
  actorUserId: string,
  profileId: string | null,
  purpose: string,
  consentVersion: string,
  decision: ConsentRecord["decision"],
  scope: Record<string, unknown>
): void {
  const store = getStore();
  store.consentRecords.push({
    id: crypto.randomUUID(),
    actorUserId,
    profileId,
    purpose,
    consentVersion,
    decision,
    scope,
    occurredAt: new Date().toISOString(),
  });
}

function toSafeAccount(
  account: UserAccountRecord,
  roles: UserRoleCode[]
): SafeAccountSummary {
  return {
    userId: account.userId,
    email: account.email,
    phoneMasked: account.phone ? maskChannelTarget("phone", account.phone) : null,
    fullName: account.fullName,
    emailVerified: account.emailVerified,
    phoneVerified: account.phoneVerified,
    accountStatus: account.accountStatus,
    roles,
    termsVersion: account.termsVersion,
    privacyVersion: account.privacyVersion,
    adapterMode: isPostgresConfigured()
      ? "postgresql"
      : isDevAdapterAllowed()
        ? "development"
        : "supabase",
  };
}

function findUserByEmail(email: string): UserAccountRecord | undefined {
  const normalized = email.trim().toLowerCase();
  const store = getStore();
  return Object.values(store.userAccounts).find(
    (u) => u.email.toLowerCase() === normalized
  );
}

function findProfileByOwner(ownerUserId: string): ProfileDraftRecord | undefined {
  const store = getStore();
  return Object.values(store.profiles).find((p) => p.ownerUserId === ownerUserId);
}

export function registerAccount(
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): { account: SafeAccountSummary; sessionCookie: string } {
  const ipHash = hashIpAddress(ip) ?? "local";
  const rl = checkRateLimit(`register:${ipHash}`, 10, 15 * 60 * 1000, nowMs);
  if (!rl.allowed) {
    throw new AppServiceError(
      `Too many registration attempts. Please try again in ${rl.retryAfterSeconds} seconds.`,
      429,
      "RATE_LIMITED",
      { retryAfterSeconds: rl.retryAfterSeconds }
    );
  }

  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new AppServiceError(
      firstIssue?.message ?? "Invalid registration details.",
      400,
      "VALIDATION_ERROR",
      { field: firstIssue?.path.join(".") }
    );
  }

  const data = parsed.data;
  const normalizedPhone = normalizeIndianPhone(data.phone);
  const store = getStore();

  const existingEmail = findUserByEmail(data.email);
  if (existingEmail) {
    throw new AppServiceError(
      "An account with this email already exists. Please sign in or recover your account.",
      409,
      "EMAIL_ALREADY_REGISTERED"
    );
  }

  const existingPhone = Object.values(store.userAccounts).find(
    (u) => u.phone === normalizedPhone
  );
  if (existingPhone) {
    throw new AppServiceError(
      "An account with this mobile number already exists. Please sign in.",
      409,
      "PHONE_ALREADY_REGISTERED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  const userId = crypto.randomUUID();
  const verificationDisabled = isAuthVerificationDisabled();
  const account: UserAccountRecord = {
    userId,
    email: data.email,
    phone: normalizedPhone,
    fullName: data.fullName,
    dateOfBirth: data.dateOfBirth,
    passwordHash: hashPassword(data.password),
    // Server-enforced initial states — never controllable by client payload.
    // When verification is temporarily disabled, accounts activate immediately.
    emailVerified: verificationDisabled,
    phoneVerified: verificationDisabled,
    accountStatus: verificationDisabled ? "active" : "pending_verification",
    preferredLanguage: "en",
    termsVersion: CONSENT_VERSIONS.terms,
    privacyVersion: CONSENT_VERSIONS.privacy,
    acceptedTermsAt: nowIso,
    acceptedPrivacyAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const roles: UserRoleCode[] =
    data.onboardingMode === "family_manager"
      ? ["family_manager"]
      : ["member"];

  store.userAccounts[userId] = account;
  store.userRoles[userId] = roles;

  let profileId: string | null = null;
  if (data.onboardingMode === "individual") {
    profileId = crypto.randomUUID();
    store.profiles[profileId] = {
      id: profileId,
      ownerUserId: userId,
      displayName: data.fullName.split(" ")[0] || data.fullName,
      profileCreatedBy: "self",
      maritalStatus: "never_married",
      city: "",
      state: "",
      country: "India",
      seeking: "",
      profileSummary: "",
      profileStatus: "draft",
      discoverable: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    store.profilePrivate[profileId] = {
      profileId,
      legalName: data.fullName,
      contactEmail: data.email,
      contactPhone: normalizedPhone,
      exactDateOfBirth: data.dateOfBirth,
      exactAddress: "",
      incomePrivate: "",
      familyDetailsPrivate: {
        fatherOccupation: "",
        motherOccupation: "",
        siblingsSummary: "",
        familyValuesNote: "",
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  }

  store.onboardingDrafts[userId] = {
    userId,
    onboardingMode: data.onboardingMode,
    currentStep: 1,
    adultEligibilityConfirmed: true,
    privacyDefaultsAcknowledged: false,
    draftPayload: {
      displayName: data.fullName.split(" ")[0] || data.fullName,
      maritalStatus: "never_married",
      city: "",
      state: "",
      country: "India",
      seeking: "",
      profileCreatedBy: data.onboardingMode === "family_manager" ? "father" : "self",
      profileSummary: "",
      photoVisibilityDefault: "blurred",
      wantAssistedInfo: false,
    },
    completedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  // QA-13: Link pre-existing family delegation invites only once email verification
  // completes, or immediately when verification is temporarily disabled.
  if (verificationDisabled) {
    for (const delegation of Object.values(store.familyDelegations)) {
      if (
        delegation.managerEmail.toLowerCase() === account.email.toLowerCase() &&
        !delegation.managerUserId &&
        delegation.status === "invited"
      ) {
        delegation.managerUserId = account.userId;
        if (delegation.ownerApprovedAt) {
          delegation.status = "active";
        }
      }
    }
  }

  appendConsent(userId, profileId, "terms_of_service", CONSENT_VERSIONS.terms, "granted", {
    channel: "registration",
  });
  appendConsent(userId, profileId, "privacy_policy", CONSENT_VERSIONS.privacy, "granted", {
    channel: "registration",
  });
  appendConsent(
    userId,
    profileId,
    "adult_eligibility_18_plus",
    CONSENT_VERSIONS.adultEligibility,
    "granted",
    { onboardingMode: data.onboardingMode }
  );
  appendAudit(
    userId,
    "account.registered",
    "user_accounts",
    userId,
    {
      onboardingMode: data.onboardingMode,
      ...(verificationDisabled ? { verificationDisabledTemporarily: true } : {}),
    },
    ip
  );

  persistStore(store);
  const { cookieValue } = createServerSession(userId, nowMs);

  return {
    account: toSafeAccount(account, roles),
    sessionCookie: cookieValue,
  };
}

export function loginAccount(
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): { account: SafeAccountSummary; sessionCookie: string } {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid login credentials.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { email, password } = parsed.data;
  const ipHash = hashIpAddress(ip) ?? "local";
  // QA-09: Rate-limit by both IP (blocks spraying) and (IP + email) (prevents targeted remote lockout DoS)
  const ipRl = checkRateLimit(`login:ip:${ipHash}`, 30, 15 * 60 * 1000, nowMs);
  if (!ipRl.allowed) {
    throw new AppServiceError(
      `Too many sign-in attempts from this network. Please wait ${ipRl.retryAfterSeconds} seconds.`,
      429,
      "RATE_LIMITED",
      { retryAfterSeconds: ipRl.retryAfterSeconds }
    );
  }
  const rl = checkRateLimit(
    `login:${ipHash}:${email}`,
    8,
    15 * 60 * 1000,
    nowMs
  );
  if (!rl.allowed) {
    throw new AppServiceError(
      `Too many sign-in attempts. Please wait ${rl.retryAfterSeconds} seconds.`,
      429,
      "RATE_LIMITED",
      { retryAfterSeconds: rl.retryAfterSeconds }
    );
  }

  const store = getStore();
  const verificationDisabled = isAuthVerificationDisabled();
  const nowIso = new Date(nowMs).toISOString();
  let account = findUserByEmail(email);

  if (verificationDisabled) {
    if (!account) {
      // Verification temporarily disabled: save Sign In details directly into
      // PostgreSQL as a new active member account + free profile draft.
      const localPart = email.split("@")[0] || "SAANJH Member";
      const derivedName =
        localPart
          .replace(/[._-]+/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .split(" ")
          .map((part) =>
            part ? part.charAt(0).toUpperCase() + part.slice(1) : ""
          )
          .join(" ")
          .slice(0, 80) || "SAANJH Member";

      const userId = crypto.randomUUID();
      account = {
        userId,
        email,
        phone: null,
        fullName: derivedName,
        dateOfBirth: "1995-01-01",
        passwordHash: hashPassword(password),
        emailVerified: true,
        phoneVerified: false,
        accountStatus: "active",
        preferredLanguage: "en",
        termsVersion: CONSENT_VERSIONS.terms,
        privacyVersion: CONSENT_VERSIONS.privacy,
        acceptedTermsAt: nowIso,
        acceptedPrivacyAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.userAccounts[userId] = account;
      store.userRoles[userId] = ["member"];

      const profileId = crypto.randomUUID();
      store.profiles[profileId] = {
        id: profileId,
        ownerUserId: userId,
        displayName: derivedName.split(" ")[0] || derivedName,
        profileCreatedBy: "self",
        maritalStatus: "never_married",
        city: "",
        state: "",
        country: "India",
        seeking: "",
        profileSummary: "",
        profileStatus: "draft",
        discoverable: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.profilePrivate[profileId] = {
        profileId,
        legalName: derivedName,
        contactEmail: email,
        contactPhone: "",
        exactDateOfBirth: "1995-01-01",
        exactAddress: "",
        incomePrivate: "",
        familyDetailsPrivate: {
          fatherOccupation: "",
          motherOccupation: "",
          siblingsSummary: "",
          familyValuesNote: "",
        },
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.onboardingDrafts[userId] = {
        userId,
        onboardingMode: "individual",
        currentStep: 1,
        adultEligibilityConfirmed: true,
        privacyDefaultsAcknowledged: false,
        draftPayload: {
          displayName: derivedName.split(" ")[0] || derivedName,
          maritalStatus: "never_married",
          city: "",
          state: "",
          country: "India",
          seeking: "",
          profileCreatedBy: "self",
          profileSummary: "",
          photoVisibilityDefault: "blurred",
          wantAssistedInfo: false,
        },
        completedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      appendConsent(
        userId,
        profileId,
        "terms_of_service",
        CONSENT_VERSIONS.terms,
        "granted",
        { channel: "sign_in_verification_disabled" }
      );
      appendConsent(
        userId,
        profileId,
        "privacy_policy",
        CONSENT_VERSIONS.privacy,
        "granted",
        { channel: "sign_in_verification_disabled" }
      );
    } else {
      if (
        account.accountStatus === "suspended" ||
        account.accountStatus === "closed"
      ) {
        throw new AppServiceError(
          "This account is not active. Please contact SAANJH Support.",
          403,
          "ACCOUNT_DISABLED"
        );
      }
      if (account.accountStatus === "pending_verification") {
        account.accountStatus = "active";
        account.emailVerified = true;
      }
      account.updatedAt = nowIso;
    }

    const roles = store.userRoles[account.userId] ?? ["member"];
    appendAudit(
      account.userId,
      "account.logged_in",
      "user_accounts",
      account.userId,
      { verificationDisabledTemporarily: true },
      ip
    );
    persistStore(store);

    const { cookieValue } = createServerSession(account.userId, nowMs);
    return {
      account: toSafeAccount(account, roles),
      sessionCookie: cookieValue,
    };
  }

  if (!account) {
    // Constant-time dummy scrypt work prevents timing side-channel email enumeration
    runDummyPasswordCheck(password);
    throw new AppServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }
  if (!verifyPassword(password, account.passwordHash)) {
    throw new AppServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  if (account.accountStatus === "suspended" || account.accountStatus === "closed") {
    throw new AppServiceError(
      "This account is not active. Please contact SAANJH Support.",
      403,
      "ACCOUNT_DISABLED"
    );
  }

  const roles = store.userRoles[account.userId] ?? ["member"];
  appendAudit(account.userId, "account.logged_in", "user_accounts", account.userId, {}, ip);
  persistStore(store);

  const { cookieValue } = createServerSession(account.userId, nowMs);
  return {
    account: toSafeAccount(account, roles),
    sessionCookie: cookieValue,
  };
}

export function logoutAccount(sessionId: string, userId: string): void {
  revokeServerSession(sessionId);
  const store = getStore();
  appendAudit(userId, "account.logged_out", "user_accounts", userId, {});
  persistStore(store);
}

export function getSessionAccountSummary(userId: string): SafeAccountSummary {
  const store = getStore();
  const account = store.userAccounts[userId];
  if (!account) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }
  const roles = store.userRoles[userId] ?? ["member"];
  return toSafeAccount(account, roles);
}

export async function issueOtpChallenge(
  params: {
    userId: string | null;
    rawInput: unknown;
    ip?: string | null;
    nowMs?: number;
  }
): Promise<{
  challengeId: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  maskedTarget: string;
  expiresAt: string;
  resendAvailableAt: string;
  maxAttempts: number;
  adapterMode: "development" | "provider";
  providerNotice: string;
  otpDisclaimer: string;
  devPreviewCode?: string;
}> {
  const nowMs = params.nowMs ?? Date.now();
  const parsed = sendOtpSchema.safeParse(params.rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid OTP request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { channel, purpose } = parsed.data;
  const store = getStore();

  let targetNormalized: string;
  let ownerUserId: string | null = params.userId;

  if (purpose === "password_recovery") {
    if (channel !== "email" || !parsed.data.target) {
      throw new AppServiceError(
        "Enter your registered email address to request a recovery code.",
        400,
        "VALIDATION_ERROR"
      );
    }
    targetNormalized = parsed.data.target.trim().toLowerCase();
    const matched = findUserByEmail(targetNormalized);
    ownerUserId = matched?.userId ?? null;
    if (!matched) {
      throw new AppServiceError(
        "No SAANJH account matches that email address.",
        404,
        "ACCOUNT_NOT_FOUND"
      );
    }
  } else {
    if (!params.userId) {
      throw new AppServiceError("Authentication required.", 401, "UNAUTHORIZED");
    }
    const account = store.userAccounts[params.userId];
    if (!account) {
      throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
    }
    if (channel === "email") {
      targetNormalized = account.email.toLowerCase();
    } else {
      if (!account.phone) {
        throw new AppServiceError(
          "No mobile number is associated with this account.",
          400,
          "PHONE_MISSING"
        );
      }
      targetNormalized = account.phone;
    }
  }

  // Check active resend cooldown before consuming a rate-limit slot
  const existingForTarget = Object.values(store.otpChallenges)
    .filter(
      (c) =>
        c.channel === channel &&
        c.targetNormalized === targetNormalized &&
        c.purpose === purpose &&
        !c.consumedAt &&
        !c.invalidatedAt
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const latest = existingForTarget[0];
  if (latest && Date.parse(latest.resendAvailableAt) > nowMs) {
    const waitSeconds = Math.ceil(
      (Date.parse(latest.resendAvailableAt) - nowMs) / 1000
    );
    throw new AppServiceError(
      `Please wait ${waitSeconds} seconds before requesting a new verification code.`,
      429,
      "OTP_RESEND_COOLDOWN",
      { retryAfterSeconds: waitSeconds }
    );
  }

  // Enforce sliding-window rate limit per target
  const rl = checkRateLimit(
    `otp_send:${channel}:${targetNormalized}:${purpose}`,
    OTP_CONFIG.rateLimitMaxPerWindow,
    OTP_CONFIG.rateLimitWindowMs,
    nowMs
  );
  if (!rl.allowed) {
    throw new AppServiceError(
      `Verification code rate limit reached. Try again in ${rl.retryAfterSeconds} seconds.`,
      429,
      "OTP_RATE_LIMITED",
      { retryAfterSeconds: rl.retryAfterSeconds }
    );
  }

  // Invalidate prior pending challenges for same target + purpose
  const nowIso = new Date(nowMs).toISOString();
  for (const prev of existingForTarget) {
    prev.invalidatedAt = nowIso;
  }

  const challengeId = crypto.randomUUID();
  const code = generateNumericOtp();
  const codeHmac = computeOtpHmac(challengeId, code);
  const expiresAt = new Date(nowMs + OTP_CONFIG.ttlMs).toISOString();
  const resendAvailableAt = new Date(
    nowMs + OTP_CONFIG.resendCooldownMs
  ).toISOString();

  // Deliver via configured provider (fails closed in production if unconfigured)
  const delivery = await deliverOtp({
    channel,
    target: targetNormalized,
    purpose,
    code,
    expiresInMinutes: OTP_CONFIG.ttlMs / 60000,
  });

  // Store ONLY the HMAC hash — NEVER the plaintext OTP code!
  store.otpChallenges[challengeId] = {
    id: challengeId,
    userId: ownerUserId,
    channel,
    targetNormalized,
    purpose,
    codeHmac,
    attempts: 0,
    maxAttempts: OTP_CONFIG.maxAttempts,
    resendAvailableAt,
    expiresAt,
    consumedAt: null,
    invalidatedAt: null,
    requestIpHash: hashIpAddress(params.ip),
    createdAt: nowIso,
  };

  appendAudit(
    ownerUserId,
    "otp.issued",
    "otp_challenges",
    challengeId,
    { channel, purpose, adapterMode: delivery.adapterMode },
    params.ip
  );
  persistStore(store);

  return {
    challengeId,
    channel,
    purpose,
    maskedTarget: maskChannelTarget(channel, targetNormalized),
    expiresAt,
    resendAvailableAt,
    maxAttempts: OTP_CONFIG.maxAttempts,
    adapterMode: delivery.adapterMode,
    providerNotice: delivery.providerNotice,
    otpDisclaimer:
      "OTP verification confirms control of your email or phone channel only — it does not verify legal identity.",
    ...(delivery.devPreviewCode ? { devPreviewCode: delivery.devPreviewCode } : {}),
  };
}

export function verifyOtpChallenge(params: {
  userId: string | null;
  rawInput: unknown;
  ip?: string | null;
  nowMs?: number;
}): {
  verified: boolean;
  account?: SafeAccountSummary;
  message: string;
} {
  const nowMs = params.nowMs ?? Date.now();
  const parsed = verifyOtpSchema.safeParse(params.rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid verification input.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { challengeId, channel, purpose, code } = parsed.data;
  const store = getStore();
  const challenge = store.otpChallenges[challengeId];

  if (
    !challenge ||
    challenge.channel !== channel ||
    challenge.purpose !== purpose
  ) {
    throw new AppServiceError(
      "Verification challenge not found. Please request a new code.",
      404,
      "OTP_NOT_FOUND"
    );
  }

  if (purpose !== "password_recovery" && challenge.userId !== params.userId) {
    throw new AppServiceError(
      "You are not authorized to verify this challenge.",
      403,
      "FORBIDDEN"
    );
  }

  if (challenge.consumedAt) {
    throw new AppServiceError(
      "This verification code has already been used.",
      400,
      "OTP_ALREADY_USED"
    );
  }

  if (challenge.invalidatedAt) {
    throw new AppServiceError(
      "This verification code is no longer valid. Please request a fresh code.",
      400,
      "OTP_INVALIDATED"
    );
  }

  if (Date.parse(challenge.expiresAt) <= nowMs) {
    challenge.invalidatedAt = new Date(nowMs).toISOString();
    persistStore(store);
    throw new AppServiceError(
      "Verification code expired. Please request a new code.",
      400,
      "OTP_EXPIRED"
    );
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    challenge.invalidatedAt = new Date(nowMs).toISOString();
    persistStore(store);
    throw new AppServiceError(
      "Maximum verification attempts exceeded. Please request a new code.",
      429,
      "OTP_MAX_ATTEMPTS_EXCEEDED"
    );
  }

  const matched = verifyOtpHmac(challenge.id, code, challenge.codeHmac);
  if (!matched) {
    challenge.attempts += 1;
    const remainingAttempts = Math.max(
      0,
      challenge.maxAttempts - challenge.attempts
    );
    if (remainingAttempts === 0) {
      challenge.invalidatedAt = new Date(nowMs).toISOString();
    }
    persistStore(store);
    throw new AppServiceError(
      remainingAttempts > 0
        ? `Incorrect verification code. ${remainingAttempts} attempt(s) remaining.`
        : "Maximum verification attempts exceeded. Please request a new code.",
      remainingAttempts > 0 ? 400 : 429,
      remainingAttempts > 0 ? "OTP_INCORRECT" : "OTP_MAX_ATTEMPTS_EXCEEDED",
      { remainingAttempts }
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  challenge.consumedAt = nowIso;

  let accountSummary: SafeAccountSummary | undefined;
  if (
    challenge.userId &&
    purpose !== "password_recovery" &&
    purpose !== "admin_mfa"
  ) {
    const account = store.userAccounts[challenge.userId];
    if (account) {
      if (channel === "email") {
        account.emailVerified = true;
        // QA-13: Link pending family delegation invitations ONLY after email ownership is verified via OTP
        for (const delegation of Object.values(store.familyDelegations)) {
          if (
            delegation.managerEmail.toLowerCase() ===
              account.email.toLowerCase() &&
            !delegation.managerUserId &&
            delegation.status === "invited"
          ) {
            delegation.managerUserId = account.userId;
            if (delegation.ownerApprovedAt) {
              delegation.status = "active";
            }
          }
        }
      } else {
        account.phoneVerified = true;
      }
      if (account.accountStatus === "pending_verification") {
        account.accountStatus = "active";
      }
      account.updatedAt = nowIso;
      const roles = store.userRoles[account.userId] ?? ["member"];
      accountSummary = toSafeAccount(account, roles);
    }
  }

  appendAudit(
    challenge.userId,
    "otp.verified",
    "otp_challenges",
    challenge.id,
    { channel, purpose },
    params.ip
  );
  persistStore(store);

  return {
    verified: true,
    account: accountSummary,
    message:
      channel === "email"
        ? "Email channel verified successfully. (Confirms email control only, not legal identity.)"
        : "Phone channel verified successfully. (Confirms mobile number control only, not legal identity.)",
  };
}

export async function requestAccountRecovery(
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
) {
  const ipHash = hashIpAddress(ip) ?? "local";
  const ipRl = checkRateLimit(`recovery:ip:${ipHash}`, 10, 15 * 60 * 1000, nowMs);
  if (!ipRl.allowed) {
    throw new AppServiceError(
      `Too many recovery requests. Please wait ${ipRl.retryAfterSeconds} seconds.`,
      429,
      "RATE_LIMITED",
      { retryAfterSeconds: ipRl.retryAfterSeconds }
    );
  }

  const parsed = recoveryRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      400,
      "VALIDATION_ERROR"
    );
  }

  return issueOtpChallenge({
    userId: null,
    rawInput: {
      channel: "email",
      purpose: "password_recovery",
      target: parsed.data.email,
    },
    ip,
    nowMs,
  });
}

export function resetAccountPassword(
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): { reset: true; message: string } {
  const ipHash = hashIpAddress(ip) ?? "local";
  const ipRl = checkRateLimit(
    `recovery_reset:ip:${ipHash}`,
    15,
    15 * 60 * 1000,
    nowMs
  );
  if (!ipRl.allowed) {
    throw new AppServiceError(
      `Too many password reset attempts. Please wait ${ipRl.retryAfterSeconds} seconds.`,
      429,
      "RATE_LIMITED",
      { retryAfterSeconds: ipRl.retryAfterSeconds }
    );
  }

  const parsed = recoveryResetSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid password reset details.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const { email, challengeId, code, newPassword } = parsed.data;
  const account = findUserByEmail(email);
  if (!account) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }

  const store = getStore();
  const challenge = store.otpChallenges[challengeId];
  if (!challenge || challenge.userId !== account.userId) {
    throw new AppServiceError(
      "Recovery challenge does not match this account.",
      403,
      "FORBIDDEN"
    );
  }

  verifyOtpChallenge({
    userId: account.userId,
    rawInput: {
      challengeId,
      channel: "email",
      purpose: "password_recovery",
      code,
    },
    ip,
    nowMs,
  });

  account.passwordHash = hashPassword(newPassword);
  account.updatedAt = new Date(nowMs).toISOString();
  revokeAllUserSessions(account.userId);
  appendAudit(
    account.userId,
    "account.password_reset",
    "user_accounts",
    account.userId,
    {},
    ip
  );
  persistStore(store);

  return {
    reset: true,
    message:
      "Password updated securely. All previous sessions were signed out; please sign in with your new password.",
  };
}

export function getOnboardingOverview(userId: string): {
  account: SafeAccountSummary;
  draft: OnboardingDraftRecord;
  profile: ProfileDraftRecord | null;
  delegationsAsOwner: FamilyDelegationRecord[];
  delegationsAsManager: FamilyDelegationRecord[];
  recentConsents: ConsentRecord[];
} {
  const store = getStore();
  const account = store.userAccounts[userId];
  if (!account) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }
  const roles = store.userRoles[userId] ?? ["member"];
  const draft = store.onboardingDrafts[userId];
  if (!draft) {
    throw new AppServiceError(
      "Onboarding draft not found.",
      404,
      "DRAFT_NOT_FOUND"
    );
  }

  const profile = findProfileByOwner(userId) ?? null;

  const delegationsAsOwner = Object.values(store.familyDelegations).filter(
    (d) => d.ownerUserId === userId
  );

  const delegationsAsManager = Object.values(store.familyDelegations).filter(
    (d) =>
      d.managerUserId === userId ||
      d.managerEmail.toLowerCase() === account.email.toLowerCase()
  );

  const recentConsents = store.consentRecords
    .filter((c) => c.actorUserId === userId)
    .slice(-10)
    .reverse();

  return {
    account: toSafeAccount(account, roles),
    draft,
    profile,
    delegationsAsOwner,
    delegationsAsManager,
    recentConsents,
  };
}

export function saveOnboardingProgress(
  userId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): {
  draft: OnboardingDraftRecord;
  profile: ProfileDraftRecord | null;
  canPublish: boolean;
  publishBlockedReason: string | null;
} {
  const parsed = onboardingSaveSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid onboarding draft data.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const data = parsed.data;
  const store = getStore();
  const account = store.userAccounts[userId];
  if (!account) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }

  const isVerified =
    account.accountStatus === "active" &&
    (account.emailVerified || account.phoneVerified);

  if (data.requestPublish && !isVerified) {
    throw new AppServiceError(
      "Unverified accounts cannot publish a profile. Complete email or phone OTP verification first.",
      403,
      "UNVERIFIED_ACCOUNT_CANNOT_PUBLISH"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  const existingDraft = store.onboardingDrafts[userId];
  const updatedDraft: OnboardingDraftRecord = {
    userId,
    onboardingMode: data.onboardingMode,
    currentStep: data.currentStep,
    adultEligibilityConfirmed: data.adultEligibilityConfirmed,
    privacyDefaultsAcknowledged: data.privacyDefaultsAcknowledged,
    draftPayload: data.draftPayload,
    completedAt: data.markComplete ? nowIso : (existingDraft?.completedAt ?? null),
    createdAt: existingDraft?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
  store.onboardingDrafts[userId] = updatedDraft;

  let profile = findProfileByOwner(userId) ?? null;
  if (data.onboardingMode === "individual") {
    if (!profile) {
      const profileId = crypto.randomUUID();
      profile = {
        id: profileId,
        ownerUserId: userId,
        displayName: data.draftPayload.displayName || account.fullName,
        profileCreatedBy: data.draftPayload.profileCreatedBy,
        maritalStatus: data.draftPayload.maritalStatus,
        city: data.draftPayload.city,
        state: data.draftPayload.state,
        country: data.draftPayload.country,
        seeking: data.draftPayload.seeking,
        profileSummary: data.draftPayload.profileSummary,
        profileStatus: "draft",
        discoverable: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.profiles[profileId] = profile;
    } else {
      profile.displayName = data.draftPayload.displayName || profile.displayName;
      profile.profileCreatedBy = data.draftPayload.profileCreatedBy;
      profile.maritalStatus = data.draftPayload.maritalStatus;
      profile.city = data.draftPayload.city;
      profile.state = data.draftPayload.state;
      profile.country = data.draftPayload.country;
      profile.seeking = data.draftPayload.seeking;
      profile.profileSummary = data.draftPayload.profileSummary;
      profile.updatedAt = nowIso;
    }

    if (data.requestPublish && isVerified) {
      if (!data.adultEligibilityConfirmed || !data.privacyDefaultsAcknowledged) {
        throw new AppServiceError(
          "Confirm adult eligibility and privacy defaults before requesting publication.",
          400,
          "CONSENT_REQUIRED"
        );
      }
      // QA-33: Never downgrade an already-published profile back to pending_review / hidden
      if (profile.profileStatus === "draft") {
        profile.profileStatus = "pending_review";
        profile.discoverable = false;
      }
    }
  }

  if (data.privacyDefaultsAcknowledged) {
    appendConsent(
      userId,
      profile?.id ?? null,
      "privacy_defaults_onboarding",
      CONSENT_VERSIONS.privacy,
      "granted",
      {
        photoVisibilityDefault: data.draftPayload.photoVisibilityDefault,
        mutualContactConsentRequired: true,
      }
    );
  }

  appendAudit(
    userId,
    "onboarding.saved",
    "onboarding_drafts",
    userId,
    {
      step: data.currentStep,
      mode: data.onboardingMode,
      requestPublish: Boolean(data.requestPublish),
    },
    ip
  );
  persistStore(store);

  return {
    draft: updatedDraft,
    profile,
    canPublish: isVerified,
    publishBlockedReason: isVerified
      ? null
      : "Complete email or phone OTP verification before your profile can leave draft status.",
  };
}

export function createFamilyDelegation(
  actorUserId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): FamilyDelegationRecord {
  const parsed = createDelegationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid family delegation request.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const data = parsed.data;
  const store = getStore();
  const actor = store.userAccounts[actorUserId];
  if (!actor) {
    throw new AppServiceError("Account not found.", 404, "ACCOUNT_NOT_FOUND");
  }

  if (data.counterpartyEmail === actor.email.toLowerCase()) {
    throw new AppServiceError(
      "Family delegation requires a separate account for the family manager.",
      400,
      "SEPARATE_LOGIN_REQUIRED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();

  if (data.initiatorMode === "owner_invites_manager") {
    const profile = findProfileByOwner(actorUserId);
    if (!profile) {
      throw new AppServiceError(
        "Create an individual adult profile draft first before inviting a family manager.",
        400,
        "OWNER_PROFILE_REQUIRED"
      );
    }

    const requestedPerms: DelegationPermissions = {
      canEditBasicProfile: data.permissions?.canEditBasicProfile ?? true,
      canManagePreferences: data.permissions?.canManagePreferences ?? true,
      canUploadPhotos: data.permissions?.canUploadPhotos ?? false,
      canSendInterests: data.permissions?.canSendInterests ?? false,
      // Contact sharing NEVER enabled unless adult explicitly confirms separate delegation
      canApproveContactSharing:
        Boolean(data.permissions?.canApproveContactSharing) &&
        data.explicitContactConsentDelegation === true,
    };

    const managerAccount = findUserByEmail(data.counterpartyEmail);
    const existing = Object.values(store.familyDelegations).find(
      (d) =>
        d.profileId === profile.id &&
        d.managerEmail.toLowerCase() === data.counterpartyEmail &&
        d.status !== "revoked" &&
        d.status !== "declined"
    );
    if (existing) {
      throw new AppServiceError(
        "An active or pending family delegation already exists for this email.",
        409,
        "DELEGATION_EXISTS"
      );
    }

    const id = crypto.randomUUID();
    const record: FamilyDelegationRecord = {
      id,
      profileId: profile.id,
      ownerUserId: actorUserId,
      ownerEmail: actor.email,
      ownerDisplayName: profile.displayName || actor.fullName,
      managerUserId: managerAccount?.userId ?? null,
      managerEmail: data.counterpartyEmail,
      relationship: data.relationship,
      status: managerAccount ? "active" : "invited",
      permissions: requestedPerms,
      invitedAt: nowIso,
      ownerApprovedAt: nowIso,
      revokedAt: null,
    };

    store.familyDelegations[id] = record;
    appendConsent(
      actorUserId,
      profile.id,
      "family_delegation_granted",
      CONSENT_VERSIONS.familyDelegation,
      "granted",
      {
        delegationId: id,
        relationship: data.relationship,
        permissions: requestedPerms,
      }
    );
    appendAudit(
      actorUserId,
      "family_delegation.invited",
      "family_delegations",
      id,
      { relationship: data.relationship, canApproveContactSharing: requestedPerms.canApproveContactSharing },
      ip
    );
    persistStore(store);
    return record;
  }

  // Manager requests delegation from an adult profile owner:
  // ALWAYS starts as pending_owner_approval with ZERO active edit rights and contact sharing FALSE.
  const ownerAccount = findUserByEmail(data.counterpartyEmail);
  if (!ownerAccount) {
    throw new AppServiceError(
      "No registered adult profile owner was found with that email. Ask the adult member to register first so they can approve your access.",
      404,
      "ADULT_OWNER_NOT_FOUND"
    );
  }

  const ownerProfile = findProfileByOwner(ownerAccount.userId);
  if (!ownerProfile) {
    throw new AppServiceError(
      "That account does not have an adult profile draft yet.",
      400,
      "OWNER_PROFILE_REQUIRED"
    );
  }

  const existing = Object.values(store.familyDelegations).find(
    (d) =>
      d.profileId === ownerProfile.id &&
      (d.managerUserId === actorUserId ||
        d.managerEmail.toLowerCase() === actor.email.toLowerCase()) &&
      d.status !== "revoked" &&
      d.status !== "declined"
  );
  if (existing) {
    throw new AppServiceError(
      "You already have a pending or active delegation for this profile.",
      409,
      "DELEGATION_EXISTS"
    );
  }

  const id = crypto.randomUUID();
  const record: FamilyDelegationRecord = {
    id,
    profileId: ownerProfile.id,
    ownerUserId: ownerAccount.userId,
    ownerEmail: ownerAccount.email,
    ownerDisplayName: ownerProfile.displayName || ownerAccount.fullName,
    managerUserId: actorUserId,
    managerEmail: actor.email,
    relationship: data.relationship,
    status: "pending_owner_approval",
    permissions: {
      canEditBasicProfile: data.permissions?.canEditBasicProfile ?? true,
      canManagePreferences: data.permissions?.canManagePreferences ?? true,
      canUploadPhotos: data.permissions?.canUploadPhotos ?? false,
      canSendInterests: data.permissions?.canSendInterests ?? false,
      // Manager can NEVER self-request active contact-sharing approval
      canApproveContactSharing: false,
    },
    invitedAt: nowIso,
    ownerApprovedAt: null,
    revokedAt: null,
  };

  store.familyDelegations[id] = record;
  appendAudit(
    actorUserId,
    "family_delegation.requested",
    "family_delegations",
    id,
    { relationship: data.relationship },
    ip
  );
  persistStore(store);
  return record;
}

export function updateFamilyDelegation(
  actorUserId: string,
  delegationId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): FamilyDelegationRecord {
  const parsed = updateDelegationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid delegation update.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const delegation = store.familyDelegations[delegationId];
  if (!delegation) {
    throw new AppServiceError("Delegation not found.", 404, "NOT_FOUND");
  }

  const actor = store.userAccounts[actorUserId];
  const isOwner = delegation.ownerUserId === actorUserId;
  const isManager =
    delegation.managerUserId === actorUserId ||
    (actor && delegation.managerEmail.toLowerCase() === actor.email.toLowerCase());

  if (!isOwner && !isManager) {
    throw new AppServiceError(
      "You are not authorized to modify this delegation.",
      403,
      "FORBIDDEN"
    );
  }

  const { action, permissions, explicitContactConsentDelegation } = parsed.data;
  const nowIso = new Date(nowMs).toISOString();

  if (action === "approve" || action === "update_permissions") {
    if (!isOwner) {
      throw new AppServiceError(
        "Only the adult profile owner can approve or grant family manager permissions.",
        403,
        "OWNER_APPROVAL_REQUIRED"
      );
    }
    if (delegation.status === "revoked") {
      throw new AppServiceError(
        "Revoked delegations cannot be reactivated; create a fresh invitation instead.",
        400,
        "DELEGATION_REVOKED"
      );
    }
    if (delegation.status === "declined" || delegation.status === "expired") {
      throw new AppServiceError(
        "Declined or expired delegations cannot be reactivated; create a fresh invitation instead.",
        400,
        "DELEGATION_INACTIVE"
      );
    }

    if (permissions) {
      const wantsContact = permissions.canApproveContactSharing;
      if (wantsContact && !explicitContactConsentDelegation) {
        throw new AppServiceError(
          "Delegating contact-sharing authority requires separate explicit confirmation by the adult profile owner.",
          400,
          "EXPLICIT_CONTACT_DELEGATION_REQUIRED"
        );
      }
      delegation.permissions = {
        ...permissions,
        canApproveContactSharing: wantsContact && explicitContactConsentDelegation,
      };
    }

    // QA-13: Keep status as "invited" until the invited manager has a linked user account
    delegation.status = delegation.managerUserId ? "active" : "invited";
    delegation.ownerApprovedAt = delegation.ownerApprovedAt ?? nowIso;

    appendConsent(
      actorUserId,
      delegation.profileId,
      "family_delegation_approved",
      CONSENT_VERSIONS.familyDelegation,
      "granted",
      { delegationId: delegation.id, permissions: delegation.permissions }
    );
    appendAudit(
      actorUserId,
      `family_delegation.${action}`,
      "family_delegations",
      delegation.id,
      { permissions: delegation.permissions },
      ip
    );
  } else if (action === "revoke" || action === "decline") {
    delegation.status = action === "decline" ? "declined" : "revoked";
    delegation.revokedAt = nowIso;
    // Strip all permissions immediately upon revocation
    delegation.permissions = {
      canEditBasicProfile: false,
      canManagePreferences: false,
      canUploadPhotos: false,
      canSendInterests: false,
      canApproveContactSharing: false,
    };

    appendConsent(
      actorUserId,
      delegation.profileId,
      "family_delegation_revoked",
      CONSENT_VERSIONS.familyDelegation,
      "withdrawn",
      { delegationId: delegation.id, action }
    );
    appendAudit(
      actorUserId,
      `family_delegation.${action}`,
      "family_delegations",
      delegation.id,
      {},
      ip
    );
  }

  persistStore(store);
  return delegation;
}

/**
 * Authoritative server-side permission guard for delegated family actions.
 * Returns true ONLY when delegation is active, not revoked, and the specific
 * granular right was granted by the adult profile owner.
 */
export function canManagerPerformProfileAction(
  managerUserId: string,
  profileId: string,
  permission: keyof DelegationPermissions
): boolean {
  const store = getStore();
  const managerAccount = store.userAccounts[managerUserId];
  if (
    !managerAccount ||
    managerAccount.accountStatus === "suspended" ||
    managerAccount.accountStatus === "closed"
  ) {
    return false;
  }

  const delegation = Object.values(store.familyDelegations).find(
    (d) =>
      d.profileId === profileId &&
      d.managerUserId === managerUserId &&
      d.status === "active" &&
      d.revokedAt === null &&
      d.ownerApprovedAt !== null
  );

  if (!delegation) {
    return false;
  }

  return delegation.permissions[permission] === true;
}
