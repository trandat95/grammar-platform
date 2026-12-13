/**
 * Phase 3 — Autonomous Turso Feedback Loop (Stage Auto-Upgrade + Content Pruning + Power Pages)
 * - Reads real 30-day organic search sessions from Turso Traffic DB.
 * - Automatically upgrades `seo_agent_config.domain_stage` (1 -> 2 -> 3 -> 4) & pacing quotas when thresholds are reached.
 * - Identifies Top 10 Power Pages (Internal Link Juice sources) & >90-day 0-click Pruning Candidates.
 */

import { isTursoConfigured, getTursoClient } from "../db/turso-client.js";
import { getStagePacingLimits } from "./guardrails-engine.js";

export function computeRecommendedStage(organic30d) {
  const count = Number(organic30d || 0);
  if (count >= 15000) return 4;
  if (count >= 3000) return 3;
  if (count >= 500) return 2;
  return 1;
}

export async function runTursoFeedbackLoop({ serverClient }) {
  const result = {
    ok: true,
    tursoAvailable: false,
    organic30d: 0,
    currentStage: 1,
    recommendedStage: 1,
    stageUpgraded: false,
    powerPages: [],
    pruningCandidates: [],
    summaryVi: "",
  };

  const { data: cfg } = await serverClient
    .from("seo_agent_config")
    .select("domain_stage, max_pillars_per_week, max_vocab_releases_per_week, mode")
    .eq("id", "default")
    .maybeSingle();

  result.currentStage = Number(cfg?.domain_stage || 1);

  if (!isTursoConfigured()) {
    result.summaryVi = "Turso chưa cấu hình — giữ nguyên Stage hiện tại.";
    return result;
  }

  result.tursoAvailable = true;
  const turso = getTursoClient();
  const since30d = new Date(Date.now() - 30 * 86400000).toISOString();

  // 1. Count 30-day organic search sessions
  const orgRes = await turso.execute({
    sql: `SELECT COUNT(*) AS cnt FROM traffic_events
          WHERE created_at >= ?
            AND (LOWER(COALESCE(referrer,'')) LIKE '%google.%'
              OR LOWER(COALESCE(referrer,'')) LIKE '%bing.%'
              OR LOWER(COALESCE(referrer,'')) LIKE '%coccoc.%'
              OR LOWER(COALESCE(referrer,'')) LIKE '%duckduckgo.%')`,
    args: [since30d],
  });
  result.organic30d = Number(orgRes.rows?.[0]?.cnt || 0);
  result.recommendedStage = computeRecommendedStage(result.organic30d);

  // 2. Auto-upgrade stage if organic30d grew into a higher stage
  if (result.recommendedStage > result.currentStage) {
    const nextLimits = getStagePacingLimits(result.recommendedStage);
    await serverClient
      .from("seo_agent_config")
      .update({
        domain_stage: result.recommendedStage,
        max_pillars_per_week: nextLimits.maxPillarsPerWeek,
        max_vocab_releases_per_week: nextLimits.maxVocabPerWeek,
        max_thpt_releases_per_week: nextLimits.maxThptExamsPerWeek,
        updated_at: new Date().toISOString(),
      })
      .eq("id", "default");
    result.stageUpgraded = true;

    await serverClient.from("seo_lessons_learned").insert({
      category: "stage_upgrade",
      lesson_vi: `Organic 30 ngày đạt ${result.organic30d} lượt → Tự động nâng Domain Stage từ ${result.currentStage} lên ${result.recommendedStage} (${nextLimits.label}).`,
      evidence_json: { organic30d: result.organic30d, prevStage: result.currentStage, nextStage: result.recommendedStage },
    });
  }

  // 3. Identify Top 10 Power Pages (Internal Link Juice sources)
  const powerRes = await turso.execute({
    sql: `SELECT path, COUNT(*) AS visits
          FROM traffic_events
          WHERE created_at >= ? AND path IS NOT NULL AND path NOT LIKE '/admin%' AND path NOT LIKE '/api%'
          GROUP BY path
          ORDER BY visits DESC
          LIMIT 10`,
    args: [since30d],
  });
  result.powerPages = (powerRes.rows || []).map((r) => ({
    path: String(r.path || "/"),
    visits: Number(r.visits || 0),
  }));

  // 4. Quarterly Content Pruning Check (> 90 days published & 0 organic hits in 30d)
  const cutoff90d = new Date(Date.now() - 90 * 86400000).toISOString();
  const { data: oldUrls } = await serverClient
    .from("seo_url_registry")
    .select("path, cluster, published_at, quality_score")
    .eq("status", "published")
    .lte("published_at", cutoff90d)
    .limit(50);

  if (Array.isArray(oldUrls) && oldUrls.length > 0) {
    const activeOrganicPathsRes = await turso.execute({
      sql: `SELECT DISTINCT path FROM traffic_events
            WHERE created_at >= ?
              AND (LOWER(COALESCE(referrer,'')) LIKE '%google.%'
                OR LOWER(COALESCE(referrer,'')) LIKE '%bing.%'
                OR LOWER(COALESCE(referrer,'')) LIKE '%coccoc.%')`,
      args: [since30d],
    });
    const activeSet = new Set((activeOrganicPathsRes.rows || []).map((r) => String(r.path || "")));

    result.pruningCandidates = oldUrls
      .filter((u) => !activeSet.has(u.path))
      .slice(0, 10)
      .map((u) => ({
        path: u.path,
        cluster: u.cluster,
        publishedAt: u.published_at,
        recommendation: "Tối ưu lại Title CTR + thêm 2 câu X-Ray hoặc hợp nhất vào trang Pillar cha.",
      }));

    if (result.pruningCandidates.length > 0) {
      await serverClient.from("seo_lessons_learned").insert({
        category: "content_pruning",
        lesson_vi: `Phát hiện ${result.pruningCandidates.length} trang >90 ngày chưa có organic click (VD: ${result.pruningCandidates[0].path}) — đề xuất làm mới nội dung thay vì tạo thêm trang mới.`,
        evidence_json: { candidates: result.pruningCandidates },
      });
    }
  }

  result.summaryVi = `Turso Feedback Loop: ${result.organic30d} organic/30d · Stage ${result.stageUpgraded ? `${result.currentStage}→${result.recommendedStage}` : result.currentStage} · ${result.powerPages.length} Power Pages · ${result.pruningCandidates.length} trang cần Pruning.`;

  await serverClient.from("seo_agent_runs").insert({
    run_type: "turso_feedback_loop",
    mode_at_run: cfg?.mode || "APPROVAL",
    status: "completed",
    summary_vi: result.summaryVi,
    actions_taken_json: {
      stageUpgraded: result.stageUpgraded,
      topPowerPage: result.powerPages[0]?.path || null,
      pruningCount: result.pruningCandidates.length,
    },
  });

  return result;
}
