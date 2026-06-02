const ipHits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return "unknown";
}

export function isRateLimited(ip) {
  const now = Date.now();
  const hit = ipHits.get(ip);

  if (!hit || now - hit.windowStart > WINDOW_MS) {
    ipHits.set(ip, { count: 1, windowStart: now });
    return false;
  }

  hit.count += 1;
  ipHits.set(ip, hit);
  return hit.count > MAX_REQUESTS;
}
