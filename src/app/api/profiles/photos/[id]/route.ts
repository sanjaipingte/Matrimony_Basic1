import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  removeProfilePhoto,
  updateProfilePhotoSettings,
} from "@/services/profiles/profile-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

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
    const photo = updateProfilePhotoSettings(
      session.userId,
      id,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres();
    return NextResponse.json({ photo }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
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
    removeProfilePhoto(session.userId, id, getClientIp(request));
    await flushStoreToPostgres();
    return NextResponse.json({ removed: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
