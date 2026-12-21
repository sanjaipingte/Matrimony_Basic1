import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, handleApiError } from "@/lib/http/api-helpers";
import { processPaymentWebhook } from "@/services/commerce/commerce-service";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
} from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    await ensureStoreHydrated();
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("x-razorpay-signature") ?? "";
    const result = processPaymentWebhook({
      rawBody,
      signatureHeader,
      ip: getClientIp(request),
    });
    await flushStoreToPostgres();
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
