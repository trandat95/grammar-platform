import { getAdminClient } from "../../../lib/supabase/server";
import { attachCorrelationId, sendSafeServerError } from "../../../lib/api/security-guard";
import { SITE_URL } from "../../../lib/seo/constants";

/**
 * Milestone 5.6: Weekly Learning Digest Cron Endpoint
 * - Protected strictly by CRON_SECRET Bearer token (never publicly callable)
 * - Summarizes streak, XP, completed lessons, and top focus areas for opted-in learners/parents
 * - Dispatches via Resend API when RESEND_API_KEY is configured; otherwise returns dry-run preview
 */

function buildDigestHtml({ displayName, streak, xp, completedLessons }) {
  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;background:#f8fafc;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#1d4ed8;">Báo cáo học tập tuần · GrammarPro.io.vn</h2>
      <p style="margin:0 0 16px;line-height:1.6;">Chào <strong>${displayName || "bạn"}</strong>, đây là tổng kết tiến độ học tiếng Anh của bạn trong tuần qua:</p>
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:16px;">
        <p style="margin:0 0 8px;"><strong>Chuỗi ngày học (Streak):</strong> ${streak} ngày</p>
        <p style="margin:0 0 8px;"><strong>Tổng điểm kinh nghiệm (XP):</strong> ${xp.toLocaleString("vi-VN")} XP</p>
        <p style="margin:0;"><strong>Bài học đã hoàn thành:</strong> ${completedLessons} bài</p>
      </div>
      <p style="margin:0 0 16px;">
        <a href="${SITE_URL}/" style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">Tiếp tục phiên ôn 5 phút hôm nay</a>
      </p>
      <p style="margin:0;font-size:12px;color:#64748b;">
        Bạn nhận được email này vì đã bật Báo cáo học tập định kỳ trên GrammarPro.io.vn. Để tắt, truy cập Cài đặt tài khoản hoặc liên hệ support@grammarpro.io.vn.
      </p>
    </div>
  `;
}

export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method Not Allowed", correlationId });
  }

  const cronSecret = process.env.CRON_SECRET || "";
  const authHeader = String(req.headers.authorization || "");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: "Unauthorized", correlationId });
  }

  try {
    const serverClient = getAdminClient(req);
    const { data: prefs, error } = await serverClient
      .from("user_growth_preferences")
      .select("user_id, digest_recipient_email")
      .eq("weekly_digest_enabled", true)
      .limit(100);

    if (error) {
      return sendSafeServerError(res, { correlationId, route: "/api/cron/weekly-digest", err: error });
    }

    const recipients = prefs || [];
    const resendKey = process.env.RESEND_API_KEY || "";
    let sentCount = 0;
    let skippedCount = 0;

    // Eliminate N+1 query: fetch all user_learning_trackers in a single batched .in() query
    const userIds = Array.from(new Set(recipients.map((r) => r.user_id).filter(Boolean)));
    const trackerMap = new Map();
    if (userIds.length > 0) {
      const { data: trackers } = await serverClient
        .from("user_learning_trackers")
        .select("user_id, streak, xp, completed_lessons")
        .in("user_id", userIds);
      for (const row of trackers || []) {
        trackerMap.set(row.user_id, row);
      }
    }

    for (const pref of recipients) {
      const toEmail = String(pref.digest_recipient_email || "").trim();
      if (!toEmail || !toEmail.includes("@")) {
        skippedCount++;
        continue;
      }

      const tracker = trackerMap.get(pref.user_id) || null;

      const html = buildDigestHtml({
        displayName: "Học viên GrammarPro",
        streak: Number(tracker?.streak || 0),
        xp: Number(tracker?.xp || 0),
        completedLessons: Array.isArray(tracker?.completed_lessons) ? tracker.completed_lessons.length : 0,
      });

      if (resendKey) {
        const resp = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.DIGEST_FROM_EMAIL || "GrammarPro <no-reply@grammarpro.io.vn>",
            to: [toEmail],
            subject: "Báo cáo học tập tuần của bạn — GrammarPro.io.vn",
            html,
          }),
        });
        if (resp.ok) sentCount++;
        else skippedCount++;
      } else {
        skippedCount++;
      }
    }

    return res.status(200).json({
      ok: true,
      mode: resendKey ? "live_resend" : "dry_run_no_resend_key",
      eligibleUsers: recipients.length,
      sentCount,
      skippedCount,
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, { correlationId, route: "/api/cron/weekly-digest", err });
  }
}
