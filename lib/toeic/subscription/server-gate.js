/**
 * Milestone E7.1: Authoritative Server-Side Gate Middleware
 * Verifies Supabase session / user role on API routes before returning VIP assets.
 * Rejects Free users attempting to bypass frontend paywalls with HTTP 403.
 */

import { getMilestoneAccess } from './toeic-entitlement';
import { supabaseServer } from '../../supabase/server';
import { resolveUserEntitlement } from '../../monetization/entitlement-engine';

/**
 * Resolves user role and entitlement (VIP, ADMIN, TRIAL_200M, FREE) from Authorization bearer using Supabase Auth.
 */
export async function resolveServerUserRole(req) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const { data: { user }, error } = await supabaseServer.auth.getUser(token);
      if (!error && user) {
        // Verify account is ACTIVE before resolving unified entitlement
        const { data: profile } = await supabaseServer
          .from('profiles')
          .select('role, status')
          .eq('id', user.id)
          .maybeSingle();

        if (profile?.status === 'ACTIVE') {
          const ent = await resolveUserEntitlement({ serverClient: supabaseServer, userId: user.id });
          return {
            userId: user.id,
            role: ent.effectiveRole || 'FREE',
            isVip: Boolean(ent.hasVipAccess),
            hasPaidVipAccess: Boolean(ent.hasPaidVipAccess || ent.effectiveRole === 'ADMIN'),
            isTrialVip: Boolean(ent.isTrialVip),
            activeTrial: ent.activeTrial || null,
          };
        }
      }
    }
  } catch (err) {
    console.warn('[server-gate] Token resolution fallback to guest/free:', err.message);
  }

  // Unauthenticated / invalid token strictly defaults to FREE (zero trust on client headers)
  return {
    userId: 'guest_user',
    role: 'FREE',
    isVip: false,
    hasPaidVipAccess: false,
    isTrialVip: false,
    activeTrial: null,
  };
}

/**
 * Guards full mock tests & test parts (E7.1 / E7.2).
 * ETS2024 Test 01 & 02 are free for all learners.
 * Tests 03-10 and ETS2026 require active VIP status.
 */
export async function verifyTestServerAccess(req, series, testNum) {
  const { role, isVip, userId } = await resolveServerUserRole(req);
  const s = String(series || 'ETS2024').toUpperCase();
  const tNum = parseInt(testNum, 10) || 1;
    const isFreeTest =
    (s === 'ETS2024' && tNum <= 2) ||
    (s === 'HACKER_2' && tNum === 1) ||
    (s === 'HACKER_3' && tNum === 1);

  if (isVip || isFreeTest) {
    return { allowed: true, role, isVip, userId, isFreeTest };
  }

  const SERIES_LABELS = {
    ETS2024: 'TOEIC New Format 2026 (Bộ 01)',
    ETS2026: 'TOEIC New Format 2026 (Bộ 02)',
    HACKER_2: 'New TOEIC 2027 (Bộ 01 · Nâng cao 750+)',
    HACKER_3: 'New TOEIC 2027 (Bộ 02 · Chinh phục 850+)',
  };
  const labelSeries = SERIES_LABELS[s] || 'New TOEIC 2027';

  return {
    allowed: false,
    statusCode: 403,
    error: 'VIP_UPGRADE_REQUIRED',
    message: `Đề thi ${labelSeries} Test ${String(tNum).padStart(2, '0')} thuộc gói VIP. Nâng cấp VIP để mở khóa trọn bộ 40 đề thi (TOEIC 2026 & New TOEIC 2027)!`,
    isVip,
    userId,
    isFreeTest
  };
}

/**
 * Guards dictation studio tracks (ETS2026 Test 01 is free, Tests 02-10 require VIP).
 */
export async function verifyDictationServerAccess(req, series, testNum) {
  const { role, isVip, userId } = await resolveServerUserRole(req);
  const s = String(series || 'ETS2026').toUpperCase();
  const tNum = parseInt(testNum, 10) || 1;
    const isFreeTest =
    (s === 'ETS2026' && tNum === 1) ||
    (s === 'ETS2024' && tNum <= 2) ||
    (s === 'HACKER_2' && tNum === 1) ||
    (s === 'HACKER_3' && tNum === 1);

  if (isVip || isFreeTest) {
    return { allowed: true, role, isVip, userId, isFreeTest };
  }

  const DICT_LABELS = {
    ETS2024: 'TOEIC New Format 2026 · Bộ 01',
    ETS2026: 'TOEIC New Format 2026 · Bộ 02',
    HACKER_2: 'New TOEIC 2027 · Bộ 01',
    HACKER_3: 'New TOEIC 2027 · Bộ 02',
  };
  const labelSeries = DICT_LABELS[s] || 'New TOEIC 2027';

  return {
    allowed: false,
    statusCode: 403,
    error: 'VIP_UPGRADE_REQUIRED',
    message: `Bộ đề luyện nghe chép chính tả ${labelSeries} Test ${String(tNum).padStart(2, '0')} thuộc gói VIP. Nâng cấp VIP để mở khóa trọn bộ 1.620+ tracks!`,
    isVip,
    userId,
    isFreeTest
  };
}

/**
 * Guards milestone drill & boss gate endpoints.
 */
export async function verifyMilestoneServerAccess(req, milestoneId) {
  const { role, isVip, userId } = await resolveServerUserRole(req);

  if (isVip) {
    return { allowed: true, role, isVip, userId };
  }

  const access = getMilestoneAccess(milestoneId, role);
  if (!access.canAccess) {
    return {
      allowed: false,
      statusCode: 403,
      error: 'UPGRADE_REQUIRED',
      message: `Trạm ${milestoneId} thuộc phân hệ VIP. Vui lòng nâng cấp gói để tiếp tục lộ trình!`,
      isVip,
      userId
    };
  }

  return { allowed: true, role, isVip, userId };
}

/**
 * Guards AI Tutor queries.
 * - Paid VIP / ADMIN: unlimited
 * - TRIAL_200M: allowed while activeTrial.canUseAiCoach is true
 * - FREE / Guest: strictly capped at 3 queries/day
 */
export async function verifyAiTutorServerAccess(req, dailyCount = 0) {
  const { role, isVip, hasPaidVipAccess, isTrialVip, activeTrial, userId } = await resolveServerUserRole(req);

  if (hasPaidVipAccess) {
    return { allowed: true, role, isVip: true, hasPaidVipAccess: true, isTrialVip: false, userId };
  }

  if (isTrialVip) {
    if (activeTrial && activeTrial.canUseAiCoach === false) {
      const msg = 'Bạn đã sử dụng hết lượt AI Gia Sư trong gói 200 phút trải nghiệm VIP. Nâng cấp VIP để hỏi đáp không giới hạn!';
      return {
        allowed: false,
        statusCode: 403,
        error: 'AI_TUTOR_TRIAL_CAP_EXCEEDED',
        message: msg,
        reason: msg,
        isVip: false,
        hasPaidVipAccess: false,
        isTrialVip: true,
        userId
      };
    }
    return { allowed: true, role, isVip: true, hasPaidVipAccess: false, isTrialVip: true, activeTrial, userId };
  }

  if (dailyCount >= 3) {
    const msg = 'Bạn đã sử dụng hết 3 câu hỏi AI Gia Sư miễn phí trong ngày. Nâng cấp VIP để hỏi đáp không giới hạn!';
    return {
      allowed: false,
      statusCode: 403,
      error: 'AI_TUTOR_QUOTA_EXCEEDED',
      message: msg,
      reason: msg,
      isVip: false,
      hasPaidVipAccess: false,
      isTrialVip: false,
      userId
    };
  }

  return { allowed: true, role, isVip, hasPaidVipAccess: false, isTrialVip: false, userId };
}
