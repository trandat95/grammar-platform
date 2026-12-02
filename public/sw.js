/**
 * Milestone 2.3.10 & 2.12 Hotfix: Offline-First PWA Service Worker
 * - Bumps cache version to wipe pre-2.12 stale shells
 * - Never traps HTML navigation behind stale HTTP cache (cache: "no-store" Network-First)
 */

const CACHE_VERSION = "grammar-engine-v3.1-fc";
const STATIC_SHELL = [
  "/manifest.json",
  "/data/toeic-flashcards/manifest.json",
  "/data/toeic-flashcards/crosslinks.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(STATIC_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache mutable sync, monetization, gamification, handoff, or admin APIs
  if (
    url.pathname.startsWith("/api/sync/") ||
    url.pathname.startsWith("/api/admin/") ||
    url.pathname.startsWith("/api/monetization/") ||
    url.pathname.startsWith("/api/gamification/") ||
    url.pathname.startsWith("/api/handoff/") ||
    url.pathname === "/api/health"
  ) {
    return;
  }

  // HTML page navigations: Always fetch fresh from Vercel Network-First (avoid stale UI handlers)
  if (request.mode === "navigate" || url.pathname === "/") {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" }))
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  // Static Next.js hashed build assets: Cache-First
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // Other read-only pedagogy GET endpoints: Network-First with Cache Fallback
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
