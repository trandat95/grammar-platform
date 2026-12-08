import crypto from "crypto";

function resolveRedirectUri(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").trim();
  const proto = String(req.headers["x-forwarded-proto"] || (host.includes("localhost") ? "http" : "https"))
    .split(",")[0]
    .trim();
  if (host.includes("localhost") || host.startsWith("127.0.0.1")) {
    return `${proto}://${host}/api/auth/google/callback`;
  }
  return "https://grammarpro.io.vn/api/auth/google/callback";
}

function sanitizeNextPath(raw) {
  const val = String(raw || "/").trim();
  if (!val.startsWith("/") || val.startsWith("//")) return "/";
  return val.slice(0, 200);
}

/**
 * Custom Stateless Google OpenID Connect Start Route (Zero-PII)
 * - Requests STRICTLY `scope=openid` ONLY (NO email, NO profile, NO avatar)
 * - Protects against CSRF via HttpOnly SameSite=Lax state cookie
 */
export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(503).send("Google OpenID Connect chưa được cấu hình trên máy chủ (thiếu GOOGLE_CLIENT_ID).");
  }

  const state = crypto.randomBytes(24).toString("hex");
  const nextPath = sanitizeNextPath(req.query?.next);
  const redirectUri = resolveRedirectUri(req);
  const isProd = !redirectUri.startsWith("http://localhost");

  const cookiePayload = Buffer.from(JSON.stringify({ state, next: nextPath })).toString("base64url");
  res.setHeader(
    "Set-Cookie",
    `gp_google_oauth_state=${cookiePayload}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${isProd ? "; Secure" : ""}`
  );

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid"); // STRICTLY openid ONLY — Zero PII
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  return res.redirect(302, authUrl.toString());
}
