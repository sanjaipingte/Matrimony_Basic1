import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getSessionAccountSummary } from "@/services/auth/auth-service";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { authenticated: false, account: null },
        { status: 200 }
      );
    }
    const account = getSessionAccountSummary(session.userId);
    return NextResponse.json(
      { authenticated: true, account },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
