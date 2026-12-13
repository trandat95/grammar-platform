import { NextResponse } from "next/server";

const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co"
).replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let _redirectMap = new Map();
let _lastFetchedAt = 0;
let _inflightFetch = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

function refreshActiveRedirects() {
  if (_inflightFetch || !SUPABASE_ANON_KEY) return _inflightFetch;
  _lastFetchedAt = Date.now();

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 600) : null;

  _inflightFetch = fetch(
    `${SUPABASE_URL}/rest/v1/seo_redirects?active=eq.true&select=source_path,target_path,status_code`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      ...(controller ? { signal: controller.signal } : {}),
    }
  )
    .then(async (res) => {
      if (!res.ok) return;
      const rows = await res.json();
      const next = new Map();
      for (const r of rows || []) {
        if (r?.source_path && r?.target_path) {
          next.set(String(r.source_path).toLowerCase(), {
            target: String(r.target_path),
            code: Number(r.status_code || 301),
          });
        }
      }
      _redirectMap = next;
    })
    .catch(() => {})
    .finally(() => {
      if (timer) clearTimeout(timer);
      _inflightFetch = null;
    });

  return _inflightFetch;
}

export function middleware(request, event) {
  const pathname = request.nextUrl.pathname;
  if (!pathname || pathname === "/") return NextResponse.next();

  // Non-blocking stale-while-revalidate: never stall TTFB waiting for Supabase on Edge cold start
  if (Date.now() - _lastFetchedAt >= CACHE_TTL_MS) {
    const p = refreshActiveRedirects();
    if (p && event && typeof event.waitUntil === "function") {
      event.waitUntil(p);
    }
  }

  if (_redirectMap.size === 0) return NextResponse.next();

  const hit = _redirectMap.get(pathname.toLowerCase());
  if (hit && hit.target && hit.target !== pathname) {
    const dest = hit.target.startsWith("http")
      ? hit.target
      : new URL(hit.target, request.url);
    return NextResponse.redirect(dest, hit.code === 302 ? 302 : 301);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|data|favicon.ico|robots.txt|sitemap.xml|llms.txt|.*\\.(?:png|jpg|jpeg|webp|svg|ico|css|js|mp3|json|txt)$).*)",
  ],
};
