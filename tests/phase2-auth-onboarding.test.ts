import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  OTP_CONFIG,
  canManagerPerformProfileAction,
  createFamilyDelegation,
  getOnboardingOverview,
  issueOtpChallenge,
  loginAccount,
  logoutAccount,
  registerAccount,
  requestAccountRecovery,
  resetAccountPassword,
  saveOnboardingProgress,
  updateFamilyDelegation,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { AppServiceError, isDevAdapterAllowed } from "@/services/auth/crypto";
import { deliverOtp } from "@/services/auth/otp-provider";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import { validateSessionToken } from "@/services/auth/session";
import { getStore, resetDevStoreForTests } from "@/services/persistence/dev-store";

function validRegistration(overrides: Record<string, unknown> = {}) {
  return {
    fullName: "Meera Deshmukh",
    email: "meera.deshmukh@example.com",
    phone: "9823012345",
    dateOfBirth: "1994-05-14",
    password: "StrongPassword123",
    onboardingMode: "individual",
    adultConfirmed: true,
    acceptedTerms: true,
    acceptedPrivacy: true,
    ...overrides,
  };
}

describe("SAANJH Matrimony — Phase 2 Auth, OTP, Onboarding & Family Delegation Security", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects under-18 registration and rejects client attempts to inject status or Aadhaar", () => {
    expect(() =>
      registerAccount(validRegistration({ dateOfBirth: "2012-01-01" }))
    ).toThrow(/eligible adults/i);

    expect(() =>
      registerAccount(
        validRegistration({
          accountStatus: "active",
          emailVerified: true,
        })
      )
    ).toThrow(AppServiceError);

    expect(() =>
      registerAccount(
        validRegistration({
          aadhaarNumber: "1234-5678-9012",
        })
      )
    ).toThrow(AppServiceError);
  });

  it("blocks unverified users from publishing a profile and unlocks after verified OTP", async () => {
    const { account } = registerAccount(validRegistration());
    expect(account.accountStatus).toBe("pending_verification");
    expect(account.emailVerified).toBe(false);

    // Unverified user CANNOT publish
    expect(() =>
      saveOnboardingProgress(account.userId, {
        onboardingMode: "individual",
        currentStep: 4,
        adultEligibilityConfirmed: true,
        privacyDefaultsAcknowledged: true,
        markComplete: true,
        requestPublish: true,
        draftPayload: {
          displayName: "Meera",
          maritalStatus: "never_married",
          city: "Pune",
          state: "Maharashtra",
          country: "India",
          seeking: "Companion",
          profileCreatedBy: "self",
          profileSummary: "Warm, thoughtful professional based in Pune.",
          photoVisibilityDefault: "blurred",
          wantAssistedInfo: false,
        },
      })
    ).toThrow(/Unverified accounts cannot publish/i);

    // Issue email OTP -> verify plaintext code is NEVER stored in persistence
    const issued = await issueOtpChallenge({
      userId: account.userId,
      rawInput: { channel: "email", purpose: "verify_email" },
    });
    expect(issued.devPreviewCode).toMatch(/^\d{6}$/);
    const serializedStore = JSON.stringify(getStore().otpChallenges);
    expect(serializedStore).not.toContain(issued.devPreviewCode!);
    expect(getStore().otpChallenges[issued.challengeId]?.codeHmac).toMatch(
      /^[a-f0-9]{64}$/
    );

    // Verify OTP -> promotes account to active
    const verified = verifyOtpChallenge({
      userId: account.userId,
      rawInput: {
        challengeId: issued.challengeId,
        channel: "email",
        purpose: "verify_email",
        code: issued.devPreviewCode,
      },
    });
    expect(verified.verified).toBe(true);
    expect(verified.account?.emailVerified).toBe(true);
    expect(verified.account?.accountStatus).toBe("active");

    // Verified user CAN now submit onboarding
    const saved = saveOnboardingProgress(account.userId, {
      onboardingMode: "individual",
      currentStep: 4,
      adultEligibilityConfirmed: true,
      privacyDefaultsAcknowledged: true,
      markComplete: true,
      requestPublish: true,
      draftPayload: {
        displayName: "Meera",
        maritalStatus: "never_married",
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        seeking: "Companion",
        profileCreatedBy: "self",
        profileSummary: "Warm, thoughtful professional based in Pune.",
        photoVisibilityDefault: "blurred",
        wantAssistedInfo: false,
      },
    });
    expect(saved.canPublish).toBe(true);
    expect(saved.profile?.profileStatus).toBe("pending_review");

    // Verify save & resume reload
    const reloaded = getOnboardingOverview(account.userId);
    expect(reloaded.draft.currentStep).toBe(4);
    expect(reloaded.draft.draftPayload.city).toBe("Pune");
  });

  it("enforces OTP expiry, 60-second resend cooldown, retry ceiling, and sliding rate limits", async () => {
    const startMs = Date.UTC(2026, 11, 18, 10, 0, 0);
    const { account } = registerAccount(validRegistration(), "127.0.0.1", startMs);

    // 1. Issue first OTP
    const first = await issueOtpChallenge({
      userId: account.userId,
      rawInput: { channel: "email", purpose: "verify_email" },
      nowMs: startMs,
    });

    // 2. Resend within 60s -> blocked by cooldown
    await expect(
      issueOtpChallenge({
        userId: account.userId,
        rawInput: { channel: "email", purpose: "verify_email" },
        nowMs: startMs + 20_000,
      })
    ).rejects.toMatchObject({ code: "OTP_RESEND_COOLDOWN", statusCode: 429 });

    // 3. Verify after expiry (5 min + 1s) -> fails with OTP_EXPIRED
    expect(() =>
      verifyOtpChallenge({
        userId: account.userId,
        rawInput: {
          challengeId: first.challengeId,
          channel: "email",
          purpose: "verify_email",
          code: first.devPreviewCode,
        },
        nowMs: startMs + OTP_CONFIG.ttlMs + 1000,
      })
    ).toThrow(/expired/i);

    // 4. Issue fresh OTP after cooldown -> exhaust 5 wrong retries -> locks out even valid code
    const second = await issueOtpChallenge({
      userId: account.userId,
      rawInput: { channel: "email", purpose: "verify_email" },
      nowMs: startMs + 65_000,
    });
    const wrongCode = second.devPreviewCode === "000000" ? "111111" : "000000";
    for (let i = 0; i < OTP_CONFIG.maxAttempts; i += 1) {
      expect(() =>
        verifyOtpChallenge({
          userId: account.userId,
          rawInput: {
            challengeId: second.challengeId,
            channel: "email",
            purpose: "verify_email",
            code: wrongCode,
          },
          nowMs: startMs + 70_000 + i * 1000,
        })
      ).toThrow(AppServiceError);
    }

    // Even the real code must now fail because max attempts invalidated the challenge
    expect(() =>
      verifyOtpChallenge({
        userId: account.userId,
        rawInput: {
          challengeId: second.challengeId,
          channel: "email",
          purpose: "verify_email",
          code: second.devPreviewCode,
        },
        nowMs: startMs + 80_000,
      })
    ).toThrow(AppServiceError);

    // 5. Rate limit: 3 more sends (total 5 in 15 min) succeed, 6th is rate-limited
    for (let idx = 2; idx < OTP_CONFIG.rateLimitMaxPerWindow; idx += 1) {
      await issueOtpChallenge({
        userId: account.userId,
        rawInput: { channel: "email", purpose: "verify_email" },
        nowMs: startMs + (idx + 1) * 65_000,
      });
    }
    await expect(
      issueOtpChallenge({
        userId: account.userId,
        rawInput: { channel: "email", purpose: "verify_email" },
        nowMs: startMs + 6 * 65_000,
      })
    ).rejects.toMatchObject({ code: "OTP_RATE_LIMITED", statusCode: 429 });
  });

  it("handles password recovery end-to-end and revokes prior sessions immediately", async () => {
    const { account, sessionCookie } = registerAccount(validRegistration());
    const validBefore = validateSessionToken(sessionCookie);
    expect(validBefore?.userId).toBe(account.userId);

    const recovery = await requestAccountRecovery({
      email: "meera.deshmukh@example.com",
    });
    expect(recovery.devPreviewCode).toMatch(/^\d{6}$/);

    resetAccountPassword({
      email: "meera.deshmukh@example.com",
      challengeId: recovery.challengeId,
      code: recovery.devPreviewCode,
      newPassword: "UpdatedPassword456",
    });

    // Previous session must be invalidated immediately
    expect(validateSessionToken(sessionCookie)).toBeNull();

    // Old password rejected, new password succeeds
    expect(() =>
      loginAccount({
        email: "meera.deshmukh@example.com",
        password: "StrongPassword123",
      })
    ).toThrow(/Invalid email or password/i);

    const relogged = loginAccount({
      email: "meera.deshmukh@example.com",
      password: "UpdatedPassword456",
    });
    const sessionCheck = validateSessionToken(relogged.sessionCookie);
    expect(sessionCheck?.userId).toBe(account.userId);

    logoutAccount(sessionCheck!.sessionId, account.userId);
    expect(validateSessionToken(relogged.sessionCookie)).toBeNull();
  });

  it("enforces adult owner approval, contact-sharing restriction, and immediate revocation for family managers", () => {
    const { account: adultOwner } = registerAccount(
      validRegistration({
        fullName: "Rohan Joshi",
        email: "rohan.joshi@example.com",
        phone: "9823000001",
      })
    );

    const { account: fatherManager } = registerAccount(
      validRegistration({
        fullName: "Prakash Joshi",
        email: "prakash.joshi@example.com",
        phone: "9823000002",
        dateOfBirth: "1964-08-10",
        onboardingMode: "family_manager",
      })
    );

    const ownerOverview = getOnboardingOverview(adultOwner.userId);
    const profileId = ownerOverview.profile!.id;

    // Father requests delegation from his separate login
    const delegation = createFamilyDelegation(fatherManager.userId, {
      initiatorMode: "manager_requests_owner",
      counterpartyEmail: "rohan.joshi@example.com",
      relationship: "father",
      permissions: {
        canEditBasicProfile: true,
        canManagePreferences: true,
        canUploadPhotos: false,
        canSendInterests: false,
        // Even if requested, manager CANNOT self-grant contact sharing
        canApproveContactSharing: true,
      },
    });

    expect(delegation.status).toBe("pending_owner_approval");
    expect(delegation.permissions.canApproveContactSharing).toBe(false);

    // Before adult approval -> manager has ZERO rights
    expect(
      canManagerPerformProfileAction(
        fatherManager.userId,
        profileId,
        "canEditBasicProfile"
      )
    ).toBe(false);

    // Manager CANNOT self-approve
    expect(() =>
      updateFamilyDelegation(fatherManager.userId, delegation.id, {
        action: "approve",
      })
    ).toThrow(/Only the adult profile owner can approve/i);

    // Adult owner approves -> manager gains ONLY granted rights (still NO contact sharing)
    const approved = updateFamilyDelegation(adultOwner.userId, delegation.id, {
      action: "approve",
    });
    expect(approved.status).toBe("active");
    expect(
      canManagerPerformProfileAction(
        fatherManager.userId,
        profileId,
        "canEditBasicProfile"
      )
    ).toBe(true);
    expect(
      canManagerPerformProfileAction(
        fatherManager.userId,
        profileId,
        "canApproveContactSharing"
      )
    ).toBe(false);

    // Trying to grant contact sharing without explicit separate confirmation fails
    expect(() =>
      updateFamilyDelegation(adultOwner.userId, delegation.id, {
        action: "update_permissions",
        permissions: {
          canEditBasicProfile: true,
          canManagePreferences: true,
          canUploadPhotos: false,
          canSendInterests: false,
          canApproveContactSharing: true,
        },
        explicitContactConsentDelegation: false,
      })
    ).toThrow(/separate explicit confirmation/i);

    // Revoking delegation strips ALL rights immediately
    const revoked = updateFamilyDelegation(adultOwner.userId, delegation.id, {
      action: "revoke",
    });
    expect(revoked.status).toBe("revoked");
    expect(
      canManagerPerformProfileAction(
        fatherManager.userId,
        profileId,
        "canEditBasicProfile"
      )
    ).toBe(false);
  });

  it("fails closed in production when live OTP or persistence providers are unconfigured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDevAdapterAllowed()).toBe(false);
    expect(() => getStore()).toThrow(/disabled in production/i);
    await expect(
      deliverOtp({
        channel: "email",
        target: "test@example.com",
        purpose: "verify_email",
        code: "123456",
        expiresInMinutes: 5,
      })
    ).rejects.toMatchObject({
      code: "OTP_PROVIDER_NOT_CONFIGURED",
      statusCode: 503,
    });
  });
});
