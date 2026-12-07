/**
 * High-Performance 2-Tier Cache (L1 RAM + L2 Upstash Redis) with Singleflight & Background SWR
 * - L1 RAM (bounded 200 keys, TTL <= 30s) serves hot reads in <0.1ms with 0 network hops.
 * - Background SWR window (extra 60s) eliminates P99 tail latency spikes on L1 expiry.
 * - Singleflight (inFlightPromises) prevents cache stampedes when N requests hit cold/expired keys.
 * - Strict 600ms abort timeout + fail-open guarantee: Redis issues NEVER break API availability.
 */

const FETCH_TIMEOUT_MS = 600;
const MAX_L1_KEYS = 200;
const L1_MAX_FRESH_SEC = 30;
const L1_STALE_EXTRA_SEC = 60;

const l1Cache = new Map();
const inFlightPromises = new Map();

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

function setL1(key, value, ttlSeconds) {
  if (l1Cache.size >= MAX_L1_KEYS && !l1Cache.has(key)) {
    const oldestKey = l1Cache.keys().next().value;
    if (oldestKey) l1Cache.delete(oldestKey);
  }
  const now = Date.now();
  const freshMs = Math.max(5, Math.min(L1_MAX_FRESH_SEC, Number(ttlSeconds || 30))) * 1000;
  l1Cache.set(key, {
    value,
    freshUntil: now + freshMs,
    staleUntil: now + freshMs + L1_STALE_EXTRA_SEC * 1000,
  });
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
  for (const k of validKeys) {
    l1Cache.delete(k);
  }
  const res = await redisCommand(["DEL", ...validKeys]);
  return Number(res || 0);
}

async function fetchThroughL2AndSource(key, ttlSeconds, fetcher) {
  if (inFlightPromises.has(key)) {
    return inFlightPromises.get(key);
  }

  const work = (async () => {
    if (isRedisConfigured()) {
      const l2 = await getCacheJson(key);
      if (l2 !== null) {
        setL1(key, l2, ttlSeconds);
        return { data: l2, cacheStatus: "L2_HIT" };
      }
    }

    const fresh = await fetcher();
    if (fresh !== undefined && fresh !== null) {
      setL1(key, fresh, ttlSeconds);
      if (isRedisConfigured()) {
        // Fire-and-forget L2 write on warm path? Await with 600ms timeout to guarantee persistence in serverless
        await setCacheJson(key, fresh, ttlSeconds);
      }
    }
    return { data: fresh, cacheStatus: isRedisConfigured() ? "MISS" : "BYPASS" };
  })();

  inFlightPromises.set(key, work);
  try {
    return await work;
  } finally {
    inFlightPromises.delete(key);
  }
}

/**
 * 2-Tier Cache-Aside with Singleflight & Background SWR:
 * Returns { data, cacheStatus: 'L1_HIT' | 'L1_STALE' | 'L2_HIT' | 'MISS' | 'BYPASS' }
 */
export async function getOrSetCache(key, ttlSeconds, fetcher) {
  const now = Date.now();
  const l1 = l1Cache.get(key);
  if (l1) {
    if (now < l1.freshUntil) {
      return { data: l1.value, cacheStatus: "L1_HIT" };
    }
    if (now < l1.staleUntil) {
      // Background SWR refresh without blocking caller
      fetchThroughL2AndSource(key, ttlSeconds, fetcher).catch(() => {});
      return { data: l1.value, cacheStatus: "L1_STALE" };
    }
    l1Cache.delete(key);
  }

  return fetchThroughL2AndSource(key, ttlSeconds, fetcher);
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
