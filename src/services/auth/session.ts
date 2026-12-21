import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import type { NextResponse } from "next/server";
import { signPayload, verifySignedPayload } from "@/services/auth/crypto";
import {
  ensureStoreHydrated,
  getStore,
  persistStore,
} from "@/services/persistence/dev-store";

export const SESSION_COOKIE_NAME = "saanjh_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface SessionTokenPayload {
  sid: string;
  uid: string;
  exp: number;
}

export function createServerSession(
  userId: string,
  nowMs: number = Date.now()
): { sessionId: string; cookieValue: string; expiresAt: string } {
  const store = getStore();
  const sessionId = crypto.randomUUID();
  const expMs = nowMs + SESSION_TTL_MS;
  const expiresAt = new Date(expMs).toISOString();

  store.sessions[sessionId] = {
    sessionId,
    userId,
    createdAt: new Date(nowMs).toISOString(),
    expiresAt,
    revokedAt: null,
  };
  persistStore(store);

  const encoded = Buffer.from(
    JSON.stringify({ sid: sessionId, uid: userId, exp: expMs } satisfies SessionTokenPayload),
    "utf-8"
  ).toString("base64url");
  const signature = signPayload(encoded);

  return {
    sessionId,
    cookieValue: `${encoded}.${signature}`,
    expiresAt,
  };
}

export function validateSessionToken(
  token: string | undefined,
  nowMs: number = Date.now()
): { sessionId: string; userId: string } | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const encoded = token.slice(0, dotIdx);
  const signature = token.slice(dotIdx + 1);
  if (!encoded || !signature) return null;

  if (!verifySignedPayload(encoded, signature)) {
    return null;
  }

  let parsed: SessionTokenPayload;
  try {
    parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionTokenPayload;
  } catch {
    return null;
  }

  if (!parsed.sid || !parsed.uid || typeof parsed.exp !== "number") {
    return null;
  }
  if (parsed.exp <= nowMs) {
    return null;
  }

  const store = getStore();
  const record = store.sessions[parsed.sid];
  if (!record || record.revokedAt !== null || record.userId !== parsed.uid) {
    return null;
  }
  if (Date.parse(record.expiresAt) <= nowMs) {
    return null;
  }

  // QA-02: Suspended or closed accounts must immediately lose session access across all APIs
  const account = store.userAccounts[parsed.uid];
  if (
    !account ||
    account.accountStatus === "suspended" ||
    account.accountStatus === "closed"
  ) {
    return null;
  }

  return { sessionId: parsed.sid, userId: parsed.uid };
}

export function revokeServerSession(sessionId: string): void {
  const store = getStore();
  const record = store.sessions[sessionId];
  if (record && !record.revokedAt) {
    record.revokedAt = new Date().toISOString();
    persistStore(store);
  }
}

export function revokeAllUserSessions(userId: string): void {
  const store = getStore();
  const nowIso = new Date().toISOString();
  let changed = false;
  for (const session of Object.values(store.sessions)) {
    if (session.userId === userId && !session.revokedAt) {
      session.revokedAt = nowIso;
      changed = true;
    }
  }
  if (changed) {
    persistStore(store);
  }
}

export function attachSessionCookie(
  response: NextResponse,
  cookieValue: string
): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: cookieValue,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Unified server session resolver supporting BOTH:
 * 1. Native Mobile `Authorization: Bearer <token>` headers (Phase 10 Android/iOS)
 * 2. Web `HttpOnly` signed session cookies (`saanjh_session`)
 */
export async function getAuthenticatedSessionFromCookies(): Promise<{
  sessionId: string;
  userId: string;
} | null> {
  await ensureStoreHydrated();
  try {
    const headerStore = await headers();
    const authHeader = headerStore.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice("Bearer ".length).trim();
      const verified = validateSessionToken(token);
      if (verified) return verified;
    }
  } catch {
    // Outside request header context (e.g., unit test) — fall through to cookie store
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return validateSessionToken(raw);
}

/**
 * Unified Web Cookie + Native Mobile Bearer-Token session resolver (Phase 10).
 * Accepts either HttpOnly cookie (browser) or `Authorization: Bearer <token>` (Android/iOS).
 */
export async function getAuthenticatedSessionFromRequest(
  authorizationHeader?: string | null
): Promise<{ sessionId: string; userId: string } | null> {
  await ensureStoreHydrated();
  if (authorizationHeader && authorizationHeader.startsWith("Bearer ")) {
    const token = authorizationHeader.slice("Bearer ".length).trim();
    return validateSessionToken(token);
  }
  return getAuthenticatedSessionFromCookies();
}
