import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { resetAccountPassword } from "@/services/auth/auth-service";
import { clearSessionCookie } from "@/services/auth/session";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
} from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    await ensureStoreHydrated();
    const body = await parseJsonBody(request);
    const result = resetAccountPassword(body, getClientIp(request));
    await flushStoreToPostgres();
    const response = NextResponse.json(result, { status: 200 });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
