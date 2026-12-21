import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { issueOtpChallenge } from "@/services/auth/auth-service";
import { AppServiceError } from "@/services/auth/crypto";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    const body = (await parseJsonBody(request)) as Record<string, unknown>;
    if (body?.purpose === "admin_mfa") {
      throw new AppServiceError(
        "Admin MFA codes must be issued through /api/admin/mfa.",
        403,
        "FORBIDDEN"
      );
    }
    const session = await getAuthenticatedSessionFromCookies();
    const result = await issueOtpChallenge({
      userId: session?.userId ?? null,
      rawInput: body,
      ip: getClientIp(request),
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
