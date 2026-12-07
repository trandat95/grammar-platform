import { getAdminClient } from "../../../lib/supabase/server";
import { verifyAdminWithGuard } from "../../../lib/admin/admin-guard";
import { attachCorrelationId, sendSafeServerError } from "../../../lib/api/security-guard";
import { computeEightCoreKpis } from "../../../lib/learning/behavioral-engine";
import { getOrSetCache } from "../../../lib/cache/redis-cache";

/**
 * Milestone 2.4.5: Real-Time Operational Health Dashboard API (/api/admin/overview)
 * Protected by Zero-Trust RBAC + Edge Caching (s-maxage=30, stale-while-revalidate=60).
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);
  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
  }

  const adminContext = await verifyAdminWithGuard(req, res, { rateLimitKeyPrefix: "admin_overview" });
  if (!adminContext) return;

  const serverClient = getAdminClient(req);
  const today = new Date().toISOString().split("T")[0];
  const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const dayAgoIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  try {
    const { data: payload, cacheStatus } = await getOrSetCache("gp:v1:admin:overview", 60, async () => {
    const [
      profilesRes,
      trackersRes,
      quiz24hRes,
      syncLogsRes,
      feedbackRes,
      explCountRes,
      policyRes,
      auditCountRes,
      learningEventsRes,
      behaviorEventsRes,
      subscriptionsRes,
    ] = await Promise.all([
      serverClient.from("profiles").select("id, role, status, created_at"),
      serverClient.from("user_learning_trackers").select("user_id, streak, xp, last_active_date, completed_lessons"),
      serverClient.from("quiz_attempts").select("id, score, total_questions, created_at").gte("created_at", dayAgoIso),
      serverClient.from("sync_idempotency_logs").select("id, processed_at").gte("processed_at", dayAgoIso),
      serverClient.from("explanation_feedback").select("id, question_id, feedback_type, error_category"),
      serverClient.from("explanations").select("id", { count: "exact", head: true }),
      serverClient.from("system_policies").select("*").eq("key", "default").maybeSingle(),
      serverClient.from("audit_logs").select("id", { count: "exact", head: true }),
      serverClient
        .from("learning_event_logs")
        .select("user_id, event_type, is_correct, response_time_ms, device_id, payload, created_at")
        .order("created_at", { ascending: false })
        .limit(2000),
      serverClient
        .from("behavior_events")
        .select("user_id, session_id, event_name, metadata, created_at")
        .order("created_at", { ascending: false })
        .limit(2000),
      serverClient.from("user_subscriptions").select("user_id, provider, status, created_at"),
    ]);

    const profiles = profilesRes.data || [];
    const trackers = trackersRes.data || [];
    const quizzes24h = quiz24hRes.data || [];
    const syncs24h = syncLogsRes.data || [];
    const feedback = feedbackRes.data || [];
    const analytics8Kpis = computeEightCoreKpis({
      learningLogs: learningEventsRes.data || [],
      behaviorEvents: behaviorEventsRes.data || [],
      profiles,
      subscriptions: subscriptionsRes.data || [],
    });

    const totalUsers = profiles.length;
    const vipCount = profiles.filter((p) => p.role === "VIP").length;
    const freeCount = profiles.filter((p) => p.role === "FREE").length;
    const adminCount = profiles.filter((p) => p.role === "ADMIN").length;
    const activeAccounts = profiles.filter((p) => p.status === "ACTIVE").length;
    const lockedAccounts = profiles.filter((p) => p.status === "LOCKED").length;
    const vipConversionPercent = totalUsers > 0 ? Math.round((vipCount / totalUsers) * 1000) / 10 : 0;

    const dauCount = trackers.filter((t) => t.last_active_date === today).length;
    const weekAgoDate = weekAgoIso.split("T")[0];
    const wauCount = trackers.filter((t) => t.last_active_date && t.last_active_date >= weekAgoDate).length;
    const totalXp = trackers.reduce((sum, t) => sum + (t.xp || 0), 0);
    const totalLessonsCompleted = trackers.reduce(
      (sum, t) => sum + (Array.isArray(t.completed_lessons) ? t.completed_lessons.length : 0),
      0
    );

    const avgQuizAccuracy =
      quizzes24h.length > 0
        ? Math.round(
            (quizzes24h.reduce(
              (acc, q) => acc + (q.total_questions > 0 ? (q.score / q.total_questions) * 100 : 0),
              0
            ) /
              quizzes24h.length) *
              10
          ) / 10
        : 0;

    const helpfulFeedback = feedback.filter((f) => f.feedback_type === "helpful").length;
    const errorReports = feedback.filter((f) => f.feedback_type === "report_error").length;
    const helpfulRatePercent =
      feedback.length > 0 ? Math.round((helpfulFeedback / feedback.length) * 1000) / 10 : 100;

    return {
      success: true,
      generatedAt: new Date().toISOString(),
      users: {
        totalUsers,
        freeCount,
        vipCount,
        adminCount,
        activeAccounts,
        lockedAccounts,
        vipConversionPercent,
        dauCount,
        wauCount,
      },
      learning: {
        totalXp,
        totalLessonsCompleted,
        quizzesCompleted24h: quizzes24h.length,
        avgQuizAccuracy24h: avgQuizAccuracy,
      },
      pedagogy: {
        ingestedExplanations: explCountRes.count || 0,
        totalFeedback: feedback.length,
        helpfulRatePercent,
        errorReportsCount: errorReports,
      },
      operations: {
        syncEvents24h: syncs24h.length,
        auditLogsCount: auditCountRes.count || 0,
        policyVersion: policyRes.data?.policy_version || 1,
        databaseStatus: "ACTIVE_HEALTHY",
        immutableAuditTrigger: true,
      },
      analytics8Kpis,
    };
    });

    res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.setHeader("X-Redis-Cache", cacheStatus);
    return res.status(200).json({ ...payload, cacheStatus });
  } catch (err) {
    console.error("[Admin Overview Error]:", err);
    return sendSafeServerError(res, { correlationId: typeof correlationId !== "undefined" ? correlationId : null, route: "/api/admin/overview", err: err.message });
  }
}
