const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;

export class MemoryRateLimiter {
  constructor({ windowMs = WINDOW_MS, limit = MAX_REQUESTS, now = Date.now } = {}) {
    this.windowMs = windowMs;
    this.limit = limit;
    this.now = now;
    this.hits = new Map();
  }

  async consume(key) {
    const now = this.now();
    const previous = this.hits.get(key);
    const hit = !previous || now - previous.windowStart >= this.windowMs
      ? { count: 1, windowStart: now }
      : { count: previous.count + 1, windowStart: previous.windowStart };
    this.hits.set(key, hit);

    return {
      allowed: hit.count <= this.limit,
      remaining: Math.max(0, this.limit - hit.count),
      retryAfterSeconds: Math.max(1, Math.ceil((hit.windowStart + this.windowMs - now) / 1000))
    };
  }
}

let rateLimiter = new MemoryRateLimiter();

export function setRateLimiter(nextRateLimiter) {
  if (!nextRateLimiter || typeof nextRateLimiter.consume !== "function") {
    throw new TypeError("A rate limiter with an async consume(key) method is required.");
  }
  rateLimiter = nextRateLimiter;
}

export function getRateLimiter() {
  return rateLimiter;
}

export function getClientIp(request) {
  const platformIp = request.headers.get("x-vercel-forwarded-for");
  const forwarded = platformIp || request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim().slice(0, 64) || "unknown";
}
