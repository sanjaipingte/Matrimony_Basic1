const SENSITIVE_KEY_PATTERN =
  /password|otp|code|secret|token|authorization|cookie|signature|phone|email|address|aadhaar|cvv/i;

export function redactSensitiveMetadata(
  input: Record<string, unknown>
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = "[REDACTED]";
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      sanitized[key] = redactSensitiveMetadata(
        value as Record<string, unknown>
      );
    } else {
      sanitized[key] = value;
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
