interface WindowEntry {
  timestamps: number[];
  expiresAtMs: number;
}

const MAX_RATE_LIMIT_BUCKETS = 10_000;
const buckets = new Map<string, WindowEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneExpiredBuckets(nowMs: number): void {
  if (buckets.size < MAX_RATE_LIMIT_BUCKETS) {
    return;
  }
  for (const [k, entry] of buckets.entries()) {
    if (entry.expiresAtMs <= nowMs) {
      buckets.delete(k);
    }
  }
  // If still above cap under an active flood, evict oldest entries (FIFO Map order)
  while (buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): RateLimitResult {
  pruneExpiredBuckets(nowMs);

  const cutoff = nowMs - windowMs;
  const entry = buckets.get(key) ?? { timestamps: [], expiresAtMs: nowMs + windowMs };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);
  entry.expiresAtMs = nowMs + windowMs;

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - nowMs) / 1000)
    );
    buckets.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(nowMs);
  buckets.set(key, entry);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimiterForTests(): void {
  buckets.clear();
}
