import { checkApiRateLimit, getClientIp, sendSafeServerError, getCorrelationId } from '../../../../lib/api/security-guard';
import { getAdminClient } from '../../../../lib/supabase/server';
import { ACTIVE_TRIAL_DEFAULTS, getVietnamDateKey } from '../../../../lib/monetization/paywall-ab-engine';
import ToeicRepository from '../../../../lib/toeic/toeic-repository';
import { resolveServerUserRole, verifyAiTutorServerAccess } from '../../../../lib/toeic/subscription/server-gate';

const MAX_DAILY_BUCKETS = 3000;
const dailyAiTutorStore = globalThis.__toeicAiTutorDailyStore || new Map();
if (!globalThis.__toeicAiTutorDailyStore) {
  globalThis.__toeicAiTutorDailyStore = dailyAiTutorStore;
}

function getDailyAiTutorKey(req, userId) {
  const dateKey = getVietnamDateKey(new Date());
  const actorKey = userId && userId !== 'guest_user' ? `u:${userId}` : `ip:${getClientIp(req)}`;
  return `${dateKey}:${actorKey}`;
}

function getDailyAiTutorCount(bucketKey) {
  return Number(dailyAiTutorStore.get(bucketKey) || 0);
}

function incrementDailyAiTutorCount(bucketKey) {
  if (dailyAiTutorStore.size >= MAX_DAILY_BUCKETS && !dailyAiTutorStore.has(bucketKey)) {
    const oldestKey = dailyAiTutorStore.keys().next().value;
    if (oldestKey) dailyAiTutorStore.delete(oldestKey);
  }
  const next = getDailyAiTutorCount(bucketKey) + 1;
  dailyAiTutorStore.set(bucketKey, next);
  return next;
}

export default async function handler(req, res) {
  const correlationId = getCorrelationId(req);
  res.setHeader('x-correlation-id', correlationId);

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const rate = checkApiRateLimit(req, res, { windowMs: 60000, maxRequests: 40, tier: 'toeic_ai_tutor', correlationId });
  if (!rate.allowed) return;

  // Resolve actor first to count actual daily queries per userId (or Client IP for Guest)
  const resolvedActor = await resolveServerUserRole(req);
  const dailyKey = getDailyAiTutorKey(req, resolvedActor.userId);
  const currentDailyCount = getDailyAiTutorCount(dailyKey);

  // Server-side entitlement check for AI Tutor (Milestone E7.1 + 200m Trial)
  const authGate = await verifyAiTutorServerAccess(req, currentDailyCount);
  if (!authGate.allowed) {
    return res.status(403).json({
      success: false,
      code: authGate.error || 'ERR_AI_TUTOR_LIMIT_REACHED',
      error: authGate.message || authGate.reason || 'Bạn đã dùng hết lượt hỏi AI Gia Sư miễn phí hôm nay.',
      upgradeRequired: true,
      dailyUsed: currentDailyCount,
      dailyLimit: 3,
    });
  }

  try {
    const { questionId, selectedOption, userMessage = '' } = req.body || {};

    if (!questionId) {
      return res.status(422).json({ success: false, error: 'Thiếu questionId' });
    }

    const question = ToeicRepository.getQuestionById(questionId);
    if (!question) {
      return res.status(404).json({ success: false, error: `Không tìm thấy câu hỏi ${questionId}` });
    }

    const aiAnalysis = question.ai_analysis || {};
    const ragContext = aiAnalysis.ai_tutor_rag_context || '';
    const formula = aiAnalysis.micro_rule_formula_vi || '';
    const trap = aiAnalysis.common_trap_warning_vi || '';
    const optAnalysis = selectedOption && aiAnalysis.option_deep_analysis?.[selectedOption];

    // Generate grounded pedagogical response
    let replyMarkdown = `### Giải Thích Từ AI Gia Sư TOEIC\n\n`;
    replyMarkdown += `**Chủ điểm:** ${aiAnalysis.primary_topic_name_vi || question.primary_grammar_topic_id}\n\n`;

    if (formula) {
      replyMarkdown += `> **Công thức cốt lõi:**\n> \`${formula}\`\n\n`;
    }

    if (optAnalysis) {
      replyMarkdown += `**Phân tích phương án bạn chọn (${selectedOption}):**\n`;
      replyMarkdown += `- ${optAnalysis.ai_feedback_vi}\n`;
      if (optAnalysis.error_pattern_name_vi) {
        replyMarkdown += `- **Mẫu lỗi nhận thức:** *${optAnalysis.error_pattern_name_vi}*\n`;
      }
      replyMarkdown += `\n`;
    }

    if (trap) {
      replyMarkdown += `**Lưu ý bẫy thường gặp:** ${trap}\n\n`;
    }

    if (userMessage) {
      replyMarkdown += `**Về câu hỏi của bạn ("${userMessage.trim()}"):**\n`;
      if (ragContext) {
        replyMarkdown += `${ragContext}\n\n`;
      } else {
        replyMarkdown += `Đáp án đúng là **(${question.correct_answer})**. Hãy đối chiếu thành phần trước và sau chỗ trống để nhận diện chính xác chức năng ngữ pháp yêu cầu.\n\n`;
      }
    } else if (ragContext) {
      replyMarkdown += `**Bối cảnh ngữ pháp chuyên sâu:**\n${ragContext}\n\n`;
    }

    // Record usage: increment daily counter for Free/Guest; deduct AI Coach call for TRIAL_200M users
    const updatedDailyCount = incrementDailyAiTutorCount(dailyKey);
    if (authGate.isTrialVip && !authGate.hasPaidVipAccess && authGate.userId && authGate.userId !== 'guest_user') {
      try {
        const serverClient = getAdminClient(req);
        const now = new Date();
        const { data: existingPref } = await serverClient
          .from('user_growth_preferences')
          .select('active_trial_ai_calls_used, active_trial_ai_calls_cap')
          .eq('user_id', authGate.userId)
          .maybeSingle();

        const prevAiUsed = Number(existingPref?.active_trial_ai_calls_used || 0);
        const aiCap = Number(existingPref?.active_trial_ai_calls_cap ?? ACTIVE_TRIAL_DEFAULTS.AI_COACH_TRIAL_CAP_CALLS);
        await serverClient
          .from('user_growth_preferences')
          .upsert(
            {
              user_id: authGate.userId,
              active_trial_ai_calls_used: Math.min(aiCap, prevAiUsed + 1),
              active_trial_ai_calls_cap: aiCap,
              updated_at: now.toISOString(),
            },
            { onConflict: 'user_id' }
          );
      } catch (trialErr) {
        console.warn('[ai-tutor] Trial AI call deduction skipped:', trialErr?.message);
      }
    }

    return res.status(200).json({
      success: true,
      questionId,
      replyMarkdown,
      suggestedRule: formula,
      commonTrap: trap,
      dailyUsed: authGate.hasPaidVipAccess ? null : updatedDailyCount,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: '/api/toeic/ai-tutor/ask',
      err,
      publicMessage: 'Lỗi kết nối AI Gia Sư',
    });
  }
}
