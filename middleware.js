import { NextResponse } from "next/server";

const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co"
).replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const AI_BOT_RULES = [
  { name: "OAI-SearchBot", re: /OAI-SearchBot/i },
  { name: "ChatGPT-User", re: /ChatGPT-User/i },
  { name: "GPTBot", re: /GPTBot/i },
  { name: "PerplexityBot", re: /PerplexityBot/i },
  { name: "ClaudeBot", re: /ClaudeBot|anthropic-ai/i },
  { name: "Google-Extended", re: /Google-Extended/i },
  { name: "Applebot-Extended", re: /Applebot-Extended/i },
  { name: "Bingbot", re: /bingbot/i },
];

function detectEdgeAiBot(ua) {
  if (!ua) return null;
  for (const b of AI_BOT_RULES) {
    if (b.re.test(ua)) return b.name;
  }
  return null;
}

function normalizeBotEndpointCluster(pathname) {
  const p = String(pathname || "/").toLowerCase();
  if (p === "/" || p.startsWith("/thong-ke-") || p === "/llms.txt" || p === "/llms-full.txt" || p === "/top-loi-ngu-phap-nguoi-viet") {
    return p.slice(0, 64);
  }
  if (p.startsWith("/ngu-phap")) return p === "/ngu-phap" ? "/ngu-phap" : "/ngu-phap/[slug]";
  if (p.startsWith("/de-thi-thpt")) return p === "/de-thi-thpt" ? "/de-thi-thpt" : "/de-thi-thpt/[slug]";
  if (p.startsWith("/luyen-thi-thpt")) return "/luyen-thi-thpt/[slug]";
  if (p.startsWith("/de-thi-toeic")) return p.endsWith("/dap-an") ? "/de-thi-toeic/[slug]/dap-an" : p === "/de-thi-toeic" ? "/de-thi-toeic" : "/de-thi-toeic/[slug]";
  if (p.startsWith("/tu-vung-toeic")) return p === "/tu-vung-toeic" ? "/tu-vung-toeic" : "/tu-vung-toeic/[slug]";
  if (p.startsWith("/phan-biet")) return p === "/phan-biet" ? "/phan-biet" : "/phan-biet/[slug]";
  if (p.startsWith("/nghe-chep-chinh-ta")) return p === "/nghe-chep-chinh-ta" ? "/nghe-chep-chinh-ta" : "/nghe-chep-chinh-ta/[slug]";
  if (p.startsWith("/bai-viet")) return p === "/bai-viet" ? "/bai-viet" : "/bai-viet/[slug]";
  return p.slice(0, 64);
}

async function logAiBotHitEdge(botName, pathname) {
  const writeKey = SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY;
  if (!botName || !writeKey) return;
  const hitDate = new Date().toISOString().slice(0, 10);
  const endpoint = normalizeBotEndpointCluster(pathname);
  const headers = {
    apikey: writeKey,
    Authorization: `Bearer ${writeKey}`,
    "Content-Type": "application/json",
  };
  const q = `hit_date=eq.${encodeURIComponent(hitDate)}&bot_name=eq.${encodeURIComponent(botName)}&endpoint=eq.${encodeURIComponent(endpoint)}`;
  try {
    const getRes = await fetch(`${SUPABASE_URL}/rest/v1/seo_ai_bot_hits?${q}&select=hit_count&limit=1`, { headers });
    if (!getRes.ok) return;
    const rows = await getRes.json();
    if (Array.isArray(rows) && rows.length > 0) {
      await fetch(`${SUPABASE_URL}/rest/v1/seo_ai_bot_hits?${q}`, {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          hit_count: Number(rows[0].hit_count || 0) + 1,
          last_seen_at: new Date().toISOString(),
        }),
      });
    } else {
      await fetch(`${SUPABASE_URL}/rest/v1/seo_ai_bot_hits`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          hit_date: hitDate,
          bot_name: botName,
          endpoint,
          hit_count: 1,
          last_seen_at: new Date().toISOString(),
        }),
      });
    }
  } catch {}
}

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
  const pathname = request.nextUrl.pathname || "/";

  // Zero-TTFB Edge AI Search & Citation Bot Telemetry (works even on Vercel CDN HIT HTML pages)
  const ua = request.headers.get("user-agent") || "";
  const aiBot = detectEdgeAiBot(ua);
  if (aiBot && event && typeof event.waitUntil === "function") {
    event.waitUntil(logAiBotHitEdge(aiBot, pathname));
  }

  if (pathname === "/" || pathname === "/llms.txt" || pathname === "/llms-full.txt") {
    return NextResponse.next();
  }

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
    "/((?!api|_next/static|_next/image|assets|data|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|svg|ico|css|js|mp3|json)$).*)",
  ],
};
