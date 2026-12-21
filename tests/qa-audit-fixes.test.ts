import { beforeEach, describe, expect, it } from "vitest";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import { deliverOtp } from "@/services/auth/otp-provider";
import {
  addMatchmakerCaseNote,
  assignMatchmakerCase,
  grantStaffRoleInternal,
  isSessionAdminMfaVerified,
  issueAdminMfaOtp,
  listScopedMatchmakerCases,
  verifyAdminMfaStepUp,
} from "@/services/admin/admin-service";
import {
  canManagerPerformProfileAction,
  createFamilyDelegation,
  issueOtpChallenge,
  registerAccount,
  updateFamilyDelegation,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { signPayload, verifySignedPayload } from "@/services/auth/crypto";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import {
  createServerSession,
  validateSessionToken,
} from "@/services/auth/session";
import {
  computeGatewayWebhookSignature,
  createCheckoutOrder,
  getEffectiveEntitlements,
  processPaymentWebhook,
} from "@/services/commerce/commerce-service";
import {
  decideContactShareRequest,
  getConsentDashboard,
  getReleasedContactFields,
  managePhotoRevealConsent,
  requestContactShare,
} from "@/services/consent/consent-service";
import {
  blockProfile,
  listMemberInterests,
  respondToInterest,
  sendInterest,
  unblockProfile,
} from "@/services/discovery/discovery-service";
import { sanitizeSafeNotificationText } from "@/services/notifications/notification-dispatcher";
import { getStore, resetDevStoreForTests } from "@/services/persistence/dev-store";
import {
  changeProfileLifecycle,
  getEditableProfileBundle,
  requestAccountDeletion,
  updateProfileBasics,
  updateProfilePrivateDetails,
} from "@/services/profiles/profile-service";
import { redactSensitiveMetadata } from "@/lib/observability/logger";

async function makePublishedMember(idx: number) {
  const email = `qafix${idx}@example.com`;
  const phone = `982308000${idx}`;
  const { account, sessionCookie } = registerAccount({
    fullName: `QA Fix Member ${idx}`,
    email,
    phone,
    dateOfBirth: "1992-04-10",
    password: "QaFixPassword123",
    onboardingMode: "individual",
    adultConfirmed: true,
    acceptedTerms: true,
    acceptedPrivacy: true,
  });
  const otp = await issueOtpChallenge({
    userId: account.userId,
    rawInput: { channel: "email", purpose: "verify_email" },
  });
  verifyOtpChallenge({
    userId: account.userId,
    rawInput: {
      challengeId: otp.challengeId,
      channel: "email",
      purpose: "verify_email",
      code: otp.devPreviewCode,
    },
  });
  updateProfileBasics(account.userId, {
    displayName: `Member${idx}`,
    profileCreatedBy: "self",
    gender: "Adult",
    seeking: "Partner",
    maritalStatus: "never_married",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    motherTongue: "Marathi",
    religion: "",
    community: "",
    subCommunity: "",
    educationLevel: "Postgraduate",
    professionCategory: "Engineering",
    heightCm: 170,
    profileSummary: "Warm, grounded adult looking for respectful companionship.",
  });
  updateProfilePrivateDetails(account.userId, {
    legalName: `QA Fix Legal ${idx}`,
    contactEmail: `priv-${email}`,
    contactPhone: phone,
    exactAddress: "Pune",
    incomePrivate: "Confidential",
    familyDetailsPrivate: { fatherOccupation: "Doctor" },
  });
  changeProfileLifecycle(account.userId, { action: "publish" });
  const bundle = getEditableProfileBundle(account.userId);
  return { userId: account.userId, profileId: bundle.profile.id, email, sessionCookie };
}

describe("SAANJH Matrimony — QA Audit Security, Privacy & Business Logic Regressions", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
  });

  it("QA-02: immediately invalidates active sessions when an account is suspended or closed", async () => {
    const member = await makePublishedMember(1);
    expect(validateSessionToken(member.sessionCookie)?.userId).toBe(member.userId);

    getStore().userAccounts[member.userId].accountStatus = "suspended";
    expect(validateSessionToken(member.sessionCookie)).toBeNull();

    getStore().userAccounts[member.userId].accountStatus = "closed";
    expect(validateSessionToken(member.sessionCookie)).toBeNull();
  });

  it("QA-03: prevents suspended or deletion_requested profiles from self-publishing and revokes active consent on deletion", async () => {
    const a = await makePublishedMember(1);
    const b = await makePublishedMember(2);

    const interest = sendInterest(a.userId, {
      recipientProfileId: b.profileId,
      message: "Hello",
    });
    respondToInterest(b.userId, interest.id, { action: "accept" });
    const csr = requestContactShare(a.userId, {
      recipientProfileId: b.profileId,
      requestedFields: ["contact_email"],
    });
    decideContactShareRequest(b.userId, csr.id, {
      action: "approve",
      approvedFields: ["contact_email"],
    });
    managePhotoRevealConsent(b.userId, {
      viewerProfileId: a.profileId,
      action: "grant",
    });

    requestAccountDeletion(b.userId, {
      reason: "Taking a break",
      confirmDeletion: true,
    });

    // Cannot self-publish back out of deletion_requested
    expect(() =>
      changeProfileLifecycle(b.userId, { action: "publish" })
    ).toThrow(/cannot be self-published/i);

    // Duplicate deletion request blocked
    expect(() =>
      requestAccountDeletion(b.userId, {
        reason: "Duplicate",
        confirmDeletion: true,
      })
    ).toThrow(/already scheduled/i);

    // Previously approved contact share must be revoked
    expect(() => getReleasedContactFields(a.userId, csr.id)).toThrow(
      /not active or was revoked/i
    );
  });

  it("QA-08: enforces dedicated admin_mfa OTP purpose and 30-minute MFA step-up TTL", async () => {
    const admin = await makePublishedMember(1);
    grantStaffRoleInternal(null, admin.userId, "super_admin");
    const { sessionId } = createServerSession(admin.userId);

    // Standard verify_email OTP MUST NOT satisfy verifyAdminMfaStepUp
    const normalOtp = await issueOtpChallenge({
      userId: admin.userId,
      rawInput: { channel: "email", purpose: "verify_email" },
    });
    expect(() =>
      verifyAdminMfaStepUp({
        adminUserId: admin.userId,
        sessionId,
        challengeId: normalOtp.challengeId,
        code: normalOtp.devPreviewCode!,
      })
    ).toThrow();

    // Dedicated admin_mfa OTP succeeds and expires after 30 minutes
    const mfaOtp = await issueAdminMfaOtp(admin.userId);
    verifyAdminMfaStepUp({
      adminUserId: admin.userId,
      sessionId,
      challengeId: mfaOtp.challengeId,
      code: mfaOtp.devPreviewCode!,
    });
    expect(isSessionAdminMfaVerified(sessionId, Date.now())).toBe(true);
    expect(
      isSessionAdminMfaVerified(sessionId, Date.now() + 31 * 60 * 1000)
    ).toBe(false);
  });

  it("QA-10 & QA-12: redacts paused/hidden profiles in interests and prevents Consent Centre 403 crash on suspended match", async () => {
    const a = await makePublishedMember(1);
    const b = await makePublishedMember(2);

    const interest = sendInterest(a.userId, {
      recipientProfileId: b.profileId,
      message: "Hello",
    });
    respondToInterest(b.userId, interest.id, { action: "accept" });
    const csr = requestContactShare(a.userId, {
      recipientProfileId: b.profileId,
      requestedFields: ["contact_email"],
    });
    decideContactShareRequest(b.userId, csr.id, {
      action: "approve",
      approvedFields: ["contact_email"],
    });

    // Member B hides profile -> redacted to null in Member A's interests
    changeProfileLifecycle(b.userId, { action: "hide" });
    const interests = listMemberInterests(a.userId);
    expect(interests.sent[0].counterparty).toBeNull();

    // Member B is suspended -> Member A's Consent Centre still loads cleanly with releasedFields: null
    getStore().userAccounts[b.userId].accountStatus = "suspended";
    const dash = getConsentDashboard(a.userId);
    expect(dash.sentRequests).toHaveLength(1);
    expect(dash.sentRequests[0].releasedFields).toBeNull();
  });

  it("QA-13: blocks unverified registrant from hijacking pending family delegation invite until email OTP is verified", async () => {
    const owner = await makePublishedMember(1);
    const invitedEmail = "unverified.sibling@example.com";

    const del = createFamilyDelegation(owner.userId, {
      initiatorMode: "owner_invites_manager",
      counterpartyEmail: invitedEmail,
      relationship: "sister",
      permissions: {
        canEditBasicProfile: true,
        canManagePreferences: true,
        canUploadPhotos: false,
        canSendInterests: false,
        canApproveContactSharing: false,
      },
    });
    expect(del.status).toBe("invited");

    // Updating permissions while unlinked MUST keep status = "invited"
    const updated = updateFamilyDelegation(owner.userId, del.id, {
      action: "update_permissions",
      permissions: {
        canEditBasicProfile: true,
        canManagePreferences: false,
        canUploadPhotos: false,
        canSendInterests: false,
        canApproveContactSharing: false,
      },
    });
    expect(updated.status).toBe("invited");

    // Someone registers with that email WITHOUT verifying OTP -> MUST NOT gain delegated access
    const { account: reg } = registerAccount({
      fullName: "Sister Account",
      email: invitedEmail,
      phone: "9823099111",
      dateOfBirth: "1990-01-01",
      password: "SisterPassword123",
      onboardingMode: "family_manager",
      adultConfirmed: true,
      acceptedTerms: true,
      acceptedPrivacy: true,
    });
    expect(
      canManagerPerformProfileAction(reg.userId, owner.profileId, "canEditBasicProfile")
    ).toBe(false);

    // After proving email ownership via OTP -> delegation links & activates
    const otp = await issueOtpChallenge({
      userId: reg.userId,
      rawInput: { channel: "email", purpose: "verify_email" },
    });
    verifyOtpChallenge({
      userId: reg.userId,
      rawInput: {
        challengeId: otp.challengeId,
        channel: "email",
        purpose: "verify_email",
        code: otp.devPreviewCode,
      },
    });
    expect(
      canManagerPerformProfileAction(reg.userId, owner.profileId, "canEditBasicProfile")
    ).toBe(true);
  });

  it("QA-14: guards commerce webhooks against second capture eventId, late failure overwrite, refund case cancellation, and tier downgrade", async () => {
    const member = await makePublishedMember(1);

    const { order: eliteOrder } = createCheckoutOrder(member.userId, {
      planCode: "ELITE_3M",
    });
    const cap1 = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_cap_1",
      eventType: "payment.captured",
      gatewayOrderId: eliteOrder.gatewayOrderId,
      gatewayPaymentId: "pay_elite_1",
      amountPaise: eliteOrder.totalPaise,
    });
    const res1 = processPaymentWebhook({
      rawBody: cap1,
      signatureHeader: computeGatewayWebhookSignature(cap1),
    });
    expect(res1.subscriptionActivated).toBe(true);

    // Second payment.captured with DIFFERENT eventId MUST NOT create a duplicate subscription
    const cap2 = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_cap_2",
      eventType: "payment.captured",
      gatewayOrderId: eliteOrder.gatewayOrderId,
      gatewayPaymentId: "pay_elite_1",
      amountPaise: eliteOrder.totalPaise,
    });
    const res2 = processPaymentWebhook({
      rawBody: cap2,
      signatureHeader: computeGatewayWebhookSignature(cap2),
    });
    expect(res2.duplicate).toBe(true);
    expect(Object.keys(getStore().subscriptions)).toHaveLength(1);

    // Late payment.failed MUST NOT overwrite paid order
    const lateFail = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_fail_late",
      eventType: "payment.failed",
      gatewayOrderId: eliteOrder.gatewayOrderId,
      gatewayPaymentId: "pay_elite_1",
      amountPaise: eliteOrder.totalPaise,
    });
    processPaymentWebhook({
      rawBody: lateFail,
      signatureHeader: computeGatewayWebhookSignature(lateFail),
    });
    expect(getStore().orders[eliteOrder.id].status).toBe("paid");

    // Buying PREMIUM_3M later MUST NOT downgrade active ELITE_3M entitlements
    const { order: premOrder } = createCheckoutOrder(member.userId, {
      planCode: "PREMIUM_3M",
    });
    const premCap = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_prem_cap",
      eventType: "payment.captured",
      gatewayOrderId: premOrder.gatewayOrderId,
      gatewayPaymentId: "pay_prem_1",
      amountPaise: premOrder.totalPaise,
    });
    processPaymentWebhook({
      rawBody: premCap,
      signatureHeader: computeGatewayWebhookSignature(premCap),
    });
    expect(getEffectiveEntitlements(member.userId).planCode).toBe("ELITE_3M");

    // Full refund on Elite order cancels its matchmaker case
    const refundBody = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_elite_refund",
      eventType: "refund.processed",
      gatewayOrderId: eliteOrder.gatewayOrderId,
      gatewayPaymentId: "pay_elite_1",
      amountPaise: eliteOrder.totalPaise,
      refundPartial: false,
    });
    processPaymentWebhook({
      rawBody: refundBody,
      signatureHeader: computeGatewayWebhookSignature(refundBody),
    });
    const cases = Object.values(getStore().matchmakerCases);
    expect(cases[0].status).toBe("cancelled");
  });

  it("QA-26 & QA-27: permanently revokes consent on block so unblock cannot resurrect it, and validates curatedProfileId", async () => {
    const a = await makePublishedMember(1);
    const b = await makePublishedMember(2);
    const admin = await makePublishedMember(3);
    grantStaffRoleInternal(null, admin.userId, "super_admin");
    grantStaffRoleInternal(admin.userId, admin.userId, "matchmaker");

    const interest = sendInterest(a.userId, {
      recipientProfileId: b.profileId,
      message: "Hello",
    });
    // Reverse duplicate pending interest blocked
    expect(() =>
      sendInterest(b.userId, {
        recipientProfileId: a.profileId,
        message: "Hi back",
      })
    ).toThrow(/already sent you a pending interest/i);

    respondToInterest(b.userId, interest.id, { action: "accept" });
    const csr = requestContactShare(a.userId, {
      recipientProfileId: b.profileId,
      requestedFields: ["contact_email"],
    });
    decideContactShareRequest(b.userId, csr.id, {
      action: "approve",
      approvedFields: ["contact_email"],
    });

    blockProfile(a.userId, { targetProfileId: b.profileId, reasonCategory: "other" });
    unblockProfile(a.userId, b.profileId);

    // After unblock, old contact consent MUST remain revoked
    expect(() => getReleasedContactFields(a.userId, csr.id)).toThrow(
      /not active or was revoked/i
    );

    // Matchmaker curatedProfileId cannot be customer's own profile
    const { order } = createCheckoutOrder(a.userId, { planCode: "ELITE_3M" });
    const cap = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_mm_qa27",
      eventType: "payment.captured",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: "pay_mm_qa27",
      amountPaise: order.totalPaise,
    });
    processPaymentWebhook({
      rawBody: cap,
      signatureHeader: computeGatewayWebhookSignature(cap),
    });
    const mc = listScopedMatchmakerCases(admin.userId)[0];
    assignMatchmakerCase(admin.userId, mc.id, {
      matchmakerUserId: admin.userId,
      status: "assigned",
    });
    expect(() =>
      addMatchmakerCaseNote(admin.userId, mc.id, {
        note: "Self pick attempt",
        visibility: "internal",
        curatedProfileId: a.profileId,
      })
    ).toThrow(/own profile/i);
  });

  it("QA-30 & QA-38: redacts nested arrays in logs, redacts any 10-digit phone in notifications, and rejects malleable hex signatures", () => {
    const redacted = redactSensitiveMetadata({
      items: [{ email: "leak@example.com", ok: true }],
      planCode: "ELITE_3M",
      dob: "1992-01-01",
    });
    expect((redacted.items as Array<Record<string, unknown>>)[0].email).toBe(
      "[REDACTED]"
    );
    expect(redacted.planCode).toBe("ELITE_3M");
    expect(redacted.dob).toBe("[REDACTED]");

    expect(sanitizeSafeNotificationText("Call 1234567890 now")).not.toContain(
      "1234567890"
    );

    const sig = signPayload("test-payload");
    expect(verifySignedPayload("test-payload", sig)).toBe(true);
    expect(verifySignedPayload("test-payload", `${sig}zzzz`)).toBe(false);
  });

  it("handles non-JSON/empty HTTP responses safely and surfaces clear pending-integration notices without runtime errors", async () => {
    const htmlErrorRes = new Response("<html><body>502 Bad Gateway</body></html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });
    expect(await safeParseJson(htmlErrorRes)).toBeNull();

    const emptyRes = new Response(null, { status: 204 });
    expect(await safeParseJson(emptyRes)).toBeNull();

    const validJsonRes = new Response(
      JSON.stringify({ error: { message: "Custom API error" } }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
    const parsed = await safeParseJson(validJsonRes);
    expect(extractApiError(parsed, "Fallback")).toBe("Custom API error");
    expect(extractApiError(null, "Fallback")).toBe("Fallback");

    const otp = await deliverOtp({
      channel: "email",
      target: "member@example.com",
      purpose: "verify_email",
      code: "123456",
      expiresInMinutes: 5,
    });
    expect(otp.providerNotice).toMatch(/pending/i);

    const member = await makePublishedMember(9);
    const checkout = createCheckoutOrder(member.userId, {
      planCode: "PREMIUM_3M",
    });
    expect(checkout.sandboxNotice).toMatch(/pending/i);
  });
});
