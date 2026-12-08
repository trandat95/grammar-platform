import crypto from "crypto";
import { supabaseServer } from "../../../lib/supabase/server";
import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../lib/api/security-guard";
import { validateUsername } from "../../../lib/auth/zero-pii-auth";
import { generateRecoveryCode, hashRecoveryCode } from "./register";

/**
 * M10.4: Zero-PII Password Reset via One-Time Recovery Code
 * - Verifies username + recoveryCode against SHA-256 hash using timingSafeEqual
 * - Updates Supabase Auth password via Admin API and rotates a new Recovery Code
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "auth_reset_password",
    maxRequests: 6,
    windowMs: 60 * 1000,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const check = validateUsername(req.body?.username);
    const recoveryCode = String(req.body?.recoveryCode || "").trim().toUpperCase();
    const newPassword = String(req.body?.newPassword || "");

    if (!check.valid) {
      return res.status(422).json({ success: false, error: check.error, correlationId });
    }
    if (recoveryCode.length < 8) {
      return res.status(422).json({ success: false, error: "Vui lòng nhập Mã khôi phục hợp lệ (ví dụ: GP-REC-XXXX-XXXX).", correlationId });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(422).json({ success: false, error: "Mật khẩu mới phải có từ 6 đến 128 ký tự.", correlationId });
    }

    const { data: profile, error: findErr } = await supabaseServer
      .from("profiles")
      .select("id, username, recovery_code_hash")
      .ilike("username", check.username)
      .maybeSingle();

    if (findErr || !profile || !profile.recovery_code_hash) {
      return res.status(400).json({
        success: false,
        error: "Biệt danh hoặc Mã khôi phục không chính xác.",
        correlationId,
      });
    }

    const expectedBuf = Buffer.from(String(profile.recovery_code_hash), "hex");
    const providedBuf = Buffer.from(hashRecoveryCode(recoveryCode), "hex");
    const matched =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!matched) {
      return res.status(400).json({
        success: false,
        error: "Biệt danh hoặc Mã khôi phục không chính xác.",
        correlationId,
      });
    }

    const { error: updAuthErr } = await supabaseServer.auth.admin.updateUserById(profile.id, {
      password: newPassword,
    });

    if (updAuthErr) {
      return res.status(400).json({
        success: false,
        error: "Không thể cập nhật mật khẩu lúc này. Vui lòng thử lại.",
        correlationId,
      });
    }

    // Rotate recovery code after successful reset
    const newRecoveryCode = generateRecoveryCode();
    await supabaseServer
      .from("profiles")
      .update({
        recovery_code_hash: hashRecoveryCode(newRecoveryCode),
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    return res.status(200).json({
      success: true,
      username: profile.username,
      newRecoveryCode,
      message: "Đặt lại mật khẩu thành công! Hãy lưu lại Mã khôi phục mới dưới đây.",
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/auth/reset-password",
      err,
      publicMessage: "Lỗi hệ thống khi đặt lại mật khẩu.",
    });
  }
}
