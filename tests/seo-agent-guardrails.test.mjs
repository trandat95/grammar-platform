import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateAllTwelveGuardrails,
  evaluateCircuitBreaker,
  computeTrigramJaccard,
  computeBigramOverlap,
  checkIpHygiene,
  getCurrentVnSeasonalityPlaybook,
} from "../lib/seo-agent/guardrails-engine.js";

function makeValidDraft(overrides = {}) {
  return {
    taskType: "NEW_PILLAR",
    targetPath: "/phan-biet/prior-to-va-before",
    title: "Phân biệt Prior to và Before trong TOEIC: 5 Bẫy Part 5 (2026)",
    targetKeyword: "phan biet prior to va before",
    wordCount: 850,
    realToeicQuestionsCount: 2,
    hasWordFamilyOrTable: true,
    hasVietnamMistakeInsight: true,
    hasInteractiveCtaOrQuiz: true,
    answerFirstSummary:
      "Prior to là giới từ trang trọng luôn đi với danh từ hoặc V-ing, còn before vừa là giới từ vừa là liên từ đi được với cả mệnh đề chủ vị đầy đủ trong đề thi.",
    authorReviewer: "Đội ngũ Học thuật GrammarPro",
    faqCount: 3,
    internalLinksCount: 6,
    inboundLinksCount: 3,
    brokenInternalLinksCount: 0,
    estimatedHtmlKB: 95,
    hasIntrusivePopupOnLoad: false,
    googlebotDiffPct: 0,
    bodyText:
      "Hướng dẫn phân biệt prior to và before chi tiết cho người học tiếng Anh công sở với bảng so sánh cấu trúc giới từ và liên từ kèm câu mẫu thực chiến.",
    ...overrides,
  };
}

test("All 12 Hard Guardrails PASS on a high-value compliant draft", () => {
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft(),
    config: { domain_stage: 1, max_pillars_per_week: 2, min_word_count: 700, min_quality_score: 75 },
    existingClusterBodies: ["Nội dung hoàn toàn khác về câu điều kiện đảo ngữ và thức giả định trong tiếng Anh thương mại."],
    existingKeywords: [{ path: "/ngu-phap/cau-dieu-kien", keyword: "cau dieu kien loai 1 2 3" }],
    publishedLast7Days: { pillars: 0, vocab: 5 },
  });
  assert.equal(res.allPassed, true, `Expected all 12 gates to pass, got failures: ${JSON.stringify(res.failedGates)}`);
  assert.equal(res.qualityScore, 100);
  assert.ok(res.ctrTitleScore.score >= 80);
});

test("G1 blocks thin low-information-gain drafts", () => {
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft({ wordCount: 320, realToeicQuestionsCount: 0, hasWordFamilyOrTable: false }),
  });
  assert.equal(res.allPassed, false);
  assert.equal(res.gates.G1.code, "BLOCK_LOW_INFORMATION_GAIN");
});

test("G2 blocks scaled duplicate content (>= 35% trigram Jaccard)", () => {
  const body = "Một đoạn văn mẫu lặp lại y hệt cấu trúc câu và từ ngữ giống hệt bài viết trước đó trên hệ thống để kiểm tra bộ lọc trùng lặp.";
  const sim = computeTrigramJaccard(body, body);
  assert.equal(sim, 1);
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft({ bodyText: body }),
    existingClusterBodies: [body],
  });
  assert.equal(res.gates.G2.pass, false);
  assert.equal(res.gates.G2.code, "BLOCK_SCALED_DUPLICATE");
});

test("G3 blocks exceeding weekly Index Budget Governor pacing limit", () => {
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft({ taskType: "NEW_PILLAR" }),
    config: { domain_stage: 1, max_pillars_per_week: 2 },
    publishedLast7Days: { pillars: 2, vocab: 0 },
  });
  assert.equal(res.gates.G3.pass, false);
  assert.equal(res.gates.G3.code, "HOLD_PACING_LIMIT_REACHED");
});

test("G4 blocks keyword cannibalization (>= 70% bigram overlap)", () => {
  assert.ok(computeBigramOverlap("phan biet prior to va before", "phan biet prior to va before trong toeic") >= 0.7);
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft(),
    existingKeywords: [{ path: "/bai-viet/prior-to-before", keyword: "phan biet prior to va before" }],
  });
  assert.equal(res.gates.G4.pass, false);
  assert.equal(res.gates.G4.code, "BLOCK_CANNIBALIZATION");
});

test("G8 blocks IP hygiene violations (forbidden author/publisher names)", () => {
  const ipCheck = checkIpHygiene("Luyện đề ETS 2026 theo sách Mai Lan Hương");
  assert.equal(ipCheck.pass, false);
  assert.ok(ipCheck.violations.length >= 2);
});

test("G10 Circuit Breaker triggers on >30% 14d organic drop or live errors", () => {
  const cb = evaluateCircuitBreaker({ organicClicksLast14d: 60, organicClicksPrev14d: 100 });
  assert.equal(cb.triggered, true);
  assert.equal(cb.code, "AUTO_PAUSE_CIRCUIT_BREAKER");
});

test("G11 blocks orphan pages with < 2 inbound links", () => {
  const res = evaluateAllTwelveGuardrails({
    draft: makeValidDraft({ inboundLinksCount: 1 }),
  });
  assert.equal(res.gates.G11.pass, false);
  assert.equal(res.gates.G11.code, "BLOCK_ORPHAN_PAGE");
});

test("VN Exam Seasonality Playbook returns valid seasonal focus", () => {
  const dec = getCurrentVnSeasonalityPlaybook(new Date("2026-12-08T00:00:00Z"));
  assert.equal(dec.season, "NEW_YEAR_GOAL_DIAGNOSTIC");
  const feb = getCurrentVnSeasonalityPlaybook(new Date("2026-02-01T00:00:00Z"));
  assert.equal(feb.season, "PRE_SPRING_TOEIC_GRADUATION");
});
