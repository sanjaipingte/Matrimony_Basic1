import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getPreferenceRecommendations } from "@/services/discovery/discovery-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }

    const limitParam = request.nextUrl.searchParams.get("limit");
    const limit = limitParam ? Number(limitParam) : 6;
    const recommendations = getPreferenceRecommendations(
      session.userId,
      Number.isFinite(limit) ? limit : 6
    );
    return NextResponse.json({ recommendations }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
