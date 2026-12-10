/**
 * Tiny in-memory rate limiter for the auth endpoints.
 *
 * Caveat: this is per-process. On serverless (Vercel) each instance keeps its
 * own counters and cold starts reset them, so it raises the cost of brute
 * forcing rather than hard-blocking it. A shared store (Upstash/Redis) is the
 * correct long-term fix.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

const MAX_TRACKED_KEYS = 5000;

function prune(now: number) {
  if (buckets.size <= MAX_TRACKED_KEYS) return;
  buckets.forEach((bucket, key) => {
    if (bucket.resetAt <= now) buckets.delete(key);
  });
  // Still too big after pruning expired entries: drop everything rather than
  // grow without bound.
  if (buckets.size > MAX_TRACKED_KEYS) buckets.clear();
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    prune(now);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, retryAfterSeconds: 0 };
}

/** Best-effort client IP. Vercel sets x-forwarded-for. */
export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export const LOGIN_LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 };
export const FORGOT_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
