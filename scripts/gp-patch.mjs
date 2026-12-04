#!/usr/bin/env node
/**
 * GrammarPro Atomic Patch Runner (zero dependencies)
 * Usage:
 *   node scripts/gp-patch.mjs <patch.json> [--dry-run] [--partial]
 *
 * Supported op types in patch.json ({ description, ops: [...] }):
 *   1. { type: "write_file", path, content, overwrite?: true }
 *   2. { type: "insert_before_anchor", path, anchor, content, idempotencyKey? }
 *   3. { type: "insert_after_anchor",  path, anchor, content, idempotencyKey? }
 *   4. { type: "replace", path, find, replace, isRegex?: false, flags?: "g", idempotencyKey? }
 */

import fs from "fs";
import path from "path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const partialMode = args.includes("--partial");
const helpMode = args.includes("--help") || args.includes("-h");
const patchFile = args.find((a) => !a.startsWith("--"));

if (helpMode || !patchFile) {
  console.log(`Usage: node scripts/gp-patch.mjs <patch.json> [--dry-run] [--partial]`);
  process.exit(helpMode ? 0 : 1);
}

const fullPatchPath = path.resolve(process.cwd(), patchFile);
if (!fs.existsSync(fullPatchPath)) {
  console.error(`[ERROR] Không tìm thấy file patch: ${patchFile}`);
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(fullPatchPath, "utf8"));
const ops = Array.isArray(spec.ops) ? spec.ops : [];
if (ops.length === 0) {
  console.error("[ERROR] File patch không có danh sách ops hợp lệ.");
  process.exit(1);
}

/**
 * Whitespace-tolerant literal search: if exact match fails, retries by collapsing
 * consecutive whitespace into \s+ while escaping regex metacharacters.
 */
function findFlexibleMatch(src, needle) {
  if (src.includes(needle)) {
    return { matched: true, mode: "exact", apply: (rep) => src.replace(needle, () => rep) };
  }
  const escaped = needle
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  const flexRe = new RegExp(escaped);
  if (flexRe.test(src)) {
    return { matched: true, mode: "flexible-ws", apply: (rep) => src.replace(flexRe, () => rep) };
  }
  return { matched: false };
}

const stagedFiles = new Map(); // relPath -> string content
const results = [];
const failures = [];

function readStaged(relPath) {
  if (stagedFiles.has(relPath)) return stagedFiles.get(relPath);
  const abs = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(abs)) return null;
  const content = fs.readFileSync(abs, "utf8");
  stagedFiles.set(relPath, content);
  return content;
}

// PHASE 1: Validate & stage all ops in memory (zero disk writes yet)
for (let i = 0; i < ops.length; i += 1) {
  const op = ops[i];
  const label = `#${i + 1} [${op.type}] ${op.path}`;

  if (op.type === "write_file") {
    const abs = path.resolve(process.cwd(), op.path);
    if (fs.existsSync(abs) && op.overwrite === false) {
      failures.push({ label, path: op.path, reason: "File đã tồn tại và overwrite=false" });
      continue;
    }
    stagedFiles.set(op.path, String(op.content ?? ""));
    results.push({ label, status: "STAGED_WRITE" });
    continue;
  }

  const current = readStaged(op.path);
  if (current === null) {
    failures.push({ label, path: op.path, reason: "File mục tiêu không tồn tại trên ổ đĩa" });
    continue;
  }

  if (op.idempotencyKey && current.includes(op.idempotencyKey)) {
    results.push({ label, status: "SKIPPED_ALREADY_APPLIED" });
    continue;
  }

  if (op.type === "insert_before_anchor" || op.type === "insert_after_anchor") {
    const anchor = String(op.anchor || "");
    if (!anchor || !current.includes(anchor)) {
      failures.push({
        label,
        path: op.path,
        reason: `Không tìm thấy mốc neo "${anchor}"`,
        fallbackHint: `Chèn thủ công đoạn code của ${label} vào ${op.path} (${op.type === "insert_before_anchor" ? "trước" : "sau"} vị trí tương đương ${anchor}).`,
      });
      continue;
    }
    const next =
      op.type === "insert_before_anchor"
        ? current.replace(anchor, () => `${op.content}\n${anchor}`)
        : current.replace(anchor, () => `${anchor}\n${op.content}`);
    stagedFiles.set(op.path, next);
    results.push({ label, status: "STAGED_ANCHOR" });
    continue;
  }

  if (op.type === "replace") {
    if (op.isRegex) {
      const re = new RegExp(op.find, op.flags || "");
      if (!re.test(current)) {
        failures.push({
          label,
          path: op.path,
          reason: `Regex không khớp: /${op.find}/${op.flags || ""}`,
          fallbackHint: `Kiểm tra lại ${op.path} và áp dụng thay thế thủ công cho ${label}.`,
        });
        continue;
      }
      stagedFiles.set(op.path, current.replace(re, op.replace));
      results.push({ label, status: "STAGED_REGEX" });
    } else {
      const m = findFlexibleMatch(current, String(op.find || ""));
      if (!m.matched) {
        failures.push({
          label,
          path: op.path,
          reason: "Không tìm thấy đoạn mã nguồn cần thay thế (kể cả so khớp linh hoạt khoảng trắng)",
          fallbackHint: `Mở ${op.path} và ghép thủ công phần thay thế của ${label}.`,
        });
        continue;
      }
      stagedFiles.set(op.path, m.apply(String(op.replace ?? "")));
      results.push({ label, status: `STAGED_${m.mode.toUpperCase()}` });
    }
    continue;
  }

  failures.push({ label, path: op.path, reason: `Loại thao tác không hỗ trợ: ${op.type}` });
}

// Report summary
console.log(`\n=== GP-PATCH: ${spec.description || path.basename(patchFile)} ===`);
for (const r of results) console.log(`  [OK]   ${r.label} -> ${r.status}`);
for (const f of failures) {
  console.error(`  [FAIL] ${f.label} -> ${f.reason}`);
  if (f.fallbackHint) console.error(`         Gợi ý xử lý: ${f.fallbackHint}`);
}

if (dryRun) {
  console.log(`\n[DRY-RUN] Không ghi file nào ra đĩa. Thành công: ${results.length}, Lỗi: ${failures.length}.`);
  process.exit(failures.length > 0 ? 1 : 0);
}

if (failures.length > 0 && !partialMode) {
  console.error(
    `\n[ABORTED] Hủy ghi toàn bộ (Atomic Rollback) do có ${failures.length} lỗi.\n` +
      `Chạy lại với --partial nếu muốn ghi các file đã khớp và tự nối nốt ${failures.length} chỗ lỗi.`
  );
  process.exit(1);
}

// PHASE 2: Commit staged files to disk
const failedPaths = new Set(failures.map((f) => f.path));
let writtenCount = 0;
for (const [relPath, content] of stagedFiles.entries()) {
  if (partialMode && failedPaths.has(relPath)) continue;
  const abs = path.resolve(process.cwd(), relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
  writtenCount += 1;
}

console.log(`\n[DONE] Đã ghi ${writtenCount} file ra đĩa.${failures.length > 0 ? ` Còn ${failures.length} điểm cần nối tay.` : ""}`);
process.exit(failures.length > 0 ? 2 : 0);
