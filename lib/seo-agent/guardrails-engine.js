import crypto from "crypto";

/**
 * Master SEO Agent 24/7 — 12 Hard Anti-Spam Guardrails & Cognitive Brain Engine (v3.5)
 * Pure deterministic, zero-hallucination quality & compliance evaluator.
 * Every draft MUST pass ALL 12 gates before publishing (even in FULL_AUTO mode).
 */

const IP_FORBIDDEN_PATTERNS = [
  /\bmai\s+lan\s+h(?:ư|u)(?:ơ|o)ng\b/i,
  /\bh(?:à|a)\s+thanh\s+uy(?:ê|e)n\b/i,
  /\bets\s*202[0-9]\b/i,
  /\bets\s+toeic\b/i,
  /\bhacker(?:s)?\s*[1-9]\b/i,
  /\biig\s+vi(?:ệ|e)t\s+nam\b/i,
  /\b(?:tailieuchuan|loigiaihay|vietjack|tuyensinh247|hocmai)(?:\.[a-z]+)?\b/i,
  /\bmoon\.vn\b/i,
];

const STAGE_PACING_LIMITS = {
  1: { maxPillarsPerWeek: 2, maxVocabPerWeek: 20, maxThptExamsPerWeek: 10, label: "Stage 1 (< 500 organic/30d · Du kích ngách)" },
  2: { maxPillarsPerWeek: 2, maxVocabPerWeek: 35, maxThptExamsPerWeek: 15, label: "Stage 2 (500–2k organic/30d · Tăng tốc có kiểm soát)" },
  3: { maxPillarsPerWeek: 3, maxVocabPerWeek: 60, maxThptExamsPerWeek: 25, label: "Stage 3 (2k–10k organic/30d · Mở rộng Topical Authority)" },
  4: { maxPillarsPerWeek: 4, maxVocabPerWeek: 100, maxThptExamsPerWeek: 40, label: "Stage 4 (> 10k organic/30d · Quy mô toàn diện)" },
};

export function normalizeVietnameseText(text = "") {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function computeContentSha256(bodyText = "") {
  const canonical = String(bodyText || "").replace(/\s+/g, " ").trim();
  return crypto.createHash("sha256").update(canonical).digest("hex").slice(0, 32);
}

export function getStagePacingLimits(stage = 1) {
  return STAGE_PACING_LIMITS[stage] || STAGE_PACING_LIMITS[1];
}

/**
 * G1: Information Gain Score (0-100, PASS >= 75)
 */
export function computeInformationGainScore(draft = {}) {
  const realToeicQs = Math.max(0, Number(draft.realToeicQuestionsCount || 0));
  const wordCount = Math.max(0, Number(draft.wordCount || 0));
  const sQuestions = Math.min(30, realToeicQs * 15);
  const sDepth = wordCount >= 700 ? 25 : wordCount >= 500 ? 15 : 0;
  const sWordFamily = draft.hasWordFamilyOrTable ? 15 : 0;
  const sVnInsight = draft.hasVietnamMistakeInsight ? 15 : 0;
  const sInteractive = draft.hasInteractiveCtaOrQuiz ? 15 : 0;
  const total = sQuestions + sDepth + sWordFamily + sVnInsight + sInteractive;
  return {
    score: total,
    pass: total >= Number(draft.minQualityScore || 75),
    code: total >= Number(draft.minQualityScore || 75) ? "PASS" : "BLOCK_LOW_INFORMATION_GAIN",
    breakdown: { sQuestions, sDepth, sWordFamily, sVnInsight, sInteractive },
  };
}

/**
 * G2: Trigram Jaccard Similarity (PASS < 0.35)
 */
export function computeTrigramJaccard(textA = "", textB = "") {
  const toTrigrams = (str) => {
    const words = normalizeVietnameseText(str).split(" ").filter(Boolean);
    const set = new Set();
    for (let i = 0; i <= words.length - 3; i += 1) {
      set.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
    return set;
  };
  const setA = toTrigrams(textA);
  const setB = toTrigrams(textB);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const g of setA) {
    if (setB.has(g)) inter += 1;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? Number((inter / union).toFixed(4)) : 0;
}

/**
 * G4: Keyword Cannibalization Bigram Sørensen-Dice Overlap (PASS < 0.72)
 * Uses 2 * |A ∩ B| / (|A| + |B|) so true/near duplicates (>= 0.75) are blocked
 * while distinct long-tail intents sharing a generic exam prefix ("đề thi thử tiếng anh thpt") are not false-flagged.
 */
export function computeBigramOverlap(kwA = "", kwB = "") {
  const toTokens = (s) => {
    const w = normalizeVietnameseText(s).split(" ").filter((t) => t.length >= 2);
    if (w.length <= 1) return new Set(w);
    const set = new Set();
    for (let i = 0; i < w.length - 1; i += 1) set.add(`${w[i]} ${w[i + 1]}`);
    return set;
  };
  const a = toTokens(kwA);
  const b = toTokens(kwB);
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return Number(((2 * inter) / (a.size + b.size)).toFixed(4));
}

/**
 * G6: Human Jitter Scheduler (natural non-robotic VN daytime window 08:15 - 20:45 UTC+7)
 */
export function computeHumanJitterSchedule(baseDate = new Date(), seedKey = "default") {
  const hash = crypto.createHash("sha256").update(`${baseDate.toISOString().slice(0, 10)}:${seedKey}`).digest();
  const hourVn = 8 + (hash[0] % 12); // 08..19
  const minute = 15 + (hash[1] % 45); // 15..59
  const d = new Date(baseDate);
  // Set UTC time equivalent to VN (UTC+7)
  d.setUTCHours(hourVn - 7, minute, hash[2] % 60, 0);
  return d.toISOString();
}

/**
 * G8: IP Hygiene Hard Gate (0 forbidden author/publisher patterns)
 */
export function checkIpHygiene(text = "") {
  const violations = [];
  for (const re of IP_FORBIDDEN_PATTERNS) {
    const m = String(text || "").match(re);
    if (m) violations.push(m[0]);
  }
  return {
    pass: violations.length === 0,
    code: violations.length === 0 ? "PASS" : "BLOCK_IP_HYGIENE_VIOLATION",
    violations,
  };
}

/**
 * Auto Target-Year Rollover (Evergreen Multi-Year SEO Brain):
 * - From October (month >= 10) onwards, Vietnamese exam & study-roadmap searches target NEXT year (e.g. Dec 2026 -> 2027).
 * - Automatically rolls over to 2028 in Oct 2027, 2029 in Oct 2028, forever without manual code edits.
 */
export function getTargetSeoExamYear(date = new Date()) {
  const vn = new Date(date.getTime() + 7 * 3600000);
  const calYear = vn.getUTCFullYear();
  const calMonth = vn.getUTCMonth() + 1;
  const targetYear = calMonth >= 10 ? calYear + 1 : calYear;
  const schoolYearLabel = calMonth >= 8 ? `${calYear}–${calYear + 1}` : `${calYear - 1}–${calYear}`;
  const outdatedSingleYears = [];
  for (let y = 2024; y < targetYear; y += 1) outdatedSingleYears.push(y);
  return {
    targetYear,
    schoolYearLabel,
    outdatedSingleYears,
  };
}

/**
 * Street-Smart Playbook: Vietnamese CTR Title Scorer (0-100)
 */
export function scoreVietnameseCtrTitle(title = "", targetKeyword = "") {
  const t = String(title || "").trim();
  const len = t.length;
  const normT = normalizeVietnameseText(t);
  const normK = normalizeVietnameseText(targetKeyword);
  const { targetYear } = getTargetSeoExamYear();
  const hookRegex = new RegExp(`(?:${targetYear}|x-ray|bài tập|công thức|phân biệt|lộ trình|đáp án|mẹo)`, "i");

  let score = 0;
  if (len >= 42 && len <= 62) score += 35;
  else if (len >= 32 && len <= 70) score += 20;

  if (normK && normT.includes(normK)) {
    score += normT.indexOf(normK) <= 30 ? 30 : 18;
  }
  if (/\d+/.test(t)) score += 15; // concrete numbers boost VN CTR
  if (hookRegex.test(t)) score += 20;

  return { score: Math.min(100, score), length: len, mobileSafe: len <= 62 };
}

/**
 * G10: Circuit Breaker Evaluator
 */
export function evaluateCircuitBreaker({
  liveAuditErrors = 0,
  organicClicksLast14d = 0,
  organicClicksPrev14d = 0,
  recentRejectRatePct = 0,
  gscImpressionsLast7d = null,
  gscImpressionsPrev7d = null,
  gscImpressionsLast14d = null,
  gscCtrPctLast14d = null,
} = {}) {
  const reasons = [];
  let code = "PASS";
  if (liveAuditErrors > 0) {
    reasons.push(`Live SEO Audit phát hiện ${liveAuditErrors} trang lỗi 4xx/5xx hoặc thiếu canonical/H1.`);
    code = "AUTO_PAUSE_CIRCUIT_BREAKER";
  }
  if (organicClicksPrev14d >= 30) {
    const dropPct = Math.round(((organicClicksPrev14d - organicClicksLast14d) / organicClicksPrev14d) * 100);
    if (dropPct > 30) {
      reasons.push(`Organic traffic giảm ${dropPct}% trong 14 ngày gần nhất (${organicClicksPrev14d} -> ${organicClicksLast14d}).`);
      code = "AUTO_PAUSE_CIRCUIT_BREAKER";
    }
  }
  if (
    gscImpressionsPrev7d !== null &&
    gscImpressionsLast7d !== null &&
    Number(gscImpressionsPrev7d) >= 200
  ) {
    const impDropPct = Math.round(
      ((Number(gscImpressionsPrev7d) - Number(gscImpressionsLast7d)) / Number(gscImpressionsPrev7d)) * 100
    );
    if (impDropPct > 45) {
      reasons.push(
        `GSC Impressions 7 ngày gần nhất giảm ${impDropPct}% (${gscImpressionsPrev7d} -> ${gscImpressionsLast7d}) — khóa tự động mở rộng URL để phục hồi chất lượng.`
      );
      if (code === "PASS") code = "AUTO_PAUSE_IMPRESSION_DROP";
    }
  }
  if (
    gscImpressionsLast14d !== null &&
    gscCtrPctLast14d !== null &&
    Number(gscImpressionsLast14d) >= 500 &&
    Number(gscCtrPctLast14d) < 0.5
  ) {
    reasons.push(
      `GSC CTR 14 ngày đạt ${Number(gscCtrPctLast14d).toFixed(2)}% trên ${gscImpressionsLast14d} hiển thị (< ngưỡng 0,50%) — tạm dừng tự động sinh trang mẫu để tối ưu Title/Search Intent.`
    );
    if (code === "PASS") code = "AUTO_PAUSE_LOW_CTR_PATTERN";
  }
  if (recentRejectRatePct > 40) {
    reasons.push(`Tỷ lệ Admin từ chối bài đạt ${recentRejectRatePct}% (> ngưỡng 40%).`);
    code = "AUTO_PAUSE_CIRCUIT_BREAKER";
  }
  return {
    triggered: reasons.length > 0,
    code: reasons.length > 0 ? code : "PASS",
    reasons,
  };
}

/**
 * Master Cognitive Brain: Vietnamese Exam Seasonality Playbook (45-day lead time)
 */
export function getCurrentVnSeasonalityPlaybook(date = new Date()) {
  const month = date.getMonth() + 1; // 1..12
  const { targetYear } = getTargetSeoExamYear(date);
  if (month === 1 || month === 2) {
    return {
      season: "PRE_SPRING_THPT_AND_TOEIC",
      targetYear,
      leadFor: `Cao điểm luyện đề THPT ${targetYear} Học kỳ II & TOEIC ra trường (Tháng 3–6/${targetYear})`,
      recommendedClusters: ["thpt_exam_hub", "exam", "bofu_conversion_hub", "compare"],
      focusVi: `Ưu tiên 60% chiến thuật 6 dạng bài mới THPT ${targetYear} + đề Sở trọng điểm và 40% TOEIC ${targetYear} ra trường cấp tốc.`,
    };
  }
  if (month === 3 || month === 4 || month === 5 || month === 6) {
    return {
      season: "PEAK_THPT_NATIONAL_EXAM_SPRINT",
      targetYear,
      leadFor: `Nước rút Thi Tốt Nghiệp THPT Quốc Gia ${targetYear} (Tháng 6) & Mở tốc TOEIC Hè`,
      recommendedClusters: ["thpt_exam_hub", "grammar", "bofu_conversion_hub", "exam"],
      focusVi: `Ưu tiên tối đa lộ trình bứt phá 8.5+ THPT ${targetYear} trong 30–60 ngày, giải đề Sở ${targetYear}, bẫy đọc điền và ngữ pháp cốt lõi.`,
    };
  }
  if (month === 7 || month === 8 || month === 9) {
    return {
      season: "PRE_FALL_SEMESTER_TOEIC",
      targetYear,
      leadFor: `Đợt thi TOEIC học kỳ mới Tháng 9–11/${targetYear} & Khởi động sớm THPT ${targetYear + 1}`,
      recommendedClusters: ["vocab", "exam", "dictation_hub", "bofu_conversion_hub", "thpt_exam_hub"],
      focusVi: "Ưu tiên mở rộng Tier-1 Gold Vocab (nhúng câu TOEIC thật), chiến thuật Reading/Listening và nền tảng lớp 12 sớm.",
    };
  }
  return {
    season: "YEAR_END_THPT_MOCK_AND_TOEIC_GOAL",
    targetYear,
    leadFor: `Đón đầu Kỳ thi THPT Quốc Gia ${targetYear} & Lộ trình TOEIC ${targetYear} (Tháng 12–2)`,
    recommendedClusters: ["thpt_exam_hub", "dictation_hub", "bofu_conversion_hub", "blog", "grammar"],
    focusVi: `Tất cả bài viết mới định vị thẳng cho mùa thi ${targetYear}: đề thi thử Sở GD THPT ${targetYear}, Test chẩn đoán đầu vào 15–30 phút và lộ trình tự học ${targetYear}.`,
  };
}

/**
 * Evaluate ALL 12 Hard Guardrails (G1 - G12) on a candidate SEO draft/action.
 */
export function evaluateAllTwelveGuardrails({
  draft,
  config = {},
  existingClusterBodies = [],
  existingBodies = [],
  existingKeywords = [],
  publishedLast7Days = { pillars: 0, vocab: 0 },
  circuitBreakerState = { triggered: false, reasons: [] },
} = {}) {
  const minWordCount = Number(config.min_word_count || 700);
  const minQualityScore = Number(config.min_quality_score || 75);
  const maxSim = Number(config.max_similarity_ratio || 0.35);
  const stageLimits = getStagePacingLimits(Number(config.domain_stage || 1));

  // G1: Information Gain
  const g1 = computeInformationGainScore({ ...draft, minQualityScore });

  // G2: Trigram Similarity Dedup (supports either existingClusterBodies or existingBodies)
  const corpusBodies = existingClusterBodies.length > 0 ? existingClusterBodies : existingBodies;
  let maxSimilarity = 0;
  for (const otherBody of corpusBodies) {
    const sim = computeTrigramJaccard(draft.bodyText || "", otherBody || "");
    if (sim > maxSimilarity) maxSimilarity = sim;
  }
  const g2 = {
    pass: maxSimilarity < maxSim,
    code: maxSimilarity < maxSim ? "PASS" : "BLOCK_SCALED_DUPLICATE",
    maxSimilarity,
    threshold: maxSim,
  };

  // G3: Index Budget Governor
  const isPillar = draft.taskType === "NEW_PILLAR";
  const maxAllowed = isPillar
    ? Math.min(Number(config.max_pillars_per_week ?? stageLimits.maxPillarsPerWeek), stageLimits.maxPillarsPerWeek)
    : Math.min(Number(config.max_vocab_releases_per_week ?? stageLimits.maxVocabPerWeek), stageLimits.maxVocabPerWeek);
  const used = isPillar ? Number(publishedLast7Days.pillars || 0) : Number(publishedLast7Days.vocab || 0);
  const g3 = {
    pass: used < maxAllowed,
    code: used < maxAllowed ? "PASS" : "HOLD_PACING_LIMIT_REACHED",
    used,
    maxAllowed,
  };

  // G4: Keyword Cannibalization Guard (accepts both { path, keyword, title } objects and plain strings safely)
  let maxKwOverlap = 0;
  let collidingKeyword = null;
  for (const existingKw of existingKeywords) {
    const kwObj = typeof existingKw === "string" ? { path: null, keyword: existingKw, title: existingKw } : existingKw || {};
    if (kwObj.path && kwObj.path === draft.targetPath) continue;
    const ov = computeBigramOverlap(draft.targetKeyword || "", kwObj.keyword || kwObj.title || "");
    if (ov > maxKwOverlap) {
      maxKwOverlap = ov;
      collidingKeyword = kwObj.path || kwObj.keyword || null;
    }
  }
  const g4 = {
    pass: maxKwOverlap < 0.72,
    code: maxKwOverlap < 0.72 ? "PASS" : "BLOCK_CANNIBALIZATION",
    maxKwOverlap,
    collidingPath: collidingKeyword,
  };

  // G5: Honest lastmod SHA-256
  const contentHash = computeContentSha256(draft.bodyText || "");
  const g5 = {
    pass: true,
    code: "PASS",
    contentSha256: contentHash,
    shouldUpdateLastmod: contentHash !== draft.previousSha256,
  };

  // G6: Human Jitter Schedule
  const scheduledFor = computeHumanJitterSchedule(new Date(), draft.targetPath || draft.title);
  const g6 = { pass: true, code: "PASS", scheduledFor };

  // G7: E-E-A-T & GEO Validator
  const hasAnswerFirst = Boolean(draft.answerFirstSummary && draft.answerFirstSummary.split(/\s+/).length >= 25);
  const hasAuthor = Boolean(draft.authorReviewer);
  const hasFaq = Number(draft.faqCount || 0) >= 2;
  const hasInternalLinks = Number(draft.internalLinksCount || 0) >= 5;
  const g7Pass = hasAnswerFirst && hasAuthor && hasFaq && hasInternalLinks && Number(draft.wordCount || 0) >= minWordCount;
  const g7 = {
    pass: g7Pass,
    code: g7Pass ? "PASS" : "BLOCK_MISSING_EEAT_GEO",
    checks: { hasAnswerFirst, hasAuthor, hasFaq, hasInternalLinks, meetsMinWords: Number(draft.wordCount || 0) >= minWordCount },
  };

  // G8: IP Hygiene
  const g8 = checkIpHygiene(`${draft.title || ""} ${draft.targetPath || ""} ${draft.bodyText || ""}`);

  // G9: No Cloaking & No Intrusive Popup
  const g9Pass = draft.hasIntrusivePopupOnLoad !== true && Number(draft.googlebotDiffPct || 0) < 2;
  const g9 = { pass: g9Pass, code: g9Pass ? "PASS" : "BLOCK_CLOAKING_RISK" };

  // G10: Circuit Breaker
  const g10 = {
    pass: !circuitBreakerState.triggered,
    code: circuitBreakerState.triggered ? "AUTO_PAUSE_CIRCUIT_BREAKER" : "PASS",
    reasons: circuitBreakerState.reasons || [],
  };

  // G11: Orphan Page Prevention (Inbound Links >= 2)
  const inboundCount = Number(draft.inboundLinksCount ?? 0);
  const g11 = {
    pass: inboundCount >= 2,
    code: inboundCount >= 2 ? "PASS" : "BLOCK_ORPHAN_PAGE",
    inboundCount,
  };

  // G12: Broken Link & Speed Gate
  const brokenLinks = Number(draft.brokenInternalLinksCount || 0);
  const htmlKB = Number(draft.estimatedHtmlKB || 80);
  const g12Pass = brokenLinks === 0 && htmlKB < 160;
  const g12 = {
    pass: g12Pass,
    code: g12Pass ? "PASS" : "BLOCK_BROKEN_OR_SLOW_PAGE",
    brokenLinks,
    htmlKB,
  };

  const gates = { G1: g1, G2: g2, G3: g3, G4: g4, G5: g5, G6: g6, G7: g7, G8: g8, G9: g9, G10: g10, G11: g11, G12: g12 };
  const geoReadiness = computeGeoCitationReadiness(draft);
  const failedGates = Object.entries(gates)
    .filter(([, v]) => !v.pass)
    .map(([k, v]) => ({ gate: k, code: v.code }));

  return {
    allPassed: failedGates.length === 0,
    qualityScore: g1.score,
    geoReadinessScore: geoReadiness.score,
    geoReadiness,
    ctrTitleScore: scoreVietnameseCtrTitle(draft.title, draft.targetKeyword),
    failedGates,
    gates,
  };
}

/**
 * G13-GEO: White-Hat AI Search Citation Readiness Evaluator (0-100, PASS >= 75)
 * Evaluates whether content is cleanly structured for Google AI Overviews, ChatGPT Search,
 * Perplexity & Gemini without compromising Google SEO or adding hidden text.
 */
export function computeGeoCitationReadiness(draft = {}) {
  const answerFirst = String(draft.answerFirstSummary || "").trim();
  const afWords = answerFirst.split(/\s+/).filter(Boolean).length;
  const hasQuotableFact = afWords >= 28 && afWords <= 95;
  const hasEmpiricalNumber = /\d+(?:[.,]\d+)?\s*(?:%|câu|đề|từ|phút|điểm|giây|bẫy|chủ điểm)/i.test(
    `${answerFirst} ${String(draft.bodyText || "").slice(0, 1200)}`
  );
  const hasStructuredTable = Boolean(draft.hasWordFamilyOrTable);
  const hasFaq = Number(draft.faqCount || 0) >= 2;
  const hasEntityReference = /grammarpro|thpt|toeic|gdpt/i.test(`${answerFirst} ${draft.title || ""}`);

  let score = 0;
  if (hasQuotableFact) score += 25;
  if (hasEmpiricalNumber) score += 25;
  if (hasStructuredTable) score += 20;
  if (hasFaq) score += 15;
  if (hasEntityReference) score += 15;

  return {
    score,
    pass: score >= 75,
    code: score >= 75 ? "PASS" : "WARN_LOW_GEO_CITATION_READINESS",
    checks: { hasQuotableFact, hasEmpiricalNumber, hasStructuredTable, hasFaq, hasEntityReference },
  };
}

/**
 * G14-RANK-SHIELD: Protects Google Top-10 Ranking Pages from Automated Drift
 * - Never auto-rewrites title/H1/body of any URL with avgPosition <= 10 or clicks28d >= 5
 * - Enforces a mandatory 30-day cooldown per URL between automated refreshes
 */
export function evaluateRankShield({
  avgPosition = null,
  clicks28d = 0,
  lastRefreshedAt = null,
  cooldownDays = 30,
} = {}) {
  const reasons = [];
  const pos = avgPosition !== null && avgPosition !== undefined ? Number(avgPosition) : null;
  const clicks = Number(clicks28d || 0);

  if (pos !== null && pos > 0 && pos <= 10) {
    reasons.push(`Trang đang đứng Top 10 Google (vị trí TB ${pos.toFixed(1)}) — khóa tự động sửa, chỉ đề xuất duyệt tay.`);
  }
  if (clicks >= 5) {
    reasons.push(`Trang đang có ${clicks} click/28 ngày trên GSC — khóa tự động sửa để bảo toàn thứ hạng.`);
  }
  if (lastRefreshedAt) {
    const diffDays = (Date.now() - new Date(lastRefreshedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (Number.isFinite(diffDays) && diffDays < cooldownDays) {
      reasons.push(`Đang trong thời gian làm nguội (${Math.ceil(cooldownDays - diffDays)} ngày còn lại).`);
    }
  }

  return {
    allowedAutoEdit: reasons.length === 0,
    code: reasons.length === 0 ? "PASS_AUTO_REFRESH_SAFE" : "SHIELD_PROTECTED_MANUAL_ONLY",
    reasons,
  };
}
