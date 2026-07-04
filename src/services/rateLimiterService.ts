const hitCounts = new Map<string, { count: number; resetAt: number }>();

const cleanExpired = () => {
  const now = Date.now();
  for (const [key, entry] of hitCounts) {
    if (entry.resetAt < now) hitCounts.delete(key);
  }
};

type RateLimitConfig = {
  maxRequests: number;
  windowMs: number;
};

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 10,
  windowMs: 60_000,
};

export const checkRateLimit = (
  key: string,
  config: RateLimitConfig = DEFAULT_CONFIG,
): { allowed: boolean; remaining: number; resetAt: number } => {
  cleanExpired();

  const now = Date.now();
  const existing = hitCounts.get(key);

  if (!existing || existing.resetAt < now) {
    hitCounts.set(key, { count: 1, resetAt: now + config.windowMs });
    return { allowed: true, remaining: config.maxRequests - 1, resetAt: now + config.windowMs };
  }

  existing.count += 1;
  const remaining = Math.max(0, config.maxRequests - existing.count);

  if (existing.count > config.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  return { allowed: true, remaining, resetAt: existing.resetAt };
};

export const getClientIp = (request: Request): string => {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp;
  return "unknown";
};
