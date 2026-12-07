/**
 * Zero-Dependency Upstash Redis REST Cache & Distributed Rate-Limit Helper
 * - Uses native fetch against Upstash REST API (zero npm bloat, works in Node & Edge runtimes).
 * - Strict fail-open guarantee: any timeout (>1200ms) or network error falls back directly to DB.
 * - Namespaced keys ("gp:v1:...") with explicit invalidation helpers.
 */

const FETCH_TIMEOUT_MS = 1200;

export function isRedisConfigured() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

function getRedisConfig() {
  if (!isRedisConfigured()) return null;
  return {
    url: process.env.UPSTASH_REDIS_REST_URL.trim().replace(/\/+$/, ""),
    token: process.env.UPSTASH_REDIS_REST_TOKEN.trim(),
  };
}

async function redisCommand(commandArray) {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commandArray),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getCacheJson(key) {
  const raw = await redisCommand(["GET", key]);
  if (typeof raw !== "string" || !raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function setCacheJson(key, value, ttlSeconds = 120) {
  try {
    const serialized = JSON.stringify(value);
    const ttl = Math.max(5, Math.round(Number(ttlSeconds || 120)));
    await redisCommand(["SET", key, serialized, "EX", String(ttl)]);
    return true;
  } catch {
    return false;
  }
}

export async function deleteCacheKeys(...keys) {
  const validKeys = keys.flat().filter((k) => typeof k === "string" && k.length > 0);
  if (validKeys.length === 0) return 0;
  const res = await redisCommand(["DEL", ...validKeys]);
  return Number(res || 0);
}

/**
 * Cache-aside helper: returns cached JSON if present, otherwise runs fetcher(),
 * caches the result asynchronously/synchronously, and returns { data, cacheStatus: 'HIT' | 'MISS' | 'BYPASS' }.
 */
export async function getOrSetCache(key, ttlSeconds, fetcher) {
  if (!isRedisConfigured()) {
    const data = await fetcher();
    return { data, cacheStatus: "BYPASS" };
  }

  const cached = await getCacheJson(key);
  if (cached !== null) {
    return { data: cached, cacheStatus: "HIT" };
  }

  const fresh = await fetcher();
  if (fresh !== undefined && fresh !== null) {
    await setCacheJson(key, fresh, ttlSeconds);
  }
  return { data: fresh, cacheStatus: "MISS" };
}

/**
 * Distributed fixed-window counter (for serverless rate limiting).
 * Returns { allowed, count, remaining } or null if Redis is unavailable (fail-open).
 */
export async function checkRedisRateLimit(key, maxRequests = 60, windowSeconds = 60) {
  if (!isRedisConfigured()) return null;
  const count = await redisCommand(["INCR", key]);
  if (typeof count !== "number") return null;
  if (count === 1) {
    await redisCommand(["EXPIRE", key, String(windowSeconds)]);
  }
  return {
    allowed: count <= maxRequests,
    count,
    remaining: Math.max(0, maxRequests - count),
  };
}
