import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { loginAccount } from "@/services/auth/auth-service";
import { attachSessionCookie } from "@/services/auth/session";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
} from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    await ensureStoreHydrated();
    const body = await parseJsonBody(request);
    const { account, sessionCookie } = loginAccount(body, getClientIp(request));
    await flushStoreToPostgres();
    const response = NextResponse.json({ account }, { status: 200 });
    attachSessionCookie(response, sessionCookie);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
