import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import {
  getOnboardingOverview,
  saveOnboardingProgress,
} from "@/services/auth/auth-service";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in to continue." } },
        { status: 401 }
      );
    }
    const data = getOnboardingOverview(session.userId);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in to save your draft." } },
        { status: 401 }
      );
    }
    const body = await parseJsonBody(request);
    const result = saveOnboardingProgress(
      session.userId,
      body,
      getClientIp(request)
    );
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
