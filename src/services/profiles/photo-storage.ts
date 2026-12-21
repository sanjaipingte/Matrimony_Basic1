import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp, { type Metadata as SharpMetadata } from "sharp";
import {
  AppServiceError,
  isDevAdapterAllowed,
  signPayload,
  verifySignedPayload,
} from "@/services/auth/crypto";

export const PHOTO_UPLOAD_RULES = {
  maxBytes: 5 * 1024 * 1024, // 5 MB
  allowedMimeTypes: new Set(["image/jpeg", "image/png", "image/webp"]),
  maxPhotosPerProfile: 6,
  signedUrlTtlSeconds: 60,
} as const;

export type PhotoVariant = "original" | "blurred";

// Strictly outside `public/` and excluded by `.gitignore`
const PRIVATE_STORAGE_ROOT = path.join(process.cwd(), "private_uploads");

// In-memory storage for automated Vitest runs so tests never pollute local disk
const testBinaryStore = new Map<string, Buffer>();

function isTestEnv(): boolean {
  return process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
}

function assertPrivateStorageAllowed(): void {
  if (!isDevAdapterAllowed()) {
    throw new AppServiceError(
      "Cloud private photo storage integration is currently pending and not yet enabled in production.",
      503,
      "PRIVATE_STORAGE_NOT_CONFIGURED"
    );
  }
}

function resolveSafePrivatePath(relativeKey: string): string {
  const normalized = path.normalize(relativeKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const rootWithSep = path.resolve(PRIVATE_STORAGE_ROOT) + path.sep;
  const fullPath = path.resolve(PRIVATE_STORAGE_ROOT, normalized);
  if (!fullPath.startsWith(rootWithSep)) {
    throw new AppServiceError("Invalid storage key.", 400, "INVALID_STORAGE_KEY");
  }
  return fullPath;
}

export async function processAndStorePrivatePhoto(params: {
  profileId: string;
  photoId: string;
  buffer: Buffer;
  declaredMimeType: string;
}): Promise<{
  storagePath: string;
  blurredStoragePath: string;
  sizeBytes: number;
  mimeType: string;
}> {
  assertPrivateStorageAllowed();

  if (!PHOTO_UPLOAD_RULES.allowedMimeTypes.has(params.declaredMimeType)) {
    throw new AppServiceError(
      "Unsupported file type. Upload a JPEG, PNG, or WebP photograph.",
      400,
      "UNSUPPORTED_MEDIA_TYPE"
    );
  }

  if (params.buffer.byteLength === 0) {
    throw new AppServiceError("Uploaded file is empty.", 400, "EMPTY_FILE");
  }

  if (params.buffer.byteLength > PHOTO_UPLOAD_RULES.maxBytes) {
    throw new AppServiceError(
      "Photo exceeds the 5 MB limit. Please upload a smaller image.",
      413,
      "FILE_TOO_LARGE"
    );
  }

  // Validate real image structure via sharp (rejects spoofed MIME / SVG / pixel bombs)
  const sharpOpts = { limitInputPixels: 25_000_000 };
  let metadata: SharpMetadata;
  try {
    metadata = await sharp(params.buffer, sharpOpts).metadata();
  } catch {
    throw new AppServiceError(
      "Uploaded file is not a valid JPEG, PNG, or WebP image.",
      400,
      "INVALID_IMAGE_FILE"
    );
  }

  if (
    !metadata.format ||
    !["jpeg", "png", "webp"].includes(metadata.format) ||
    !metadata.width ||
    !metadata.height
  ) {
    throw new AppServiceError(
      "Uploaded file failed image format verification.",
      400,
      "INVALID_IMAGE_FORMAT"
    );
  }

  // Re-encode original cleanly to strip EXIF/GPS metadata for member privacy
  const cleanOriginal = await sharp(params.buffer, sharpOpts)
    .rotate()
    .resize({ width: 1200, height: 1500, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();

  // Generate heavily blurred teaser preview server-side
  const blurredPreview = await sharp(cleanOriginal)
    .resize({ width: 480, height: 600, fit: "inside", withoutEnlargement: true })
    .blur(26)
    .webp({ quality: 72 })
    .toBuffer();

  const storagePath = `profiles/${params.profileId}/original/${params.photoId}.webp`;
  const blurredStoragePath = `profiles/${params.profileId}/blurred/${params.photoId}.webp`;

  if (isTestEnv()) {
    testBinaryStore.set(storagePath, cleanOriginal);
    testBinaryStore.set(blurredStoragePath, blurredPreview);
  } else {
    const origPath = resolveSafePrivatePath(storagePath);
    const blurPath = resolveSafePrivatePath(blurredStoragePath);
    fs.mkdirSync(path.dirname(origPath), { recursive: true });
    fs.mkdirSync(path.dirname(blurPath), { recursive: true });
    fs.writeFileSync(origPath, cleanOriginal);
    fs.writeFileSync(blurPath, blurredPreview);
  }

  return {
    storagePath,
    blurredStoragePath,
    sizeBytes: cleanOriginal.byteLength,
    mimeType: "image/webp",
  };
}

export function readPrivatePhotoBinary(storageKey: string): Buffer {
  assertPrivateStorageAllowed();

  if (isTestEnv()) {
    const buf = testBinaryStore.get(storageKey);
    if (!buf) {
      throw new AppServiceError("Photo binary not found.", 404, "PHOTO_NOT_FOUND");
    }
    return buf;
  }

  const fullPath = resolveSafePrivatePath(storageKey);
  if (!fs.existsSync(fullPath)) {
    throw new AppServiceError("Photo binary not found.", 404, "PHOTO_NOT_FOUND");
  }
  return fs.readFileSync(fullPath);
}

export function deletePrivatePhotoBinary(storageKey: string): void {
  if (isTestEnv()) {
    testBinaryStore.delete(storageKey);
    return;
  }
  try {
    const fullPath = resolveSafePrivatePath(storageKey);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Best-effort cleanup
  }
}

export function createSignedPhotoUrl(params: {
  photoId: string;
  variant: PhotoVariant;
  viewerUserId: string;
  ttlSeconds?: number;
  nowMs?: number;
}): { url: string; expiresAt: string } {
  const nowMs = params.nowMs ?? Date.now();
  const ttl = params.ttlSeconds ?? PHOTO_UPLOAD_RULES.signedUrlTtlSeconds;
  const expMs = nowMs + ttl * 1000;
  const payload = `${params.photoId}:${params.variant}:${params.viewerUserId}:${expMs}`;
  const sig = signPayload(payload);

  const query = new URLSearchParams({
    variant: params.variant,
    uid: params.viewerUserId,
    exp: String(expMs),
    sig,
  });

  return {
    url: `/api/profiles/photos/${encodeURIComponent(params.photoId)}/file?${query.toString()}`,
    expiresAt: new Date(expMs).toISOString(),
  };
}

export function verifySignedPhotoToken(params: {
  photoId: string;
  variant: PhotoVariant;
  uid: string;
  exp: string;
  sig: string;
  authenticatedUserId: string | null;
  nowMs?: number;
}): void {
  if (!params.authenticatedUserId) {
    throw new AppServiceError(
      "Authentication required to access private member photos.",
      401,
      "UNAUTHORIZED"
    );
  }

  if (params.authenticatedUserId !== params.uid) {
    throw new AppServiceError(
      "Signed photo URL is bound to a different authenticated session.",
      403,
      "SIGNED_URL_USER_MISMATCH"
    );
  }

  const expMs = Number(params.exp);
  if (!Number.isFinite(expMs) || expMs <= (params.nowMs ?? Date.now())) {
    throw new AppServiceError(
      "Signed photo URL has expired. Request a fresh link.",
      403,
      "SIGNED_URL_EXPIRED"
    );
  }

  const payload = `${params.photoId}:${params.variant}:${params.uid}:${expMs}`;
  if (!verifySignedPayload(payload, params.sig)) {
    throw new AppServiceError(
      "Invalid signed photo URL signature.",
      403,
      "INVALID_SIGNED_URL"
    );
  }
}

export function resetTestPhotoBinaries(): void {
  testBinaryStore.clear();
}

export function generatePhotoId(): string {
  return crypto.randomUUID();
}
