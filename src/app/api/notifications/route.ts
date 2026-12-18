import { NextResponse, type NextRequest } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  listSafeNotifications,
  markNotificationRead,
} from "@/services/discovery/discovery-service";

export async function GET() {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const notifications = listSafeNotifications(session.userId);
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }
    const body = (await parseJsonBody(request)) as { notificationId?: string };
    if (!body?.notificationId) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "notificationId is required." } },
        { status: 400 }
      );
    }
    const notification = markNotificationRead(session.userId, body.notificationId);
    return NextResponse.json({ notification }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
