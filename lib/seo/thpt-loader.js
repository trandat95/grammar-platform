/**
 * Phase 12 + SEO/GEO Rescue v3.0: Server-Only Sharded THPT SEO Data Loader
 * - Reads lightweight data/seo/thpt_seo_index.json + per-exam shard data/seo/thpt_exams/[seoSlug].json
 * - Deduplicates 8 Chẵn/Lẻ/902/904 variant exams (301 redirected in next.config.js)
 * - Unlocks 100% of unique real Sở GD & Trường THPT exams (53 exams) + Top 5 2027 Exclusive bilingual exams (58 total)
 * - Filters out <3-exam thin province hubs & non-indexable vocab/grammar links (0 noindex link leaks)
 */

import fs from "fs";
import path from "path";
import { supabaseServer } from "../supabase/server.js";
import { isVocabSlugIndexable } from "./vocab-loader.js";

export const THPT_DUPLICATE_REDIRECT_MAP = {
  "2026-kscl-so-gd-hung-yen-ma-de-le-1109": "2026-kscl-so-gd-hung-yen",
  "2026-so-gd-bac-ninh-de-le": "2026-so-gd-bac-ninh",
  "2026-so-gd-dt-bac-ninh-ma-de-chan": "2026-so-gd-bac-ninh",
  "2026-so-ninh-binh-l1": "2026-so-gd-ninh-binh",
  "2025-lien-truong-thpt-nghe-an-ma-de-le": "2025-lien-truong-thpt-nghe-an-ma-de-chan",
  "2025-so-giao-duc-va-dao-tao-tuyen-quang-ma-de-le": "2025-so-giao-duc-va-dao-tao-tuyen-quang-ma-de-chan",
  "2025-so-giao-duc-va-dao-tao-vinh-phuc-ma-de-902": "2025-so-giao-duc-va-dao-tao-vinh-phuc-ma-de-901",
  "2025-so-giao-duc-va-dao-tao-vinh-phuc-ma-de-904": "2025-so-giao-duc-va-dao-tao-vinh-phuc-ma-de-901",
};

const EXCLUSIVE_2027_INDEXABLE_SLUGS = new Set([
  "gp-thpt-2027-01",
  "gp-thpt-2027-02",
  "gp-thpt-2027-03",
  "gp-thpt-2027-04",
  "gp-thpt-2027-05",
]);

const NON_INDEXABLE_GRAMMAR_SLUGS = new Set([
  "nhan-manh-trong-phat-am",
  "mot-so-tu-duoc-su-dung-duoi-dang-dong-tu-va-danh-tu",
  "tu-viet-tat-acronyms",
]);

const SECTION_LABELS_VI = {
  ADV_CLOZE: "Đọc điền Quảng cáo",
  LEAFLET_CLOZE: "Đọc điền Tờ rơi",
  ARRANGEMENT: "Sắp xếp Hội thoại & Đoạn văn",
  PASSAGE_CLOZE: "Đọc điền Khuyết mệnh đề",
  READING_8Q: "Đọc hiểu 8 câu",
  READING_10Q: "Đọc hiểu chuyên sâu 10 câu",
};

let _cachedIndex = null;
let _cachedDrillsFull = null;
let _cachedThptLimit = 81;
let _cachedThptLimitAt = 0;

function normalizeExamRecord(exam) {
  if (!exam) return exam;
  const slug = String(exam.seoSlug || "").toLowerCase();
  const isDuplicate = Boolean(THPT_DUPLICATE_REDIRECT_MAP[slug]);
  const isExclusive = Boolean(exam.isExclusiveOriginal || slug.startsWith("gp-thpt-2027-"));
  const isIndexable = !isDuplicate && (!isExclusive || EXCLUSIVE_2027_INDEXABLE_SLUGS.has(slug));

  if (isExclusive) {
    const m = slug.match(/(\d{2})$/);
    const num = m ? m[1] : "01";
    return {
      ...exam,
      isIndexable,
      displayTitle: `Đề Thi Thử Tốt Nghiệp THPT Tiếng Anh 2027 Chuẩn Cấu Trúc Mới — Đề Số ${num} (Có Đáp Án & Dịch Song Ngữ)`,
      seoTitle: `Đề Thi Thử THPT Tiếng Anh 2027 Chuẩn Mới Đề ${num} (Đáp Án)`,
      metaDescription: `Đề thi thử Tốt nghiệp THPT môn Tiếng Anh 2027 chuẩn cấu trúc mới Đề số ${num} (40 câu/50 phút, dịch song ngữ Anh–Việt): bảng 40 đáp án và giải chi tiết X-Ray.`,
    };
  }

  return {
    ...exam,
    isIndexable,
  };
}

export async function getUnlockedThptSitemapLimit() {
  const now = Date.now();
  if (_cachedThptLimitAt && now - _cachedThptLimitAt < 5 * 60 * 1000) {
    return _cachedThptLimit;
  }
  try {
    const { data: cfg } = await supabaseServer
      .from("seo_agent_config")
      .select("thpt_sitemap_limit")
      .eq("id", "default")
      .maybeSingle();
    if (cfg && Number.isFinite(Number(cfg.thpt_sitemap_limit))) {
      _cachedThptLimit = Math.min(81, Math.max(0, Number(cfg.thpt_sitemap_limit)));
    }
  } catch {
    // Keep last known safe limit
  }
  _cachedThptLimitAt = now;
  return _cachedThptLimit;
}

export function getThptSeoIndex() {
  if (_cachedIndex) return _cachedIndex;
  const p = path.join(process.cwd(), "data", "seo", "thpt_seo_index.json");
  if (!fs.existsSync(p)) {
    _cachedIndex = { exams: [], provinces: [], drills: [], totalExams: 0, totalIndexableExams: 0 };
    return _cachedIndex;
  }
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const dedupedExams = (raw.exams || [])
    .filter((e) => !THPT_DUPLICATE_REDIRECT_MAP[e.seoSlug])
    .map(normalizeExamRecord);

  const provinces = (raw.provinces || []).map((prov) => {
    const provExams = (prov.exams || [])
      .filter((e) => !THPT_DUPLICATE_REDIRECT_MAP[e.seoSlug])
      .map(normalizeExamRecord);
    const count = provExams.length;
    const isIndexable = count >= 3;
    return {
      ...prov,
      examCount: count,
      isIndexable,
      seoTitle:
        count >= 2
          ? `Bộ ${count} Đề Thi Thử Tiếng Anh THPT ${prov.provinceName} Có Đáp Án`
          : `Đề Thi Thử Tiếng Anh THPT ${prov.provinceName} Chuẩn Mới (Đáp Án)`,
      metaDescription: `Tuyển tập ${count} đề thi thử Tốt nghiệp THPT môn Tiếng Anh của Sở GD & trường THPT ${prov.provinceName} chuẩn cấu trúc mới 2027 (40 câu/50p) kèm bảng đáp án và giải X-Ray.`,
      exams: provExams,
    };
  });

  _cachedIndex = {
    ...raw,
    totalRawExams: raw.totalExams || 81,
    totalExams: dedupedExams.length,
    totalIndexableExams: dedupedExams.filter((e) => e.isIndexable).length,
    exams: dedupedExams,
    provinces,
  };
  return _cachedIndex;
}

export function getAllThptExamSeoSlugs(limit = null, { indexableOnly = false } = {}) {
  const { exams = [] } = getThptSeoIndex();
  const filtered = indexableOnly ? exams.filter((e) => e.isIndexable) : exams;
  const list = limit && limit > 0 ? filtered.slice(0, limit) : filtered;
  return list.map((e) => e.seoSlug);
}

function buildDynamicThptFaqs(shard, variantIndex = 0) {
  const themesText = (shard.readingThemes || []).filter(Boolean).slice(0, 2).join(" & ") || "đời sống xã hội & học thuật";
  const topGrammar = (shard.relatedGrammarLessons || [])
    .slice(0, 3)
    .map((g) => `${g.titleVi} (${g.questionCountInExam} câu)`)
    .join(", ") || "Từ loại, Mệnh đề quan hệ và Liên từ";
  const topVocab = (shard.relatedVocabWords || [])
    .slice(0, 4)
    .map((v) => v.word)
    .join(", ") || "từ vựng đọc hiểu C1";
  const hardest = (shard.hardestSolutions || [])[0];
  const hardestRef = hardest
    ? `Câu ${hardest.number} (${hardest.sectionLabelVi}, ngưỡng IRT ${hardest.calibratedBand}/10)`
    : `nhóm câu Điền câu [I]–[IV] và Paraphrase`;

  const v = Math.abs(variantIndex) % 4;
  const q1 = [
    {
      question: `${shard.displayTitle} xoay quanh những chủ đề đọc hiểu và ngữ pháp nào?`,
      answer: `Văn bản trong đề dài khoảng ${shard.readingWords || 1100} từ, khai thác chủ đề "${themesText}". Nhóm ngữ pháp chiếm tỷ trọng lớn nhất gồm ${topGrammar}.`,
    },
    {
      question: `Trọng tâm kiến thức xuất hiện trong ${shard.displayTitle} là gì?`,
      answer: `Khảo sát 40 câu của ${shard.displayTitle} ghi nhận tần suất cao ở ${topGrammar}, kết hợp bài đọc học thuật về "${themesText}" và từ vựng như ${topVocab}.`,
    },
    {
      question: `Cấu trúc văn bản và từ vựng của ${shard.displayTitle} có gì đáng chú ý?`,
      answer: `Đề có độ dài ~${shard.readingWords || 1100} từ xoay quanh "${themesText}", yêu cầu nắm chắc các từ khóa (${topVocab}) cùng nền tảng ${topGrammar}.`,
    },
    {
      question: `Cần ôn kỹ mảng nào trước khi bấm giờ làm ${shard.displayTitle}?`,
      answer: `Thí sinh tại ${shard.provinceName} hoặc ôn mục tiêu ${shard.targetBand} nên rà lại ${topGrammar} và nhóm từ vựng chủ đề "${themesText}" (${topVocab}).`,
    },
  ][v];

  const q2 = [
    {
      question: `Câu phân loại điểm 8.5–9.5+ trong ${shard.displayTitle} nằm ở đâu?`,
      answer: `Đề phân hóa mạnh ở mức ${shard.targetBand}, tiêu biểu là ${hardestRef}. Bạn có thể đối chiếu trọn bộ 8 câu bẫy khó nhất tại trang Đáp án của đề.`,
    },
    {
      question: `Độ khó IRT của ${shard.displayTitle} phù hợp với mục tiêu điểm nào?`,
      answer: `Ma trận 40 câu của đề được định chuẩn cho dải điểm ${shard.targetBand}, trong đó chốt chặn phân loại điểm 9+ nằm ở ${hardestRef}.`,
    },
  ][v % 2];

  return [q1, q2];
}

export function getThptExamShardBySeoSlug(seoSlug) {
  const clean = String(seoSlug || "").toLowerCase().replace(/[^a-z0-9-]+/g, "");
  if (!clean || THPT_DUPLICATE_REDIRECT_MAP[clean]) return null;
  const shardPath = path.join(process.cwd(), "data", "seo", "thpt_exams", `${clean}.json`);
  if (!fs.existsSync(shardPath)) return null;
  const rawShard = JSON.parse(fs.readFileSync(shardPath, "utf8"));
  const shard = normalizeExamRecord(rawShard);

  const index = getThptSeoIndex();
  const indexableExams = (index.exams || []).filter((e) => e.isIndexable);
  const idx = indexableExams.findIndex((e) => e.seoSlug === clean);

  shard.relatedGrammarLessons = (shard.relatedGrammarLessons || []).filter(
    (ls) => ls?.slug && !NON_INDEXABLE_GRAMMAR_SLUGS.has(ls.slug)
  );
  shard.relatedVocabWords = (shard.relatedVocabWords || []).map((vw) => ({
    ...vw,
    isIndexable: isVocabSlugIndexable(vw.slug),
  }));
  shard.sectionBreakdownVi = Object.entries(shard.sectionBreakdown || {}).map(([k, cnt]) => ({
    key: k,
    labelVi: SECTION_LABELS_VI[k] || k,
    count: cnt,
  }));

  const themesShort = (shard.readingThemes || []).filter(Boolean).slice(0, 2).join(" & ");
  const topGrmShort = (shard.relatedGrammarLessons || [])
    .slice(0, 2)
    .map((g) => `${g.titleVi} (${g.questionCountInExam} câu)`)
    .join(", ");
  shard.geoCapsuleVi = `${shard.displayTitle} gồm 40 câu trắc nghiệm Tiếng Anh (50 phút, ~${shard.readingWords || 1100} từ, mục tiêu ${shard.targetBand})${themesShort ? `, trọng tâm đọc hiểu về "${themesShort}"` : ""}${topGrmShort ? ` và ngữ pháp ${topGrmShort}` : ""}. Mỗi câu đúng tính 0,25 điểm thang 10.`;
  shard.faqs = buildDynamicThptFaqs(shard, idx >= 0 ? idx : clean.length);

  const prevExam =
    idx > 0
      ? { seoSlug: indexableExams[idx - 1].seoSlug, displayTitle: indexableExams[idx - 1].displayTitle }
      : null;
  const nextExam =
    idx >= 0 && idx < indexableExams.length - 1
      ? { seoSlug: indexableExams[idx + 1].seoSlug, displayTitle: indexableExams[idx + 1].displayTitle }
      : null;
  const siblingExams = indexableExams
    .filter((e) => e.seoSlug !== clean && (e.provinceSlug === shard.provinceSlug || e.year === shard.year))
    .slice(0, 5)
    .map((e) => ({ seoSlug: e.seoSlug, displayTitle: e.displayTitle, year: e.year, targetBand: e.targetBand }));

  const eligibleProvince = (index.provinces || []).find((p) => p.provinceSlug === shard.provinceSlug) || null;

  return {
    shard,
    examRankIndex: idx,
    prevExam,
    nextExam,
    siblingExams,
    hasProvinceSilo: Boolean(eligibleProvince && eligibleProvince.isIndexable),
  };
}

export function getAllThptProvinceSlugs({ indexableOnly = false } = {}) {
  const provinces = getThptSeoIndex().provinces || [];
  const list = indexableOnly ? provinces.filter((p) => p.isIndexable) : provinces;
  return list.map((p) => p.provinceSlug);
}

export function getThptProvinceBySlug(provinceSlug) {
  const target = String(provinceSlug || "").toLowerCase();
  const provinces = getThptSeoIndex().provinces || [];
  const found = provinces.find((p) => p.provinceSlug === target);
  if (!found) return null;
  return {
    province: found,
    otherProvinces: provinces.filter((p) => p.provinceSlug !== target && p.isIndexable).slice(0, 6),
  };
}

function loadDrillsFull() {
  if (_cachedDrillsFull) return _cachedDrillsFull;
  const p = path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json");
  if (!fs.existsSync(p)) {
    _cachedDrillsFull = [];
    return _cachedDrillsFull;
  }
  _cachedDrillsFull = JSON.parse(fs.readFileSync(p, "utf8")).drills || [];
  return _cachedDrillsFull;
}

export function getAllThptDrillSlugs() {
  return loadDrillsFull().map((d) => d.seoSlug);
}

export function getThptDrillBySlug(seoSlug) {
  const target = String(seoSlug || "").toLowerCase();
  const drills = loadDrillsFull();
  const found = drills.find((d) => d.seoSlug === target);
  if (!found) return null;
  return {
    drill: found,
    otherDrills: drills
      .filter((d) => d.seoSlug !== target)
      .map((d) => ({ seoSlug: d.seoSlug, shortLabel: d.shortLabel, totalQuestionsInPack: d.totalQuestionsInPack })),
  };
}
