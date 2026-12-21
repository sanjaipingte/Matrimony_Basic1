import { NextResponse, type NextRequest } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/services/notifications/notification-dispatcher";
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
      { preferences: getNotificationPreferences(session.userId) },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const body = await parseJsonBody(request);
    const preferences = updateNotificationPreferences(session.userId, body);
    await flushStoreToPostgres();
    return NextResponse.json({ preferences }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
