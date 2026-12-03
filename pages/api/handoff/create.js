import crypto from "crypto";
import { getAdminClient } from "../../../lib/supabase/server";
import { attachCorrelationId, checkApiRateLimit, sendSafeServerError } from "../../../lib/api/security-guard";
import { SITE_URL } from "../../../lib/seo/constants";

const ALLOWED_APPS = new Set(["tiktok", "facebook", "instagram", "zalo", "line", "other"]);
const ALLOWED_STORAGE_KEYS = new Set([
  "grammar_completed_lessons",
  "grammar_user_mistakes",
  "grammar_user_vocab",
  "grammar_xp",
  "grammar_streak",
  "grammar_diagnostic_result",
  "grammar_theme",
]);
const MAX_PAYLOAD_BYTES = 32 * 1024;
const TTL_SECONDS = 3600;

function sanitizeHandoffPayload(rawPayload) {
  const safeStorage = {};
  const inputStorage = rawPayload && typeof rawPayload.storage === "object" ? rawPayload.storage : {};
  for (const [k, v] of Object.entries(inputStorage)) {
    if (ALLOWED_STORAGE_KEYS.has(k) && typeof v === "string" && v.length <= 8000) {
      safeStorage[k] = v;
    }
  }
  const returnPath =
    typeof rawPayload?.returnPath === "string" && rawPayload.returnPath.startsWith("/")
      ? rawPayload.returnPath.slice(0, 200)
      : "/";
  return { storage: safeStorage, returnPath };
}

/**
 * Milestone 5.5: POST /api/handoff/create
 * - Creates a 1-hour one-time anonymous progress handoff token (SHA-256 hashed in DB)
 * - Strictly non-PII, rate-limited (10 req/min/IP)
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "handoff_create",
    maxRequests: 10,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const sourceApp = ALLOWED_APPS.has(String(req.body?.sourceApp || "").toLowerCase())
      ? String(req.body.sourceApp).toLowerCase()
      : "other";

    const safePayload = sanitizeHandoffPayload(req.body?.payload || {});
    const payloadBytes = Buffer.byteLength(JSON.stringify(safePayload), "utf8");
    if (payloadBytes > MAX_PAYLOAD_BYTES) {
      return res.status(413).json({ error: "Dữ liệu chuyển tiếp vượt quá giới hạn 32 KB.", correlationId });
    }

    const rawToken = crypto.randomBytes(24).toString("base64url");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + TTL_SECONDS * 1000).toISOString();

    const serverClient = getAdminClient(req);

    // Opportunistic cleanup of expired tokens
    await serverClient
      .from("ephemeral_progress_handoffs")
      .delete()
      .lt("expires_at", now.toISOString());

    const { error } = await serverClient.from("ephemeral_progress_handoffs").insert({
      token_hash: tokenHash,
      payload: safePayload,
      source_app: sourceApp,
      expires_at: expiresAt,
    });

    if (error) {
      return sendSafeServerError(res, { correlationId, route: "/api/handoff/create", err: error });
    }

    const origin =
      process.env.NODE_ENV === "production"
        ? SITE_URL
        : `http://${req.headers.host || "localhost:3000"}`;

    return res.status(201).json({
      ok: true,
      handoffUrl: `${origin}/?handoff=${encodeURIComponent(rawToken)}`,
      expiresInSeconds: TTL_SECONDS,
    });
  } catch (err) {
    return sendSafeServerError(res, { correlationId, route: "/api/handoff/create", err });
  }
}
