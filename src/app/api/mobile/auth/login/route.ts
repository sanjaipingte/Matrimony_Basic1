import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { loginAccount } from "@/services/auth/auth-service";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
} from "@/services/persistence/dev-store";

/**
 * Native Mobile (Android/iOS) login endpoint reusing the exact same server-side
 * authentication, rate limiting, and revocable session store as Web.
 */
export async function POST(request: NextRequest) {
  try {
    await ensureStoreHydrated();
    const body = await parseJsonBody(request);
    const { account, sessionCookie } = loginAccount(body, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json(
      {
        account,
        bearerToken: sessionCookie,
        tokenType: "Bearer",
        storageGuidance:
          "Store strictly in iOS Keychain / Android Keystore (Expo SecureStore); never store in unencrypted AsyncStorage.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
