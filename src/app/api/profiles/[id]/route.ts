import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getMemberLimitedProfileView } from "@/services/profiles/profile-service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    const { id } = await context.params;
    const profile = getMemberLimitedProfileView(session?.userId ?? null, id);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
