import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  addMatchmakerCaseNote,
  assignMatchmakerCase,
  getScopedMatchmakerCaseDetail,
} from "@/services/admin/admin-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    return NextResponse.json(
      getScopedMatchmakerCaseDetail(session.userId, id),
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const note = addMatchmakerCaseNote(
      session.userId,
      id,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const updated = assignMatchmakerCase(
      session.userId,
      id,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ caseRecord: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
