import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../../lib/api/security-guard";
import ToeicRepository from "../../../../lib/toeic/toeic-repository";
import { sanitizePublicText } from "../../../../lib/seo/constants";

function getVietnamDateKey() {
  const vnMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10); // YYYY-MM-DD
}

function getChallengeNumber(dateKey) {
  const epoch = Date.parse("2026-01-01T00:00:00Z");
  const cur = Date.parse(`${dateKey}T00:00:00Z`);
  if (!Number.isFinite(cur)) return 1;
  return Math.max(1, Math.floor((cur - epoch) / 86400000) + 1);
}

function seededShuffle(arr, seedStr) {
  const list = [...arr];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  for (let i = list.length - 1; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const FALLBACK_DAILY_5 = [
  {
    id: "dc_fb_1",
    sourceBadge: "Ngữ pháp Trọng tâm",
    topicId: "GRM_CONN_PREP_VS_CONJ",
    topicNameVi: "Liên từ vs. Giới từ",
    stem: "_______ the unexpected budget revisions, the product launch remained on schedule.",
    options: { A: "Although", B: "Despite", C: "Because", D: "Whereas" },
    correctAnswer: "B",
    explanationVi: "Sau chỗ trống là cụm danh từ 'the unexpected budget revisions' → dùng giới từ Despite.",
  },
  {
    id: "dc_fb_2",
    sourceBadge: "Ngữ pháp Trọng tâm",
    topicId: "GRM_VERB_SVA",
    topicNameVi: "Hòa hợp Chủ ngữ – Động từ",
    stem: "Each of the regional branch managers _______ required to attend the quarterly briefing.",
    options: { A: "are", B: "were", C: "is", D: "have" },
    correctAnswer: "C",
    explanationVi: "Chủ ngữ chính là 'Each' (số ít) → động từ chia số ít 'is'.",
  },
  {
    id: "dc_fb_3",
    sourceBadge: "New TOEIC 2027",
    topicId: "GRM_POS_ADV",
    topicNameVi: "Trạng từ bổ nghĩa",
    stem: "The updated billing software has _______ reduced processing errors across all departments.",
    options: { A: "significant", B: "significance", C: "significantly", D: "signify" },
    correctAnswer: "C",
    explanationVi: "Đứng giữa trợ động từ 'has' và phân từ 'reduced' cần một Trạng từ (-ly): significantly.",
  },
  {
    id: "dc_fb_4",
    sourceBadge: "New TOEIC 2027",
    topicId: "GRM_PRON_RELATIVE",
    topicNameVi: "Mệnh đề Quan hệ",
    stem: "We selected a logistics partner _______ global network covers more than 40 countries.",
    options: { A: "who", B: "which", C: "whom", D: "whose" },
    correctAnswer: "D",
    explanationVi: "Ngay sau chỗ trống là danh từ không mạo từ 'global network' chỉ sự sở hữu → dùng 'whose'.",
  },
  {
    id: "dc_fb_5",
    sourceBadge: "New TOEIC 2027",
    topicId: "GRM_VERB_TENSE",
    topicNameVi: "Thì Tương lai hoàn thành",
    stem: "By the end of next Friday, the engineering team _______ the database migration.",
    options: { A: "will complete", B: "will have completed", C: "completed", D: "completes" },
    correctAnswer: "B",
    explanationVi: "Dấu hiệu 'By + mốc tương lai' (By the end of next Friday) đi kèm Tương lai hoàn thành (will have + V3/ed).",
  },
];

/**
 * Phase 20 — Milestone M20.1: Global Daily 5-Question Challenge API
 * Deterministic daily seed (VN timezone YYYY-MM-DD) guarantees every learner
 * worldwide gets the exact same 5 questions (3 Core Grammar + 2 New TOEIC 2027) each day.
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "toeic_daily_challenge_5",
    maxRequests: 90,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const dateKey = getVietnamDateKey();
    const challengeNumber = getChallengeNumber(dateKey);

    const coreTopics = [
      "GRM_POS_NOUN",
      "GRM_POS_ADJ",
      "GRM_POS_ADV",
      "GRM_VERB_TENSE",
      "GRM_VERB_SVA",
      "GRM_VERB_PASSIVE",
      "GRM_VERB_PARTICIPLE",
      "GRM_PRON_CASE",
      "GRM_PRON_RELATIVE",
      "GRM_CONN_PREP_VS_CONJ",
      "GRM_CONN_PREP_MEANING",
      "VOC_COLLOCATION",
    ];

    const pool2026 = [];
    const pool2027 = [];
    const seenIds = new Set();

    for (const topicId of coreTopics) {
      const qs = ToeicRepository.getQuestionsByTopic(topicId, 30) || [];
      for (const q of qs) {
        if (
          !q?.id ||
          seenIds.has(q.id) ||
          Number(q.part) !== 5 ||
          typeof q.stem !== "string" ||
          q.stem.length < 22 ||
          !q.options?.A ||
          !q.options?.B ||
          !q.options?.C ||
          !q.options?.D ||
          !q.correct_answer
        ) {
          continue;
        }
        seenIds.add(q.id);
        const is2027 = /^(HACKER_2|HACKER_3)/i.test(String(q.series || q.id || ""));
        const normalized = {
          id: q.id,
          sourceBadge: is2027 ? "New TOEIC 2027" : "Ngữ pháp 2026",
          topicId: q.primary_grammar_topic_id || topicId,
          topicNameVi: sanitizePublicText(q.ai_analysis?.primary_topic_name_vi || "Ngữ pháp Trọng tâm"),
          stem: sanitizePublicText(q.stem),
          options: {
            A: sanitizePublicText(String(q.options.A).trim()),
            B: sanitizePublicText(String(q.options.B).trim()),
            C: sanitizePublicText(String(q.options.C).trim()),
            D: sanitizePublicText(String(q.options.D).trim()),
          },
          correctAnswer: String(q.correct_answer).trim().toUpperCase(),
          explanationVi: sanitizePublicText(
            q.explanation_vi || q.key_clue || q.ai_analysis?.micro_rule_formula_vi || ""
          ).slice(0, 280),
        };
        if (is2027) pool2027.push(normalized);
        else pool2026.push(normalized);
      }
    }

    const picked2026 = seededShuffle(pool2026, `gp_daily_2026_${dateKey}`).slice(0, 3);
    const picked2027 = seededShuffle(pool2027, `gp_daily_2027_${dateKey}`).slice(0, 2);

    let questions = [...picked2026, ...picked2027];
    if (questions.length < 5) {
      const extra = seededShuffle([...pool2027, ...pool2026], `gp_daily_fill_${dateKey}`);
      const used = new Set(questions.map((x) => x.id));
      for (const q of extra) {
        if (questions.length >= 5) break;
        if (!used.has(q.id)) {
          used.add(q.id);
          questions.push(q);
        }
      }
    }
    if (questions.length < 5) {
      questions = FALLBACK_DAILY_5;
    }

    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      success: true,
      dateKey,
      challengeNumber,
      questions: questions.slice(0, 5),
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/toeic/practice/daily-challenge",
      err,
      publicMessage: "Không thể tải Thử thách 5 câu hôm nay.",
    });
  }
}
