/**
 * Safe client-side HTTP response parsing utilities.
 * Guarantees client components never throw uncaught SyntaxError exceptions
 * if an endpoint returns an empty body or non-JSON gateway/error page.
 */

export async function safeParseJson<T = Record<string, unknown>>(
  res: Response
): Promise<T | null> {
  try {
    const text = await res.text();
    if (!text.trim()) {
      return null;
    }
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function extractApiError(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const record = payload as {
      error?: { message?: unknown } | string;
      message?: unknown;
    };
    if (
      record.error &&
      typeof record.error === "object" &&
      typeof record.error.message === "string" &&
      record.error.message.trim()
    ) {
      return record.error.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
  }
  return fallback;
}
