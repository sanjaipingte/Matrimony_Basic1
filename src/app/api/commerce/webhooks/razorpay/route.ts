import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, handleApiError } from "@/lib/http/api-helpers";
import { processPaymentWebhook } from "@/services/commerce/commerce-service";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signatureHeader = request.headers.get("x-razorpay-signature") ?? "";
    const result = processPaymentWebhook({
      rawBody,
      signatureHeader,
      ip: getClientIp(request),
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
