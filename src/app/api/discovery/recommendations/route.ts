import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getPreferenceRecommendations } from "@/services/discovery/discovery-service";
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

    const limitParam = request.nextUrl.searchParams.get("limit");
    let limit = 6;
    if (limitParam !== null) {
      const parsed = Number.parseInt(limitParam, 10);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 20) {
        return NextResponse.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "limit must be an integer between 1 and 20.",
            },
          },
          { status: 400 }
        );
      }
      limit = parsed;
    }
    const recommendations = getPreferenceRecommendations(session.userId, limit);
    return NextResponse.json({ recommendations }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
