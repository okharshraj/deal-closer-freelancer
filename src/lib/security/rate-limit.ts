/**
 * Sliding-window rate limiter (in-memory for dev/single-instance).
 * Production multi-instance deployments should swap in Upstash Redis or Postgres counters.
 */

interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = store.get(key) ?? { timestamps: [] };
  const fresh = bucket.timestamps.filter((t) => now - t < windowMs);

  if (fresh.length >= maxRequests) {
    const oldest = fresh[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    store.set(key, { timestamps: fresh });
    return { allowed: false, retryAfterSec };
  }

  fresh.push(now);
  store.set(key, { timestamps: fresh });
  return { allowed: true, retryAfterSec: 0 };
}
