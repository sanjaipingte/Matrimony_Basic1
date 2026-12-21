import { NextResponse } from "next/server";
import { checkPostgresHealth } from "@/services/persistence/postgres-client";
import { isSupabaseConfigured } from "@/services/persistence/supabase-client";

export async function GET() {
  const isProd = process.env.NODE_ENV === "production";
  const pgHealth = await checkPostgresHealth();
  const supabaseConfigured = isSupabaseConfigured();
  const databaseConfigured = pgHealth.connected || supabaseConfigured;
  const databaseProvider = pgHealth.configured
    ? "postgresql"
    : supabaseConfigured
      ? "supabase"
      : "dev-file";

  const paymentGatewayConfigured = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_WEBHOOK_SECRET
  );
  const otpProviderConfigured =
    process.env.OTP_PROVIDER_MODE === "provider" &&
    Boolean(
      process.env.EMAIL_PROVIDER_API_KEY || process.env.SMS_PROVIDER_API_KEY
    );

  const healthy = !pgHealth.configured || pgHealth.connected;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "saanjh-matrimony",
      environment: process.env.NEXT_PUBLIC_APP_ENV || process.env.NODE_ENV,
      productionReady:
        !isProd ||
        (databaseConfigured && paymentGatewayConfigured && otpProviderConfigured),
      checks: {
        databaseConfigured,
        databaseProvider,
        databaseConnected: pgHealth.connected,
        ...(!isProd && pgHealth.database
          ? { databaseName: pgHealth.database }
          : {}),
        ...(!isProd && pgHealth.publicTableCount !== undefined
          ? { publicTableCount: pgHealth.publicTableCount }
          : {}),
        ...(!isProd && pgHealth.error ? { databaseError: pgHealth.error } : {}),
        paymentGatewayConfigured,
        otpProviderConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
