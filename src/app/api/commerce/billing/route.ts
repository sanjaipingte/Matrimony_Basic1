import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getMemberBillingSummary } from "@/services/commerce/commerce-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    return NextResponse.json(getMemberBillingSummary(session.userId), {
      status: 200,
    });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
