/**
 * Master SEO Agent v3.0 — Google Search Console Live Performance & Striking-Distance CTR Optimizer
 * - Zero external dependencies (uses Node.js built-in `crypto` RS256 JWT for Google OAuth2).
 * - Reads `process.env.GSC_SERVICE_ACCOUNT_JSON` (JSON string or base64-encoded JSON).
 * - Fetches 28-day Totals, Top Queries, Top Pages, and Striking-Distance CTR opportunities.
 */

import crypto from "node:crypto";

const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

let gscOverviewCache = {
  ts: 0,
  siteProperty: "",
  payload: null,
};
const GSC_CACHE_TTL_MS = 5 * 60 * 1000;

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), "utf8");
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function parseServiceAccount() {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON || "";
  if (!raw.trim()) return null;
  try {
    const trimmed = raw.trim();
    const jsonStr = trimmed.startsWith("{") ? trimmed : Buffer.from(trimmed, "base64").toString("utf8");
    const parsed = JSON.parse(jsonStr);
    if (!parsed.client_email || !parsed.private_key) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function getGoogleAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: GSC_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const signInput = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signInput);
  const signature = base64Url(signer.sign(sa.private_key));
  const assertion = `${signInput}.${signature}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Google OAuth2 HTTP ${res.status}: ${t.slice(0, 160)}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function queryGscAnalytics({ token, siteProperty, startDate, endDate, dimensions = [], rowLimit = 25 }) {
  const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteProperty)}/searchAnalytics/query`;
  const body = { startDate, endDate, rowLimit };
  if (dimensions.length > 0) body.dimensions = dimensions;

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`GSC API HTTP ${res.status}: ${t.slice(0, 180)}`);
  }
  const data = await res.json();
  return Array.isArray(data.rows) ? data.rows : [];
}

function resolvePreferredGscProperty(rawProp) {
  const clean = String(rawProp || "").trim();
  if (!clean || clean === "https://grammarpro.io.vn/" || clean === "https://grammarpro.io.vn") {
    return "sc-domain:grammarpro.io.vn";
  }
  return clean;
}

export async function fetchGscLivePerformanceOverview({
  siteProperty = resolvePreferredGscProperty(process.env.GSC_SITE_PROPERTY),
  days = 28,
  forceRefresh = false,
} = {}) {
  siteProperty = resolvePreferredGscProperty(siteProperty);
  const sa = parseServiceAccount();
  if (!sa) {
    return {
      ok: true,
      configured: false,
      siteProperty,
      totals: { clicks: 0, impressions: 0, ctrPct: 0, avgPosition: 0 },
      topQueries: [],
      topPages: [],
      opportunities: [],
      messageVi:
        "Chưa gắn biến GSC_SERVICE_ACCOUNT_JSON. Thêm JSON Service Account vào Vercel & .env.local để đồng bộ dữ liệu Google Search Console trực tiếp.",
    };
  }

  if (
    !forceRefresh &&
    gscOverviewCache.payload &&
    gscOverviewCache.siteProperty === siteProperty &&
    Date.now() - gscOverviewCache.ts < GSC_CACHE_TTL_MS
  ) {
    return gscOverviewCache.payload;
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const endDate = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
    const startDate = new Date(Date.now() - (days + 2) * 86400000).toISOString().slice(0, 10);
    const d14Start = new Date(Date.now() - 16 * 86400000).toISOString().slice(0, 10);

    const [totalRows, dailyRows, queryRows, pageRows, pairRows] = await Promise.all([
      queryGscAnalytics({ token, siteProperty, startDate, endDate, dimensions: [], rowLimit: 1 }),
      queryGscAnalytics({ token, siteProperty, startDate: d14Start, endDate, dimensions: ["date"], rowLimit: 30 }),
      queryGscAnalytics({ token, siteProperty, startDate, endDate, dimensions: ["query"], rowLimit: 25 }),
      queryGscAnalytics({ token, siteProperty, startDate, endDate, dimensions: ["page"], rowLimit: 25 }),
      queryGscAnalytics({ token, siteProperty, startDate, endDate, dimensions: ["query", "page"], rowLimit: 120 }),
    ]);

    const sortedDaily = [...dailyRows].sort((a, b) => String(a.keys?.[0] || "").localeCompare(String(b.keys?.[0] || "")));
    const prev7Slice = sortedDaily.slice(0, Math.max(0, sortedDaily.length - 7));
    const last7Slice = sortedDaily.slice(-7);
    const sumMetric = (arr, k) => arr.reduce((acc, r) => acc + Number(r[k] || 0), 0);
    const gscImpressionsPrev7d = sumMetric(prev7Slice, "impressions");
    const gscImpressionsLast7d = sumMetric(last7Slice, "impressions");
    const gscClicksLast14d = sumMetric(sortedDaily, "clicks");
    const gscImpressionsLast14d = sumMetric(sortedDaily, "impressions");
    const gscCtrPctLast14d =
      gscImpressionsLast14d > 0 ? Number(((gscClicksLast14d / gscImpressionsLast14d) * 100).toFixed(2)) : 0;

    const tRow = totalRows[0] || {};
    const totals = {
      clicks: Number(tRow.clicks || 0),
      impressions: Number(tRow.impressions || 0),
      ctrPct: Number(((tRow.ctr || 0) * 100).toFixed(2)),
      avgPosition: Number((tRow.position || 0).toFixed(1)),
    };

    const topQueries = queryRows.map((r) => ({
      query: r.keys?.[0] || "",
      clicks: Number(r.clicks || 0),
      impressions: Number(r.impressions || 0),
      ctrPct: Number(((r.ctr || 0) * 100).toFixed(2)),
      position: Number((r.position || 0).toFixed(1)),
    }));

    const topPages = pageRows.map((r) => ({
      page: String(r.keys?.[0] || "").replace(/^https?:\/\/[^/]+/, "") || "/",
      clicks: Number(r.clicks || 0),
      impressions: Number(r.impressions || 0),
      ctrPct: Number(((r.ctr || 0) * 100).toFixed(2)),
      position: Number((r.position || 0).toFixed(1)),
    }));

    const opportunities = pairRows
      .map((r) => ({
        query: r.keys?.[0] || "",
        page: String(r.keys?.[1] || "").replace(/^https?:\/\/[^/]+/, "") || "/",
        clicks: Number(r.clicks || 0),
        impressions: Number(r.impressions || 0),
        ctrPct: Number(((r.ctr || 0) * 100).toFixed(2)),
        position: Number((r.position || 0).toFixed(1)),
      }))
      .filter((r) => r.position >= 3.5 && r.position <= 25 && r.impressions >= 5 && r.ctrPct < 5)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 15)
      .map((r) => ({
        ...r,
        actionVi:
          r.position <= 10
            ? `Đã lọt Trang 1 (#${r.position} · ${r.impressions} hiển thị) — Đưa cụm "${r.query}" lên đầu Tiêu đề + thêm số liệu/công thức để kéo CTR vượt 5%.`
            : `Đang ở Trang 2 (#${r.position} · ${r.impressions} hiển thị) — Bổ sung 1 bảng tóm tắt & liên kết nội bộ trỏ về ${r.page} để đẩy lên Trang 1.`,
      }));

    const payload = {
      ok: true,
      configured: true,
      siteProperty,
      serviceAccountEmail: sa.client_email,
      fetchedAt: new Date().toISOString(),
      range: { startDate, endDate, days },
      totals,
      velocity7d: {
        impressionsPrev7d: gscImpressionsPrev7d,
        impressionsLast7d: gscImpressionsLast7d,
        clicksLast14d: gscClicksLast14d,
        impressionsLast14d: gscImpressionsLast14d,
        ctrPctLast14d: gscCtrPctLast14d,
      },
      topQueries,
      topPages,
      totalRowsScanned: pairRows.length,
      opportunities,
    };

    gscOverviewCache = {
      ts: Date.now(),
      siteProperty,
      payload,
    };

    return payload;
  } catch (err) {
    return {
      ok: false,
      configured: true,
      siteProperty,
      error: err.message,
      totals: { clicks: 0, impressions: 0, ctrPct: 0, avgPosition: 0 },
      topQueries: [],
      topPages: [],
      opportunities: [],
    };
  }
}

export async function fetchGscStrikingDistanceOpportunities({
  siteProperty = resolvePreferredGscProperty(process.env.GSC_SITE_PROPERTY),
} = {}) {
  return fetchGscLivePerformanceOverview({ siteProperty: resolvePreferredGscProperty(siteProperty), forceRefresh: true });
}
