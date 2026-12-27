import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAuthVerificationDisabled } from "@/config/features";
import {
  loginAccount,
  registerAccount,
  saveOnboardingProgress,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
  getStore,
  resetDevStoreForTests,
} from "@/services/persistence/dev-store";
import {
  getPostgresPool,
  isPostgresConfigured,
} from "@/services/persistence/postgres-client";
import { changeProfileLifecycle } from "@/services/profiles/profile-service";

describe("SAANJH Matrimony — Temporarily Disabled Sign In & Create Free Profile Verification E2E", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("saves Create Your Free Profile immediately as active with profile_private and allows publishing without OTP when verification is disabled", () => {
    vi.stubEnv("SAANJH_DISABLE_AUTH_VERIFICATION", "true");
    expect(isAuthVerificationDisabled()).toBe(true);

    const { account, sessionCookie } = registerAccount({
      fullName: "Priya Deshpande",
      email: "priya.deshpande@example.com",
      phone: "9823011223",
      dateOfBirth: "1994-03-18",
      password: "StrongPassword123",
      onboardingMode: "individual",
      adultConfirmed: true,
      acceptedTerms: true,
      acceptedPrivacy: true,
    });

    expect(sessionCookie).toBeTruthy();
    expect(account.accountStatus).toBe("active");
    expect(account.emailVerified).toBe(true);
    expect(account.phoneVerified).toBe(true);

    const store = getStore();
    const profile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === account.userId
    );
    expect(profile).toBeTruthy();
    expect(profile?.displayName).toBe("Priya");

    const priv = store.profilePrivate[profile!.id];
    expect(priv).toBeTruthy();
    expect(priv.legalName).toBe("Priya Deshpande");
    expect(priv.contactEmail).toBe("priya.deshpande@example.com");
    expect(priv.contactPhone).toBe("+919823011223");
    expect(priv.exactDateOfBirth).toBe("1994-03-18");

    // Can save onboarding & publish immediately without OTP step
    const saved = saveOnboardingProgress(account.userId, {
      onboardingMode: "individual",
      currentStep: 4,
      adultEligibilityConfirmed: true,
      privacyDefaultsAcknowledged: true,
      markComplete: true,
      requestPublish: true,
      draftPayload: {
        displayName: "Priya",
        maritalStatus: "never_married",
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        seeking: "Partner",
        profileCreatedBy: "self",
        profileSummary:
          "Product designer based in Pune seeking a respectful life partner.",
        photoVisibilityDefault: "blurred",
        wantAssistedInfo: false,
      },
    });
    expect(saved.canPublish).toBe(true);

    const published = changeProfileLifecycle(account.userId, {
      action: "publish",
    });
    expect(published.profileStatus).toBe("published");
    expect(published.discoverable).toBe(true);
  });

  it("saves Sign In details directly into store for both new and existing users when verification is disabled, while still blocking suspended accounts", () => {
    vi.stubEnv("SAANJH_DISABLE_AUTH_VERIFICATION", "true");

    // 1. Brand-new user enters details directly on Sign In -> saved cleanly
    const firstSignIn = loginAccount({
      email: "rohan.kulkarni@example.com",
      password: "MyLoginPass123",
    });
    expect(firstSignIn.account.accountStatus).toBe("active");
    expect(firstSignIn.account.email).toBe("rohan.kulkarni@example.com");
    expect(firstSignIn.account.fullName).toBe("Rohan Kulkarni");

    const store = getStore();
    expect(store.userAccounts[firstSignIn.account.userId].passwordHash).not.toBe(
      "MyLoginPass123"
    );
    const createdProfile = Object.values(store.profiles).find(
      (p) => p.ownerUserId === firstSignIn.account.userId
    );
    expect(createdProfile).toBeTruthy();
    expect(store.profilePrivate[createdProfile!.id]?.contactEmail).toBe(
      "rohan.kulkarni@example.com"
    );

    // 2. Existing user signs in again with any password -> reuses account, no duplicates
    const secondSignIn = loginAccount({
      email: "rohan.kulkarni@example.com",
      password: "DifferentPassword456",
    });
    expect(secondSignIn.account.userId).toBe(firstSignIn.account.userId);
    expect(Object.keys(store.userAccounts)).toHaveLength(1);
    const loginAudits = store.auditLogs.filter(
      (a) =>
        a.actorUserId === firstSignIn.account.userId &&
        a.action === "account.logged_in"
    );
    expect(loginAudits).toHaveLength(2);

    // 3. Suspended accounts remain blocked even when verification is disabled
    store.userAccounts[firstSignIn.account.userId].accountStatus = "suspended";
    expect(() =>
      loginAccount({
        email: "rohan.kulkarni@example.com",
        password: "MyLoginPass123",
      })
    ).toThrow(/not active/i);
  });

  it("re-enables strict Sign In & Register verification immediately when SAANJH_ENABLE_AUTH_VERIFICATION=true", () => {
    vi.stubEnv("SAANJH_ENABLE_AUTH_VERIFICATION", "true");
    expect(isAuthVerificationDisabled()).toBe(false);

    const { account } = registerAccount({
      fullName: "Strict Check User",
      email: "strict.check@example.com",
      phone: "9823011229",
      dateOfBirth: "1993-02-10",
      password: "StrongPassword123",
      onboardingMode: "individual",
      adultConfirmed: true,
      acceptedTerms: true,
      acceptedPrivacy: true,
    });
    expect(account.accountStatus).toBe("pending_verification");
    expect(account.emailVerified).toBe(false);

    expect(() =>
      loginAccount({
        email: "strict.check@example.com",
        password: "WrongPassword999",
      })
    ).toThrow(/Invalid email or password/i);
  });

  const runLivePg =
    process.env.SAANJH_ENABLE_PG_IN_TESTS === "true" && isPostgresConfigured();

  it.skipIf(!runLivePg)(
    "persists both Create Your Free Profile and Sign In records directly to live PostgreSQL saanjh_db tables",
    async () => {
      vi.stubEnv("SAANJH_DISABLE_AUTH_VERIFICATION", "true");
      const pool = getPostgresPool();
      const suffix = Date.now().toString().slice(-6);
      const regEmail = `qa.reg.${suffix}@example.com`;
      const signInEmail = `qa.signin.${suffix}@example.com`;
      const regPhone = `9823${suffix}`;

      const createdUserIds: string[] = [];
      try {
        await ensureStoreHydrated();

        // A. Create Your Free Profile -> flush to PostgreSQL
        const registered = registerAccount({
          fullName: "Neha Gokhale",
          email: regEmail,
          phone: regPhone,
          dateOfBirth: "1994-07-22",
          password: "StrongPassword123",
          onboardingMode: "individual",
          adultConfirmed: true,
          acceptedTerms: true,
          acceptedPrivacy: true,
        });
        createdUserIds.push(registered.account.userId);
        await flushStoreToPostgres();

        // B. Direct Sign In (new user) -> flush to PostgreSQL
        const signedIn = loginAccount({
          email: signInEmail,
          password: "SignInPass123",
        });
        createdUserIds.push(signedIn.account.userId);
        await flushStoreToPostgres();

        // Verify rows exist directly in PostgreSQL tables
        const uaRes = await pool.query<{
          user_id: string;
          account_status: string;
          email_verified: boolean;
        }>(
          `SELECT user_id, account_status, email_verified
           FROM public.user_accounts
           WHERE user_id = ANY($1::uuid[])`,
          [createdUserIds]
        );
        expect(uaRes.rows).toHaveLength(2);
        for (const row of uaRes.rows) {
          expect(row.account_status).toBe("active");
          expect(row.email_verified).toBe(true);
        }

        const profRes = await pool.query<{ owner_user_id: string }>(
          `SELECT owner_user_id FROM public.profiles WHERE owner_user_id = ANY($1::uuid[])`,
          [createdUserIds]
        );
        expect(profRes.rows).toHaveLength(2);

        const privRes = await pool.query<{ contact_email: string }>(
          `SELECT pp.contact_email
           FROM public.profile_private pp
           JOIN public.profiles p ON p.id = pp.profile_id
           WHERE p.owner_user_id = ANY($1::uuid[])`,
          [createdUserIds]
        );
        const savedEmails = privRes.rows.map((r) => r.contact_email).sort();
        expect(savedEmails).toEqual([regEmail, signInEmail].sort());

        const auditRes = await pool.query<{ action: string }>(
          `SELECT action FROM public.audit_logs WHERE actor_user_id = ANY($1::uuid[])`,
          [createdUserIds]
        );
        const actions = auditRes.rows.map((r) => r.action);
        expect(actions).toContain("account.registered");
        expect(actions).toContain("account.logged_in");
      } finally {
        // Clean up temporary QA rows cleanly from PostgreSQL
        if (createdUserIds.length > 0) {
          await pool.query(
            `DELETE FROM public.consent_records WHERE actor_user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await pool.query(
            `DELETE FROM public.audit_logs WHERE actor_user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await pool.query(
            `DELETE FROM auth.users WHERE id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await pool.query(
            `DELETE FROM public.app_runtime_state WHERE state_key = 'supplemental_v1'`
          );
        }
      }
    },
    30_000
  );
});
