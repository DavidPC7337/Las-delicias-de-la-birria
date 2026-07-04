const processedKeys = new Map<string, { status: number; response: any; expiresAt: number }>();

const TTL_MS = 60_000;

const cleanExpired = () => {
  const now = Date.now();
  for (const [key, entry] of processedKeys) {
    if (entry.expiresAt < now) processedKeys.delete(key);
  }
};

export const checkIdempotency = (key: string): { duplicate: boolean; status?: number; response?: any } => {
  cleanExpired();
  const existing = processedKeys.get(key);
  if (existing) {
    return { duplicate: true, status: existing.status, response: existing.response };
  }
  return { duplicate: false };
};

export const setIdempotencyKey = (key: string, status: number, response: any): void => {
  processedKeys.set(key, { status, response, expiresAt: Date.now() + TTL_MS });
};
