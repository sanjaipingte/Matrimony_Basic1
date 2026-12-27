import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { registerAccount } from "@/services/auth/auth-service";
import { attachSessionCookie } from "@/services/auth/session";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
  withStoreLock,
} from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request);
    const ip = getClientIp(request);
    const { account, sessionCookie } = await withStoreLock(async () => {
      await ensureStoreHydrated();
      const result = registerAccount(body, ip);
      await flushStoreToPostgres();
      return result;
    });
    const response = NextResponse.json({ account }, { status: 201 });
    attachSessionCookie(response, sessionCookie);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
