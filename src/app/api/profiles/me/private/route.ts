import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { updateProfilePrivateDetails } from "@/services/profiles/profile-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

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
    const privateDetails = updateProfilePrivateDetails(
      session.userId,
      body,
      targetProfileId,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ privateDetails }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
