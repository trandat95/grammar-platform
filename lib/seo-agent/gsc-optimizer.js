/**
 * Phase 3 Enhanced — Google Search Console Striking-Distance CTR Optimizer
 * - Zero external dependencies (uses Node.js built-in `crypto` RS256 JWT for Google OAuth2).
 * - Reads `process.env.GSC_SERVICE_ACCOUNT_JSON` (JSON string or base64-encoded JSON).
 * - Fetches 28-day query + page performance for `https://grammarpro.io.vn/` (or `sc-domain:grammarpro.io.vn`).
 * - Isolates Striking-Distance opportunities: Position 4.0–15.0, Impressions >= 20, CTR < 3%.
 */

import crypto from "node:crypto";

const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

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

export async function fetchGscStrikingDistanceOpportunities({
  siteProperty = process.env.GSC_SITE_PROPERTY || "sc-domain:grammarpro.io.vn",
} = {}) {
  const sa = parseServiceAccount();
  if (!sa) {
    return {
      ok: true,
      configured: false,
      opportunities: [],
      messageVi:
        "Chưa gắn biến GSC_SERVICE_ACCOUNT_JSON. Thêm JSON Service Account của Google Cloud vào Vercel & .env.local (và cấp quyền Xem trong Google Search Console) để tự động quét từ khóa Top 4–15.",
    };
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const endDate = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
    const startDate = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteProperty)}/searchAnalytics/query`;

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ["query", "page"],
        rowLimit: 100,
      }),
    });

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      return {
        ok: false,
        configured: true,
        error: `GSC API HTTP ${res.status}: ${t.slice(0, 180)}`,
        opportunities: [],
      };
    }

    const data = await res.json();
    const rows = data.rows || [];
    const opportunities = rows
      .map((r) => ({
        query: r.keys?.[0] || "",
        page: String(r.keys?.[1] || "").replace(/^https?:\/\/[^/]+/, ""),
        clicks: Number(r.clicks || 0),
        impressions: Number(r.impressions || 0),
        ctrPct: Number(((r.ctr || 0) * 100).toFixed(2)),
        position: Number((r.position || 0).toFixed(1)),
      }))
      .filter((r) => r.position >= 4 && r.position <= 15 && r.impressions >= 20 && r.ctrPct < 3.5)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 15)
      .map((r) => ({
        ...r,
        actionVi: `Đang hạng #${r.position} (${r.impressions} hiển thị, CTR ${r.ctrPct}%) — Tối ưu lại Title chứa "${r.query}" trong 30 ký tự đầu + thêm móc giá trị để đẩy vào Top 3.`,
      }));

    return {
      ok: true,
      configured: true,
      range: { startDate, endDate },
      totalRowsScanned: rows.length,
      opportunities,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err.message,
      opportunities: [],
    };
  }
}
