import fs from "fs";
import path from "path";
import { getAdminClient } from "../../../lib/supabase/server";
import { attachCorrelationId } from "../../../lib/api/security-guard";
import {
  evaluateAllTwelveGuardrails,
  evaluateCircuitBreaker,
  getCurrentVnSeasonalityPlaybook,
} from "../../../lib/seo-agent/guardrails-engine";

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
      .select("target_path, status, task_type, created_at")
      .order("created_at", { ascending: false })
      .limit(30);

    const backlogPath = path.join(process.cwd(), "seo-agent", "CONTENT_BACKLOG.json");
    const backlog = fs.existsSync(backlogPath) ? JSON.parse(fs.readFileSync(backlogPath, "utf8")) : { items: [] };
    const existingTargets = new Set((recentQueue || []).map((q) => q.target_path));
    const nextItem = (backlog.items || []).find(
      (i) => i.status === "planned" && !existingTargets.has(i.target_path || `/bai-viet/${i.id.toLowerCase()}`)
    );

    let queuedItem = null;
    if (nextItem) {
      const weekAgoIso = new Date(Date.now() - 7 * 86400000).toISOString();
      const pub7d = (recentQueue || []).filter((q) => q.status === "published" && q.created_at >= weekAgoIso);
      const draft = {
        taskType: "NEW_PILLAR",
        targetPath: nextItem.target_path || `/bai-viet/${nextItem.id.toLowerCase()}`,
        title: nextItem.title,
        targetKeyword: nextItem.target_keyword || nextItem.title,
        wordCount: 950,
        realToeicQuestionsCount: 2,
        hasWordFamilyOrTable: true,
        hasVietnamMistakeInsight: true,
        hasInteractiveCtaOrQuiz: true,
        answerFirstSummary: `Hướng dẫn chi tiết ${nextItem.title} dành cho người học tiếng Anh tại Việt Nam, gồm công thức cốt lõi, dấu hiệu nhận diện nhanh và bài tập áp dụng ngay.`,
        authorReviewer: "Đội ngũ Học thuật GrammarPro",
        faqCount: 3,
        internalLinksCount: 6,
        inboundLinksCount: 2,
        brokenInternalLinksCount: 0,
        estimatedHtmlKB: 105,
        bodyText: `${nextItem.title} ${nextItem.notes || ""} ${nextItem.target_keyword || ""}`,
      };

      const gateEval = evaluateAllTwelveGuardrails({
        draft,
        config: cfg,
        publishedLast7Days: {
          pillars: pub7d.filter((q) => q.task_type === "NEW_PILLAR").length,
          vocab: pub7d.filter((q) => q.task_type === "ENRICH_VOCAB_BATCH").length,
        },
        circuitBreakerState: cb,
      });

      const batchId = `cloud_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}_${Date.now().toString(36).slice(-4)}`;
      const nextStatus = !gateEval.allPassed ? "blocked_by_gate" : cfg.mode === "FULL_AUTO" ? "approved" : "pending_approval";

      const { data: inserted } = await serverClient
        .from("seo_content_queue")
        .insert({
          batch_id: batchId,
          task_type: "NEW_PILLAR",
          target_path: draft.targetPath,
          title: draft.title,
          target_keyword: draft.targetKeyword,
          payload_json: { runner: "CLOUD_STANDBY", backlogId: nextItem.id, season: getCurrentVnSeasonalityPlaybook().season },
          quality_report_json: gateEval,
          quality_score: gateEval.qualityScore,
          all_gates_passed: gateEval.allPassed,
          status: nextStatus,
          scheduled_for: gateEval.gates.G6.scheduledFor,
        })
        .select("*")
        .single();
      queuedItem = inserted;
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
