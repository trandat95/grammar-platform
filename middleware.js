import { NextResponse } from "next/server";

const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co"
).replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let _redirectMap = new Map();
let _lastFetchedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function getActiveRedirects() {
  const now = Date.now();
  if (now - _lastFetchedAt < CACHE_TTL_MS) return _redirectMap;
  _lastFetchedAt = now;
  if (!SUPABASE_ANON_KEY) return _redirectMap;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/seo_redirects?active=eq.true&select=source_path,target_path,status_code`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );
    if (res.ok) {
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
    }
  } catch {}
  return _redirectMap;
}

export async function middleware(request) {
  const pathname = request.nextUrl.pathname;
  if (!pathname || pathname === "/") return NextResponse.next();

  const map = await getActiveRedirects();
  if (map.size === 0) return NextResponse.next();

  const hit = map.get(pathname.toLowerCase());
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
