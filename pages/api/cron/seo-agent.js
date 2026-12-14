import fs from "fs";
import path from "path";
import { getAdminClient } from "../../../lib/supabase/server";
import { attachCorrelationId } from "../../../lib/api/security-guard";
import {
  evaluateAllTwelveGuardrails,
  evaluateCircuitBreaker,
  getCurrentVnSeasonalityPlaybook,
} from "../../../lib/seo-agent/guardrails-engine";
import { generatePillarArticleWithGemini } from "../../../lib/seo-agent/ai-pillar-writer";
import { getGeminiPoolStatus } from "../../../lib/seo-agent/gemini-key-pool";
import { loadFullSiteSeoCorpus, selectNextSmartBacklogItem } from "../../../lib/seo-agent/corpus-loader";

const PC_HEARTBEAT_TTL_MS = 5 * 60 * 1000; // 5 minutes: if PC offline >= 5m, Cloud takes over!
const SITE_URL = "https://grammarpro.io.vn";
const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

/**
 * Cloud Standby Failover Cron (/api/cron/seo-agent)
 * - Active-Passive Failover:
 *   1) If PC Primary sent a heartbeat within the last 5 minutes -> SKIP (PC owns execution).
 *   2) If PC Primary is OFFLINE (>= 5 minutes) -> Cloud Standby automatically takes over!
 */
export default async function handler(req, res) {
  attachCorrelationId(req, res);
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  // Authorize Vercel Cron or Bearer CRON_SECRET
  const cronSecret = process.env.CRON_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 24);
  const authHeader = String(req.headers.authorization || "");
  const isVercelCron = Boolean(req.headers["x-vercel-cron"]);
  const isSecretOk = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  if (!isVercelCron && !isSecretOk) {
    return res.status(401).json({ ok: false, error: "Unauthorized cron trigger" });
  }

  const t0 = Date.now();
  const serverClient = getAdminClient(req);

  try {
    const { data: cfg } = await serverClient
      .from("seo_agent_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (!cfg || cfg.mode === "PAUSED") {
      return res.status(200).json({ ok: true, skipped: true, reason: "AGENT_PAUSED" });
    }

    // ACTIVE-PASSIVE FAILOVER CHECK: Is PC Primary alive?
    if (cfg.pc_heartbeat_at) {
      const ageMs = Date.now() - new Date(cfg.pc_heartbeat_at).getTime();
      if (ageMs < PC_HEARTBEAT_TTL_MS) {
        return res.status(200).json({
          ok: true,
          skipped: true,
          reason: "PC_PRIMARY_ONLINE",
          pcHeartbeatAgeSec: Math.round(ageMs / 1000),
          pcTunnelUrl: cfg.pc_tunnel_url || null,
        });
      }
    }

    // PC IS OFFLINE -> CLOUD STANDBY TAKEOVER!
    await serverClient
      .from("seo_agent_config")
      .update({ active_runner: "CLOUD_STANDBY", updated_at: new Date().toISOString() })
      .eq("id", "default");

    const checkRoutes = ["/", "/ngu-phap", "/tu-vung-toeic", "/de-thi-toeic/de-mo-phong-01", "/de-thi-thpt", "/bai-viet"];
    let liveErrors = 0;
    for (const r of checkRoutes) {
      try {
        const resp = await fetch(`${SITE_URL}${r}`, { headers: { "User-Agent": GOOGLEBOT_UA } });
        if (!resp.ok) liveErrors += 1;
      } catch {
        liveErrors += 1;
      }
    }

    const cb = evaluateCircuitBreaker({ liveAuditErrors: liveErrors });
    if (cb.triggered) {
      await serverClient
        .from("seo_agent_config")
        .update({ mode: "PAUSED", circuit_breaker_reason: cb.reasons.join(" | "), circuit_breaker_at: new Date().toISOString() })
        .eq("id", "default");
      await serverClient.from("seo_agent_runs").insert({
        run_type: "daily_cycle",
        mode_at_run: `${cfg.mode} [CLOUD_STANDBY]`,
        status: "paused_circuit_breaker",
        summary_vi: `[Cloud Standby Takeover] Circuit Breaker kích hoạt: ${cb.reasons.join(" | ")}`,
        circuit_breaker_triggered: true,
        duration_ms: Date.now() - t0,
      });
      return res.status(200).json({ ok: true, runner: "CLOUD_STANDBY", circuitBreakerTriggered: true, reasons: cb.reasons });
    }

    const { data: recentQueue } = await serverClient
      .from("seo_content_queue")
      .select("target_path, title, target_keyword, status, task_type, created_at")
      .order("created_at", { ascending: false })
      .limit(60);

    const corpus = await loadFullSiteSeoCorpus({
      serverClient,
      recentQueueRows: recentQueue || [],
    });

    const backlogPath = path.join(process.cwd(), "seo-agent", "CONTENT_BACKLOG.json");
    const backlog = fs.existsSync(backlogPath) ? JSON.parse(fs.readFileSync(backlogPath, "utf8")) : { items: [] };
    const seasonality = getCurrentVnSeasonalityPlaybook();
    const nextItem = selectNextSmartBacklogItem({
      backlogItems: backlog.items || [],
      existingPathsSet: corpus.existingPathsSet,
      recentQueueRows: recentQueue || [],
      seasonality,
    });

    let queuedItem = null;
    // STRICT NO-EMPTY-DRAFT RULE: Cloud Standby ONLY writes a real Gemini article if Gemini keys exist on Cloud!
    if (nextItem && getGeminiPoolStatus().totalKeys > 0) {
      const gen = await generatePillarArticleWithGemini({
        backlogItem: nextItem,
        config: cfg,
        existingPaths: corpus.existingPaths,
        existingKeywords: corpus.existingKeywords,
        existingBodies: corpus.existingBodies,
        publishedLast7Days: corpus.publishedLast7Days,
        circuitBreakerState: cb,
      });

      if (gen.ok) {
        const batchId = `cloud_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_${Date.now().toString(36).slice(-4)}`;
        const isAuto = gen.gateEval.allPassed && gen.editorialPassed !== false && cfg.mode === "FULL_AUTO";
        const nextStatus = !gen.gateEval.allPassed ? "blocked_by_gate" : isAuto ? "published" : "pending_approval";

        const { data: inserted } = await serverClient
          .from("seo_content_queue")
          .insert({
            batch_id: batchId,
            task_type: "NEW_PILLAR",
            target_path: gen.article.targetPath,
            title: gen.article.title,
            target_keyword: gen.article.targetKeyword,
            payload_json: {
              runner: "CLOUD_STANDBY",
              backlogId: nextItem.id,
              season: seasonality.season,
              model: gen.model,
              wordCount: gen.wordCount,
              editorialScore: gen.editorialScore,
              article: gen.article,
            },
            quality_report_json: gen.gateEval,
            quality_score: gen.gateEval.qualityScore,
            all_gates_passed: gen.gateEval.allPassed,
            status: nextStatus,
            scheduled_for: gen.gateEval.gates.G6.scheduledFor,
          })
          .select("*")
          .single();
        queuedItem = inserted;

        if (isAuto) {
          const nowIso = new Date().toISOString();
          await serverClient.from("seo_published_pillars").upsert(
            {
              slug: gen.article.slug,
              title: gen.article.title,
              description: gen.article.description,
              category: gen.article.category,
              target_keyword: gen.article.targetKeyword,
              read_minutes: gen.article.readMinutes,
              answer_first: gen.article.answerFirst,
              sections_json: gen.article.sections,
              faqs_json: gen.article.faqs,
              related_links_json: gen.article.relatedLinks,
              quality_score: gen.gateEval.qualityScore,
              content_sha256: gen.gateEval.gates.G5.contentSha256,
              status: "published",
              published_at: nowIso,
              updated_at: nowIso,
            },
            { onConflict: "slug" }
          );
        }
      }
    }

    // Cloud Standby Failover for THPT Wave-1 Auto-Unlock (on/after thpt_auto_unlock_date 2026-12-17)
    let thptAutoUnlocked = null;
    const todayVn = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const thptUnlockDate = String(cfg.thpt_auto_unlock_date || "2026-12-17");
    if (
      cfg.mode === "FULL_AUTO" &&
      todayVn >= thptUnlockDate &&
      Number(cfg.thpt_sitemap_limit || 0) === 0
    ) {
      await serverClient
        .from("seo_agent_config")
        .update({
          thpt_sitemap_limit: 13,
          thpt_drills_enabled: true,
          thpt_provinces_enabled: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", "default");
      thptAutoUnlocked = { from: 0, to: 13, unlockDate: thptUnlockDate };
    }

    await serverClient.from("seo_agent_runs").insert({
      run_type: "daily_cycle",
      mode_at_run: `${cfg.mode} [CLOUD_STANDBY]`,
      status: "completed",
      summary_vi: queuedItem
        ? `[Cloud Standby Takeover] PC offline -> Cloud đề xuất "${queuedItem.title}" (${queuedItem.quality_score}/100đ)${thptAutoUnlocked ? " + Mở Van THPT Wave 1 (13/81 đề)" : ""}`
        : `[Cloud Standby Takeover] PC offline -> Cloud hoàn tất kiểm tra sức khỏe 100%${thptAutoUnlocked ? " + Mở Van THPT Wave 1 (13/81 đề)" : ""}.`,
      actions_taken_json: [
        ...(queuedItem ? [{ queueId: queuedItem.id, status: queuedItem.status }] : []),
        ...(thptAutoUnlocked ? [{ action: "thpt_wave1_auto_unlock", ...thptAutoUnlocked }] : []),
      ],
      duration_ms: Date.now() - t0,
    });

    return res.status(200).json({ ok: true, runner: "CLOUD_STANDBY", queuedItem, thptAutoUnlocked });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Cloud Standby error" });
  }
}
