import { supabaseServer } from "../../../lib/supabase/server";
import { verifyServerSession } from "../../../lib/supabase/middleware";
import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../lib/api/security-guard";

/**
 * M10.4: User Self-Delete Account & All Associated Data API (Data Hygiene)
 * - Authenticated user can permanently delete their account immediately
 * - Protects ADMIN accounts from accidental self-deletion
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "auth_delete_account",
    maxRequests: 5,
    windowMs: 60 * 1000,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const authUser = await verifyServerSession(req);
    if (!authUser?.id) {
      return res.status(401).json({
        success: false,
        error: "Vui lòng đăng nhập để thực hiện thao tác này.",
        correlationId,
      });
    }

    const confirmText = String(req.body?.confirmText || "").trim().toUpperCase();
    if (confirmText !== "XOA TAI KHOAN") {
      return res.status(400).json({
        success: false,
        error: 'Vui lòng nhập chính xác cụm từ "XOA TAI KHOAN" để xác nhận.',
        correlationId,
      });
    }

    const { data: profile } = await supabaseServer
      .from("profiles")
      .select("id, role")
      .eq("id", authUser.id)
      .maybeSingle();

    if (String(profile?.role || "").toUpperCase() === "ADMIN") {
      return res.status(403).json({
        success: false,
        error: "Tài khoản Quản trị viên không thể tự xóa qua nút người dùng.",
        correlationId,
      });
    }

    // Delete auth user (cascades to profiles & all FK-linked learning tables)
    const { error: delAuthErr } = await supabaseServer.auth.admin.deleteUser(authUser.id);
    if (delAuthErr) {
      return res.status(400).json({
        success: false,
        error: "Không thể xóa tài khoản lúc này. Vui lòng thử lại.",
        correlationId,
      });
    }

    // Clean any leftover profile row if cascade did not remove it
    await supabaseServer.from("profiles").delete().eq("id", authUser.id);

    return res.status(200).json({
      success: true,
      message: "Tài khoản và toàn bộ dữ liệu học tập của bạn đã được xóa vĩnh viễn.",
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/auth/delete-account",
      err,
      publicMessage: "Lỗi hệ thống khi xóa tài khoản.",
    });
  }
}
