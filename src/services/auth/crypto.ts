import crypto from "node:crypto";

export class AppServiceError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AppServiceError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function isDevAdapterAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}

function getSecretOrDevFallback(
  envVarName: string,
  devFallbackLabel: string
): string {
  const configured = process.env[envVarName];
  if (configured && configured.length >= 32) {
    return configured;
  }

  if (!isDevAdapterAllowed()) {
    throw new AppServiceError(
      `Server configuration incomplete: ${envVarName} must be set (minimum 32 characters) in production.`,
      503,
      "SERVICE_MISCONFIGURED"
    );
  }

  // Local development / automated test fallback ONLY — never used in production.
  return crypto
    .createHash("sha256")
    .update(`saanjh-dev-only:${devFallbackLabel}`)
    .digest("hex");
}

export function getSessionSecret(): string {
  return getSecretOrDevFallback("SESSION_SECRET", "session-secret");
}

export function getOtpHmacSecret(): string {
  return getSecretOrDevFallback("OTP_HMAC_SECRET", "otp-hmac-secret");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  const derivedHex = crypto.scryptSync(password, salt, 64).toString("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const derivedBuf = Buffer.from(derivedHex, "hex");
  if (expectedBuf.length !== derivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/i;

// Constant-time dummy scrypt hash used when an email does not exist during login
// to prevent timing side-channels from enumerating registered accounts.
const DUMMY_PASSWORD_SALT = "00000000000000000000000000000000";

export function runDummyPasswordCheck(password: string): void {
  crypto.scryptSync(password || "dummy-password", DUMMY_PASSWORD_SALT, 64);
}
export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function computeOtpHmac(challengeId: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpHmacSecret())
    .update(`${challengeId}:${code}`)
    .digest("hex");
}

export function verifyOtpHmac(
  challengeId: string,
  code: string,
  expectedHmac: string
): boolean {
  if (!SHA256_HEX_REGEX.test(expectedHmac)) {
    return false;
  }
  const computed = computeOtpHmac(challengeId, code);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(expectedHmac, "hex");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function hashIpAddress(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const salt =
    process.env.AUDIT_IP_HASH_SALT ||
    (isDevAdapterAllowed() ? "saanjh-dev-ip-salt" : "");
  if (!salt) return null;
  return crypto.createHmac("sha256", salt).update(ip).digest("hex").slice(0, 32);
}

export function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
}

export function verifySignedPayload(
  payload: string,
  signatureHex: string
): boolean {
  if (!SHA256_HEX_REGEX.test(signatureHex)) {
    return false;
  }
  const expected = signPayload(payload);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signatureHex, "hex");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function maskChannelTarget(channel: "email" | "phone", target: string): string {
  if (channel === "email") {
    const [local, domain] = target.split("@");
    if (!local || !domain) return "***";
    const prefix = local.slice(0, Math.min(2, local.length));
    return `${prefix}***@${domain}`;
  }
  const digits = target.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `${"*".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}
