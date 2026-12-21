import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { requestAccountRecovery } from "@/services/auth/auth-service";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
} from "@/services/persistence/dev-store";

export async function POST(request: NextRequest) {
  try {
    await ensureStoreHydrated();
    const body = await parseJsonBody(request);
    const result = await requestAccountRecovery(body, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
