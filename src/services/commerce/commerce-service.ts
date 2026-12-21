import crypto from "node:crypto";
import { z } from "zod";
import type {
  OrderRecord,
  PaymentRecord,
  PlanRecord,
  SubscriptionRecord,
} from "@/types/database";
import {
  AppServiceError,
  hashIpAddress,
  isDevAdapterAllowed,
} from "@/services/auth/crypto";
import { getStore, persistStore } from "@/services/persistence/dev-store";

export const ILLUSTRATIVE_GST_RATE = 0.18;

export const createOrderSchema = z
  .object({
    planCode: z.string().trim().min(2).max(40),
  })
  .strict();

export const webhookPayloadSchema = z
  .object({
    provider: z.literal("razorpay").default("razorpay"),
    eventId: z.string().trim().min(3).max(120),
    eventType: z.enum([
      "payment.captured",
      "payment.failed",
      "refund.processed",
      "payment.disputed",
    ]),
    gatewayOrderId: z.string().trim().min(3).max(120),
    gatewayPaymentId: z.string().trim().min(3).max(120),
    amountPaise: z.number().int().min(0),
    failureCode: z.string().trim().max(80).optional(),
    failureDescription: z.string().trim().max(240).optional(),
    refundPartial: z.boolean().optional(),
  })
  .strict();

export const adminPlanUpdateSchema = z
  .object({
    planName: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().min(5).max(400).optional(),
    pricePaise: z.number().int().min(0).max(50_000_000).optional(),
    durationDays: z.number().int().min(7).max(730).nullable().optional(),
    isActive: z.boolean().optional(),
    features: z
      .object({
        activeInterestLimit: z.number().int().min(1).max(1000),
        contactRequestLimit: z.number().int().min(1).max(500),
        advancedSearch: z.boolean(),
        prioritySupport: z.boolean(),
        dedicatedMatchmaker: z.boolean(),
      })
      .strict()
      .optional(),
  })
  .strict();

function getWebhookSecret(): string {
  const configured = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!isDevAdapterAllowed()) {
    throw new AppServiceError(
      "RAZORPAY_WEBHOOK_SECRET is not configured for production webhook verification.",
      503,
      "PAYMENT_GATEWAY_NOT_CONFIGURED"
    );
  }
  return "saanjh-dev-sandbox-webhook-secret";
}

export function computeGatewayWebhookSignature(
  rawBody: string,
  secretOverride?: string
): string {
  const secret = secretOverride ?? getWebhookSecret();
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

function verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
  if (!signatureHeader || !/^[a-f0-9]+$/i.test(signatureHeader)) {
    return false;
  }
  const expected = computeGatewayWebhookSignature(rawBody);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signatureHeader.toLowerCase(), "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function appendAudit(
  actorUserId: string | null,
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

export function listConfigurablePlans(includeInactive: boolean = false): PlanRecord[] {
  const store = getStore();
  return Object.values(store.plans)
    .filter((p) => includeInactive || p.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function updateConfigurablePlan(
  adminUserId: string,
  planCode: string,
  rawInput: unknown,
  ip?: string | null
): PlanRecord {
  const parsed = adminPlanUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid plan update.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const plan = store.plans[planCode];
  if (!plan) {
    throw new AppServiceError("Plan not found.", 404, "PLAN_NOT_FOUND");
  }

  const data = parsed.data;
  if (data.planName !== undefined) plan.planName = data.planName;
  if (data.description !== undefined) plan.description = data.description;
  if (data.pricePaise !== undefined) plan.pricePaise = data.pricePaise;
  if (data.durationDays !== undefined) plan.durationDays = data.durationDays;
  if (data.isActive !== undefined) plan.isActive = data.isActive;
  if (data.features !== undefined) plan.features = data.features;
  plan.updatedAt = new Date().toISOString();

  appendAudit(
    adminUserId,
    "admin.plan_updated",
    "plans",
    plan.id,
    { planCode, pricePaise: plan.pricePaise, durationDays: plan.durationDays },
    ip
  );
  persistStore(store);
  return plan;
}

/**
 * Resolves a member's effective entitlements, automatically transitioning expired
 * subscriptions to 'expired' and downgrading entitlements back to BASIC.
 */
export function getEffectiveEntitlements(
  userId: string,
  nowMs: number = Date.now()
): {
  planCode: string;
  planName: string;
  activeSubscription: SubscriptionRecord | null;
  features: PlanRecord["features"];
} {
  const store = getStore();
  let mutated = false;

  const userSubs = Object.values(store.subscriptions)
    .filter((s) => s.userId === userId)
    .sort((a, b) => Date.parse(b.endsAt) - Date.parse(a.endsAt));

  for (const sub of userSubs) {
    if (sub.status === "active" && Date.parse(sub.endsAt) <= nowMs) {
      sub.status = "expired";
      mutated = true;
      appendAudit(
        userId,
        "subscription.expired_downgraded",
        "subscriptions",
        sub.id,
        { planCode: sub.planCode }
      );
    }
  }
  if (mutated) {
    persistStore(store);
  }

  // QA-14: Select highest-tier active subscription (Elite > Premium > Basic, then latest endsAt)
  const tierRank = (sub: SubscriptionRecord): number => {
    const p = store.plans[sub.planCode];
    if (
      sub.entitlementsSnapshot?.dedicatedMatchmaker ||
      p?.features.dedicatedMatchmaker
    ) {
      return 3;
    }
    if (sub.entitlementsSnapshot?.advancedSearch || p?.features.advancedSearch) {
      return 2;
    }
    return 1;
  };
  const active =
    userSubs
      .filter((s) => s.status === "active" && Date.parse(s.endsAt) > nowMs)
      .sort(
        (a, b) =>
          tierRank(b) - tierRank(a) || Date.parse(b.endsAt) - Date.parse(a.endsAt)
      )[0] ?? null;

  if (active) {
    const plan = store.plans[active.planCode];
    return {
      planCode: active.planCode,
      planName: plan?.planName ?? active.planCode,
      activeSubscription: active,
      features: active.entitlementsSnapshot,
    };
  }

  const basic = store.plans.BASIC;
  return {
    planCode: "BASIC",
    planName: basic?.planName ?? "SAANJH Basic",
    activeSubscription: null,
    features: basic?.features ?? {
      activeInterestLimit: 10,
      contactRequestLimit: 3,
      advancedSearch: false,
      prioritySupport: false,
      dedicatedMatchmaker: false,
    },
  };
}

export function createCheckoutOrder(
  userId: string,
  rawInput: unknown,
  ip?: string | null,
  nowMs: number = Date.now()
): {
  order: OrderRecord;
  plan: PlanRecord;
  gatewayAdapterMode: "sandbox_dev" | "razorpay_live";
  sandboxNotice: string;
} {
  const parsed = createOrderSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError("Invalid plan selection.", 400, "VALIDATION_ERROR");
  }

  const store = getStore();
  const account = store.userAccounts[userId];
  if (!account || account.accountStatus !== "active") {
    throw new AppServiceError(
      "Verify your account via OTP before purchasing a membership.",
      403,
      "ACCOUNT_NOT_VERIFIED"
    );
  }
  // QA-03: Block checkout if profile is suspended, deletion_requested, or deleted
  const userProfile = Object.values(store.profiles).find(
    (p) => p.ownerUserId === userId
  );
  if (
    userProfile &&
    (userProfile.profileStatus === "suspended" ||
      userProfile.profileStatus === "deletion_requested" ||
      userProfile.profileStatus === "deleted")
  ) {
    throw new AppServiceError(
      "Membership checkout is unavailable while your profile is suspended or scheduled for deletion.",
      403,
      "PROFILE_INELIGIBLE"
    );
  }

  const plan = store.plans[parsed.data.planCode];
  if (!plan || !plan.isActive) {
    throw new AppServiceError("Selected plan is not available.", 404, "PLAN_NOT_FOUND");
  }

  if (plan.pricePaise <= 0) {
    throw new AppServiceError(
      "SAANJH Basic is free and does not require a paid order.",
      400,
      "FREE_PLAN"
    );
  }

  const hasLiveRazorpay = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
  if (!hasLiveRazorpay && !isDevAdapterAllowed()) {
    throw new AppServiceError(
      "Online payment gateway (Razorpay) integration is currently pending for production. No charge was attempted — please contact SAANJH Support for early enrollment.",
      503,
      "PAYMENT_GATEWAY_NOT_CONFIGURED"
    );
  }

  const nowIso = new Date(nowMs).toISOString();
  // QA-18: Integer paise GST calculation (18%) avoids IEEE-754 float drift
  const taxPaise = Math.round((plan.pricePaise * 18) / 100);
  const totalPaise = plan.pricePaise + taxPaise;
  const orderId = crypto.randomUUID();
  const gatewayOrderId = `order_saanjh_${orderId.slice(0, 12)}`;
  const receiptNumber = `SNJ-RCPT-${nowMs.toString().slice(-6)}-${crypto.randomInt(100, 999)}`;

  const order: OrderRecord = {
    id: orderId,
    userId,
    planId: plan.id,
    planCode: plan.planCode,
    orderType: plan.features.dedicatedMatchmaker
      ? "assisted_matchmaking"
      : "subscription",
    amountPaise: plan.pricePaise,
    taxPaise,
    totalPaise,
    currency: "INR",
    status: "created",
    gatewayOrderId,
    receiptNumber,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.orders[order.id] = order;
  appendAudit(
    userId,
    "commerce.order_created",
    "orders",
    order.id,
    { planCode: plan.planCode, totalPaise },
    ip
  );
  persistStore(store);

  return {
    order,
    plan,
    gatewayAdapterMode: hasLiveRazorpay ? "razorpay_live" : "sandbox_dev",
    sandboxNotice: hasLiveRazorpay
      ? "Checkout order recorded. Live Razorpay online capture is pending final vendor integration — no real charge has been made."
      : "Online payment gateway (Razorpay) integration is currently pending — no real charge is made. In local development, you may test signed webhook activation using the Dev Sandbox controls below.",
  };
}

/**
 * Authoritative server-side payment webhook processor.
 * Enforces HMAC-SHA256 signature verification, exact amount verification, and
 * provider_event_id idempotency. Forged or failed webhooks NEVER activate a plan.
 */
export function processPaymentWebhook(params: {
  rawBody: string;
  signatureHeader: string;
  ip?: string | null;
  nowMs?: number;
}): {
  processed: boolean;
  duplicate: boolean;
  orderStatus: OrderRecord["status"];
  subscriptionActivated: boolean;
  subscriptionId: string | null;
} {
  const nowMs = params.nowMs ?? Date.now();

  if (!verifyWebhookSignature(params.rawBody, params.signatureHeader)) {
    throw new AppServiceError(
      "Webhook signature verification failed.",
      401,
      "INVALID_WEBHOOK_SIGNATURE"
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(params.rawBody);
  } catch {
    throw new AppServiceError("Invalid JSON webhook body.", 400, "INVALID_JSON");
  }

  const parsed = webhookPayloadSchema.safeParse(jsonBody);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid webhook payload.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const data = parsed.data;
  const store = getStore();
  const dedupeKey = `${data.provider}:${data.eventId}`;

  // Idempotency guard: duplicate event MUST NOT create duplicate subscription
  if (store.webhookEvents[dedupeKey]) {
    const existingOrder = Object.values(store.orders).find(
      (o) => o.gatewayOrderId === data.gatewayOrderId
    );
    const existingSub = existingOrder
      ? Object.values(store.subscriptions).find(
          (s) => s.orderId === existingOrder.id
        )
      : undefined;
    return {
      processed: true,
      duplicate: true,
      orderStatus: existingOrder?.status ?? "paid",
      subscriptionActivated: Boolean(existingSub?.status === "active"),
      subscriptionId: existingSub?.id ?? null,
    };
  }

  const order = Object.values(store.orders).find(
    (o) => o.gatewayOrderId === data.gatewayOrderId
  );
  if (!order) {
    throw new AppServiceError("Order not found for webhook.", 404, "ORDER_NOT_FOUND");
  }

  const nowIso = new Date(nowMs).toISOString();
  const eventRecordId = crypto.randomUUID();
  store.webhookEvents[dedupeKey] = {
    id: eventRecordId,
    provider: data.provider,
    providerEventId: data.eventId,
    eventType: data.eventType,
    processingStatus: "processing",
    receivedAt: nowIso,
    processedAt: null,
    errorSummary: null,
  };

  let subscriptionActivated = false;
  let subscriptionId: string | null = null;

  if (data.eventType === "payment.captured") {
    if (data.amountPaise !== order.totalPaise) {
      store.webhookEvents[dedupeKey].processingStatus = "failed";
      store.webhookEvents[dedupeKey].errorSummary = "Amount mismatch";
      persistStore(store);
      throw new AppServiceError(
        "Captured payment amount does not match server order total.",
        400,
        "AMOUNT_MISMATCH"
      );
    }

    // QA-14: Guard against duplicate capture across different event IDs for the same order
    const existingSubForOrder = Object.values(store.subscriptions).find(
      (s) => s.orderId === order.id
    );
    if (order.status === "paid" || existingSubForOrder) {
      store.webhookEvents[dedupeKey].processingStatus = "processed";
      store.webhookEvents[dedupeKey].processedAt = nowIso;
      persistStore(store);
      return {
        processed: true,
        duplicate: true,
        orderStatus: order.status,
        subscriptionActivated: Boolean(existingSubForOrder?.status === "active"),
        subscriptionId: existingSubForOrder?.id ?? null,
      };
    }

    // QA-07: Upsert payment cleanly by gatewayPaymentId to avoid UNIQUE constraint conflicts
    const existingPay = Object.values(store.payments).find(
      (p) => p.gatewayPaymentId === data.gatewayPaymentId
    );
    const payment: PaymentRecord = {
      id: existingPay?.id ?? crypto.randomUUID(),
      orderId: order.id,
      gatewayName: data.provider,
      gatewayPaymentId: data.gatewayPaymentId,
      gatewaySignatureVerified: true,
      amountPaise: data.amountPaise,
      currency: "INR",
      status: "captured",
      failureCode: null,
      failureDescription: null,
      paidAt: nowIso,
      createdAt: existingPay?.createdAt ?? nowIso,
    };
    store.payments[payment.id] = payment;

    order.status = "paid";
    order.updatedAt = nowIso;

    const plan = store.plans[order.planCode] ?? store.plans.BASIC;
    const durationDays = plan?.durationDays ?? 90;
    const endsAt = new Date(
      nowMs + durationDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const sub: SubscriptionRecord = {
      id: crypto.randomUUID(),
      userId: order.userId,
      planId: order.planId,
      planCode: order.planCode,
      orderId: order.id,
      status: "active",
      startsAt: nowIso,
      endsAt,
      entitlementsSnapshot: plan.features,
      autoRenew: false,
      createdAt: nowIso,
    };
    store.subscriptions[sub.id] = sub;
    subscriptionActivated = true;
    subscriptionId = sub.id;

    // For Elite / Assisted Matchmaking orders, create a new matchmaker intake case automatically
    if (order.orderType === "assisted_matchmaking") {
      const customerProfile = Object.values(store.profiles).find(
        (p) => p.ownerUserId === order.userId
      );
      if (customerProfile) {
        const caseId = crypto.randomUUID();
        store.matchmakerCases[caseId] = {
          id: caseId,
          customerProfileId: customerProfile.id,
          assignedMatchmakerUserId: null,
          orderId: order.id,
          serviceScope: `${plan.planName} (${durationDays} days assisted matchmaking)`,
          status: "new",
          curatedProfileIds: [],
          startsAt: nowIso,
          endsAt,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      }
    }
  } else if (data.eventType === "payment.failed") {
    // QA-14: Late payment.failed webhook must NEVER overwrite an already paid/refunded/disputed order
    if (
      order.status === "paid" ||
      order.status === "refunded" ||
      order.status === "partially_refunded" ||
      order.status === "disputed"
    ) {
      store.webhookEvents[dedupeKey].processingStatus = "processed";
      store.webhookEvents[dedupeKey].processedAt = nowIso;
      persistStore(store);
      return {
        processed: true,
        duplicate: true,
        orderStatus: order.status,
        subscriptionActivated: false,
        subscriptionId: null,
      };
    }
    const existingPay = Object.values(store.payments).find(
      (p) => p.gatewayPaymentId === data.gatewayPaymentId
    );
    const payment: PaymentRecord = {
      id: existingPay?.id ?? crypto.randomUUID(),
      orderId: order.id,
      gatewayName: data.provider,
      gatewayPaymentId: data.gatewayPaymentId,
      gatewaySignatureVerified: true,
      amountPaise: data.amountPaise,
      currency: "INR",
      status: "failed",
      failureCode: data.failureCode ?? "PAYMENT_FAILED",
      failureDescription: data.failureDescription ?? "Payment was declined.",
      paidAt: null,
      createdAt: existingPay?.createdAt ?? nowIso,
    };
    store.payments[payment.id] = payment;
    order.status = "failed";
    order.updatedAt = nowIso;
  } else if (data.eventType === "refund.processed") {
    order.status = data.refundPartial ? "partially_refunded" : "refunded";
    order.updatedAt = nowIso;
    if (!data.refundPartial) {
      for (const sub of Object.values(store.subscriptions)) {
        if (sub.orderId === order.id) {
          sub.status = "refunded";
        }
      }
      // QA-14: Cancel linked matchmaker cases when an Elite order is fully refunded
      for (const mc of Object.values(store.matchmakerCases)) {
        if (mc.orderId === order.id && mc.status !== "completed") {
          mc.status = "cancelled";
          mc.updatedAt = nowIso;
        }
      }
    }
  } else if (data.eventType === "payment.disputed") {
    order.status = "disputed";
    order.updatedAt = nowIso;
    for (const sub of Object.values(store.subscriptions)) {
      if (sub.orderId === order.id) {
        sub.status = "disputed";
      }
    }
    for (const mc of Object.values(store.matchmakerCases)) {
      if (mc.orderId === order.id && mc.status !== "completed") {
        mc.status = "cancelled";
        mc.updatedAt = nowIso;
      }
    }
  }

  store.webhookEvents[dedupeKey].processingStatus = "processed";
  store.webhookEvents[dedupeKey].processedAt = nowIso;

  appendAudit(
    order.userId,
    `commerce.webhook_${data.eventType}`,
    "orders",
    order.id,
    { eventId: data.eventId, orderStatus: order.status, subscriptionActivated },
    params.ip
  );
  persistStore(store);

  return {
    processed: true,
    duplicate: false,
    orderStatus: order.status,
    subscriptionActivated,
    subscriptionId,
  };
}

export function getMemberBillingSummary(
  userId: string,
  nowMs: number = Date.now()
) {
  const store = getStore();
  const entitlements = getEffectiveEntitlements(userId, nowMs);
  const orders = Object.values(store.orders)
    .filter((o) => o.userId === userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const subscriptions = Object.values(store.subscriptions)
    .filter((s) => s.userId === userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return {
    entitlements,
    plans: listConfigurablePlans(),
    orders,
    subscriptions,
  };
}
