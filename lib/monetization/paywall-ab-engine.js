/**
 * Milestone 2.12.8, 2.12.9 & 2.12.11:
 * Contextual Smart Paywall Engine (6 Triggers + Frequency Capping),
 * Ethical Anti-Dark-Pattern Validator & Persistent A/B Testing (Z-Score Significance)
 */

export const PAYWALL_TRIGGER_KEYS = [
  "post_placement",
  "vip_feature_click",
  "milestone_100_q",
  "mastery_90",
  "mistake_overload",
  "post_daily_challenge",
];

export const TRIAL_MODEL_EXPERIMENT_KEY = "trial_model_v1";
export const TRIAL_MODEL_VARIANTS = ["time_7d_trial", "active_200m_trial"];

export const ACTIVE_TRIAL_DEFAULTS = {
  TOTAL_CAP_MINUTES: 200,
  GUEST_CAP_MINUTES: 45,
  TRIAL_DAILY_CAP_MINUTES: 60,
  FREE_DAILY_CAP_MINUTES: 20,
  AI_COACH_TRIAL_CAP_CALLS: 15,
};

/**
 * Returns YYYY-MM-DD in Asia/Ho_Chi_Minh (UTC+7) for consistent daily cap resets at 00:00 VN.
 */
export function getVietnamDateKey(now = new Date()) {
  const vnMs = now.getTime() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

/**
 * Milestone 5.6 + 5.7: Evaluates 200-Minute Active Trial state.
 * - SRS review, dictionary lookups, and static reading NEVER deduct trial minutes.
 * - Remaining trial minutes are preserved untouched when a user upgrades to VIP early.
 * - Enforces 60 mins/day cap during the 200-min trial & 15 AI Coach calls cap to protect LLM cost.
 */
export function evaluateActiveMinuteTrialState({
  activeMinutesUsed = 0,
  activeMinutesCap = ACTIVE_TRIAL_DEFAULTS.TOTAL_CAP_MINUTES,
  dailyMinutesUsed = 0,
  dailyCap = ACTIVE_TRIAL_DEFAULTS.TRIAL_DAILY_CAP_MINUTES,
  aiCallsUsed = 0,
  aiCallsCap = ACTIVE_TRIAL_DEFAULTS.AI_COACH_TRIAL_CAP_CALLS,
  isReviewOrDictionary = false,
  isAiFeature = false,
  hasVipAccess = false,
} = {}) {
  const cap = Math.max(0, Math.round(Number(activeMinutesCap ?? ACTIVE_TRIAL_DEFAULTS.TOTAL_CAP_MINUTES)));
  const used = Math.max(0, Math.round(Number(activeMinutesUsed || 0)));
  const remaining = Math.max(0, cap - used);

  const inTrialPhase = remaining > 0;
  const effectiveDailyCap = inTrialPhase
    ? Math.max(1, Math.round(Number(dailyCap ?? ACTIVE_TRIAL_DEFAULTS.TRIAL_DAILY_CAP_MINUTES)))
    : ACTIVE_TRIAL_DEFAULTS.FREE_DAILY_CAP_MINUTES;
  const dUsed = Math.max(0, Math.round(Number(dailyMinutesUsed || 0)));
  const dailyRemaining = Math.max(0, effectiveDailyCap - dUsed);

  const aCap = Math.max(0, Math.round(Number(aiCallsCap ?? ACTIVE_TRIAL_DEFAULTS.AI_COACH_TRIAL_CAP_CALLS)));
  const aUsed = Math.max(0, Math.round(Number(aiCallsUsed || 0)));
  const aiRemainingCalls = Math.max(0, aCap - aUsed);

  if (hasVipAccess) {
    return {
      phase: "PAID_VIP",
      canAccessFullFeatures: true,
      canUseAiCoach: true,
      shouldDeductMinutes: false,
      usedMinutes: used,
      capMinutes: cap,
      remainingMinutes: remaining,
      dailyUsedMinutes: dUsed,
      dailyCapMinutes: effectiveDailyCap,
      dailyRemainingMinutes: dailyRemaining,
      aiRemainingCalls,
      reason: "VIP_ACTIVE_MINUTES_PRESERVED",
    };
  }

  if (isReviewOrDictionary) {
    return {
      phase: inTrialPhase ? "ACTIVE_TRIAL_200M" : "FREE_TIER",
      canAccessFullFeatures: true,
      canUseAiCoach: false,
      shouldDeductMinutes: false,
      usedMinutes: used,
      capMinutes: cap,
      remainingMinutes: remaining,
      dailyUsedMinutes: dUsed,
      dailyCapMinutes: effectiveDailyCap,
      dailyRemainingMinutes: dailyRemaining,
      aiRemainingCalls,
      reason: "FREE_FOREVER_REVIEW_OR_DICTIONARY",
    };
  }

  if (isAiFeature) {
    const allowed = inTrialPhase && dailyRemaining > 0 && aiRemainingCalls > 0;
    return {
      phase: inTrialPhase ? "ACTIVE_TRIAL_200M" : "FREE_TIER",
      canAccessFullFeatures: allowed,
      canUseAiCoach: allowed,
      shouldDeductMinutes: allowed,
      usedMinutes: used,
      capMinutes: cap,
      remainingMinutes: remaining,
      dailyUsedMinutes: dUsed,
      dailyCapMinutes: effectiveDailyCap,
      dailyRemainingMinutes: dailyRemaining,
      aiRemainingCalls,
      reason: allowed
        ? "ACTIVE_TRIAL_AI_AVAILABLE"
        : aiRemainingCalls <= 0
        ? "ACTIVE_TRIAL_AI_CAP_REACHED"
        : "ACTIVE_TRIAL_EXHAUSTED",
    };
  }

  const canAccess = inTrialPhase && dailyRemaining > 0;
  return {
    phase: inTrialPhase ? "ACTIVE_TRIAL_200M" : "FREE_TIER",
    canAccessFullFeatures: canAccess,
    canUseAiCoach: canAccess && aiRemainingCalls > 0,
    shouldDeductMinutes: canAccess,
    usedMinutes: used,
    capMinutes: cap,
    remainingMinutes: remaining,
    dailyUsedMinutes: dUsed,
    dailyCapMinutes: effectiveDailyCap,
    dailyRemainingMinutes: dailyRemaining,
    aiRemainingCalls,
    reason: canAccess
      ? "ACTIVE_TRIAL_AVAILABLE"
      : inTrialPhase
      ? "DAILY_60M_CAP_REACHED"
      : "ACTIVE_TRIAL_EXHAUSTED",
  };
}

/**
 * Evaluates Anti-Spam Frequency Capping before showing a Contextual Smart Paywall.
 */
export function evaluateSmartPaywallEligibility({
  hasVipAccess = false,
  config = null,
  recentImpressions = [],
  isMidFreeExercise = false,
  now = new Date(),
} = {}) {
  if (hasVipAccess) {
    return { shouldShow: false, reason: "ALREADY_VIP" };
  }
  if (isMidFreeExercise) {
    return { shouldShow: false, reason: "NO_INTERRUPT_MID_FREE_EXERCISE" };
  }
  if (config && config.is_active === false) {
    return { shouldShow: false, reason: "TRIGGER_DISABLED_BY_ADMIN" };
  }

  const dailyCap = Number(config?.daily_cap ?? 2);
  const cooldownMinutes = Number(config?.cooldown_minutes ?? 60);

  const dayStartMs = now.getTime() - 24 * 60 * 60 * 1000;
  const shownLast24h = (recentImpressions || []).filter(
    (imp) => new Date(imp.created_at).getTime() >= dayStartMs && imp.action_taken === "shown"
  );
  if (shownLast24h.length >= dailyCap) {
    return { shouldShow: false, reason: "DAILY_FREQUENCY_CAP_REACHED" };
  }

  const lastDismissed = (recentImpressions || [])
    .filter((imp) => imp.action_taken === "dismissed")
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  if (lastDismissed) {
    const minsSince = (now.getTime() - new Date(lastDismissed.created_at).getTime()) / (60 * 1000);
    if (minsSince < cooldownMinutes) {
      return {
        shouldShow: false,
        reason: "DISMISS_COOLDOWN_ACTIVE",
        retryAfterMinutes: Math.ceil(cooldownMinutes - minsSince),
      };
    }
  }

  return { shouldShow: true, reason: "ELIGIBLE" };
}

/**
 * Deterministic Persistent A/B Variant Assignment (Hash(experimentKey + userId) % variants.length).
 */
export function assignDeterministicAbVariant(experimentKey = "paywall_copy_value_v1", userId = "guest", variants = ["control", "progress_anchored"]) {
  const list = Array.isArray(variants) && variants.length > 0 ? variants : ["control", "progress_anchored"];
  const seed = `${experimentKey}:${userId}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = Math.abs(hash) % list.length;
  return list[idx];
}

/**
 * Two-proportion Z-test comparing conversion rates between Variant A (control) & Variant B (treatment).
 */
export function computeAbSignificance({ nA = 0, convA = 0, nB = 0, convB = 0 } = {}) {
  if (nA <= 0 || nB <= 0) {
    return { zScore: 0, pApproxSignificant: false, rateA: 0, rateB: 0, liftPercent: 0 };
  }
  const rateA = convA / nA;
  const rateB = convB / nB;
  const pooled = (convA + convB) / (nA + nB);
  const se = Math.sqrt(Math.max(1e-9, pooled * (1 - pooled) * (1 / nA + 1 / nB)));
  const zScore = Math.round(((rateB - rateA) / se) * 100) / 100;
  const liftPercent = rateA > 0 ? Math.round(((rateB - rateA) / rateA) * 1000) / 10 : rateB > 0 ? 100 : 0;

  return {
    zScore,
    pApproxSignificant: Math.abs(zScore) >= 1.96 && nA >= 15 && nB >= 15,
    rateA: Math.round(rateA * 1000) / 10,
    rateB: Math.round(rateB * 1000) / 10,
    liftPercent,
  };
}

/**
 * Anti-Dark-Patterns Campaign Validator (FTC Compliance).
 */
export function validateEthicalCampaign(campaign = {}) {
  const text = `${campaign.title_vi || ""} ${campaign.description_vi || ""}`.toLowerCase();
  const forbiddenPatterns = ["mất streak", "xóa tiến độ", "auto reset", "fake countdown"];
  const violation = forbiddenPatterns.find((p) => text.includes(p));
  if (violation) {
    return { valid: false, reason: `ETHICAL_VIOLATION_DARK_PATTERN:${violation}` };
  }
  if (campaign.is_ethical_verified === false) {
    return { valid: false, reason: "NOT_ETHICALLY_VERIFIED" };
  }
  return { valid: true };
}
