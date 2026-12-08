import { supabaseServer } from "../../../lib/supabase/server";
import { verifyServerSession } from "../../../lib/supabase/middleware";
import { attachCorrelationId, checkApiRateLimit, sendSafeServerError } from "../../../lib/api/security-guard";

const VIP_KEY_RE = /^[A-Z0-9-]{6,32}$/;

/**
 * M10.3: Anonymous VIP Key Redemption API
 * - Rate-limited (10 attempts / min) to prevent key guessing
 * - Executes atomic PostgreSQL RPC redeem_vip_key() with FOR UPDATE row lock
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "vip_redeem_key",
    maxRequests: 10,
    windowMs: 60 * 1000,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const authUser = await verifyServerSession(req);
    if (!authUser?.id) {
      return res.status(401).json({
        success: false,
        error: "Vui lòng đăng nhập tài khoản trước khi nhập Mã VIP Key.",
        correlationId,
      });
    }

    const cleanCode = String(req.body?.code || "").trim().toUpperCase();
    if (!VIP_KEY_RE.test(cleanCode)) {
      return res.status(422).json({
        success: false,
        error: "Định dạng Mã VIP Key không hợp lệ (ví dụ: VIP-8X92-K4M1).",
        correlationId,
      });
    }

    const { data, error } = await supabaseServer.rpc("redeem_vip_key", {
      p_user_id: authUser.id,
      p_code: cleanCode,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: "Không thể kích hoạt mã lúc này. Vui lòng thử lại.",
        correlationId,
      });
    }

    if (!data?.success) {
      return res.status(400).json({
        success: false,
        error: data?.error || "Mã VIP Key không hợp lệ hoặc đã được sử dụng.",
        correlationId,
      });
    }

    return res.status(200).json({
      success: true,
      durationDays: data.duration_days,
      vipExpiresAt: data.vip_expires_at,
      message: `Kích hoạt VIP thành công (+${data.duration_days} ngày)!`,
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/vip/redeem-key",
      err,
      publicMessage: "Lỗi hệ thống khi kích hoạt Mã VIP Key.",
    });
  }
}
