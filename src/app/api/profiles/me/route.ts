import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  getEditableProfileBundle,
  updateProfileBasics,
} from "@/services/profiles/profile-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const targetProfileId =
      request.nextUrl.searchParams.get("profileId") || undefined;
    const bundle = getEditableProfileBundle(session.userId, targetProfileId);
    return NextResponse.json(bundle, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const targetProfileId =
      request.nextUrl.searchParams.get("profileId") || undefined;
    const body = await parseJsonBody(request);
    const profile = updateProfileBasics(
      session.userId,
      body,
      targetProfileId,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
