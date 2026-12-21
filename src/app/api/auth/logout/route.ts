import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { logoutAccount } from "@/services/auth/auth-service";
import {
  clearSessionCookie,
  getAuthenticatedSessionFromCookies,
} from "@/services/auth/session";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function POST() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (session) {
      logoutAccount(session.sessionId, session.userId);
    }
    await flushStoreToPostgres();
    const response = NextResponse.json({ signedOut: true }, { status: 200 });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
