import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  deleteAdminLookupValue,
  updateAdminLookupValue,
} from "@/services/lookups/lookup-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const updated = await updateAdminLookupValue(
      session.userId,
      id,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres().catch(() => undefined);

    return NextResponse.json({ value: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const result = await deleteAdminLookupValue(
      session.userId,
      id,
      getClientIp(request)
    );
    await flushStoreToPostgres().catch(() => undefined);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
