import { NextResponse, type NextRequest } from "next/server";
import { AppServiceError } from "@/services/auth/crypto";

export const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

/**
 * Resolves the client IP prioritizing platform-verified proxy headers over
 * spoofable leftmost x-forwarded-for values.
 */
export function getClientIp(request: NextRequest): string | null {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.trim();
  if (vercelIp) {
    return vercelIp.split(",")[0]?.trim() || null;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    // Prefer the rightmost proxy-appended hop over a client-forged leftmost value
    return hops[hops.length - 1] || null;
  }
  return null;
}

export async function parseJsonBody(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppServiceError(
      "Request body must be valid JSON.",
      400,
      "INVALID_JSON"
    );
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AppServiceError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.statusCode, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred. Please try again.",
      },
    },
    { status: 500, headers: NO_STORE_HEADERS }
  );
}
