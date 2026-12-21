import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { verifyOtpChallenge } from "@/services/auth/auth-service";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { checkRateLimit } from "@/services/auth/rate-limiter";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const ipHash = hashIpAddress(ip) ?? "local";
    const rl = checkRateLimit(`otp_verify:ip:${ipHash}`, 20, 15 * 60 * 1000);
    if (!rl.allowed) {
      throw new AppServiceError(
        `Too many verification attempts. Please wait ${rl.retryAfterSeconds} seconds.`,
        429,
        "RATE_LIMITED",
        { retryAfterSeconds: rl.retryAfterSeconds }
      );
    }

    const body = (await parseJsonBody(request)) as Record<string, unknown>;
    if (body?.purpose === "admin_mfa" || body?.purpose === "password_recovery") {
      throw new AppServiceError(
        "Use the dedicated admin MFA or password recovery endpoint for this verification purpose.",
        400,
        "INVALID_OTP_PURPOSE"
      );
    }

    const session = await getAuthenticatedSessionFromCookies();
    const result = verifyOtpChallenge({
      userId: session?.userId ?? null,
      rawInput: body,
      ip,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    // QA-05: Always flush failed OTP attempts / challenge invalidations to PostgreSQL
    await flushStoreToPostgres().catch(() => undefined);
  }
}
