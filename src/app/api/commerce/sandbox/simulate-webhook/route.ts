import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import {
  AppServiceError,
  isDevAdapterAllowed,
} from "@/services/auth/crypto";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  computeGatewayWebhookSignature,
  processPaymentWebhook,
} from "@/services/commerce/commerce-service";
import {
  flushStoreToPostgres,
  getStore,
} from "@/services/persistence/dev-store";

const simulateSchema = z
  .object({
    orderId: z.string().uuid("Invalid order ID."),
    outcome: z.enum(["captured", "failed"]),
  })
  .strict();

/**
 * LOCAL DEV SANDBOX ONLY: signs a Razorpay-format webhook payload with the dev
 * HMAC secret and processes it through the real server-side webhook verifier.
 * Hard-blocked (403) in production.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isDevAdapterAllowed()) {
      throw new AppServiceError(
        "Sandbox webhook simulation is strictly disabled in production.",
        403,
        "SANDBOX_DISABLED_IN_PRODUCTION"
      );
    }

    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }

    const body = await parseJsonBody(request);
    const parsed = simulateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppServiceError(
        "Provide a valid orderId and outcome ('captured' | 'failed').",
        400,
        "VALIDATION_ERROR"
      );
    }

    const store = getStore();
    const order = store.orders[parsed.data.orderId];
    if (!order || order.userId !== session.userId) {
      throw new AppServiceError("Order not found.", 404, "ORDER_NOT_FOUND");
    }

    const webhookBody = JSON.stringify({
      provider: "razorpay",
      eventId: `evt_sandbox_${crypto.randomUUID().slice(0, 12)}`,
      eventType:
        parsed.data.outcome === "captured"
          ? "payment.captured"
          : "payment.failed",
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: `pay_sandbox_${crypto.randomUUID().slice(0, 10)}`,
      amountPaise: order.totalPaise,
      ...(parsed.data.outcome === "failed"
        ? {
            failureCode: "SANDBOX_DECLINED",
            failureDescription: "Simulated card/UPI decline in dev sandbox.",
          }
        : {}),
    });

    const signatureHeader = computeGatewayWebhookSignature(webhookBody);
    const result = processPaymentWebhook({
      rawBody: webhookBody,
      signatureHeader,
      ip: getClientIp(request),
    });

    await flushStoreToPostgres();
    return NextResponse.json(
      {
        adapterMode: "sandbox_dev",
        ...result,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
