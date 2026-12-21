import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, handleApiError } from "@/lib/http/api-helpers";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { checkRateLimit } from "@/services/auth/rate-limiter";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { PHOTO_UPLOAD_RULES } from "@/services/profiles/photo-storage";
import { uploadProfilePhoto } from "@/services/profiles/profile-service";
import type { PhotoVisibility } from "@/types/database";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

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

    const ip = getClientIp(request);
    const rl = checkRateLimit(
      `photo_upload:${session.userId}:${hashIpAddress(ip) ?? "local"}`,
      15,
      15 * 60 * 1000
    );
    if (!rl.allowed) {
      throw new AppServiceError(
        `Too many photo uploads. Please wait ${rl.retryAfterSeconds} seconds.`,
        429,
        "RATE_LIMITED",
        { retryAfterSeconds: rl.retryAfterSeconds }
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

    // QA-24: Reject oversized uploads BEFORE buffering into memory
    if (file.size === 0) {
      throw new AppServiceError("Uploaded file is empty.", 400, "EMPTY_FILE");
    }
    if (file.size > PHOTO_UPLOAD_RULES.maxBytes) {
      throw new AppServiceError(
        "Photo exceeds the 5 MB limit. Please upload a smaller image.",
        413,
        "FILE_TOO_LARGE"
      );
    }

    const targetProfileIdRaw = formData.get("profileId");
    const targetProfileId =
      typeof targetProfileIdRaw === "string" && targetProfileIdRaw.trim()
        ? targetProfileIdRaw.trim()
        : undefined;

    const visRaw = formData.get("visibility");
    let visibility: PhotoVisibility = "blurred";
    if (visRaw !== null && visRaw !== "") {
      if (
        typeof visRaw !== "string" ||
        !VALID_VISIBILITIES.includes(visRaw as PhotoVisibility)
      ) {
        throw new AppServiceError(
          "Invalid photo visibility option.",
          400,
          "VALIDATION_ERROR"
        );
      }
      visibility = visRaw as PhotoVisibility;
    }

    const arrayBuffer = await file.arrayBuffer();
    const photo = await uploadProfilePhoto({
      actorUserId: session.userId,
      targetProfileId,
      buffer: Buffer.from(arrayBuffer),
      mimeType: file.type,
      visibility,
      ip,
    });

    await flushStoreToPostgres();
    return NextResponse.json({ photo }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
