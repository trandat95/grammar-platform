import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../../lib/api/security-guard";
import ToeicRepository from "../../../../lib/toeic/toeic-repository";
import { sanitizePublicText } from "../../../../lib/seo/constants";

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Phase 20 — Milestone M20.2: Custom Drill Builder API
 * Dynamically assembles customized Part 5 practice sets based on learner's query parameters:
 *   - count: 5, 10, or 20 questions
 *   - topicId: specific grammar topic or "all"
 *   - difficulty: "easy", "hard", or "all"
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "toeic_custom_drill",
    maxRequests: 90,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const limit = Math.min(30, Math.max(3, Number.parseInt(String(req.query.count || "10"), 10) || 10));
    const topicId = String(req.query.topicId || "all").trim();
    const difficulty = String(req.query.difficulty || "all").toLowerCase();

    const coreTopics = [
      "GRM_POS_NOUN",
      "GRM_POS_ADJ",
      "GRM_POS_ADV",
      "GRM_VERB_TENSE",
      "GRM_VERB_SVA",
      "GRM_VERB_PASSIVE",
      "GRM_VERB_PARTICIPLE",
      "GRM_VERB_INFINITIVE_GERUND",
      "GRM_PRON_CASE",
      "GRM_PRON_RELATIVE",
      "GRM_CONN_PREP_VS_CONJ",
      "GRM_CONN_PREP_MEANING",
      "VOC_COLLOCATION",
    ];

    const targetTopics = topicId === "all" ? coreTopics : [topicId];
    const rawPool = [];

    for (const tid of targetTopics) {
      const qs = ToeicRepository.getQuestionsByTopic(tid, 25) || [];
      for (const q of qs) {
        if (
          !q?.id ||
          Number(q.part) !== 5 ||
          typeof q.stem !== "string" ||
          q.stem.length < 20 ||
          !q.options?.A ||
          !q.options?.B ||
          !q.options?.C ||
          !q.options?.D ||
          !q.correct_answer
        ) {
          continue;
        }
        if (difficulty === "hard" && (q.difficulty_level || 2) < 3) continue;
        if (difficulty === "easy" && (q.difficulty_level || 2) > 2) continue;

        const is2027 = /^(HACKER_2|HACKER_3)/i.test(String(q.series || q.id || ""));
        rawPool.push({
          id: q.id,
          sourceBadge: is2027 ? "New TOEIC 2027" : "Ngữ pháp Trọng tâm",
          topicId: q.primary_grammar_topic_id || tid,
          topicNameVi: sanitizePublicText(q.ai_analysis?.primary_topic_name_vi || "Ngữ pháp TOEIC"),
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
        });
      }
    }

    const questions = shuffleArray(rawPool).slice(0, limit);

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      success: true,
      questions,
      totalAvailable: rawPool.length,
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/toeic/practice/custom-drill",
      err,
      publicMessage: "Không thể khởi tạo bộ đề luyện tập tùy biến.",
    });
  }
}
