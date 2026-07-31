// Simple in-memory cache used when REDIS_URL is not configured (development only)
const store = new Map<string, { value: any; ttl?: number }>();

export function cacheSet(key: string, value: any, ttlSeconds?: number) {
  const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
  store.set(key, { value, ttl: expiresAt });
}

export function cacheGet(key: string) {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.ttl && Date.now() > entry.ttl) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function cacheDel(key: string) {
  store.delete(key);
}
