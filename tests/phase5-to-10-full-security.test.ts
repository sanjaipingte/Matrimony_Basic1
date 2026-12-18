import sharp from "sharp";
import { beforeEach, describe, expect, it } from "vitest";
import {
  createFamilyDelegation,
  issueOtpChallenge,
  registerAccount,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import {
  createServerSession,
  getAuthenticatedSessionFromRequest,
} from "@/services/auth/session";
import { getStore, resetDevStoreForTests } from "@/services/persistence/dev-store";
import {
  authorizeAndFetchPrivatePhoto,
  changeProfileLifecycle,
  getEditableProfileBundle,
  updateProfileBasics,
  updateProfilePrivateDetails,
  uploadProfilePhoto,
} from "@/services/profiles/profile-service";
import {
  createSignedPhotoUrl,
  resetTestPhotoBinaries,
} from "@/services/profiles/photo-storage";
import {
  respondToInterest,
  sendInterest,
} from "@/services/discovery/discovery-service";
import {
  decideContactShareRequest,
  getReleasedContactFields,
  managePhotoRevealConsent,
  requestContactShare,
} from "@/services/consent/consent-service";
import {
  computeGatewayWebhookSignature,
  createCheckoutOrder,
  getEffectiveEntitlements,
  processPaymentWebhook,
} from "@/services/commerce/commerce-service";
import {
  addMatchmakerCaseNote,
  adminUpdateCommercialPlan,
  assertStaffCannotReadPrivateProfile,
  assignMatchmakerCase,
  createSupportTicket,
  getAdminDashboardOverview,
  getScopedMatchmakerCaseDetail,
  getSupportSafeMemberSummary,
  grantStaffRoleInternal,
  issueAdminMfaOtp,
  listScopedMatchmakerCases,
  publishConsentedTestimonial,
  updateSupportTicket,
  verifyAdminMfaStepUp,
} from "@/services/admin/admin-service";
import {
  dispatchPrivacySafeNotification,
  updateNotificationPreferences,
} from "@/services/notifications/notification-dispatcher";
import { redactSensitiveMetadata } from "@/lib/observability/logger";

async function createVerifiedPublishedMember(params: {
  fullName: string;
  displayName: string;
  email: string;
  phone: string;
  dob?: string;
  mode?: "individual" | "family_manager";
}) {
  const { account } = registerAccount({
    fullName: params.fullName,
    email: params.email,
    phone: params.phone,
    dateOfBirth: params.dob ?? "1992-05-15",
    password: "SecurePassword123",
    onboardingMode: params.mode ?? "individual",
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

  if ((params.mode ?? "individual") === "individual") {
    updateProfileBasics(account.userId, {
      displayName: params.displayName,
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
      professionCategory: "Healthcare",
      heightCm: 168,
      profileSummary:
        "Warm, privacy-conscious adult in Pune looking for a grounded life partner.",
    });

    updateProfilePrivateDetails(account.userId, {
      legalName: params.fullName,
      contactEmail: `private.${params.email}`,
      contactPhone: params.phone,
      exactAddress: "Private Lane 7, Pune",
      incomePrivate: "Confidential",
      familyDetailsPrivate: { fatherOccupation: "Professor" },
    });

    changeProfileLifecycle(account.userId, { action: "publish" });
    const bundle = getEditableProfileBundle(account.userId);
    return { userId: account.userId, profileId: bundle.profile.id };
  }

  return { userId: account.userId, profileId: "" };
}

describe("SAANJH Matrimony — Phases 5–10 Full Security, Commerce, Admin, Notifications & Mobile Tests", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
    resetTestPhotoBinaries();
  });

  it("Phase 5: enforces exact-field mutual contact consent, blocks non-delegated manager approval, handles revocation & photo reveal", async () => {
    const memberA = await createVerifiedPublishedMember({
      fullName: "Priya Deshmukh",
      displayName: "Priya",
      email: "priya@example.com",
      phone: "9823041001",
    });
    const memberB = await createVerifiedPublishedMember({
      fullName: "Arjun Gokhale",
      displayName: "Arjun",
      email: "arjun@example.com",
      phone: "9823041002",
    });
    const manager = await createVerifiedPublishedMember({
      fullName: "Ramesh Gokhale",
      displayName: "Ramesh",
      email: "ramesh@example.com",
      phone: "9823041003",
      dob: "1962-01-10",
      mode: "family_manager",
    });

    // Family manager invited WITHOUT contact-sharing authority
    createFamilyDelegation(memberB.userId, {
      initiatorMode: "owner_invites_manager",
      counterpartyEmail: "ramesh@example.com",
      relationship: "father",
      permissions: {
        canEditBasicProfile: true,
        canManagePreferences: true,
        canUploadPhotos: false,
        canSendInterests: true,
        canApproveContactSharing: false,
      },
    });

    // Cannot request contact sharing before mutual accepted interest
    expect(() =>
      requestContactShare(memberA.userId, {
        recipientProfileId: memberB.profileId,
        requestedFields: ["contact_phone", "contact_email"],
      })
    ).toThrow(/Mutual accepted interest is required/i);

    // Send & accept interest
    const interest = sendInterest(memberA.userId, {
      recipientProfileId: memberB.profileId,
      message: "Hello Arjun",
    });
    respondToInterest(memberB.userId, interest.id, { action: "accept" });

    // Request BOTH phone and email
    const contactReq = requestContactShare(memberA.userId, {
      recipientProfileId: memberB.profileId,
      requestedFields: ["contact_phone", "contact_email"],
    });
    expect(contactReq.status).toBe("pending");

    // Family manager without contact-sharing delegation CANNOT approve
    expect(() =>
      decideContactShareRequest(manager.userId, contactReq.id, {
        action: "approve",
        approvedFields: ["contact_email"],
      })
    ).toThrow(/Only the recipient adult owner/i);

    // Adult owner approves ONLY contact_email (declining contact_phone implicitly)
    const partiallyApproved = decideContactShareRequest(
      memberB.userId,
      contactReq.id,
      {
        action: "approve",
        approvedFields: ["contact_email"],
      }
    );
    expect(partiallyApproved.status).toBe("partially_approved");

    // ONLY exact approved field is returned; phone is NOT leaked
    const released = getReleasedContactFields(memberA.userId, contactReq.id);
    expect(released.releasedFields.contact_email).toBe("private.arjun@example.com");
    expect(released.releasedFields.contact_phone).toBeUndefined();

    // Revocation immediately prevents future platform access
    decideContactShareRequest(memberB.userId, contactReq.id, {
      action: "revoke",
    });
    expect(() =>
      getReleasedContactFields(memberA.userId, contactReq.id)
    ).toThrow(/not active or was revoked/i);

    // Photo reveal consent unlocks original photo and re-locks upon revocation
    const jpegBuf = await sharp({
      create: { width: 160, height: 200, channels: 3, background: { r: 90, g: 60, b: 55 } },
    })
      .jpeg()
      .toBuffer();
    const photo = await uploadProfilePhoto({
      actorUserId: memberB.userId,
      buffer: jpegBuf,
      mimeType: "image/jpeg",
      visibility: "by_owner_approval",
    });

    const signedOrig = new URL(
      `http://localhost${createSignedPhotoUrl({
        photoId: photo.id,
        variant: "original",
        viewerUserId: memberA.userId,
      }).url}`
    );

    // Before photo reveal grant -> blocked
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: photo.id,
        variant: "original",
        uid: signedOrig.searchParams.get("uid")!,
        exp: signedOrig.searchParams.get("exp")!,
        sig: signedOrig.searchParams.get("sig")!,
        authenticatedUserId: memberA.userId,
      })
    ).toThrow(/explicit member privacy authorization/i);

    // After grant -> succeeds
    managePhotoRevealConsent(memberB.userId, {
      viewerProfileId: memberA.profileId,
      action: "grant",
    });
    const img = authorizeAndFetchPrivatePhoto({
      photoId: photo.id,
      variant: "original",
      uid: signedOrig.searchParams.get("uid")!,
      exp: signedOrig.searchParams.get("exp")!,
      sig: signedOrig.searchParams.get("sig")!,
      authenticatedUserId: memberA.userId,
    });
    expect(img.buffer.byteLength).toBeGreaterThan(50);

    // After revoke -> blocked again immediately
    managePhotoRevealConsent(memberB.userId, {
      viewerProfileId: memberA.profileId,
      action: "revoke",
    });
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: photo.id,
        variant: "original",
        uid: signedOrig.searchParams.get("uid")!,
        exp: signedOrig.searchParams.get("exp")!,
        sig: signedOrig.searchParams.get("sig")!,
        authenticatedUserId: memberA.userId,
      })
    ).toThrow(/explicit member privacy authorization/i);
  });

  it("Phase 6: rejects forged/failed webhooks, prevents duplicate subscriptions, and downgrades expired plans", async () => {
    const startMs = Date.UTC(2026, 11, 18, 10, 0, 0);
    const member = await createVerifiedPublishedMember({
      fullName: "Nikhil Joshi",
      displayName: "Nikhil",
      email: "nikhil@example.com",
      phone: "9823051001",
    });

    const { order } = createCheckoutOrder(
      member.userId,
      { planCode: "ELITE_3M" },
      "127.0.0.1",
      startMs
    );
    expect(order.status).toBe("created");
    expect(order.orderType).toBe("assisted_matchmaking");

    // 1. Forged webhook signature -> 401 and plan stays BASIC
    const capturePayload = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_elite_001",
      eventType: "payment.captured",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: "pay_001",
      amountPaise: order.totalPaise,
    });
    expect(() =>
      processPaymentWebhook({
        rawBody: capturePayload,
        signatureHeader: "deadbeef0000",
        nowMs: startMs,
      })
    ).toThrow(/signature verification failed/i);
    expect(getEffectiveEntitlements(member.userId, startMs).planCode).toBe("BASIC");

    // 2. Failed payment webhook -> does NOT activate plan
    const failedPayload = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_fail_001",
      eventType: "payment.failed",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: "pay_fail_001",
      amountPaise: order.totalPaise,
      failureCode: "BAD_CARD",
    });
    const failedRes = processPaymentWebhook({
      rawBody: failedPayload,
      signatureHeader: computeGatewayWebhookSignature(failedPayload),
      nowMs: startMs + 1000,
    });
    expect(failedRes.subscriptionActivated).toBe(false);
    expect(getEffectiveEntitlements(member.userId, startMs + 1000).planCode).toBe(
      "BASIC"
    );

    // 3. Valid signed capture webhook -> activates ELITE_3M & creates matchmaker case
    const validSig = computeGatewayWebhookSignature(capturePayload);
    const capturedRes = processPaymentWebhook({
      rawBody: capturePayload,
      signatureHeader: validSig,
      nowMs: startMs + 2000,
    });
    expect(capturedRes.subscriptionActivated).toBe(true);
    expect(capturedRes.duplicate).toBe(false);
    expect(getEffectiveEntitlements(member.userId, startMs + 2000).planCode).toBe(
      "ELITE_3M"
    );

    // 4. Duplicate webhook event ID -> idempotent, ZERO duplicate subscriptions
    const dupRes = processPaymentWebhook({
      rawBody: capturePayload,
      signatureHeader: validSig,
      nowMs: startMs + 3000,
    });
    expect(dupRes.duplicate).toBe(true);
    expect(Object.keys(getStore().subscriptions)).toHaveLength(1);

    // 5. After 91 days -> subscription expires and downgrades back to BASIC
    const after91Days = startMs + 91 * 24 * 60 * 60 * 1000;
    const afterExpiry = getEffectiveEntitlements(member.userId, after91Days);
    expect(afterExpiry.planCode).toBe("BASIC");
    expect(afterExpiry.features.dedicatedMatchmaker).toBe(false);
  });

  it("Phase 7: enforces matchmaker assigned-case isolation, support private-data block, admin MFA & audit logging", async () => {
    const admin = await createVerifiedPublishedMember({
      fullName: "SAANJH Admin",
      displayName: "Admin",
      email: "admin@example.com",
      phone: "9823061001",
    });
    const mm1 = await createVerifiedPublishedMember({
      fullName: "Matchmaker One",
      displayName: "MM1",
      email: "mm1@example.com",
      phone: "9823061002",
    });
    const mm2 = await createVerifiedPublishedMember({
      fullName: "Matchmaker Two",
      displayName: "MM2",
      email: "mm2@example.com",
      phone: "9823061003",
    });
    const support = await createVerifiedPublishedMember({
      fullName: "Support Agent",
      displayName: "Support",
      email: "support@example.com",
      phone: "9823061004",
    });
    const customer = await createVerifiedPublishedMember({
      fullName: "Elite Customer",
      displayName: "Kavita",
      email: "kavita@example.com",
      phone: "9823061005",
    });

    // Regular member blocked from admin dashboard
    expect(() => getAdminDashboardOverview(customer.userId)).toThrow(
      /Insufficient privileges/i
    );

    grantStaffRoleInternal(null, admin.userId, "super_admin");
    grantStaffRoleInternal(admin.userId, mm1.userId, "matchmaker");
    grantStaffRoleInternal(admin.userId, mm2.userId, "matchmaker");
    grantStaffRoleInternal(admin.userId, support.userId, "support_agent");

    // Activate Elite order to auto-open a matchmaker case
    const { order } = createCheckoutOrder(customer.userId, {
      planCode: "ELITE_3M",
    });
    const body = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_mm_case_1",
      eventType: "payment.captured",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: "pay_mm_1",
      amountPaise: order.totalPaise,
    });
    processPaymentWebhook({
      rawBody: body,
      signatureHeader: computeGatewayWebhookSignature(body),
    });

    const allCases = listScopedMatchmakerCases(admin.userId);
    expect(allCases).toHaveLength(1);
    const caseId = allCases[0].id;

    // Assign case to MM1
    assignMatchmakerCase(admin.userId, caseId, {
      matchmakerUserId: mm1.userId,
      status: "assigned",
    });

    // MM1 accesses assigned case & adds note
    expect(listScopedMatchmakerCases(mm1.userId)).toHaveLength(1);
    addMatchmakerCaseNote(mm1.userId, caseId, {
      note: "Completed initial intake call.",
      visibility: "customer_visible",
    });
    expect(
      getScopedMatchmakerCaseDetail(mm1.userId, caseId).notes
    ).toHaveLength(1);

    // MM2 sees ZERO cases and is blocked from reading MM1's assigned case
    expect(listScopedMatchmakerCases(mm2.userId)).toHaveLength(0);
    expect(() => getScopedMatchmakerCaseDetail(mm2.userId, caseId)).toThrow(
      /assigned to them/i
    );

    // Support agent manages ticket & safe summary, CANNOT read private profile details
    const ticket = createSupportTicket(customer.userId, {
      category: "account_help",
      subject: "Need help updating preferences",
      description: "Please guide me on updating my city preference.",
      priority: "normal",
    });
    updateSupportTicket(support.userId, ticket.id, {
      status: "resolved",
      resolutionNote: "Guided customer to Profile Wizard Tab 3.",
    });
    const safeMember = getSupportSafeMemberSummary(
      support.userId,
      customer.userId
    );
    expect(safeMember.privateFieldsAccessible).toBe(false);
    expect(() =>
      assertStaffCannotReadPrivateProfile(support.userId, customer.profileId)
    ).toThrow(/cannot read private profile contact details/i);

    // Admin MFA required before updating configurable plans or publishing testimonials
    const { sessionId } = createServerSession(admin.userId);
    expect(() =>
      adminUpdateCommercialPlan({
        adminUserId: admin.userId,
        sessionId,
        planCode: "PREMIUM_3M",
        rawInput: { pricePaise: 249900 },
      })
    ).toThrow(/Admin MFA verification is required/i);

    const mfaOtp = await issueAdminMfaOtp(admin.userId);
    verifyAdminMfaStepUp({
      adminUserId: admin.userId,
      sessionId,
      challengeId: mfaOtp.challengeId,
      code: mfaOtp.devPreviewCode!,
    });

    const updatedPlan = adminUpdateCommercialPlan({
      adminUserId: admin.userId,
      sessionId,
      planCode: "PREMIUM_3M",
      rawInput: { pricePaise: 249900 },
    });
    expect(updatedPlan.pricePaise).toBe(249900);

    // Cannot publish unconsented testimonial
    expect(() =>
      publishConsentedTestimonial(admin.userId, sessionId, {
        displayName: "Fake Couple",
        story: "Fabricated story without a valid recorded consent ID.",
        publicationConsentRecordId: "00000000-0000-4000-8000-000000000000",
      })
    ).toThrow(/recorded publication consent/i);

    // Audit logs recorded privileged admin actions
    const dashboard = getAdminDashboardOverview(admin.userId);
    expect(
      dashboard.auditLogs.some((l) => l.action === "admin.plan_updated")
    ).toBe(true);
  });

  it("Phases 8–10: sanitizes notifications, gates WhatsApp on opt-in, redacts logs, and supports mobile Bearer auth", async () => {
    const member = await createVerifiedPublishedMember({
      fullName: "Sneha Patwardhan",
      displayName: "Sneha",
      email: "sneha@example.com",
      phone: "9823071001",
    });

    // Notification sanitizer strips phone/email and skips WhatsApp until explicit opt-in
    const firstDispatch = dispatchPrivacySafeNotification({
      userId: member.userId,
      notificationType: "interest_received",
      title: "New Interest",
      body: "Contact 9823071001 or sneha@example.com right away!",
      requestedChannels: ["in_app", "whatsapp"],
    });
    expect(firstDispatch.dispatched).toHaveLength(1);
    expect(firstDispatch.dispatched[0].safePayload.body).not.toContain("9823071001");
    expect(firstDispatch.dispatched[0].safePayload.body).not.toContain(
      "sneha@example.com"
    );
    expect(firstDispatch.skippedChannels).toEqual([
      { channel: "whatsapp", reason: "whatsapp_opt_in_required" },
    ]);

    // After explicit WhatsApp opt-in, WhatsApp channel dispatches safely
    updateNotificationPreferences(member.userId, {
      inAppEnabled: true,
      emailEnabled: true,
      smsEnabled: false,
      whatsappOptIn: true,
    });
    const secondDispatch = dispatchPrivacySafeNotification({
      userId: member.userId,
      notificationType: "interest_accepted",
      title: "Interest Accepted",
      body: "Sign in to SAANJH to view your update.",
      requestedChannels: ["whatsapp"],
    });
    expect(secondDispatch.dispatched).toHaveLength(1);
    expect(secondDispatch.dispatched[0].channel).toBe("whatsapp");

    // Phase 9 observability redaction
    const redacted = redactSensitiveMetadata({
      action: "otp.verify",
      otpCode: "123456",
      password: "secret",
      contactPhone: "+919823071001",
      nested: { authorization: "Bearer abc", safeFlag: true },
    });
    expect(redacted.otpCode).toBe("[REDACTED]");
    expect(redacted.password).toBe("[REDACTED]");
    expect(redacted.contactPhone).toBe("[REDACTED]");
    expect((redacted.nested as Record<string, unknown>).authorization).toBe(
      "[REDACTED]"
    );
    expect((redacted.nested as Record<string, unknown>).safeFlag).toBe(true);

    // Phase 10 native mobile Bearer-token authentication reuses server session
    const { cookieValue } = createServerSession(member.userId);
    const mobileSession = await getAuthenticatedSessionFromRequest(
      `Bearer ${cookieValue}`
    );
    expect(mobileSession?.userId).toBe(member.userId);
  });
});
