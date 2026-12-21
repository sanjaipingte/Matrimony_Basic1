const SENSITIVE_KEY_PATTERN =
  /password|otp|secret|token|authorization|cookie|signature|phone|mobile|email|address|aadhaar|cvv|dob|dateOfBirth|legalName/i;

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value && typeof value === "object") {
    return redactSensitiveMetadata(value as Record<string, unknown>);
  }
  return value;
}

export function redactSensitiveMetadata(
  input: Record<string, unknown>
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = "[REDACTED]";
    } else {
      sanitized[key] = sanitizeValue(value);
    }
  }
  return sanitized;
}

export function createStructuredLogEntry(
  level: "info" | "warn" | "error",
  event: string,
  metadata: Record<string, unknown> = {}
): string {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    service: "saanjh-matrimony",
    level,
    event,
    metadata: redactSensitiveMetadata(metadata),
  });
}
