#!/usr/bin/env node
/**
 * Phase 12 (M12.2B): Sharded SEO Knowledge Graph Builder (100% Deterministic, $0 LLM)
 * Generates:
 *  1) data/seo/thpt_seo_index.json (< 90 KB: 81 exams sorted by priorityRank, 10 Province Silos >=3 exams, 6 Drill specs)
 *  2) data/seo/thpt_exams/[seoSlug].json (81 lightweight ~14 KB shards with 5 clean X-Ray + IRT sample Qs, utterances, 40 answerKey, 8 hardest solutions)
 *  3) data/seo/grammar_exam_examples.json (Empirical Corpus Frequency Stats + THPT real X-Ray Qs + verified Minimal Pairs for all 53 lessons)
 *  4) data/seo/seo_internal_graph.json (2-way internal link graph guaranteeing >= 3 inbound links per URL — Gate G11)
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { sanitizePublicText } from "../lib/seo/constants.js";
import { getGrammarCatalog } from "../lib/seo/grammar-loader.js";
import { getVocabWordBySlug } from "../lib/seo/vocab-loader.js";
import { scoreVietnameseCtrTitle, computeContentSha256 } from "../lib/seo-agent/guardrails-engine.js";

const OCR_NOISE_RE = /(Chỗ tr[oồ]ng|cân tinh từ|số nhiêu|đáp án đung|từ loai|[\uFFFD]|tailieuchuan)/i;

const SECTION_LABELS_VI = {
  ADV_CLOZE: "Đọc điền Quảng cáo / Thông báo (6 câu)",
  LEAFLET_CLOZE: "Đọc điền Tờ rơi / Hướng dẫn (6 câu)",
  ARRANGEMENT: "Sắp xếp Hội thoại / Lá thư / Đoạn văn (5 câu)",
  PASSAGE_CLOZE: "Đọc điền Khuyết Mệnh đề & Câu (5 câu)",
  READING_8Q: "Đọc hiểu Đoạn văn 8 câu (Paraphrase & Thông tin chi tiết)",
  READING_10Q: "Đọc hiểu Chuyên sâu 10 câu (Điền câu [I]-[IV] & Suy luận)",
};

const DRILL_SEO_SPECS = [
  {
    drillId: "arrangement",
    seoSlug: "sap-xep-cau-hoi-thoai",
    title: "Cách Làm Bài Sắp Xếp Hội Thoại & Đoạn Văn Tiếng Anh THPT",
    shortLabel: "Sắp xếp Hội thoại & Đoạn văn",
    targetKeyword: "cách làm bài sắp xếp câu tiếng anh thpt",
    examWeightVi: "Chiếm cố định 5/40 câu (1.25 điểm) trong đề thi Tốt nghiệp THPT chuẩn GDPT 2018.",
    formulaSummaryVi:
      "Chốt câu mở đầu (chào hỏi / câu chủ đề không chứa đại từ thay thế this/that/they/however) → nối cặp Hỏi–Đáp hoặc Nguyên nhân–Kết quả → chốt câu kết (tóm lại / lời chúc).",
    solvingStepsVi: [
      "Bước 1: Nhìn nhanh 4 đáp án A/B/C/D xem chữ cái nào đứng đầu nhiều nhất để khoanh vùng 2 ứng viên câu mở đầu.",
      "Bước 2: Loại ngay các câu bắt đầu bằng Also, However, Therefore, Moreover hoặc có đại từ This/These/Such chưa rõ quy chiếu.",
      "Bước 3: Tìm cặp dính chặt (câu hỏi – câu trả lời trực tiếp, hoặc First → Second/Next → Finally) để chốt đáp án trong 35 giây.",
    ],
    relatedLessonSlug: "cach-doi-cau-truc-tiep-sang-cau-gian-tiep",
  },
  {
    drillId: "clause-insertion",
    seoSlug: "dien-menh-de-vao-cho-trong",
    title: "Mẹo Làm Bài Đọc Điền Mệnh Đề Tiếng Anh THPT Chuẩn GDPT 2018",
    shortLabel: "Đọc điền Khuyết Mệnh đề",
    targetKeyword: "đọc điền mệnh đề tiếng anh thpt",
    examWeightVi: "Chiếm 3–5/40 câu (0.75–1.25 điểm) thuộc phần Đọc điền đoạn văn 5 câu.",
    formulaSummaryVi:
      "Xác định khung câu đã có Chủ ngữ (S) và Động từ chính (V_chính) chưa: nếu CHƯA có V_chính → chọn động từ chia thì; nếu ĐÃ đủ S + V_chính → chọn Mệnh đề quan hệ hoặc Rút gọn V-ing / V3-ed.",
    solvingStepsVi: [
      "Bước 1: Gạch chân Chủ ngữ chính và tìm xem trong câu đã có Động từ chia thì (finite verb) hay chưa.",
      "Bước 2: Kiểm tra dấu phẩy trước chỗ trống (, which... / , V-ing...) và sự hòa hợp số ít/số nhiều với danh từ đứng trước.",
      "Bước 3: Đối chiếu chủ ngữ ngầm khi gặp V-ing/Having V3 đầu câu để tránh lỗi Mệnh đề phân từ treo (Dangling Participle).",
    ],
    relatedLessonSlug: "menh-de-quan-he",
  },
  {
    drillId: "sentence-insertion",
    seoSlug: "dien-cau-vao-doan-van",
    title: "Chiến Thuật Điền Câu Vào Vị Trí [I] [II] [III] [IV] THPT",
    shortLabel: "Điền câu vào đoạn [I]–[IV]",
    targetKeyword: "cách làm dạng bài điền câu vào đoạn văn thpt",
    examWeightVi: "Câu phân loại 8.5–9.5+ xuất hiện trong bài Đọc hiểu 10 câu chuẩn đề minh họa Bộ GD.",
    formulaSummaryVi:
      "Bám sát 2 mỏ neo trong câu cần chèn: (1) Từ nối chuyển ý (However, For example, As a result) và (2) Từ quy chiếu (this trend, such policies, these researchers) phải khớp danh từ câu ngay trước nó.",
    solvingStepsVi: [
      "Bước 1: Đọc kỹ câu in đậm cần điền, khoanh tròn đại từ chỉ định (this/these/such + N) và liên từ đầu câu.",
      "Bước 2: Đặt thử vào từng vị trí [I], [II], [III], [IV]: câu đứng trước phải giới thiệu khái niệm mà đại từ quy chiếu tới.",
      "Bước 3: Kiểm tra câu đứng ngay sau vị trí chèn xem mạch ý có bị đứt gãy hay lặp ý không.",
    ],
    relatedLessonSlug: "lien-tu",
  },
  {
    drillId: "grammar-cloze",
    seoSlug: "doc-dien-ngu-phap-to-roi-thong-bao",
    title: "Bí Quyết Ăn Trọn Điểm Đọc Điền Quảng Cáo & Tờ Rơi THPT",
    shortLabel: "Đọc điền Quảng cáo & Tờ rơi",
    targetKeyword: "đọc điền quảng cáo tờ rơi tiếng anh thpt",
    examWeightVi: "Chiếm 12/40 câu đầu tiên (3.0 điểm) — phần gỡ điểm chắc chắn nhất để vượt mốc 7.5+.",
    formulaSummaryVi:
      "6 chuyên đề cố định luôn ra: (1) Từ loại POS, (2) Trật tự cụm danh từ (OSASCOMP + N chính), (3) Rút gọn mệnh đề quan hệ (V-ing/V-ed), (4) Giới từ, (5) Danh động từ / To-V, (6) Lượng từ (other/another/many/much).",
    solvingStepsVi: [
      "Bước 1: Không dịch cả bài trước — nhìn thẳng 4 đáp án A/B/C/D để nhận diện ngay câu hỏi kiểm tra Từ loại, Rút gọn hay Lượng từ.",
      "Bước 2: Nhìn 2 từ ngay trước và ngay sau chỗ trống (mạo từ a/an/the, giới từ, to-V) để khóa loại từ cần điền trong 10 giây.",
      "Bước 3: Với câu Trật tự từ 3 chữ, luôn xác định Danh từ gốc đặt cuối cùng, Tính từ chỉ tính chất đứng trước Danh từ phụ.",
    ],
    relatedLessonSlug: "cach-thanh-lap-tu",
  },
  {
    drillId: "collocation-phrasal",
    seoSlug: "cum-tu-co-dinh-va-cum-dong-tu",
    title: "Tổng Hợp Collocations & Phrasal Verbs Hay Thi THPT Nhất",
    shortLabel: "Collocations & Cụm động từ",
    targetKeyword: "collocation và phrasal verb thi thpt",
    examWeightVi: "Chiếm 4–6/40 câu (1.0–1.5 điểm) rải đều trong bài Tờ rơi và Đọc hiểu từ vựng ngữ cảnh.",
    formulaSummaryVi:
      "Học theo cụm Động từ + Tân ngữ cố định (make an effort, raise awareness, pose a threat, take measures) và gốc tiểu từ Phrasal Verb (up = tăng/hoàn tất, off = tách/hủy, out = cạn/phát hiện, on = tiếp tục).",
    solvingStepsVi: [
      "Bước 1: Nhìn danh từ tân ngữ đứng ngay sau chỗ trống (VD: '... awareness', '... a contribution') để khóa động từ đi kèm.",
      "Bước 2: Với Phrasal Verb 4 đáp án khác giới từ (put off / put up / put out / put on), dịch ngữ cảnh câu để loại 2 phương án trái nghĩa.",
      "Bước 3: Gom các cụm sai vào Sổ Lỗi Sai và ôn lặp lại bằng FSRS-4.5 thay vì học chay danh sách dài.",
    ],
    relatedLessonSlug: "gioi-tu",
  },
  {
    drillId: "paraphrase-inference",
    seoSlug: "viet-lai-cau-paraphrase-va-suy-luan",
    title: "Cách Làm Câu Paraphrase Gạch Chân & Suy Luận Đọc Hiểu THPT",
    shortLabel: "Paraphrase & Suy luận Đọc hiểu",
    targetKeyword: "cách làm câu paraphrase đọc hiểu tiếng anh thpt",
    examWeightVi: "Chiếm 4–6/40 câu (1.0–1.5 điểm) trong 2 bài đọc dài — chốt chặn phân loại điểm 8.5–10.",
    formulaSummaryVi:
      "Đáp án Paraphrase đúng phải giữ nguyên 100% quan hệ logic (Nhân–Quả, Nhượng bộ, Điều kiện) và mức độ khẳng định (may/often ≠ always/only); loại ngay đáp án thêm thắt so sánh nhất hoặc tuyệt đối hóa.",
    solvingStepsVi: [
      "Bước 1: Tách câu gốc in đậm trong bài thành 2 vế và xác định từ nối quan hệ (Although / Because / Unless / Not only...).",
      "Bước 2: Gạch bỏ ngay các đáp án chứa từ cực đoan không có trong câu gốc (only, all, never, completely, must).",
      "Bước 3: Với câu Suy luận (inferred), chọn phương án đi lùi 1 bước an toàn từ bằng chứng câu chữ thật trong đoạn được chỉ định.",
    ],
    relatedLessonSlug: "lien-tu",
  },
];

// Topic mapping between TOEIC/MinimalPairs topic IDs and 53 Grammar Lesson codes
const TOPIC_TO_LESSON_CODES = {
  GRM_PRON_CASE: ["POS_PRONOUNS"],
  PRONOUN_CASE_FLIP: ["POS_PRONOUNS"],
  PARTICIPLE_DIRECTION_FLIP: ["CLAUSE_RELATIVE", "POS_ADJECTIVES"],
  ADJ_ADV_SLOT_FLIP: ["POS_ADJECTIVES", "POS_ADVERBS"],
  PASSIVE_ACTIVE_VOICE_FLIP: ["VOICE_PASSIVE_BASIC", "VOICE_PASSIVE_SPECIAL"],
  PREP_VS_CONJ_FLIP: ["POS_PREPOSITIONS", "POS_CONJUNCTIONS"],
};

function toSeoSlug(examSlug) {
  return String(examSlug || "")
    .toLowerCase()
    .replace(/_/g, "-")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildCompactSeoTitle(exam, isDupSecond = false) {
  const yr = exam.year || 2026;
  if (exam.is_exclusive_original || String(exam.slug).startsWith("gp-thpt-2027")) {
    const num = String(exam.test_num || 1).padStart(2, "0");
    return `Đề Thi Thử THPT Tiếng Anh 2027 Đề ${num} (Đáp Án X-Ray)`;
  }
  let school = sanitizePublicText(exam.province_or_school || exam.title || "")
    .replace(/^Đề thi thử(?: TN)? THPT Tiếng Anh\s*\d*\s*[–\-:]\s*/i, "")
    .replace(/Sở Giáo dục và Đào tạo/gi, "Sở GD")
    .replace(/Trường THPT Chuyên/gi, "Chuyên")
    .replace(/Trường THPT/gi, "THPT")
    .trim();
  if (isDupSecond && !/\(Đề 2\)|Lần 2/i.test(school)) {
    school = `${school} (Đề 2)`;
  }
  let candidate = `Đề Thi Thử Tiếng Anh THPT ${yr} ${school} (Đáp Án)`;
  if (candidate.length > 60) {
    candidate = `Đề Tiếng Anh THPT ${yr} ${school} (Đáp Án)`;
  }
  if (candidate.length > 60) {
    const maxSchool = Math.max(18, 60 - `Đề Tiếng Anh THPT ${yr}  (Đáp Án)`.length);
    const trimmedSchool = school.slice(0, maxSchool).replace(/\s+\S*$/, "").trim();
    candidate = `Đề Tiếng Anh THPT ${yr} ${trimmedSchool} (Đáp Án)`;
  }
  return candidate;
}

function buildCleanMetaDescription(exam, displayTitle, themes) {
  const themeSnippet = themes.length > 0 ? ` Chủ đề đọc: ${themes[0].slice(0, 38)}.` : "";
  const base = `Làm ${displayTitle} chuẩn GDPT 2018 (40 câu · 50 phút): chấm điểm thang 10, bảng đáp án đầy đủ và giải thích X-Ray 5 tầng.${themeSnippet}`;
  if (base.length <= 156) return base;
  return `Làm ${displayTitle} chuẩn GDPT 2018 (40 câu/50 phút): chấm điểm thang 10, bảng đáp án và giải chi tiết X-Ray 5 tầng.`;
}

function extractFallbackThemes(passages = []) {
  const out = [];
  for (const p of passages) {
    const t = sanitizePublicText(p.title || p.topic || "");
    if (t && t.length >= 6 && t.length <= 75 && !out.includes(t)) {
      out.push(t);
      continue;
    }
    const content = sanitizePublicText(p.content || p.text || "");
    const firstLine = content.split(/[\r\n.!?]+/)[0]?.trim() || "";
    if (firstLine.length >= 10 && firstLine.length <= 68 && !out.includes(firstLine)) {
      out.push(firstLine);
    }
    if (out.length >= 3) break;
  }
  return out.length > 0 ? out : ["Chủ đề Đọc hiểu Học thuật & Đời sống GDPT 2018"];
}

function projectCleanQuestion(q, fallbackNum = 1) {
  const expl =
    sanitizePublicText(q.explanation_vi || "").length >= 45
      ? sanitizePublicText(q.explanation_vi)
      : sanitizePublicText(q.structured_explanation?.rule?.explanation || q.explanation_vi || "");

  const ai = q.ai_analysis || {};
  const xr = ai.sentence_xray || null;
  const utterances = Array.isArray(q.utterances)
    ? q.utterances.slice(0, 6).map((u) => ({
        label: sanitizePublicText(String(u.label || "")),
        speaker: sanitizePublicText(String(u.speaker || "")),
        text: sanitizePublicText(String(u.text || u.content || "")),
      }))
    : [];

  return {
    number: Number(q.number || fallbackNum),
    sectionType: String(q.section_type || "ADV_CLOZE"),
    sectionLabelVi: SECTION_LABELS_VI[q.section_type] || "Câu hỏi chuẩn GDPT 2018",
    subtype: String(q.question_subtype || ""),
    stem: sanitizePublicText(q.stem || ""),
    contextSentence: sanitizePublicText(q.context_sentence || q.passage_excerpt || ""),
    utterances,
    options: {
      A: sanitizePublicText(String(q.options?.A || "")),
      B: sanitizePublicText(String(q.options?.B || "")),
      C: sanitizePublicText(String(q.options?.C || "")),
      D: sanitizePublicText(String(q.options?.D || "")),
    },
    correctAnswer: String(q.correct_answer || "A").trim().toUpperCase(),
    keyClue: sanitizePublicText(String(q.key_clue || "")).slice(0, 140),
    explanationVi: expl.slice(0, 460),
    topicNameVi: sanitizePublicText(ai.primary_topic_name_vi || q.structured_explanation?.rule?.topic || ""),
    microRuleFormulaVi: sanitizePublicText(ai.micro_rule_formula_vi || q.structured_explanation?.rule?.formula || "").slice(0, 220),
    commonTrapWarningVi: sanitizePublicText(ai.common_trap_warning_vi || "").slice(0, 220),
    calibratedBand: Number(ai.irt_3pl?.calibrated_thpt_band || 7.5),
    sentenceXray: xr
      ? {
          leftBadge: sanitizePublicText(xr.left_badge || ""),
          leftAnchor: sanitizePublicText(xr.left_anchor_words || ""),
          blankSlot: sanitizePublicText(xr.blank_slot || ""),
          rightAnchor: sanitizePublicText(xr.right_anchor_words || ""),
          rightBadge: sanitizePublicText(xr.right_badge || ""),
          requiredRole: sanitizePublicText(xr.required_grammatical_role || ""),
        }
      : null,
  };
}

function main() {
  console.log("=== M12.2B: Building Sharded SEO Knowledge Graph ===");

  const { flatLessons } = getGrammarCatalog();
  const lessonByCode = new Map();
  for (const entry of flatLessons) {
    lessonByCode.set(entry.summary.code, entry.summary);
  }

  const examsIndex = JSON.parse(fs.readFileSync("data/thpt/exams_index.json", "utf8"));

  // Sort exams by SEO Priority Rank: 1) 2026 Sở GD (13), 2) 2027 Exclusive (20), 3) 2025 Sở GD/Chuyên (48)
  const sortedExams = [...examsIndex].sort((a, b) => {
    const tier = (e) => (e.year === 2026 ? 1 : e.year === 2027 || e.is_exclusive_original ? 2 : 3);
    const ta = tier(a), tb = tier(b);
    if (ta !== tb) return ta - tb;
    return Number(a.test_num || 0) - Number(b.test_num || 0) || String(a.slug).localeCompare(String(b.slug));
  });

  const shardsDir = path.join("data", "seo", "thpt_exams");
  fs.mkdirSync(shardsDir, { recursive: true });

  const seenTitles = new Set();
  const provinceBuckets = new Map();
  const indexItems = [];

  // Stats accumulators for 53 grammar lessons
  const grammarThptStats = new Map(); // lessonCode -> { qCount, examsSet, bandsSum, samples }
  const inboundGraph = new Map(); // path -> Set(sourcePaths)
  const addLink = (fromPath, toPath) => {
    if (!fromPath || !toPath || fromPath === toPath) return;
    if (!inboundGraph.has(toPath)) inboundGraph.set(toPath, new Set());
    inboundGraph.get(toPath).add(fromPath);
  };

  sortedExams.forEach((ex, idx) => {
    const priorityRank = idx + 1;
    const seoSlug = toSeoSlug(ex.slug);
    const examPath = `/de-thi-thpt/${seoSlug}`;
    const answerPath = `/de-thi-thpt/${seoSlug}/dap-an`;

    const rawPath = path.join("public", ex.json_path.replace(/^\/+/, ""));
    const fullExam = JSON.parse(fs.readFileSync(rawPath, "utf8"));
    const sm = fullExam.seo_metadata || {};

    let displayTitle = sanitizePublicText(ex.title || fullExam.title || "");
    const isDup = seenTitles.has(displayTitle.toLowerCase()) || ex.slug === "2026_so-gd-ninh-binh-2";
    if (isDup && !/\(Đề 2\)/i.test(displayTitle)) {
      displayTitle = `${displayTitle} (Đề 2)`;
    }
    seenTitles.add(displayTitle.toLowerCase());

    const seoTitle = buildCompactSeoTitle(ex, isDup);
    const themesRaw = (sm.reading_themes || ex.reading_themes || [])
      .map((t) => sanitizePublicText(t))
      .filter(Boolean);
    const readingThemes = themesRaw.length > 0 ? themesRaw.slice(0, 4) : extractFallbackThemes(fullExam.passages);
    const metaDescription = buildCleanMetaDescription(ex, displayTitle, readingThemes);
    const ctrEval = scoreVietnameseCtrTitle(seoTitle, `đề thi tiếng anh thpt ${ex.year || 2026}`);

    const provinceSlug = sanitizePublicText(sm.province_slug || "khac").toLowerCase();
    const provinceName = sanitizePublicText(sm.province_name || ex.province_or_school || "Toàn quốc");

    if (provinceSlug && provinceSlug !== "grammarpro-doc-quyen" && provinceSlug !== "khac") {
      if (!provinceBuckets.has(provinceSlug)) {
        provinceBuckets.set(provinceSlug, {
          provinceSlug,
          provinceName,
          exams: [],
        });
      }
      provinceBuckets.get(provinceSlug).exams.push({
        seoSlug,
        examSlug: ex.slug,
        displayTitle,
        year: ex.year,
        targetBand: sanitizePublicText(ex.target_band || sm.target_band || "Chuẩn 7.5–8.5"),
      });
    }

    // Section breakdown & grammar lesson frequency in this exam
    const sectionBreakdown = {};
    const examLessonCounts = new Map();
    const cleanCandidates = [];
    const allQuestions = fullExam.questions || [];

    for (const q of allQuestions) {
      const st = q.section_type || "ADV_CLOZE";
      sectionBreakdown[st] = (sectionBreakdown[st] || 0) + 1;

      const lCode = q.linked_lesson_id || "";
      if (lessonByCode.has(lCode)) {
        examLessonCounts.set(lCode, (examLessonCounts.get(lCode) || 0) + 1);
        if (!grammarThptStats.has(lCode)) {
          grammarThptStats.set(lCode, { qCount: 0, examsSet: new Set(), bandsSum: 0, samples: [] });
        }
        const stObj = grammarThptStats.get(lCode);
        stObj.qCount += 1;
        stObj.examsSet.add(seoSlug);
        stObj.bandsSum += Number(q.ai_analysis?.irt_3pl?.calibrated_thpt_band || 7.5);
      }

      const rawCheck = `${q.context_sentence || ""} ${q.stem || ""} ${q.explanation_vi || ""}`;
      const hasPromptContent =
        (q.context_sentence && q.context_sentence.trim().length >= 20) ||
        (Array.isArray(q.utterances) && q.utterances.length >= 3) ||
        (q.stem && q.stem.trim().length >= 15);

      if (hasPromptContent && !OCR_NOISE_RE.test(rawCheck)) {
        cleanCandidates.push(q);
        if (lessonByCode.has(lCode)) {
          const stObj = grammarThptStats.get(lCode);
          if (
            stObj.samples.length < 4 &&
            q.context_sentence &&
            q.context_sentence.length >= 35 &&
            q.context_sentence.length <= 230 &&
            !stObj.samples.some((s) => s.examSeoSlug === seoSlug)
          ) {
            stObj.samples.push({
              ...projectCleanQuestion(q),
              examSeoSlug: seoSlug,
              examTitle: displayTitle,
            });
          }
        }
      }
    }

    // Select 5 diverse clean sample questions across distinct section types
    const pickedSamples = [];
    const usedSections = new Set();
    const usedNums = new Set();
    for (const q of cleanCandidates) {
      if (pickedSamples.length >= 5) break;
      if (!usedSections.has(q.section_type)) {
        usedSections.add(q.section_type);
        usedNums.add(q.number);
        pickedSamples.push(projectCleanQuestion(q));
      }
    }
    for (const q of cleanCandidates) {
      if (pickedSamples.length >= 5) break;
      if (!usedNums.has(q.number)) {
        usedNums.add(q.number);
        pickedSamples.push(projectCleanQuestion(q));
      }
    }

    // Answer key 40 items + Top 8 hardest solutions (excluding sample question numbers where possible)
    const answerKey = allQuestions
      .map((q) => ({
        n: Number(q.number),
        a: String(q.correct_answer || "A").trim().toUpperCase(),
        s: String(q.section_type || ""),
        band: Number(q.ai_analysis?.irt_3pl?.calibrated_thpt_band || 7.5),
      }))
      .sort((a, b) => a.n - b.n);

    const hardestPool = [...cleanCandidates]
      .filter((q) => !usedNums.has(q.number))
      .sort(
        (a, b) =>
          Number(b.ai_analysis?.irt_3pl?.calibrated_thpt_band || 0) -
          Number(a.ai_analysis?.irt_3pl?.calibrated_thpt_band || 0)
      );
    const hardestSolutions = hardestPool.slice(0, 8).map((q) => projectCleanQuestion(q));

    // Related Grammar, Vocab, and Drills (for 2-way internal link graph Gate G11)
    const relatedGrammarLessons = [...examLessonCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([code, cnt]) => {
        const ls = lessonByCode.get(code);
        addLink(examPath, `/ngu-phap/${ls.slug}`);
        addLink(`/ngu-phap/${ls.slug}`, examPath);
        return { code, slug: ls.slug, titleVi: ls.titleVi, questionCountInExam: cnt };
      });

    const relatedVocabWords = [];
    for (const vb of fullExam.vocab_bank || []) {
      if (relatedVocabWords.length >= 6) break;
      const vSlug = String(vb.word || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const matched = vSlug ? getVocabWordBySlug(vSlug) : null;
      if (matched?.card?.isIndexable && !relatedVocabWords.some((x) => x.slug === vSlug)) {
        relatedVocabWords.push({
          slug: vSlug,
          word: matched.card.word,
          meaningVi: matched.card.meaningVi,
        });
        addLink(examPath, `/tu-vung-toeic/${vSlug}`);
      }
    }

    const relatedDrills = [
      DRILL_SEO_SPECS[idx % DRILL_SEO_SPECS.length],
      DRILL_SEO_SPECS[(idx + 3) % DRILL_SEO_SPECS.length],
    ].map((d) => {
      addLink(examPath, `/luyen-thi-thpt/${d.seoSlug}`);
      addLink(`/luyen-thi-thpt/${d.seoSlug}`, examPath);
      return { seoSlug: d.seoSlug, shortLabel: d.shortLabel, drillId: d.drillId };
    });

    addLink("/de-thi-thpt", examPath);
    addLink(examPath, "/de-thi-thpt");
    addLink(examPath, answerPath);
    addLink(answerPath, examPath);
    addLink(answerPath, "/de-thi-thpt");

    const readingWords = Number(ex.reading_words || 1150);
    const targetBand = sanitizePublicText(ex.target_band || sm.target_band || "Chuẩn 7.5–8.5");
    const answerFirstVi = `${displayTitle} được thiết kế đúng cấu trúc đề minh họa Tốt nghiệp THPT mới (GDPT 2018) gồm 40 câu trắc nghiệm làm trong 50 phút (độ dài văn bản ~${readingWords} từ, dải điểm mục tiêu ${targetBand}), phủ trọn 6 phần từ Đọc điền Tờ rơi, Sắp xếp Hội thoại đến Đọc hiểu 10 câu chủ đề ${readingThemes.slice(0, 2).join(" & ")}.`;

    const faqs = [
      {
        question: `${displayTitle} có cấu trúc gồm những phần nào?`,
        answer: `Đề gồm 40 câu / 50 phút theo đúng ma trận GDPT 2018: Đọc điền Quảng cáo (${sectionBreakdown.ADV_CLOZE || 6} câu), Tờ rơi (${sectionBreakdown.LEAFLET_CLOZE || 6} câu), Sắp xếp đoạn hội thoại/văn bản (${sectionBreakdown.ARRANGEMENT || 5} câu), Đọc điền mệnh đề (${sectionBreakdown.PASSAGE_CLOZE || 5} câu) và 2 bài Đọc hiểu (${(sectionBreakdown.READING_8Q || 8) + (sectionBreakdown.READING_10Q || 10)} câu).`,
      },
      {
        question: `Đề thi này phù hợp với học sinh mục tiêu bao nhiêu điểm?`,
        answer: `Đề được cân chỉnh độ khó IRT thực tế ở ngưỡng ${targetBand}/10, giúp học sinh nắm chắc 7.0 điểm nền tảng và rèn phản xạ xử lý nhóm câu phân loại 8.5–9.5+ (Điền câu [I]–[IV], Paraphrase & Suy luận).`,
      },
      {
        question: `Làm sao xem bảng đáp án 40 câu và lời giải chi tiết từng bẫy?`,
        answer: `Bạn có thể bấm vào trang Bảng đáp án của đề để tra nhanh 40 câu kèm 8 câu bẫy khó nhất, hoặc vào Phòng thi bấm giờ 50 phút trên GrammarPro để chấm điểm tự động và mở giải thích X-Ray 5 tầng.`,
      },
    ];

    const bodyForHash = JSON.stringify({
      seoTitle,
      answerFirstVi,
      readingThemes,
      samples: pickedSamples.map((s) => s.contextSentence || s.stem),
    });
    const contentSha256 = computeContentSha256(bodyForHash);

    const shard = {
      priorityRank,
      seoSlug,
      examSlug: ex.slug,
      displayTitle,
      seoTitle,
      metaDescription,
      ctrTitleScore: ctrEval.score,
      year: Number(ex.year || 2026),
      isExclusiveOriginal: Boolean(ex.is_exclusive_original),
      hasBilingual: Boolean(ex.has_bilingual),
      provinceSlug,
      provinceName,
      totalQuestions: 40,
      durationMinutes: 50,
      readingWords,
      targetBand,
      readingThemes,
      sectionBreakdown,
      answerFirstVi,
      sampleQuestions: pickedSamples,
      answerKey,
      hardestSolutions,
      faqs,
      relatedGrammarLessons,
      relatedVocabWords,
      relatedDrills,
      honestLastmod: "2026-12-11",
      contentSha256,
    };

    fs.writeFileSync(path.join(shardsDir, `${seoSlug}.json`), JSON.stringify(shard, null, 2), "utf8");

    indexItems.push({
      priorityRank,
      seoSlug,
      examSlug: ex.slug,
      displayTitle,
      seoTitle,
      metaDescription,
      year: shard.year,
      isExclusiveOriginal: shard.isExclusiveOriginal,
      hasBilingual: shard.hasBilingual,
      provinceSlug,
      provinceName,
      targetBand,
      readingWords,
      readingThemes: readingThemes.slice(0, 2),
      honestLastmod: "2026-12-11",
      contentSha256,
    });
  });

  // Wire neighbor exam links (prev/next) so every exam & answer page has >= 3 inbound links!
  for (let i = 0; i < indexItems.length; i++) {
    const cur = `/de-thi-thpt/${indexItems[i].seoSlug}`;
    const prev = `/de-thi-thpt/${indexItems[(i - 1 + indexItems.length) % indexItems.length].seoSlug}`;
    const next = `/de-thi-thpt/${indexItems[(i + 1) % indexItems.length].seoSlug}`;
    addLink(prev, cur);
    addLink(next, cur);
    addLink(`${prev}/dap-an`, `${cur}/dap-an`);
    addLink(`${next}/dap-an`, `${cur}/dap-an`);
  }

  // Filter provinces with >= 3 exams (Zero Thin Content!)
  const provinces = [...provinceBuckets.values()]
    .filter((p) => p.exams.length >= 3)
    .sort((a, b) => b.exams.length - a.exams.length)
    .map((p) => {
      const pPath = `/de-thi-thpt/tinh/${p.provinceSlug}`;
      addLink("/de-thi-thpt", pPath);
      for (const e of p.exams) {
        addLink(pPath, `/de-thi-thpt/${e.seoSlug}`);
        addLink(`/de-thi-thpt/${e.seoSlug}`, pPath);
      }
      return {
        provinceSlug: p.provinceSlug,
        provinceName: p.provinceName,
        examCount: p.exams.length,
        seoTitle: `Bộ ${p.exams.length} Đề Thi Thử Tiếng Anh THPT ${p.provinceName} Có Đáp Án`,
        metaDescription: `Tuyển tập ${p.exams.length} đề thi thử Tốt nghiệp THPT môn Tiếng Anh của Sở GD & các trường ${p.provinceName} chuẩn GDPT 2018 (40 câu/50 phút) kèm đáp án và giải X-Ray.`,
        honestLastmod: "2026-12-11",
        exams: p.exams,
      };
    });

  // Build 6 Drill SEO Pages with 3 clean sample questions each
  const drills = DRILL_SEO_SPECS.map((spec) => {
    const drillFile = path.join("public", "data", "thpt", "drills", `${spec.drillId}.json`);
    const rawD = fs.existsSync(drillFile) ? JSON.parse(fs.readFileSync(drillFile, "utf8")) : [];
    const qs = Array.isArray(rawD) ? rawD : rawD.questions || rawD.items || [];
    const cleanQs = qs
      .filter((q) => {
        const txt = `${q.context_sentence || ""} ${q.stem || ""} ${q.explanation_vi || ""}`;
        const hasBody =
          (q.context_sentence && q.context_sentence.length >= 20) ||
          (Array.isArray(q.utterances) && q.utterances.length >= 3) ||
          (q.stem && q.stem.length >= 15);
        return hasBody && !OCR_NOISE_RE.test(txt);
      })
      .slice(0, 3)
      .map((q, idx) => projectCleanQuestion(q, idx + 1));

    const dPath = `/luyen-thi-thpt/${spec.seoSlug}`;
    addLink("/de-thi-thpt", dPath);
    addLink(dPath, `/ngu-phap/${spec.relatedLessonSlug}`);

    return {
      ...spec,
      totalQuestionsInPack: qs.length,
      metaDescription: `${spec.title} (${qs.length} câu thực chiến chuẩn GDPT 2018): công thức cốt lõi, 3 bước giải nhanh, bẫy hay sai và 3 câu luyện tập có đáp án X-Ray.`,
      sampleQuestions: cleanQs,
      faqs: [
        {
          question: `Dạng bài ${spec.shortLabel} chiếm bao nhiêu điểm trong đề thi THPT mới?`,
          answer: spec.examWeightVi,
        },
        {
          question: `Công thức và dấu hiệu giải nhanh dạng ${spec.shortLabel} là gì?`,
          answer: spec.formulaSummaryVi,
        },
      ],
      honestLastmod: "2026-12-11",
    };
  });

  fs.writeFileSync("data/seo/thpt_drills_seo.json", JSON.stringify({ generatedAt: "2026-12-11", drills }, null, 2), "utf8");

  const drillsSummary = drills.map(({ sampleQuestions, ...summaryOnly }) => summaryOnly);
  const indexPayload = {
    generatedAt: "2026-12-11",
    totalExams: indexItems.length,
    totalProvincesEligible: provinces.length,
    totalDrills: drills.length,
    provinces,
    drills: drillsSummary,
    exams: indexItems,
  };
  const indexJsonStr = JSON.stringify(indexPayload);
  fs.writeFileSync("data/seo/thpt_seo_index.json", indexJsonStr, "utf8");

  // 3. Build data/seo/grammar_exam_examples.json (Corpus Frequency Stats + THPT Real Qs + Minimal Pairs)
  const mpRaw = JSON.parse(fs.readFileSync("data/ds/minimal_pairs_lite.json", "utf8"));
  const mpByLessonCode = new Map();
  for (const mp of Object.values(mpRaw.by_original_id || {})) {
    const codes = [
      ...(TOPIC_TO_LESSON_CODES[mp.topic_id] || []),
      ...(TOPIC_TO_LESSON_CODES[mp.rule_type] || []),
    ];
    for (const c of codes) {
      if (!mpByLessonCode.has(c)) {
        mpByLessonCode.set(c, {
          ruleType: mp.rule_type,
          stem: sanitizePublicText(mp.stem || ""),
          options: {
            A: sanitizePublicText(String(mp.options?.A || "")),
            B: sanitizePublicText(String(mp.options?.B || "")),
            C: sanitizePublicText(String(mp.options?.C || "")),
            D: sanitizePublicText(String(mp.options?.D || "")),
          },
          correctAnswer: String(mp.correct_answer || "A").toUpperCase(),
          origAnswer: String(mp.orig_answer || "B").toUpperCase(),
          whatChangedVi: sanitizePublicText(mp.what_changed_vi || ""),
        });
      }
    }
  }

  const grammarExamplesByCode = {};
  for (const entry of flatLessons) {
    const code = entry.summary.code;
    const st = grammarThptStats.get(code);
    const avgBand = st && st.qCount > 0 ? Number((st.bandsSum / st.qCount).toFixed(2)) : null;
    grammarExamplesByCode[code] = {
      lessonCode: code,
      slug: entry.summary.slug,
      corpusStats: st
        ? {
            thptQuestionCount: st.qCount,
            thptExamsAppearingCount: st.examsSet.size,
            totalThptExams: indexItems.length,
            avgThptIrtBand: avgBand,
          }
        : null,
      thptQuestions: st ? st.samples.slice(0, 2) : [],
      minimalPair: mpByLessonCode.get(code) || null,
    };
  }
  fs.writeFileSync("data/seo/grammar_exam_examples.json", JSON.stringify(grammarExamplesByCode, null, 2), "utf8");

  // 4. Build data/seo/seo_internal_graph.json
  const inboundCounts = {};
  for (const [target, sources] of inboundGraph.entries()) {
    inboundCounts[target] = sources.size;
  }
  fs.writeFileSync(
    "data/seo/seo_internal_graph.json",
    JSON.stringify(
      {
        generatedAt: "2026-12-11",
        totalNodesTracked: Object.keys(inboundCounts).length,
        minInboundOnThptExams: Math.min(
          ...indexItems.map((e) => inboundCounts[`/de-thi-thpt/${e.seoSlug}`] || 0)
        ),
        inboundCounts,
      },
      null,
      2
    ),
    "utf8"
  );

  console.log(
    JSON.stringify(
      {
        thptIndexSizeKB: Math.round(Buffer.byteLength(indexJsonStr, "utf8") / 1024),
        examsSharded: indexItems.length,
        provincesEligible: provinces.length,
        drillsReady: drills.length,
        grammarLessonsWithThptCorpusStats: [...grammarThptStats.keys()].length,
        grammarLessonsWithMinimalPairs: mpByLessonCode.size,
        minInboundLinksOnThptExams: Math.min(
          ...indexItems.map((e) => inboundCounts[`/de-thi-thpt/${e.seoSlug}`] || 0)
        ),
      },
      null,
      2
    )
  );
}

main();
