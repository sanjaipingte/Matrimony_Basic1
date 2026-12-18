import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getReleasedContactFields } from "@/services/consent/consent-service";

export async function GET(
  _request: NextRequest,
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
    const data = getReleasedContactFields(session.userId, id);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
