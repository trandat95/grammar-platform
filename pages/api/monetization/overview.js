import { getAdminClient } from "../../../lib/supabase/server";
import { verifyServerSession } from "../../../lib/supabase/middleware";
import { resolveUserEntitlement } from "../../../lib/monetization/entitlement-engine";
import { attachCorrelationId, checkApiRateLimit, sendSafeServerError } from "../../../lib/api/security-guard";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function invalidateMonetizationCatalogCache() {
  // No-op in Zero-Pricing VIP Key mode
}

/**
 * Zero-Pricing VIP Entitlement Overview API
 * - Returns ONLY VIP entitlement status & expiry (no plans, no prices, no coupons, no payment transactions)
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  const rate = checkApiRateLimit(req, res, { keyPrefix: "monetization_overview", maxRequests: 60, correlationId });
  if (!rate.allowed) return;

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  try {
    const serverClient = getAdminClient(req);
    const authUser = req.headers?.authorization ? await verifyServerSession(req) : null;

    if (req.headers?.authorization && !authUser) {
      return res.status(401).json({ success: false, error: "Invalid or expired Bearer session token." });
    }

    if (authUser && req.query?.user_id && authUser.id !== req.query.user_id) {
      return res.status(403).json({ success: false, error: "Forbidden: Cross-user entitlement read denied." });
    }

    const requestedUserId = authUser?.id || null;
    res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");

    if (!requestedUserId || !UUID_REGEX.test(requestedUserId)) {
      return res.status(200).json({
        success: true,
        guestMode: true,
        entitlement: {
          effectiveRole: "FREE",
          hasVipAccess: false,
          vipExpiresAt: null,
          subscription: null,
          features: {},
        },
        plans: [],
        transactions: [],
      });
    }

    const [entitlement, { data: profileRow }] = await Promise.all([
      resolveUserEntitlement({ serverClient, userId: requestedUserId }),
      serverClient
        .from("profiles")
        .select("id, username, role, is_vip, vip_expires_at, status")
        .eq("id", requestedUserId)
        .maybeSingle(),
    ]);

    const nowMs = Date.now();
    const profileVipActive =
      Boolean(profileRow?.is_vip) &&
      (!profileRow?.vip_expires_at || new Date(profileRow.vip_expires_at).getTime() > nowMs);
    const isAdmin = String(profileRow?.role || "").toUpperCase() === "ADMIN";
    const hasPaidVip = Boolean(entitlement?.hasPaidVipAccess || profileVipActive || isAdmin);
    const isTrialVip = !hasPaidVip && Boolean(entitlement?.isTrialVip);
    const hasVipAccess = Boolean(hasPaidVip || isTrialVip);
    const effectiveRole = isAdmin
      ? "ADMIN"
      : hasPaidVip
      ? "VIP"
      : isTrialVip
      ? entitlement?.effectiveRole || "TRIAL_200M"
      : "FREE";

    return res.status(200).json({
      success: true,
      guestMode: false,
      entitlement: {
        ...entitlement,
        effectiveRole,
        hasVipAccess,
        hasPaidVipAccess: hasPaidVip,
        isTrialVip,
        vipExpiresAt: profileRow?.vip_expires_at || entitlement?.subscription?.current_period_end || null,
      },
      plans: [],
      transactions: [],
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/monetization/overview",
      err,
      publicMessage: "Không thể tải trạng thái VIP lúc này.",
    });
  }
}
