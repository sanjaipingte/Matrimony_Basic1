import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  blockProfile,
  listBlockedProfiles,
  unblockProfile,
} from "@/services/discovery/discovery-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const blocks = listBlockedProfiles(session.userId);
    return NextResponse.json({ blocks }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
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
    const block = blockProfile(session.userId, body, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json({ block }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const targetProfileId = request.nextUrl.searchParams.get("targetProfileId");
    if (!targetProfileId) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "targetProfileId is required." } },
        { status: 400 }
      );
    }
    unblockProfile(session.userId, targetProfileId, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json({ unblocked: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
