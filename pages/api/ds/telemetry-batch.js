/**
 * Phase DS-2 (Enhanced): Batched Behavioral Telemetry & Response Time Ingestion API
 * - Protected by `checkApiRateLimit` (20 req/min)
 * - Idempotent upsert on `(session_id, question_id)` to prevent duplicate rows on retries
 * - Persists into `public.ds_user_item_telemetry` for DS-3 Empirical IRT 3PL & NRM calibration
 */

import { createClient } from "@supabase/supabase-js";
import { checkApiRateLimit, attachCorrelationId } from "../../../lib/api/security-guard";
import { computeStaminaSummary } from "../../../lib/ds/telemetry-tracker";

const MAX_BATCH_ITEMS = 250;
const ALLOWED_MODES = new Set([
  "toeic_exam",
  "practice_arena",
  "custom_drill",
  "twin_drill",
  "grammar_quest",
  "diagnostic",
]);

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "POST") {
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "ds_telemetry_batch",
    maxRequests: 20,
    correlationId,
  });
  if (!rate.allowed) return;

  const body = req.body || {};
  const sessionId = String(body.session_id || "").trim().slice(0, 80);
  const rawMode = String(body.source_mode || "toeic_exam").trim();
  const sourceMode = ALLOWED_MODES.has(rawMode) ? rawMode : "toeic_exam";
  const rawItems = Array.isArray(body.items) ? body.items.slice(0, MAX_BATCH_ITEMS) : [];

  if (!sessionId || rawItems.length === 0) {
    return res.status(400).json({ error: "INVALID_TELEMETRY_PAYLOAD", correlationId });
  }

  const sanitized = [];
  for (const it of rawItems) {
    const qid = String(it?.question_id || "").trim().slice(0, 64);
    if (!qid) continue;
    const part = it.part !== undefined && it.part !== null ? Math.max(0, Math.min(9, Number(it.part) || 0)) : null;
    const qIdx =
      it.question_index !== undefined && it.question_index !== null
        ? Math.max(0, Math.min(300, Number(it.question_index) || 0))
        : null;
    const timeMs = Math.max(0, Math.min(3600000, Math.round(Number(it.actual_time_ms) || 0)));
    const changeCount = Math.max(0, Math.min(50, Math.round(Number(it.answer_change_count) || 0)));
    const elapsedSec = Math.max(0, Math.min(36000, Math.round(Number(it.session_elapsed_sec) || 0)));
    const firstOpt = it.first_selected_option ? String(it.first_selected_option).slice(0, 32) : null;
    const finalOpt = it.selected_option ? String(it.selected_option).slice(0, 32) : null;
    sanitized.push({
      session_id: sessionId,
      source_mode: sourceMode,
      question_id: qid,
      part,
      question_index: qIdx,
      first_selected_option: firstOpt || finalOpt,
      selected_option: finalOpt,
      is_correct: Boolean(it.is_correct),
      actual_time_ms: timeMs,
      answer_change_count: changeCount,
      is_rapid_guess: Boolean(it.is_rapid_guess),
      session_elapsed_sec: elapsedSec,
    });
  }

  const summary = computeStaminaSummary(sanitized);

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(200).json({ ok: true, persisted: false, reason: "NO_DB_CLIENT", summary, correlationId });
  }

  let userId = null;
  const authHeader = String(req.headers.authorization || "");
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const { data } = await admin.auth.getUser(token);
        if (data?.user?.id) userId = data.user.id;
      } catch {}
    }
  }

  const rows = sanitized.map((row) => ({
    ...row,
    user_id: userId,
    session_accuracy_pct: summary.sessionAccuracyPct,
  }));

  try {
    const { error } = await admin
      .from("ds_user_item_telemetry")
      .upsert(rows, { onConflict: "session_id,question_id", ignoreDuplicates: true });

    if (error) {
      return res.status(200).json({
        ok: true,
        persisted: false,
        reason: error.code || "UPSERT_SKIPPED",
        inserted: 0,
        summary,
        correlationId,
      });
    }
    return res.status(200).json({
      ok: true,
      persisted: true,
      inserted: rows.length,
      summary,
      correlationId,
    });
  } catch {
    return res.status(200).json({ ok: true, persisted: false, inserted: 0, summary, correlationId });
  }
}
