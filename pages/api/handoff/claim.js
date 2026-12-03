import crypto from "crypto";
import { getAdminClient } from "../../../lib/supabase/server";
import { attachCorrelationId, checkApiRateLimit, sendSafeServerError } from "../../../lib/api/security-guard";

/**
 * Milestone 5.5: POST /api/handoff/claim
 * - Uses POST (never GET) so chat link-preview crawlers cannot consume one-time tokens
 * - Atomically verifies TTL & immediately deletes the token row (zero retention)
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "handoff_claim",
    maxRequests: 15,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const rawToken = String(req.body?.token || "").trim();
    if (!rawToken || rawToken.length < 16 || rawToken.length > 128) {
      return res.status(400).json({ error: "Mã chuyển tiến độ không hợp lệ.", correlationId });
    }

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const nowIso = new Date().toISOString();
    const serverClient = getAdminClient(req);

    // Atomic single-use claim: delete and return the row only if not expired
    const { data, error } = await serverClient
      .from("ephemeral_progress_handoffs")
      .delete()
      .eq("token_hash", tokenHash)
      .gt("expires_at", nowIso)
      .select("payload, source_app")
      .maybeSingle();

    if (error) {
      return sendSafeServerError(res, { correlationId, route: "/api/handoff/claim", err: error });
    }

    if (!data) {
      return res.status(410).json({
        error: "Link chuyển tiến độ đã được sử dụng hoặc đã hết hạn sau 1 giờ.",
        correlationId,
      });
    }

    return res.status(200).json({
      ok: true,
      payload: data.payload || {},
      sourceApp: data.source_app || "other",
    });
  } catch (err) {
    return sendSafeServerError(res, { correlationId, route: "/api/handoff/claim", err });
  }
}
