import crypto from "crypto";
import { supabaseServer } from "../../../lib/supabase/server";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { attachCorrelationId, sendSafeServerError } from "../../../lib/api/security-guard";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRandomSegment(len = 4) {
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i += 1) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

function generateVipKeyCode() {
  return `VIP-${generateRandomSegment(4)}-${generateRandomSegment(4)}`;
}

/**
 * M10.3+: Admin VIP Key Generator, Usage Tracker (1 Key = 1 User) & Manual Username VIP Activation API
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  const guard = await verifyAdminWithGuard(req, res, { rateLimitKeyPrefix: "admin_vip_keys" });
  if (!guard) return;

  try {
    if (req.method === "GET") {
      const { data: keys, error } = await supabaseServer
        .from("vip_keys")
        .select("id, code, duration_days, note, is_used, used_by_user_id, used_at, created_at")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;

      const userIds = Array.from(
        new Set((keys || []).map((k) => k.used_by_user_id).filter(Boolean))
      );

      let usernameMap = {};
      if (userIds.length > 0) {
        const { data: profiles } = await supabaseServer
          .from("profiles")
          .select("id, username, role, vip_expires_at")
          .in("id", userIds);
        for (const p of profiles || []) {
          usernameMap[p.id] = {
            username: p.username || `user_${String(p.id).slice(0, 6)}`,
            role: p.role,
            vip_expires_at: p.vip_expires_at,
          };
        }
      }

      const enriched = (keys || []).map((k) => ({
        ...k,
        used_by_username: k.used_by_user_id ? usernameMap[k.used_by_user_id]?.username || null : null,
        used_by_vip_expires_at: k.used_by_user_id ? usernameMap[k.used_by_user_id]?.vip_expires_at || null : null,
      }));

      return res.status(200).json({ success: true, keys: enriched, correlationId });
    }

    if (req.method === "POST") {
      const action = String(req.body?.action || "generate");

      if (action === "generate") {
        const count = Math.min(50, Math.max(1, Number(req.body?.count || 1)));
        const durationDays = Math.min(36500, Math.max(1, Number(req.body?.duration_days || 30)));
        const note = String(req.body?.note || "").trim().slice(0, 120) || null;

        const rows = [];
        for (let i = 0; i < count; i += 1) {
          rows.push({
            code: generateVipKeyCode(),
            duration_days: durationDays,
            note,
            created_by: guard.user?.id || null,
          });
        }

        const { data, error } = await supabaseServer
          .from("vip_keys")
          .insert(rows)
          .select("id, code, duration_days, note, is_used, created_at");

        if (error) throw error;
        return res.status(200).json({ success: true, keys: data || [], correlationId });
      }

      if (action === "grant_username") {
        const username = String(req.body?.username || "").trim().toLowerCase();
        const durationDays = Math.min(36500, Math.max(1, Number(req.body?.duration_days || 30)));

        if (!username) {
          return res.status(422).json({ success: false, error: "Vui lòng nhập username cần kích hoạt VIP.", correlationId });
        }

        const { data: target, error: findErr } = await supabaseServer
          .from("profiles")
          .select("id, username, role, is_vip, vip_expires_at")
          .ilike("username", username)
          .maybeSingle();

        if (findErr || !target) {
          return res.status(404).json({ success: false, error: `Không tìm thấy tài khoản username "${username}".`, correlationId });
        }

        const baseMs = Math.max(Date.now(), target.vip_expires_at ? new Date(target.vip_expires_at).getTime() : 0);
        const newExpiry = new Date(baseMs + durationDays * 86400000).toISOString();
        const nextRole = String(target.role || "").toUpperCase() === "ADMIN" ? "ADMIN" : "VIP";

        const { error: updErr } = await supabaseServer
          .from("profiles")
          .update({
            is_vip: true,
            vip_expires_at: newExpiry,
            role: nextRole,
            updated_at: new Date().toISOString(),
          })
          .eq("id", target.id);

        if (updErr) throw updErr;

        return res.status(200).json({
          success: true,
          username: target.username,
          vipExpiresAt: newExpiry,
          message: `Đã bật VIP (+${durationDays} ngày) cho tài khoản "@${target.username}".`,
          correlationId,
        });
      }

      return res.status(400).json({ success: false, error: "Unsupported action.", correlationId });
    }

    if (req.method === "DELETE") {
      const keyId = String(req.query?.id || req.body?.id || "").trim();
      if (!keyId) {
        return res.status(400).json({ success: false, error: "Thiếu ID mã VIP Key.", correlationId });
      }

      const { error: delErr } = await supabaseServer
        .from("vip_keys")
        .delete()
        .eq("id", keyId)
        .eq("is_used", false);

      if (delErr) throw delErr;
      return res.status(200).json({ success: true, deletedId: keyId, correlationId });
    }

    res.setHeader("Allow", ["GET", "POST", "DELETE"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/admin/vip-keys",
      err,
      publicMessage: "Lỗi quản trị VIP Keys.",
    });
  }
}
