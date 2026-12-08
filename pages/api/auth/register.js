import crypto from "crypto";
import { supabaseServer } from "../../../lib/supabase/server";
import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../lib/api/security-guard";
import { validateUsername, toInternalAuthEmail } from "../../../lib/auth/zero-pii-auth";
import { checkRedisRateLimit } from "../../../lib/cache/redis-cache";

const localFallbackTrialIpSet = new Map(); // Fallback when Redis is not configured locally

function getVietnamDateKey() {
  const vnMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

async function consumeDailyTrialBucketForIp(req) {
  const fwd = String(req.headers?.["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  if (!fwd) return true; // Fail-open if IP unavailable

  const vnDate = getVietnamDateKey();
  const pepper = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 16) || "gp_daily_salt";
  const bucketHash = crypto
    .createHash("sha256")
    .update(`${pepper}:${vnDate}:${fwd}`)
    .digest("hex")
    .slice(0, 20);
  const redisKey = `gp:v1:trial_ip:${vnDate}:${bucketHash}`;

  // Distributed Upstash Redis bucket (24h auto-TTL, never linked to user_id, never persisted in Postgres)
  const redisRes = await checkRedisRateLimit(redisKey, 1, 86400);
  if (redisRes !== null) {
    return Boolean(redisRes.allowed);
  }

  // In-memory fallback (ephemeral RAM only)
  const now = Date.now();
  const prev = localFallbackTrialIpSet.get(redisKey);
  if (prev && now < prev) return false;
  if (localFallbackTrialIpSet.size > 5000) localFallbackTrialIpSet.clear();
  localFallbackTrialIpSet.set(redisKey, now + 86400 * 1000);
  return true;
}

const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRecoverySegment(len = 4) {
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i += 1) {
    out += RECOVERY_ALPHABET[bytes[i] % RECOVERY_ALPHABET.length];
  }
  return out;
}

export function generateRecoveryCode() {
  return `GP-REC-${generateRecoverySegment(4)}-${generateRecoverySegment(4)}`;
}

export function hashRecoveryCode(code) {
  const pepper = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 16) || "gp_zero_pii_pepper";
  return crypto
    .createHash("sha256")
    .update(`${pepper}:${String(code || "").trim().toUpperCase()}`)
    .digest("hex");
}

/**
 * M10.4: Zero-PII Username-Only Registration API
 * - Rejects email (@) and phone number (9-11 digits) formats
 * - Maps username -> ${username}@local.grammarpro internally for Supabase Auth
 * - Generates a one-time Recovery Code (GP-REC-XXXX-XXXX) and stores only its SHA-256 hash
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "auth_register",
    maxRequests: 3,
    windowMs: 10 * 60 * 1000,
    correlationId,
  });
  if (!rate.allowed) return;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({
      success: false,
      code: "SERVICE_ROLE_UNAVAILABLE",
      error: "Hệ thống đăng ký tạm thời gián đoạn.",
      correlationId,
    });
  }

  try {
    const rawUsername = req.body?.username ?? "";
    const cleanPassword = String(req.body?.password || "");
    const trialAlreadyClaimedOnDevice = Boolean(req.body?.trialAlreadyClaimedOnDevice);

    const check = validateUsername(rawUsername);
    if (!check.valid) {
      return res.status(422).json({
        success: false,
        code: "INVALID_USERNAME",
        error: check.error,
        correlationId,
      });
    }

    if (cleanPassword.length < 6 || cleanPassword.length > 128) {
      return res.status(422).json({
        success: false,
        code: "INVALID_PASSWORD",
        error: "Mật khẩu phải có từ 6 đến 128 ký tự.",
        correlationId,
      });
    }

    const username = check.username;
    const internalEmail = toInternalAuthEmail(username);

    // Check username availability first
    const { data: existing } = await supabaseServer
      .from("profiles")
      .select("id")
      .ilike("username", username)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({
        success: false,
        code: "USERNAME_EXISTS",
        error: `Biệt danh "${username}" đã có người sử dụng. Vui lòng chọn biệt danh khác.`,
        correlationId,
      });
    }

    const recoveryCode = generateRecoveryCode();
    const recoveryCodeHash = hashRecoveryCode(recoveryCode);

    const { data, error } = await supabaseServer.auth.admin.createUser({
      email: internalEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        username,
        role: "FREE",
      },
    });

    if (error) {
      const msg = String(error.message || "");
      if (/already been registered|already exists|duplicate|email_exists/i.test(msg)) {
        return res.status(409).json({
          success: false,
          code: "USERNAME_EXISTS",
          error: `Biệt danh "${username}" đã được đăng ký trước đó. Vui lòng chuyển sang tab Đăng nhập!`,
          correlationId,
        });
      }
      return res.status(400).json({
        success: false,
        code: "REGISTER_FAILED",
        error: "Không thể tạo tài khoản lúc này. Vui lòng thử lại.",
        correlationId,
      });
    }

    if (data?.user?.id) {
      await supabaseServer
        .from("profiles")
        .upsert(
          {
            id: data.user.id,
            username,
            email: internalEmail,
            full_name: username,
            role: "FREE",
            status: "ACTIVE",
            is_vip: false,
            recovery_code_hash: recoveryCodeHash,
          },
          { onConflict: "id" }
        );

      // Zero-PII anti-multi-account trial farming (works even in Incognito/Private Browsing):
      // 1) Client browser localStorage flag OR 2) Ephemeral 24h Daily-Salt Redis IP bucket (1 trial / IP / 24h)
      const ipTrialAllowed = trialAlreadyClaimedOnDevice
        ? false
        : await consumeDailyTrialBucketForIp(req);
      const trialGranted = !trialAlreadyClaimedOnDevice && ipTrialAllowed;

      await supabaseServer
        .from("user_growth_preferences")
        .upsert(
          {
            user_id: data.user.id,
            active_trial_minutes_used: trialGranted ? 0 : 100,
            active_trial_minutes_cap: 100,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

      return res.status(200).json({
        success: true,
        autoConfirmed: true,
        username,
        recoveryCode,
        trialGranted,
        user: {
          id: data.user?.id,
          username,
          role: "FREE",
        },
        correlationId,
      });
    }

    return res.status(200).json({
      success: true,
      autoConfirmed: true,
      username,
      recoveryCode,
      trialGranted: false,
      user: {
        id: data.user?.id,
        username,
        role: "FREE",
      },
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/auth/register",
      err,
      publicMessage: "Lỗi hệ thống khi tạo tài khoản.",
    });
  }
}
