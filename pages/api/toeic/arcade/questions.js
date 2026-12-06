import {
  attachCorrelationId,
  checkApiRateLimit,
  sendSafeServerError,
} from "../../../../lib/api/security-guard";
import ToeicRepository from "../../../../lib/toeic/toeic-repository";
import FlashcardRepository from "../../../../lib/toeic/flashcard-repository";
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
 * Phase 17 (M17.4): Dynamic Arcade Question & Collocation Feed
 * Pulls live randomized Part 5 questions from the 2,371-item TOEIC Grammar Bank
 * (2026 & New TOEIC 2027) and collocation items from the 1,919-word Flashcard Bank.
 */
export default async function handler(req, res) {
  const correlationId = attachCorrelationId(req, res);

  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method not allowed", correlationId });
  }

  const rate = checkApiRateLimit(req, res, {
    keyPrefix: "toeic_arcade_feed",
    maxRequests: 90,
    correlationId,
  });
  if (!rate.allowed) return;

  try {
    const limit = Math.min(30, Math.max(6, Number.parseInt(String(req.query.limit || "16"), 10) || 16));
    const difficulty = String(req.query.difficulty || "all").toLowerCase();

    // 1. Pull Part 5 multiple-choice questions across core grammar topics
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

    const rawPool = [];
    for (const topicId of coreTopics) {
      const qs = ToeicRepository.getQuestionsByTopic(topicId, 12) || [];
      for (const q of qs) {
        if (
          Number(q.part) === 5 &&
          typeof q.stem === "string" &&
          q.stem.length >= 20 &&
          q.options &&
          q.options.A &&
          q.options.B &&
          q.options.C &&
          q.options.D &&
          q.correct_answer
        ) {
          if (difficulty === "hard" && (q.difficulty_level || 2) < 3) continue;
          if (difficulty === "easy" && (q.difficulty_level || 2) > 2) continue;
          rawPool.push(q);
        }
      }
    }

    const pickedQs = shuffleArray(rawPool).slice(0, limit).map((q) => {
      const ansLetter = String(q.correct_answer).trim().toUpperCase();
      const optsObj = q.options;
      const optList = ["A", "B", "C", "D"].map((k) => sanitizePublicText(String(optsObj[k] || "").trim()));
      const ansText = sanitizePublicText(String(optsObj[ansLetter] || optList[0]).trim());
      return {
        id: q.id,
        topicId: q.primary_grammar_topic_id || "GRM_POS_NOUN",
        topic: sanitizePublicText(q.ai_analysis?.primary_topic_name_vi || "Ngữ pháp TOEIC"),
        stem: sanitizePublicText(q.stem),
        options: optList,
        answer: ansText,
        tip: sanitizePublicText(q.explanation_vi || q.key_clue || `Đáp án chuẩn: ${ansText}`).slice(0, 260),
      };
    });

    // 2. Pull vocabulary/collocation challenge items from 1,919-word Flashcard Bank
    const fcRes = FlashcardRepository.queryFlashcards({ limit: 400, offset: 0 });
    const fcEligible = (fcRes.items || []).filter(
      (c) =>
        c.word &&
        c.meaning_vi &&
        c.example_en &&
        c.example_en.length >= 20 &&
        c.meaning_vi.length >= 3 &&
        c.meaning_vi.length <= 65
    );
    const shuffledFc = shuffleArray(fcEligible);
    const collocationItems = shuffledFc.slice(0, 12).map((card, i) => {
      const distractors = shuffledFc
        .filter((x) => x.id !== card.id && x.word.toLowerCase() !== card.word.toLowerCase())
        .slice(i + 1, i + 4)
        .map((x) => sanitizePublicText(x.word));
      const options = shuffleArray([sanitizePublicText(card.word), ...distractors]).slice(0, 4);
      return {
        id: `fc_cw_${card.id}`,
        baseWord: sanitizePublicText(card.meaning_vi),
        meaningVi: `${sanitizePublicText(card.topic_name_vi || "Từ vựng TOEIC")} (${card.part_of_speech || "vocab"})`,
        options,
        answer: sanitizePublicText(card.word),
        exampleEn: sanitizePublicText(card.example_en),
      };
    });

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      success: true,
      questions: pickedQs,
      collocations: collocationItems,
      totalBankQuestions: 2371,
      totalBankVocab: fcRes.total || 1919,
      correlationId,
    });
  } catch (err) {
    return sendSafeServerError(res, {
      correlationId,
      route: "/api/toeic/arcade/questions",
      err,
      publicMessage: "Không thể tải bộ câu hỏi Đấu Trường.",
    });
  }
}
