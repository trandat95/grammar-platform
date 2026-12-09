import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../../lib/api/security-guard";
import ToeicRepository from "../../../../lib/toeic/toeic-repository";
import { sanitizePublicText } from "../../../../lib/seo/constants";
import { getStructuralTwins } from "../../../../lib/ds/ds-enrichment-loader";

const FALLBACK_CORE_TOPICS = [
  "GRM_VERB_TENSE",
  "GRM_POS_NOUN",
  "GRM_POS_ADJ",
  "GRM_POS_ADV",
  "GRM_VERB_SVA",
  "GRM_VERB_PASSIVE",
  "GRM_CONN_PREP_VS_CONJ",
  "GRM_PRON_RELATIVE",
  "VOC_COLLOCATION",
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function inferTopicFromName(topicName = "") {
  const s = String(topicName || "").toLowerCase();
  if (!s) return null;
  if (s.includes("thì") || s.includes("tense")) return "GRM_VERB_TENSE";
  if (s.includes("hòa hợp") || s.includes("sva")) return "GRM_VERB_SVA";
  if (s.includes("bị động") || s.includes("passive")) return "GRM_VERB_PASSIVE";
  if (s.includes("phân từ") || s.includes("participle")) return "GRM_VERB_PARTICIPLE";
  if (s.includes("động từ nguyên") || s.includes("gerund") || s.includes("infinitive")) return "GRM_VERB_INFINITIVE_GERUND";
  if (s.includes("đại từ") || s.includes("pronoun")) return "GRM_PRON_CASE";
  if (s.includes("quan hệ") || s.includes("relative")) return "GRM_PRON_RELATIVE";
  if (s.includes("danh từ") || s.includes("noun")) return "GRM_POS_NOUN";
  if (s.includes("tính từ") || s.includes("adjective")) return "GRM_POS_ADJ";
  if (s.includes("trạng từ") || s.includes("adverb")) return "GRM_POS_ADV";
  if (s.includes("liên từ") || s.includes("conjunction")) return "GRM_CONN_PREP_VS_CONJ";
  if (s.includes("giới từ") || s.includes("preposition")) return "GRM_CONN_PREP_MEANING";
  if (s.includes("điều kiện") || s.includes("conditional")) return "GRM_COND_INVERSION";
  if (s.includes("so sánh") || s.includes("comparison")) return "GRM_COMP_QUANTIFIER";
  return null;
}

/**
 * Phase 20 — Milestone M20.3: Anti-Rote Twin Drilling API
 * Returns fresh Part 5 twin questions testing the exact same grammar rule as a learner's mistake,
 * strictly excluding the original question ID so learners prove conceptual mastery instead of rote recall.
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "toeic_twin_drill",
    maxRequests: 90,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const excludeId = String(req.query.excludeId || req.query.questionId || "").trim();
    const requestedTopic = String(req.query.topicId || req.query.topic_id || "").trim();
    const topicNameHint = String(req.query.topicName || "").trim();
    const count = Math.min(5, Math.max(1, Number.parseInt(String(req.query.count || "2"), 10) || 2));

    let resolvedTopicId = requestedTopic;
    if (!resolvedTopicId && excludeId) {
      const originQ = ToeicRepository.getQuestionById(excludeId);
      if (originQ?.primary_grammar_topic_id) {
        resolvedTopicId = originQ.primary_grammar_topic_id;
      }
    }
    if (!resolvedTopicId && topicNameHint) {
      resolvedTopicId = inferTopicFromName(topicNameHint) || "";
    }

    const candidateTopics = resolvedTopicId
      ? [resolvedTopicId, ...FALLBACK_CORE_TOPICS.filter((t) => t !== resolvedTopicId)]
      : FALLBACK_CORE_TOPICS;

    const seenIds = new Set(excludeId ? [excludeId] : []);
    const seenStems = new Set();
    const twins = [];

    const pushCandidateQuestion = (q, fallbackTid, matchSource = "topic") => {
      if (twins.length >= count) return;
      if (
        !q?.id ||
        seenIds.has(String(q.id)) ||
        Number(q.part) !== 5 ||
        typeof q.stem !== "string" ||
        q.stem.length < 20 ||
        !q.options?.A ||
        !q.options?.B ||
        !q.options?.C ||
        !q.options?.D ||
        !q.correct_answer
      ) {
        return;
      }
      const normStem = q.stem.trim().toLowerCase().slice(0, 60);
      if (seenStems.has(normStem)) return;

      seenIds.add(String(q.id));
      seenStems.add(normStem);

      const is2027 = /^(HACKER_2|HACKER_3)/i.test(String(q.series || q.id || ""));
      twins.push({
        id: q.id,
        sourceBadge: is2027 ? "New TOEIC 2027 · Câu Song Sinh" : "TOEIC 2026 · Câu Song Sinh",
        matchSource,
        topicId: q.primary_grammar_topic_id || fallbackTid,
        topicNameVi: sanitizePublicText(q.ai_analysis?.primary_topic_name_vi || topicNameHint || "Ngữ pháp Trọng tâm"),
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
        ).slice(0, 300),
      });
    };

    // Phase DS-1 Primary Source: Structural Twin Drilling Index (Dual-Space Embeddings)
    if (excludeId) {
      const dsTwins = getStructuralTwins(excludeId, Math.max(5, count * 2));
      for (const entry of dsTwins) {
        if (twins.length >= count) break;
        const twinId = typeof entry === "string" ? entry : entry?.id || entry?.[0];
        if (!twinId) continue;
        const q = ToeicRepository.getQuestionById(String(twinId));
        if (q) pushCandidateQuestion(q, resolvedTopicId || FALLBACK_CORE_TOPICS[0], "ds1_structural_twin");
      }
    }

    // Fallback: Topic-based pool if DS-1 index returned fewer than requested count
    for (const tid of candidateTopics) {
      if (twins.length >= count) break;
      const pool = shuffleArray(ToeicRepository.getQuestionsByTopic(tid, 40) || []);
      for (const q of pool) {
        if (twins.length >= count) break;
        pushCandidateQuestion(q, tid, "topic_fallback");
      }
    }

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      success: true,
      resolvedTopicId: resolvedTopicId || candidateTopics[0],
      excludedId: excludeId || null,
      questions: twins,
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/toeic/practice/twin-drill",
      err,
      publicMessage: "Không thể tải bộ câu hỏi song sinh (Twin Drilling).",
    });
  }
}
