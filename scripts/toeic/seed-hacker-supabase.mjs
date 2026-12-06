#!/usr/bin/env node
/**
 * Phase 15 — Milestone M15.2: Idempotent Supabase Seeder for HACKER_2 & HACKER_3
 * Upserts 4,000 item priors into `corpus_item_stats` (IRT 3PL priors) without
 * touching existing attempt_count / correct_count telemetry.
 *
 * Usage:
 *   node scripts/toeic/seed-hacker-supabase.mjs --dry-run
 *   node scripts/toeic/seed-hacker-supabase.mjs
 */

import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const TARGET_SERIES = ["HACKER_2", "HACKER_3"];
const BATCH_SIZE = 250;

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function collectHackerItems() {
  const baseDir = path.join(process.cwd(), "data", "toeic");
  const rows = [];

  for (const series of TARGET_SERIES) {
    for (let t = 1; t <= 10; t++) {
      const tDir = `Test_${String(t).padStart(2, "0")}`;
      for (const file of ["reading.json", "listening.json"]) {
        const fp = path.join(baseDir, series, tDir, file);
        if (!fs.existsSync(fp)) continue;
        const parsed = JSON.parse(fs.readFileSync(fp, "utf-8"));
        for (const q of parsed.questions || []) {
          if (!q?.id) continue;
          const irt = q.ai_analysis?.irt_3pl || {};
          // Hacker 2 & 3 baseline prior slightly harder than ETS (+0.15 fallback)
          const priorB =
            typeof q.prior_irt_b === "number"
              ? q.prior_irt_b
              : typeof irt.difficulty_b === "number"
              ? irt.difficulty_b
              : 0.15;
          const priorA = typeof irt.discrimination_a === "number" ? irt.discrimination_a : 1.25;
          const aVal = Number(priorA.toFixed(4));
          const bVal = Number(priorB.toFixed(4));

          rows.push({
            question_id: q.id,
            series,
            test_number: t,
            part: Number(q.part) || 5,
            primary_topic_id: q.primary_grammar_topic_id || q.ai_analysis?.primary_topic_id || null,
            target_band: Number(q.target_score_band) || 700,
            correct_option: q.correct_answer || null,
            prior_irt_a: aVal,
            prior_irt_b: bVal,
            calibrated_irt_a: aVal,
            calibrated_irt_b: bVal,
            calibration_status: "prior_only",
            recommended_time_sec: Number(q.recommended_time_sec) || (q.part === 5 ? 15 : 40),
          });
        }
      }
    }
  }
  return rows;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  loadEnvLocal();

  const rows = collectHackerItems();
  console.log(`\n🧠 [M15.2] Đã tổng hợp ${rows.length} bản ghi IRT 3PL cho HACKER_2 & HACKER_3.`);
  if (rows.length !== 4000) {
    console.warn(`⚠️  Cảnh báo: kỳ vọng 4,000 câu nhưng tìm thấy ${rows.length} câu.`);
  }

  if (dryRun) {
    console.log("   Mẫu bản ghi đầu tiên:", rows[0]);
    console.log("   Mẫu bản ghi cuối cùng:", rows[rows.length - 1]);
    console.log("✅ [M15.2] DRY-RUN PASS — không ghi lên Supabase.");
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("❌ Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Kiểm tra schema bảng corpus_item_stats bằng 1 bản ghi mẫu trước khi batch
  const { error: probeErr } = await supabase.from("corpus_item_stats").select("question_id").limit(1);
  if (probeErr) {
    console.error("❌ Không thể truy cập bảng corpus_item_stats:", probeErr.message);
    process.exit(1);
  }

  let upserted = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from("corpus_item_stats")
      .upsert(chunk, { onConflict: "question_id", ignoreDuplicates: true });

    if (error) {
      console.error(`❌ Lỗi batch ${i}..${i + chunk.length}:`, error.message);
      console.error("💡 Gợi ý: Nếu cột bảng corpus_item_stats khác tên, gửi lỗi này lại để điều chỉnh mapping.");
      process.exit(1);
    }
    upserted += chunk.length;
    process.stdout.write(`\r   Đã đồng bộ ${upserted}/${rows.length} câu...`);
  }

  console.log(`\n🎉 [M15.2] Hoàn tất seed ${upserted} câu HACKER_2 & HACKER_3 lên Supabase corpus_item_stats!`);
}

main().catch((err) => {
  console.error("❌ Unexpected error:", err);
  process.exit(1);
});
