#!/usr/bin/env node
/**
 * Phase 15 — Milestone M15.1: TOEIC Hacker 2 & 3 Normalization, Audit & Safe-Merge Pipeline
 * Architecture-aligned with GrammarPro.io.vn (`lib/toeic/toeic-repository.js` & SOP-CORPUS-INGEST-V1).
 *
 * Usage:
 *   node scripts/toeic/import-hacker-corpus.mjs --source ./HACKER_2_3_SOP_Normalized_Export.zip --dry-run
 *   node scripts/toeic/import-hacker-corpus.mjs --source ./HACKER_2_3_SOP_Normalized_Export.zip
 */

import fs from "fs";
import path from "path";
import os from "os";
import { execSync } from "child_process";

const MOJIBAKE_RE = /ðŸ|Ã¡|Ã |Ã¢|Ã©|Ã¨|Ãª|Ã³|Ã²|Ã´|Ãº|Ã¹|Æ°|Æ¡|Ä‘|â€œ|â€|ï»¿/;
const TARGET_SERIES = ["HACKER_2", "HACKER_3"];

function parseArgs(argv) {
  const args = { source: "", dryRun: false, skipDualSync: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--skip-dual-sync") args.skipDualSync = true;
    else if (a === "--source" && argv[i + 1]) {
      args.source = argv[++i];
    } else if (!a.startsWith("--") && !args.source) {
      args.source = a;
    }
  }
  return args;
}

function resolveSourceDir(sourcePath) {
  const abs = path.resolve(process.cwd(), sourcePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Không tìm thấy nguồn dữ liệu: ${abs}`);
  }
  const stat = fs.statSync(abs);
  if (stat.isDirectory()) {
    return { dir: abs, cleanup: null };
  }
  if (abs.toLowerCase().endsWith(".zip")) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gp-hacker-import-"));
    console.log(`📦 Đang giải nén tạm ${path.basename(abs)} -> ${tmpDir} ...`);
    try {
      if (process.platform === "win32") {
        execSync(
          `powershell -NoProfile -Command "Expand-Archive -LiteralPath '${abs.replace(/'/g, "''")}' -DestinationPath '${tmpDir.replace(/'/g, "''")}' -Force"`,
          { stdio: "inherit" }
        );
      } else {
        execSync(`unzip -q -o "${abs}" -d "${tmpDir}"`, { stdio: "inherit" });
      }
    } catch (err) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      throw new Error(`Giải nén zip thất bại: ${err.message}`);
    }
    return {
      dir: tmpDir,
      cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true }),
    };
  }
  throw new Error(`Nguồn dữ liệu phải là thư mục hoặc file .zip: ${abs}`);
}

function locateCorpusRoot(extractedDir) {
  const candidates = [
    path.join(extractedDir, "ETS_Corpus_Normalized_Enriched_Database"),
    path.join(extractedDir, "data", "toeic"),
    extractedDir,
  ];
  for (const c of candidates) {
    if (
      fs.existsSync(path.join(c, "HACKER_2")) &&
      fs.existsSync(path.join(c, "HACKER_3"))
    ) {
      return c;
    }
  }
  throw new Error(
    `Không tìm thấy thư mục HACKER_2 và HACKER_3 trong ${extractedDir}`
  );
}

function readJsonStrict(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const hasMojibake = MOJIBAKE_RE.test(raw);
  const parsed = JSON.parse(raw);
  return { parsed, hasMojibake, sizeBytes: Buffer.byteLength(raw, "utf-8") };
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function auditCorpus(sourceRoot) {
  const seenIds = new Set();
  const duplicateIds = [];
  const anomalies = [];
  const mojibakeFiles = [];
  const topicCounts = {};
  const errorCodeCounts = {};
  let totalQuestions = 0;
  let totalDictationTracks = 0;

  for (const series of TARGET_SERIES) {
    const akPath = path.join(sourceRoot, series, "answer_keys.json");
    if (!fs.existsSync(akPath)) {
      anomalies.push(`Thiếu ${series}/answer_keys.json`);
      continue;
    }
    const { parsed: ak } = readJsonStrict(akPath);
    const akMap = new Map();
    for (const k of ak.keys || []) {
      akMap.set(`${k.test}:${k.q}`, k.answer);
    }

    for (let t = 1; t <= 10; t++) {
      const tDir = `Test_${String(t).padStart(2, "0")}`;
      const rPath = path.join(sourceRoot, series, tDir, "reading.json");
      const lPath = path.join(sourceRoot, series, tDir, "listening.json");
      const dPath = path.join(sourceRoot, series, tDir, "dictation.json");

      for (const p of [rPath, lPath, dPath]) {
        if (!fs.existsSync(p)) {
          anomalies.push(`Thiếu file ${path.relative(sourceRoot, p)}`);
        }
      }
      if (!fs.existsSync(rPath) || !fs.existsSync(lPath) || !fs.existsSync(dPath)) {
        continue;
      }

      const rRes = readJsonStrict(rPath);
      const lRes = readJsonStrict(lPath);
      const dRes = readJsonStrict(dPath);

      if (rRes.hasMojibake) mojibakeFiles.push(`${series}/${tDir}/reading.json`);
      if (lRes.hasMojibake) mojibakeFiles.push(`${series}/${tDir}/listening.json`);
      if (dRes.hasMojibake) mojibakeFiles.push(`${series}/${tDir}/dictation.json`);

      const rQs = rRes.parsed.questions || [];
      const lQs = lRes.parsed.questions || [];
      const dTracks = dRes.parsed.tracks || [];

      if (rQs.length !== 100) anomalies.push(`${series}/${tDir} reading=${rQs.length} (!=100)`);
      if (lQs.length !== 100) anomalies.push(`${series}/${tDir} listening=${lQs.length} (!=100)`);
      totalDictationTracks += dTracks.length;

      for (const q of [...rQs, ...lQs]) {
        totalQuestions++;
        if (!q.id) {
          anomalies.push(`${series}/${tDir} Q${q.number} thiếu id`);
        } else if (seenIds.has(q.id)) {
          duplicateIds.push(q.id);
        } else {
          seenIds.add(q.id);
        }

        const expectedAns = akMap.get(`${t}:${q.number}`);
        if (expectedAns && q.correct_answer !== expectedAns) {
          anomalies.push(`${q.id} lệch đáp án: q=${q.correct_answer}, key=${expectedAns}`);
        }

        if (q.primary_grammar_topic_id) {
          topicCounts[q.primary_grammar_topic_id] =
            (topicCounts[q.primary_grammar_topic_id] || 0) + 1;
        }
        const deep = q.ai_analysis?.option_deep_analysis || {};
        for (const val of Object.values(deep)) {
          if (val && typeof val === "object" && val.error_pattern_code) {
            errorCodeCounts[val.error_pattern_code] =
              (errorCodeCounts[val.error_pattern_code] || 0) + 1;
          }
        }
      }
    }
  }

  return {
    totalQuestions,
    uniqueQuestions: seenIds.size,
    duplicateIds,
    totalDictationTracks,
    mojibakeFiles,
    anomalies,
    topicCounts,
    errorCodeCounts,
  };
}

function mergeMasterGrammar(targetDir, sourceRoot, dryRun) {
  const srcFile = path.join(sourceRoot, "ets_toeic_ai_grammar_master.json");
  const dstFile = path.join(targetDir, "ets_toeic_ai_grammar_master.json");
  if (!fs.existsSync(srcFile)) {
    throw new Error(`Không tìm thấy ${srcFile}`);
  }
  const incoming = JSON.parse(fs.readFileSync(srcFile, "utf-8"));
  const existing = fs.existsSync(dstFile)
    ? JSON.parse(fs.readFileSync(dstFile, "utf-8"))
    : {
        schema_version: incoming.schema_version || "SOP-CORPUS-INGEST-V1",
        difficulty_rubric_version: incoming.difficulty_rubric_version || "v2.1",
        series_included: [],
        total_items: 0,
        part5_part6_grammar_bank: [],
      };

  const mergedMap = new Map();
  const existingBank = Array.isArray(existing.part5_part6_grammar_bank)
    ? existing.part5_part6_grammar_bank
    : [];
  const incomingBank = Array.isArray(incoming.part5_part6_grammar_bank)
    ? incoming.part5_part6_grammar_bank
    : [];

  for (const item of existingBank) {
    if (item && item.id) mergedMap.set(item.id, item);
  }
  let added = 0;
  let updated = 0;
  for (const item of incomingBank) {
    if (!item || !item.id) continue;
    if (mergedMap.has(item.id)) updated++;
    else added++;
    mergedMap.set(item.id, item);
  }

  const mergedBank = Array.from(mergedMap.values());
  const seriesSet = new Set([
    ...(Array.isArray(existing.series_included) ? existing.series_included : []),
    ...(Array.isArray(incoming.series_included) ? incoming.series_included : []),
  ]);
  for (const item of mergedBank) {
    if (item.series) seriesSet.add(item.series);
  }

  const mergedPayload = {
    ...existing,
    schema_version: existing.schema_version || incoming.schema_version || "SOP-CORPUS-INGEST-V1",
    difficulty_rubric_version:
      existing.difficulty_rubric_version || incoming.difficulty_rubric_version || "v2.1",
    series_included: Array.from(seriesSet),
    total_items: mergedBank.length,
    part5_part6_grammar_bank: mergedBank,
  };

  if (!dryRun) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(dstFile, JSON.stringify(mergedPayload, null, 2), "utf-8");
  }

  return {
    existingCount: existingBank.length,
    incomingCount: incomingBank.length,
    added,
    updated,
    finalCount: mergedBank.length,
    seriesIncluded: mergedPayload.series_included,
  };
}

function mergeTranslationsVi(targetDir, sourceRoot, dryRun) {
  const srcFile = path.join(sourceRoot, "sentence_translations_vi.json");
  const dstFile = path.join(targetDir, "sentence_translations_vi.json");
  if (!fs.existsSync(srcFile)) {
    throw new Error(`Không tìm thấy ${srcFile}`);
  }
  const incoming = JSON.parse(fs.readFileSync(srcFile, "utf-8"));
  const existing = fs.existsSync(dstFile)
    ? JSON.parse(fs.readFileSync(dstFile, "utf-8"))
    : {};

  let added = 0;
  let preserved = 0;
  const merged = { ...existing };
  for (const [k, v] of Object.entries(incoming)) {
    if (Object.prototype.hasOwnProperty.call(merged, k)) {
      preserved++;
    } else {
      merged[k] = v;
      added++;
    }
  }

  if (!dryRun) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(dstFile, JSON.stringify(merged, null, 2), "utf-8");
  }

  return {
    existingCount: Object.keys(existing).length,
    incomingCount: Object.keys(incoming).length,
    added,
    preserved,
    finalCount: Object.keys(merged).length,
  };
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.source) {
    console.error(
      "Thiếu tham số --source. Ví dụ:\n  node scripts/toeic/import-hacker-corpus.mjs --source ./HACKER_2_3_SOP_Normalized_Export.zip --dry-run"
    );
    process.exit(1);
  }

  const { dir: extractedDir, cleanup } = resolveSourceDir(args.source);
  try {
    const sourceRoot = locateCorpusRoot(extractedDir);
    console.log(`\n🔍 [M15.1] Kiểm toán dữ liệu từ: ${sourceRoot}`);
    const audit = auditCorpus(sourceRoot);

    console.log(`   - Tổng số câu hỏi: ${audit.totalQuestions} (Độc nhất: ${audit.uniqueQuestions})`);
    console.log(`   - Tổng tracks Dictation: ${audit.totalDictationTracks}`);
    console.log(`   - Trùng ID: ${audit.duplicateIds.length}`);
    console.log(`   - Lỗi Mojibake: ${audit.mojibakeFiles.length}`);
    console.log(`   - Bất thường: ${audit.anomalies.length}`);

    if (audit.duplicateIds.length > 0 || audit.anomalies.length > 0) {
      console.error("\n❌ Phát hiện lỗi nghiêm trọng trong dữ liệu nguồn, dừng import:");
      for (const a of audit.anomalies.slice(0, 20)) console.error("   -", a);
      for (const d of audit.duplicateIds.slice(0, 10)) console.error("   - Trùng ID:", d);
      process.exit(1);
    }

    // Xác định các thư mục đích đang tồn tại trong repo
    const dataToeicDir = path.join(process.cwd(), "data", "toeic");
    const legacyDir = path.join(process.cwd(), "ETS_Corpus_Normalized_Enriched_Database");
    const targetDirs = [dataToeicDir];
    if (!args.skipDualSync && fs.existsSync(legacyDir)) {
      targetDirs.push(legacyDir);
    }

    console.log(
      `\n⚙️  Chế độ: ${args.dryRun ? "DRY-RUN (chỉ kiểm tra, không ghi đĩa)" : "APPLY (ghi dữ liệu chuẩn hóa)"}`
    );
    console.log(`   Thư mục đích: ${targetDirs.map((d) => path.relative(process.cwd(), d)).join(", ")}`);

    for (const targetDir of targetDirs) {
      const relTarget = path.relative(process.cwd(), targetDir);
      console.log(`\n📂 Đang xử lý ${relTarget} ...`);

      if (!args.dryRun) {
        for (const series of TARGET_SERIES) {
          copyDirRecursive(
            path.join(sourceRoot, series),
            path.join(targetDir, series)
          );
        }
      }

      const mgStats = mergeMasterGrammar(targetDir, sourceRoot, args.dryRun);
      console.log(
        `   - Master Grammar: cũ=${mgStats.existingCount} + mới=${mgStats.added} (cập nhật=${mgStats.updated}) => tổng=${mgStats.finalCount} | series=${mgStats.seriesIncluded.join(", ")}`
      );

      const trStats = mergeTranslationsVi(targetDir, sourceRoot, args.dryRun);
      console.log(
        `   - Translations VI: cũ=${trStats.existingCount} + mới=${trStats.added} (giữ nguyên=${trStats.preserved}) => tổng=${trStats.finalCount}`
      );
    }

    if (!args.dryRun) {
      const reportPath = path.join(dataToeicDir, "hacker_corpus_audit_report.json");
      fs.writeFileSync(
        reportPath,
        JSON.stringify(
          {
            imported_at: new Date().toISOString(),
            series: TARGET_SERIES,
            ...audit,
          },
          null,
          2
        ),
        "utf-8"
      );
      console.log(`\n✅ Đã xuất báo cáo kiểm toán: ${path.relative(process.cwd(), reportPath)}`);
    }

    console.log(
      `\n🎉 [M15.1] ${args.dryRun ? "DRY-RUN PASS 100% — Sẵn sàng chạy không có --dry-run!" : "CHUẨN HÓA & MERGE DỮ LIỆU HACKER 2 & 3 HOÀN TẤT 100%!"}`
    );
  } finally {
    if (cleanup) cleanup();
  }
}

main();
