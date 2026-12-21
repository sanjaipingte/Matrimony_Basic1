import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  createSupportTicket,
  listSupportTickets,
} from "@/services/admin/admin-service";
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
    return NextResponse.json(
      { tickets: listSupportTickets(session.userId) },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const body = await parseJsonBody(request);
    const ticket = createSupportTicket(
      session.userId,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
