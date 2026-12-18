import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { issueOtpChallenge } from "@/services/auth/auth-service";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request);
    const session = await getAuthenticatedSessionFromCookies();
    const result = await issueOtpChallenge({
      userId: session?.userId ?? null,
      rawInput: body,
      ip: getClientIp(request),
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
