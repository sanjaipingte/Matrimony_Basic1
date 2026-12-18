import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { listScopedMatchmakerCases } from "@/services/admin/admin-service";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { cases: listScopedMatchmakerCases(session.userId) },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
