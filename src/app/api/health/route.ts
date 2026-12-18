import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/services/persistence/supabase-client";

export async function GET() {
  const isProd = process.env.NODE_ENV === "production";
  const databaseConfigured = isSupabaseConfigured();
  const paymentGatewayConfigured = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_WEBHOOK_SECRET
  );
  const otpProviderConfigured =
    process.env.OTP_PROVIDER_MODE === "provider" &&
    Boolean(process.env.EMAIL_PROVIDER_API_KEY || process.env.SMS_PROVIDER_API_KEY);

  return NextResponse.json(
    {
      status: "ok",
      service: "saanjh-matrimony",
      environment: process.env.NEXT_PUBLIC_APP_ENV || process.env.NODE_ENV,
      productionReady:
        !isProd ||
        (databaseConfigured && paymentGatewayConfigured && otpProviderConfigured),
      checks: {
        databaseConfigured,
        paymentGatewayConfigured,
        otpProviderConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
