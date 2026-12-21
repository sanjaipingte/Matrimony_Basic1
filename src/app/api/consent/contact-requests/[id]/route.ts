import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { decideContactShareRequest } from "@/services/consent/consent-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const contactRequest = decideContactShareRequest(
      session.userId,
      id,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ contactRequest }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
