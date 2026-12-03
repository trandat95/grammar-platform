import { checkApiRateLimit, sendSafeServerError, getCorrelationId } from '../../../../lib/api/security-guard';
import { verifyServerSession } from '../../../../lib/supabase/middleware';
import { getAdminClient } from '../../../../lib/supabase/server';
import { generateOrUpdateUserRoadmap } from '../../../../lib/ai-engine/roadmap-generator';
import ToeicRepository from '../../../../lib/toeic/toeic-repository';

export default async function handler(req, res) {
  const correlationId = getCorrelationId(req);
  res.setHeader('x-correlation-id', correlationId);
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const rate = checkApiRateLimit(req, res, { windowMs: 60000, maxRequests: 60, tier: 'toeic_roadmap_get', correlationId });
  if (!rate.allowed) return;

  try {
    const requestedUserId = String(req.query?.userId || '').trim();
    const taxonomy = ToeicRepository.getTaxonomy();

    const authUser = req.headers?.authorization ? await verifyServerSession(req) : null;

    // Guest visitor: return static default roadmap template without touching DB
    if (!authUser) {
      const defaultMasteryList = taxonomy.map(t => ({
        grammar_topic_id: t.id,
        topic_name_vi: t.name_vi,
        mastery_score: 50.0,
        focus_priority_index: (t.weight_in_toeic || 1) * 10,
      }));
      const milestones = generateOrUpdateUserRoadmap(
        { id: 'guest_user', predicted_toeic_score: 450 },
        defaultMasteryList
      );
      const topFocusTopics = [...defaultMasteryList]
        .sort((a, b) => b.focus_priority_index - a.focus_priority_index)
        .slice(0, 3);

      return res.status(200).json({
        success: true,
        guestMode: true,
        userSummary: {
          userId: 'guest_user',
          predictedScore: 450,
          targetScore: 650,
          streakDays: 0,
          dailyGoalQuestions: 30,
        },
        milestones,
        topFocusTopics,
        srsDueCount: 0,
      });
    }

    const serverClient = getAdminClient(req);

    // Authenticated user: enforce strict ownership (can only read own roadmap unless ADMIN)
    const isSelfAlias = !requestedUserId || requestedUserId === 'me' || requestedUserId === 'guest' || requestedUserId === 'guest_user';
    const targetUserId = isSelfAlias ? authUser.id : requestedUserId;

    if (targetUserId !== authUser.id) {
      const { data: callerProfile } = await serverClient
        .from('profiles')
        .select('role, status')
        .eq('id', authUser.id)
        .maybeSingle();

      if (callerProfile?.role !== 'ADMIN' || callerProfile?.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: Không có quyền truy cập lộ trình của người dùng khác.',
          correlationId,
        });
      }
    }

    const nowIso = new Date().toISOString();
    const [masteryRes, attemptsRes, trackerRes, srsDueRes] = await Promise.all([
      serverClient
        .from('user_topic_mastery')
        .select('topic_id, mastery_score, accuracy, total_attempts')
        .eq('user_id', targetUserId),
      serverClient
        .from('exam_attempts')
        .select('est_reading_score, correct_count, total_questions, created_at')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })
        .limit(5),
      serverClient
        .from('user_learning_trackers')
        .select('streak, xp')
        .eq('user_id', targetUserId)
        .maybeSingle(),
      serverClient
        .from('user_toeic_flashcards')
        .select('flashcard_id', { count: 'exact', head: true })
        .eq('user_id', targetUserId)
        .lte('next_review_at', nowIso),
    ]);

    const masteryByTopic = new Map((masteryRes.data || []).map(r => [r.topic_id, r]));
    const hydratedMasteryList = taxonomy.map(t => {
      const row = masteryByTopic.get(t.id);
      const score = row ? Number(row.mastery_score ?? 50) : 50.0;
      const weight = Number(t.weight_in_toeic || 1);
      // Higher priority for weaker mastery topics with higher TOEIC exam weight
      const fpi = Math.round(((100 - Math.min(100, Math.max(0, score))) / 100) * weight * 20 * 10) / 10;
      return {
        grammar_topic_id: t.id,
        topic_name_vi: t.name_vi,
        mastery_score: score,
        attempts: Number(row?.total_attempts || 0),
        focus_priority_index: row ? fpi : weight * 10,
      };
    });

    // Compute predicted TOEIC score from latest real exam attempt or average topic mastery
    const latestAttempt = (attemptsRes.data || [])[0] || null;
    let predictedScore = 450;
    if (latestAttempt?.est_reading_score && Number(latestAttempt.est_reading_score) > 0) {
      // Scale Reading score (0-495) to full TOEIC band (10-990) safely
      predictedScore = Math.max(250, Math.min(990, Math.round(Number(latestAttempt.est_reading_score) * 2)));
    } else if ((masteryRes.data || []).length > 0) {
      const avgMastery =
        masteryRes.data.reduce((sum, r) => sum + Number(r.mastery_score || 0), 0) / masteryRes.data.length;
      predictedScore = Math.max(250, Math.min(950, Math.round(250 + (avgMastery / 100) * 650)));
    }

    const targetScore = Math.min(990, Math.max(650, Math.ceil((predictedScore + 150) / 50) * 50));
    const streakDays = Number(trackerRes.data?.streak || 0);
    const srsDueCount = Number(srsDueRes.count || 0);

    const milestones = generateOrUpdateUserRoadmap(
      { id: targetUserId, predicted_toeic_score: predictedScore },
      hydratedMasteryList
    );

    const topFocusTopics = [...hydratedMasteryList]
      .sort((a, b) => b.focus_priority_index - a.focus_priority_index)
      .slice(0, 3);

    return res.status(200).json({
      success: true,
      guestMode: false,
      userSummary: {
        userId: targetUserId,
        predictedScore,
        targetScore,
        streakDays,
        dailyGoalQuestions: 30,
      },
      milestones,
      topFocusTopics,
      srsDueCount,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: '/api/toeic/roadmap/[userId]',
      err,
      publicMessage: 'Lỗi lấy lộ trình cá nhân hóa',
    });
  }
}
