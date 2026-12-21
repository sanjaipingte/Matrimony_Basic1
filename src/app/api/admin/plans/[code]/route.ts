import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { adminUpdateCommercialPlan } from "@/services/admin/admin-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const { code } = await context.params;
    const body = await parseJsonBody(request);
    const plan = adminUpdateCommercialPlan({
      adminUserId: session.userId,
      sessionId: session.sessionId,
      planCode: code,
      rawInput: body,
      ip: getClientIp(request),
    });
    await flushStoreToPostgres();
    return NextResponse.json({ plan }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
