import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  issueAdminMfaOtp,
  verifyAdminMfaStepUp,
} from "@/services/admin/admin-service";
import { AppServiceError } from "@/services/auth/crypto";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

const mfaActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("issue") }).strict(),
  z
    .object({
      action: z.literal("verify"),
      challengeId: z.string().uuid(),
      code: z.string().regex(/^\d{6}$/, "Enter a 6-digit MFA code."),
    })
    .strict(),
]);

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }

    const body = await parseJsonBody(request);
    const parsed = mfaActionSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppServiceError(
        parsed.error.issues[0]?.message ?? "Invalid MFA request.",
        400,
        "VALIDATION_ERROR"
      );
    }

    if (parsed.data.action === "issue") {
      const challenge = await issueAdminMfaOtp(
        session.userId,
        getClientIp(request)
      );
      await flushStoreToPostgres();
      return NextResponse.json(challenge, { status: 200 });
    }

    const verified = verifyAdminMfaStepUp({
      adminUserId: session.userId,
      sessionId: session.sessionId,
      challengeId: parsed.data.challengeId,
      code: parsed.data.code,
      ip: getClientIp(request),
    });
    await flushStoreToPostgres();
    return NextResponse.json(verified, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
