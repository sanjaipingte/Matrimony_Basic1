import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { authorizeAndFetchPrivatePhoto } from "@/services/profiles/profile-service";
import type { PhotoVariant } from "@/services/profiles/photo-storage";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    const { id } = await context.params;
    const sp = request.nextUrl.searchParams;
    const variantRaw = sp.get("variant");
    const variant: PhotoVariant =
      variantRaw === "original" ? "original" : "blurred";

    const { buffer, mimeType } = authorizeAndFetchPrivatePhoto({
      photoId: id,
      variant,
      uid: sp.get("uid") ?? "",
      exp: sp.get("exp") ?? "",
      sig: sp.get("sig") ?? "",
      authenticatedUserId: session?.userId ?? null,
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
