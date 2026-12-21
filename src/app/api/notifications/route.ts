import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, parseJsonBody } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  listSafeNotifications,
  markNotificationRead,
} from "@/services/discovery/discovery-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

const markReadSchema = z
  .object({
    notificationId: z.string().uuid("Valid notificationId is required."),
  })
  .strict();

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
    const raw = await parseJsonBody(request);
    const parsed = markReadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message:
              parsed.error.issues[0]?.message ?? "notificationId is required.",
          },
        },
        { status: 400 }
      );
    }
    const notification = markNotificationRead(
      session.userId,
      parsed.data.notificationId
    );
    await flushStoreToPostgres();
    return NextResponse.json({ notification }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
