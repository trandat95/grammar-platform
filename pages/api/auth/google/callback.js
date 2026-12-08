import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "../../../../lib/supabase/server";
import { INTERNAL_EMAIL_DOMAIN } from "../../../../lib/auth/zero-pii-auth";

function parseCookies(cookieHeader = "") {
  const out = {};
  for (const part of String(cookieHeader || "").split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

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

const CUTE_NOUNS = [
  "CuMeo",
  "TraSua",
  "GauTruc",
  "MeoCon",
  "ThoTrang",
  "CunCon",
  "BanhMi",
  "Matcha",
  "BanhBao",
  "DauTay",
  "VitVang",
  "SocNau",
  "CaoNho",
  "BoSua",
  "XoaiXanh",
  "CaPhe",
];

const CUTE_TRAITS = [
  "Cham",
  "Pro",
  "Xinh",
  "Gioi",
  "Vui",
  "Nhanh",
  "Sieu",
  "Ngoan",
];

function deriveBlindIdentity(googleSub) {
  const pepper = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.GOOGLE_CLIENT_SECRET || "gp_blind_pepper";
  const digest = crypto
    .createHmac("sha256", pepper)
    .update(`google_openid_v1:${googleSub}`)
    .digest();
  const anonKey = digest.toString("hex").slice(0, 14);
  const noun = CUTE_NOUNS[digest[0] % CUTE_NOUNS.length];
  const trait = CUTE_TRAITS[digest[1] % CUTE_TRAITS.length];
  const numTag = String(((digest[2] << 8) | digest[3]) % 900 + 100);
  const username = `${noun}${trait}_${numTag}`; // e.g. CuMeoCham_482, TraSuaPro_917 (<= 17 chars, Zero-PII)
  const internalEmail = `g_${anonKey}@${INTERNAL_EMAIL_DOMAIN}`;
  const derivedPassword = crypto
    .createHmac("sha256", pepper)
    .update(`google_openid_pw_v1:${anonKey}`)
    .digest("base64url")
    .slice(0, 32);

  return { anonKey, username, internalEmail, derivedPassword };
}

/**
 * Custom Stateless Google OpenID Connect Callback (Zero-PII Blind-Hash)
 * - Exchanges authorization code for `id_token` (scope=openid ONLY)
 * - Verifies `id_token` with Google tokeninfo & audience check
 * - Immediately de-identifies Google `sub` via HMAC-SHA256 in RAM
 * - NEVER stores Google `sub`, email, real name, or avatar in Supabase or logs
 * - 1 Google account = 1 deterministic anonymous account (blocks Incognito trial farming)
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.redirect(302, "/?auth_error=google_not_configured");
  }

  const redirectUri = resolveRedirectUri(req);
  const isProd = !redirectUri.startsWith("http://localhost");

  // Clear state cookie immediately
  res.setHeader(
    "Set-Cookie",
    `gp_google_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isProd ? "; Secure" : ""}`
  );

  if (req.query?.error) {
    return res.redirect(302, "/?auth_error=google_cancelled");
  }

  const code = String(req.query?.code || "").trim();
  const returnedState = String(req.query?.state || "").trim();
  const cookies = parseCookies(req.headers.cookie);
  const rawStateCookie = cookies.gp_google_oauth_state;

  if (!code || !returnedState || !rawStateCookie) {
    return res.redirect(302, "/?auth_error=google_invalid_state");
  }

  let parsedCookie = null;
  try {
    parsedCookie = JSON.parse(Buffer.from(rawStateCookie, "base64url").toString("utf8"));
  } catch {
    return res.redirect(302, "/?auth_error=google_invalid_state");
  }

  if (!parsedCookie?.state || parsedCookie.state !== returnedState) {
    return res.redirect(302, "/?auth_error=google_state_mismatch");
  }

  const nextPath =
    typeof parsedCookie.next === "string" && parsedCookie.next.startsWith("/") && !parsedCookie.next.startsWith("//")
      ? parsedCookie.next
      : "/";

  try {
    // 1. Exchange code for tokens
    const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = await tokenResp.json();
    if (!tokenResp.ok || !tokenJson?.id_token) {
      return res.redirect(302, "/?auth_error=google_token_exchange_failed");
    }

    // 2. Verify id_token via Google tokeninfo (checks signature, exp, aud)
    const verifyResp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokenJson.id_token)}`
    );
    const info = await verifyResp.json();
    if (!verifyResp.ok || info?.aud !== clientId || !info?.sub) {
      return res.redirect(302, "/?auth_error=google_token_invalid");
    }

    // 3. Immediately blind-hash Google sub in RAM and discard raw sub
    const { username, internalEmail, derivedPassword } = deriveBlindIdentity(String(info.sub));

    // 4. Create anonymous user if first time (ignore duplicate error if returning user)
    const { data: created, error: createErr } = await supabaseServer.auth.admin.createUser({
      email: internalEmail,
      password: derivedPassword,
      email_confirm: true,
      user_metadata: {
        username,
        role: "FREE",
        auth_method: "google_openid_blind",
      },
    });

    if (created?.user?.id) {
      await supabaseServer
        .from("profiles")
        .upsert(
          {
            id: created.user.id,
            username,
            email: internalEmail,
            full_name: username,
            role: "FREE",
            status: "ACTIVE",
            is_vip: false,
          },
          { onConflict: "id" }
        );

      await supabaseServer
        .from("user_growth_preferences")
        .upsert(
          {
            user_id: created.user.id,
            active_trial_minutes_used: 0,
            active_trial_minutes_cap: 100,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id", ignoreDuplicates: true }
        );
    } else if (createErr && !/already been registered|already exists|duplicate|email_exists/i.test(String(createErr.message || ""))) {
      return res.redirect(302, "/?auth_error=google_user_create_failed");
    }

    // 5. Sign in server-side using anon client to mint real Supabase JWT session
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhlhmhvzqcwqenlhioxr.supabase.co";
    const supabaseAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJobGhtaHZ6cWN3cWVubGhpb3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2NjM3MjgsImV4cCI6MjExMDIzOTcyOH0.4TjyDXVrVDSCVhs8BQy4xsP39FjI7R-i-7p6vqfDk0s";

    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: signInData, error: signInErr } = await anonClient.auth.signInWithPassword({
      email: internalEmail,
      password: derivedPassword,
    });

    if (signInErr || !signInData?.session?.access_token || !signInData?.session?.refresh_token) {
      return res.redirect(302, "/?auth_error=google_session_failed");
    }

    // Ensure profile has the cute mascot username (also upgrades any early g_* / gp_* test account)
    const activeUserId = signInData.session.user?.id;
    if (activeUserId) {
      const { data: existingProf } = await supabaseServer
        .from("profiles")
        .select("id, username, full_name")
        .eq("id", activeUserId)
        .maybeSingle();

      const curName = String(existingProf?.username || "");
      if (!curName || /^g_[0-9a-f]+$/i.test(curName) || /^gp_[0-9a-f]+$/i.test(curName)) {
        await supabaseServer
          .from("profiles")
          .update({
            username,
            full_name: username,
            updated_at: new Date().toISOString(),
          })
          .eq("id", activeUserId);
      }
    }

    // 6. Pass session strictly via URL #fragment (never hits server logs or Referer)
    const hashParams = new URLSearchParams({
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
      next: nextPath,
    });

    return res.redirect(302, `/auth/google-complete#${hashParams.toString()}`);
  } catch {
    return res.redirect(302, "/?auth_error=google_callback_error");
  }
}
