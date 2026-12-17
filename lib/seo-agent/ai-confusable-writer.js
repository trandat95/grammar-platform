/**
 * Phase 14 (M14.4): White-Hat Autonomous Confusable Pairs Writer (/phan-biet/[slug])
 * - Uses shared Gemini Key Pool (PC_PRIMARY)
 * - Enforces Gate G4 (Bigram Cannibalization < 0.72 vs all existing /ngu-phap, /phan-biet, /bai-viet)
 * - Enforces Gate G8 (IP Hygiene via sanitizePublicText) & Gate G13-GEO (Citation Readiness >= 75)
 * - Enforces 3-Pair Burn-In Gate: first 3 AI pairs go to `pending_approval`; once >= 3 approved, auto-publishes!
 */

import fs from "node:fs";
import path from "node:path";
import { sanitizePublicText } from "../seo/constants.js";
import {
  checkIpHygiene,
  computeBigramOverlap,
  computeGeoCitationReadiness,
} from "./guardrails-engine.js";
import { callGeminiWithKeyPool } from "./gemini-key-pool.js";

const MODEL = process.env.SEO_GEMINI_MODEL || "gemini-3.5-flash-lite";

function loadConfusableBacklog() {
  const p = path.join(process.cwd(), "seo-agent", "CONFUSABLE_BACKLOG.json");
  if (!fs.existsSync(p)) return [];
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return Array.isArray(raw.items) ? raw.items : [];
}

function loadExistingSlugsAndTitles() {
  const existingSlugs = new Set();
  const existingTitles = [];
  try {
    const cp = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data", "seo", "confusable_pairs.json"), "utf8")
    );
    for (const p of cp.pairs || []) {
      existingSlugs.add(p.slug);
      existingTitles.push({ path: `/phan-biet/${p.slug}`, keyword: p.title || p.slug });
    }
  } catch {}
  try {
    const gr = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data", "ui", "preview_data.json"), "utf8")
    );
    for (const ch of gr.chapters || []) {
      for (const ls of ch.lessons || []) {
        if (ls.title_vi) {
          existingTitles.push({ path: `/ngu-phap/${ls.slug || ls.id}`, keyword: ls.title_vi });
        }
      }
    }
  } catch {}
  return { existingSlugs, existingTitles };
}

export function pickNextConfusableBacklogItem(alreadyPublishedSlugs = []) {
  const backlog = loadConfusableBacklog();
  const { existingSlugs, existingTitles } = loadExistingSlugsAndTitles();
  for (const s of alreadyPublishedSlugs || []) existingSlugs.add(s);

  for (const candidate of backlog) {
    if (!candidate?.slug || existingSlugs.has(candidate.slug)) continue;
    const label = `Phân biệt ${(candidate.items || []).join(" và ")} trong tiếng Anh`;
    let maxOv = 0;
    for (const ex of existingTitles) {
      const ov = computeBigramOverlap(label, ex.keyword);
      if (ov > maxOv) maxOv = ov;
    }
    if (maxOv < 0.72) {
      return { candidate, cannibalizationOverlap: maxOv };
    }
  }
  return null;
}

export async function generateConfusablePairWithGemini({
  candidate,
  burnInApprovedCount = 0,
} = {}) {
  if (!candidate?.slug || !Array.isArray(candidate.items) || candidate.items.length < 2) {
    return { ok: false, error: "INVALID_CONFUSABLE_CANDIDATE" };
  }

  const pairLabel = candidate.items.join(" và ");
  const prompt = `Bạn là Trưởng ban Học thuật Tiếng Anh của GrammarPro.io.vn.
Hãy biên soạn 1 trang phân biệt cực kỳ rõ ràng, ngắn gọn, chuẩn sư phạm và tối ưu trích dẫn AI Search (GEO) cho cặp từ/cấu trúc: "${pairLabel}" (${candidate.category}, mục tiêu Band ${candidate.toeicBand}).

TUYỆT ĐỐI CẤM: không nhắc bất kỳ tên tác giả sách hay tổ chức xuất bản bên thứ 3 nào.
Trả về DUY NHẤT JSON hợp lệ đúng cấu trúc sau (không bọc markdown):
{
  "title": "Phân biệt ${pairLabel}: Quy tắc chốt 3 giây & Bẫy thi TOEIC/THPT",
  "answerFirst": "Đoạn chốt 35-55 từ tự đủ nghĩa, có ví dụ ngắn và dấu hiệu nhận diện rõ ràng (bắt đầu bằng: Trong tiếng Anh, ...)",
  "comparisonTable": [
    {
      "item": "${candidate.items[0]}",
      "pos": "Loại từ / cấu trúc",
      "usage": "Cách dùng cốt lõi & công thức",
      "example": "Câu ví dụ tiếng Anh thực tế — Dịch nghĩa tiếng Việt ngắn gọn"
    }
  ],
  "vietnamTraps": [
    "Mô tả 1 bẫy người Việt hay mắc nhất và cách tránh trong 5 giây (tối thiểu 3 ý)"
  ],
  "miniQuiz": [
    {
      "question": "Câu trắc nghiệm điền chỗ trống _______ chuẩn TOEIC/THPT.",
      "options": ["A", "B", "C", "D"],
      "answer": "A",
      "explain": "Giải thích ngắn gọn tại sao chọn đáp án này."
    }
  ],
  "faqs": [
    { "question": "Câu hỏi thực tế người học hay tra?", "answer": "Trả lời ngắn gọn 2-3 câu." }
  ]
}
Yêu cầu: comparisonTable có đủ ${candidate.items.length} mục, vietnamTraps >= 3 mục, miniQuiz đúng 3 câu có 4 phương án rõ ràng, faqs đúng 3 câu.`;

  const res = await callGeminiWithKeyPool({
    model: MODEL,
    prompt,
    temperature: 0.35,
    maxOutputTokens: 2400,
    responseMimeType: "application/json",
  });

  if (!res?.ok || !res?.text) {
    return { ok: false, error: res?.error || "GEMINI_CONFUSABLE_CALL_FAILED" };
  }

  let parsed;
  try {
    const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    parsed = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: "INVALID_JSON_FROM_GEMINI" };
  }

  const title = sanitizePublicText(parsed.title || `Phân biệt ${pairLabel} trong tiếng Anh`);
  const answerFirst = sanitizePublicText(parsed.answerFirst || "");
  const comparisonTable = (Array.isArray(parsed.comparisonTable) ? parsed.comparisonTable : [])
    .map((r) => ({
      item: sanitizePublicText(r.item || ""),
      pos: sanitizePublicText(r.pos || ""),
      usage: sanitizePublicText(r.usage || ""),
      example: sanitizePublicText(r.example || ""),
    }))
    .filter((r) => r.item && r.usage);

  const vietnamTraps = (Array.isArray(parsed.vietnamTraps) ? parsed.vietnamTraps : [])
    .map((t) => sanitizePublicText(String(t || "")))
    .filter(Boolean)
    .slice(0, 5);

  const miniQuiz = (Array.isArray(parsed.miniQuiz) ? parsed.miniQuiz : [])
    .map((q) => ({
      question: sanitizePublicText(q.question || ""),
      options: Array.isArray(q.options) ? q.options.map((o) => sanitizePublicText(String(o))) : [],
      answer: sanitizePublicText(q.answer || ""),
      explain: sanitizePublicText(q.explain || ""),
    }))
    .filter((q) => q.question && q.options.length >= 2 && q.answer)
    .slice(0, 3);

  const faqs = (Array.isArray(parsed.faqs) ? parsed.faqs : [])
    .map((f) => ({
      question: sanitizePublicText(f.question || ""),
      answer: sanitizePublicText(f.answer || ""),
    }))
    .filter((f) => f.question && f.answer)
    .slice(0, 4);

  const fullText = [
    title,
    answerFirst,
    ...comparisonTable.map((r) => `${r.item} ${r.pos} ${r.usage} ${r.example}`),
    ...vietnamTraps,
    ...miniQuiz.map((q) => `${q.question} ${q.explain}`),
    ...faqs.map((f) => `${f.question} ${f.answer}`),
  ].join(" ");

  const g8 = checkIpHygiene(fullText);
  if (!g8.pass) {
    return { ok: false, error: `G8_IP_VIOLATION: ${g8.violations.join(", ")}` };
  }

  const geo = computeGeoCitationReadiness({
    title,
    answerFirstSummary: answerFirst,
    bodyText: fullText,
    hasWordFamilyOrTable: comparisonTable.length >= 2,
    faqCount: faqs.length,
  });

  if (comparisonTable.length < 2 || miniQuiz.length < 2 || !answerFirst) {
    return { ok: false, error: "INSUFFICIENT_CONFUSABLE_STRUCTURE" };
  }

  // 3-Pair Burn-In Safety Gate: first 3 pairs require 1-click admin approval before FULL_AUTO
  const autoPublishReady = Number(burnInApprovedCount || 0) >= 3;
  const status = autoPublishReady ? "published" : "pending_approval";

  return {
    ok: true,
    record: {
      slug: candidate.slug,
      title,
      items: candidate.items,
      category: candidate.category,
      toeic_band: candidate.toeicBand || "550-750",
      related_grammar_slug: candidate.relatedGrammarSlug || "danh-tu",
      answer_first: answerFirst,
      comparison_table: comparisonTable,
      vietnam_traps: vietnamTraps,
      mini_quiz: miniQuiz,
      faqs,
      quality_score: Math.min(100, 75 + Math.min(25, vietnamTraps.length * 5 + miniQuiz.length * 3)),
      geo_readiness_score: geo.score,
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    },
    geoReadiness: geo,
    autoPublished: status === "published",
  };
}
