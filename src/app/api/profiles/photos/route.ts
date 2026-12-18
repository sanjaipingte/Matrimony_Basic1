import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { uploadProfilePhoto } from "@/services/profiles/profile-service";
import type { PhotoVisibility } from "@/types/database";

const VALID_VISIBILITIES: PhotoVisibility[] = [
  "hidden",
  "blurred",
  "after_mutual_interest",
  "by_owner_approval",
];

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: {
            code: "FILE_REQUIRED",
            message: "Choose a JPEG, PNG, or WebP photograph to upload.",
          },
        },
        { status: 400 }
      );
    }

    const targetProfileIdRaw = formData.get("profileId");
    const targetProfileId =
      typeof targetProfileIdRaw === "string" && targetProfileIdRaw.trim()
        ? targetProfileIdRaw.trim()
        : undefined;

    const visRaw = formData.get("visibility");
    const visibility: PhotoVisibility =
      typeof visRaw === "string" &&
      VALID_VISIBILITIES.includes(visRaw as PhotoVisibility)
        ? (visRaw as PhotoVisibility)
        : "blurred";

    const arrayBuffer = await file.arrayBuffer();
    const photo = await uploadProfilePhoto({
      actorUserId: session.userId,
      targetProfileId,
      buffer: Buffer.from(arrayBuffer),
      mimeType: file.type,
      visibility,
      ip: getClientIp(request),
    });

    return NextResponse.json({ photo }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
