import { beforeEach, describe, expect, it } from "vitest";
import { formatDateIst, formatDateTimeIst } from "@/lib/format/date";
import {
  issueOtpChallenge,
  registerAccount,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import {
  computeGatewayWebhookSignature,
  createCheckoutOrder,
  processPaymentWebhook,
} from "@/services/commerce/commerce-service";
import { requestContactShare } from "@/services/consent/consent-service";
import {
  respondToInterest,
  sendInterest,
} from "@/services/discovery/discovery-service";
import { resetDevStoreForTests } from "@/services/persistence/dev-store";
import {
  changeProfileLifecycle,
  getEditableProfileBundle,
  updateProfileBasics,
} from "@/services/profiles/profile-service";

async function makePublishedMember(idx: number) {
  const { account } = registerAccount({
    fullName: `QA Member ${idx}`,
    email: `qamember${idx}@example.com`,
    phone: `982309000${idx}`,
    dateOfBirth: "1992-04-10",
    password: "QaStrongPassword123",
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
    educationLevel: "Graduate",
    professionCategory: "Engineering",
    heightCm: 170,
    profileSummary: "Warm, grounded adult looking for respectful companionship.",
  });
  changeProfileLifecycle(account.userId, { action: "publish" });
  const bundle = getEditableProfileBundle(account.userId);
  return { userId: account.userId, profileId: bundle.profile.id };
}

describe("QA Regressions — BUG-06 Entitlement Limits & BUG-07 Deterministic Dates", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
  });

  it("BUG-06: enforces Basic contactRequestLimit (3) and unlocks higher allowance after verified Premium webhook", async () => {
    const requester = await makePublishedMember(1);
    const targets = [
      await makePublishedMember(2),
      await makePublishedMember(3),
      await makePublishedMember(4),
      await makePublishedMember(5),
    ];

    for (const target of targets) {
      const interest = sendInterest(requester.userId, {
        recipientProfileId: target.profileId,
        message: "Hello",
      });
      respondToInterest(target.userId, interest.id, { action: "accept" });
    }

    // First 3 contact requests succeed under SAANJH Basic (limit = 3)
    for (let i = 0; i < 3; i += 1) {
      const req = requestContactShare(requester.userId, {
        recipientProfileId: targets[i].profileId,
        requestedFields: ["contact_email"],
      });
      expect(req.status).toBe("pending");
    }

    // 4th contact request blocked on Basic
    expect(() =>
      requestContactShare(requester.userId, {
        recipientProfileId: targets[3].profileId,
        requestedFields: ["contact_email"],
      })
    ).toThrow(/contact-sharing request limit \(3\)/i);

    // Upgrade via signed Razorpay webhook to PREMIUM_3M (contactRequestLimit = 25)
    const { order } = createCheckoutOrder(requester.userId, {
      planCode: "PREMIUM_3M",
    });
    const webhookBody = JSON.stringify({
      provider: "razorpay",
      eventId: "evt_upgrade_qa_01",
      eventType: "payment.captured",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: "pay_upgrade_qa_01",
      amountPaise: order.totalPaise,
    });
    processPaymentWebhook({
      rawBody: webhookBody,
      signatureHeader: computeGatewayWebhookSignature(webhookBody),
    });

    // 4th contact request now succeeds!
    const fourth = requestContactShare(requester.userId, {
      recipientProfileId: targets[3].profileId,
      requestedFields: ["contact_email"],
    });
    expect(fourth.status).toBe("pending");
  });

  it("BUG-07: formats ISO timestamps deterministically in IST for hydration safety", () => {
    expect(formatDateIst("2026-12-18T10:00:00.000Z")).toContain("2026");
    expect(formatDateTimeIst("2026-12-18T10:00:00.000Z")).toContain("IST");
    expect(formatDateIst("not-a-date")).toBe("not-a-date");
  });
});
