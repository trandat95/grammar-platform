import { getAdminClient } from "../../../lib/supabase/server";
import { verifyServerSession } from "../../../lib/supabase/middleware";
import { resolveUserEntitlement } from "../../../lib/monetization/entitlement-engine";
import {
  ACTIVE_TRIAL_DEFAULTS,
  evaluateActiveMinuteTrialState,
  getVietnamDateKey,
} from "../../../lib/monetization/paywall-ab-engine";
import { attachCorrelationId, checkApiRateLimit, sendSafeServerError } from "../../../lib/api/security-guard";

const MIN_TICK_INTERVAL_MS = 45 * 1000; // Anti-spam: ignore ticks faster than 45 seconds apart

/**
 * Milestone 5.7: Server-Authoritative 200-Minute Active Trial Status & Ticker API
 * - GET : Returns current active-trial status for authenticated user (or guest 45m policy)
 * - POST: Deducts 1 active study minute (or 1 AI Coach call) with server-side 45s cooldown
 *         - NEVER deducts for paid VIP/ADMIN (preserves remaining trial minutes!)
 *         - NEVER deducts for FSRS review, dictionary lookup, or static grammar reading
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method Not Allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "active_minutes",
    maxRequests: 30,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const authUser = req.headers?.authorization ? await verifyServerSession(req) : null;

    if (!authUser?.id) {
      return res.status(200).json({
        authenticated: false,
        guestCapMinutes: ACTIVE_TRIAL_DEFAULTS.GUEST_CAP_MINUTES,
        totalCapMinutes: ACTIVE_TRIAL_DEFAULTS.TOTAL_CAP_MINUTES,
        dailyCapMinutes: ACTIVE_TRIAL_DEFAULTS.TRIAL_DAILY_CAP_MINUTES,
        aiCoachCapCalls: ACTIVE_TRIAL_DEFAULTS.AI_COACH_TRIAL_CAP_CALLS,
      });
    }

    const serverClient = getAdminClient(req);
    const now = new Date();
    const todayVn = getVietnamDateKey(now);

    if (req.method === "GET") {
      const ent = await resolveUserEntitlement({ serverClient, userId: authUser.id, now });
      return res.status(200).json({
        authenticated: true,
        effectiveRole: ent.effectiveRole,
        hasPaidVipAccess: Boolean(ent.hasPaidVipAccess || ent.effectiveRole === "ADMIN"),
        isTrialVip: Boolean(ent.isTrialVip),
        activeTrial: ent.activeTrial || null,
      });
    }

    // POST: server-authoritative tick
    const activityType = String(req.body?.activityType || "active_study").toLowerCase();
    const isReviewOrDictionary = activityType === "review" || activityType === "dictionary";
    const isAiCoach = activityType === "ai_coach";

    const ent = await resolveUserEntitlement({ serverClient, userId: authUser.id, now });
    const hasPaidVip = Boolean(ent.hasPaidVipAccess || ent.effectiveRole === "ADMIN");

    // Paid VIP / ADMIN or free-forever activities NEVER deduct minutes
    if (hasPaidVip || isReviewOrDictionary) {
      return res.status(200).json({
        ok: true,
        deducted: false,
        reason: hasPaidVip ? "VIP_ACTIVE_MINUTES_PRESERVED" : "FREE_FOREVER_REVIEW_OR_DICTIONARY",
        effectiveRole: ent.effectiveRole,
        activeTrial: ent.activeTrial || null,
      });
    }

    // Load or initialize user_growth_preferences row
    const { data: existing } = await serverClient
      .from("user_growth_preferences")
      .select("*")
      .eq("user_id", authUser.id)
      .maybeSingle();

    const prevUsed = Number(existing?.active_trial_minutes_used || 0);
    const cap = Math.min(
      Number(existing?.active_trial_minutes_cap ?? ACTIVE_TRIAL_DEFAULTS.TOTAL_CAP_MINUTES),
      ACTIVE_TRIAL_DEFAULTS.TOTAL_CAP_MINUTES
    );
    const prevDailyUsed =
      existing?.active_trial_daily_date === todayVn
        ? Number(existing?.active_trial_daily_minutes_used || 0)
        : 0;
    const dailyCap = Math.min(
      Number(existing?.active_trial_daily_cap ?? ACTIVE_TRIAL_DEFAULTS.TRIAL_DAILY_CAP_MINUTES),
      ACTIVE_TRIAL_DEFAULTS.TRIAL_DAILY_CAP_MINUTES
    );
    const prevAiUsed = Number(existing?.active_trial_ai_calls_used || 0);
    const aiCap = Number(existing?.active_trial_ai_calls_cap ?? ACTIVE_TRIAL_DEFAULTS.AI_COACH_TRIAL_CAP_CALLS);

    // Server-side 45s cooldown guard against rapid client tick spam
    if (!isAiCoach && existing?.last_active_tick_at) {
      const elapsedMs = now.getTime() - new Date(existing.last_active_tick_at).getTime();
      if (elapsedMs < MIN_TICK_INTERVAL_MS) {
        const state = evaluateActiveMinuteTrialState({
          activeMinutesUsed: prevUsed,
          activeMinutesCap: cap,
          dailyMinutesUsed: prevDailyUsed,
          dailyCap,
          aiCallsUsed: prevAiUsed,
          aiCallsCap: aiCap,
        });
        return res.status(200).json({
          ok: true,
          deducted: false,
          reason: "TICK_COOLDOWN_SKIPPED",
          effectiveRole: state.canAccessFullFeatures ? "TRIAL_200M" : "FREE",
          activeTrial: state,
        });
      }
    }

    // If today's 30m cap or total 100m cap is already reached, do not drain remaining total trial minutes further
    const alreadyCappedToday = !isAiCoach && (prevDailyUsed >= dailyCap || prevUsed >= cap);
    if (alreadyCappedToday) {
      const cappedState = evaluateActiveMinuteTrialState({
        activeMinutesUsed: prevUsed,
        activeMinutesCap: cap,
        dailyMinutesUsed: prevDailyUsed,
        dailyCap,
        aiCallsUsed: prevAiUsed,
        aiCallsCap: aiCap,
      });
      return res.status(200).json({
        ok: true,
        deducted: false,
        reason: prevUsed >= cap ? "ACTIVE_TRIAL_EXHAUSTED" : "DAILY_30M_CAP_REACHED",
        effectiveRole: "FREE",
        activeTrial: cappedState,
      });
    }

    const nextUsed = isAiCoach ? prevUsed : Math.min(cap, prevUsed + 1);
    const nextDailyUsed = isAiCoach ? prevDailyUsed : Math.min(dailyCap, prevDailyUsed + 1);
    const nextAiUsed = isAiCoach ? Math.min(aiCap, prevAiUsed + 1) : prevAiUsed;

    const upsertRow = {
      user_id: authUser.id,
      active_trial_minutes_used: nextUsed,
      active_trial_minutes_cap: cap,
      active_trial_daily_minutes_used: nextDailyUsed,
      active_trial_daily_date: todayVn,
      active_trial_daily_cap: dailyCap,
      active_trial_ai_calls_used: nextAiUsed,
      active_trial_ai_calls_cap: aiCap,
      last_active_tick_at: isAiCoach ? existing?.last_active_tick_at || null : now.toISOString(),
      updated_at: now.toISOString(),
    };

    const { error: upsertErr } = await serverClient
      .from("user_growth_preferences")
      .upsert(upsertRow, { onConflict: "user_id" });

    if (upsertErr) {
      return sendSafeServerError(res, { correlationId, route: "/api/monetization/active-minutes", err: upsertErr });
    }

    const nextState = evaluateActiveMinuteTrialState({
      activeMinutesUsed: nextUsed,
      activeMinutesCap: cap,
      dailyMinutesUsed: nextDailyUsed,
      dailyCap,
      aiCallsUsed: nextAiUsed,
      aiCallsCap: aiCap,
    });

    return res.status(200).json({
      ok: true,
      deducted: true,
      effectiveRole: nextState.canAccessFullFeatures ? "TRIAL_200M" : "FREE",
      activeTrial: nextState,
    });
  } catch (err) {
    return sendSafeServerError(res, { correlationId, route: "/api/monetization/active-minutes", err });
  }
}
