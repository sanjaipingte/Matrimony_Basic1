import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  listMemberInterests,
  sendInterest,
} from "@/services/discovery/discovery-service";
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
    const sourceProfileId =
      request.nextUrl.searchParams.get("profileId") || undefined;
    const data = listMemberInterests(session.userId, sourceProfileId);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}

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
    const interest = sendInterest(session.userId, body, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json({ interest }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
