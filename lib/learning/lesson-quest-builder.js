/**
 * Milestone M11.1 + M11.2 + M11.3: Zero-Rewrite Interactive Lesson Quest Compiler
 * Transforms any of the 53 grammar lessons (preview_data.json + chapter.exercises)
 * into a bite-sized, dopamine-driven interactive card deck including:
 *   - HOOK_POLL, CONCEPT_BITE, FORMULA_BUILDER, SIGNAL_SPOTTER,
 *     VISUAL_EXPLORE, TRAP_ALERT, SUMMARY_30S, MICRO_PRACTICE, BOSS_BLITZ.
 *   - M11.3: Commuter Adaptive Pre-Check (3/3 instant fast-track to SUMMARY_30S,
 *     dynamic gap-patch bite on miss) & Mastery Speed Blitz (15s/q + exceptions).
 */

import { getVisualizationForLesson } from "../visualization/visualization.registry";
import { getLessonEnrichment } from "./lesson-enrichment-loader";

/**
 * Phase 19 (M19.4): Convert linked New TOEIC 2027 Part 5 questions from lesson_enrichments_v2.json
 * into standardized Quest question objects for BOSS_BLITZ & Mastery Speed Blitz.
 */
function buildToeicBossQuestions(enrichment, fallbackTopic = "New TOEIC 2027") {
  const list = Array.isArray(enrichment?.linkedToeicQuestions) ? enrichment.linkedToeicQuestions : [];
  const out = [];
  for (const q of list) {
    if (!q?.stem || !q?.options || !q?.correctAnswer) continue;
    const ansKey = String(q.correctAnswer).trim().toUpperCase();
    const optList = ["A", "B", "C", "D"]
      .map((k) => String(q.options[k] || "").trim())
      .filter(Boolean);
    const primaryAnswer = String(q.options[ansKey] || optList[0] || "").trim();
    if (!primaryAnswer || optList.length < 2) continue;

    out.push({
      id: `toeic_boss_${q.id}`,
      stem: q.stem,
      starter_prompt: "",
      instruction: `Thực chiến ${q.sourceBadge || "New TOEIC 2027"} — Chọn đáp án đúng`,
      answers: [primaryAnswer],
      primaryAnswer,
      tapOptions: optList,
      explanation: q.explanationVi || q.keyClue || `Đáp án đúng là "${primaryAnswer}".`,
      pedagogy: { rule: q.explanationVi || q.keyClue || "" },
      topic_name: fallbackTopic,
      sourceBadge: q.sourceBadge || "New TOEIC 2027",
      isHardCandidate: true,
    });
  }
  return out;
}

/**
 * Phase 19 (M19.4): Build a high-impact 2-choice HOOK_POLL card directly from Vietnamese Classic Traps.
 */
function buildRichHookPollCard(lesson, enrichment) {
  const trap = Array.isArray(enrichment?.vietnameseTraps) ? enrichment.vietnameseTraps[0] : null;
  if (!trap?.wrong || !trap?.right) return null;
  const twoOpts = shuffleDeterministic(
    [trap.right, trap.wrong],
    `rich_hook_${lesson?.code || lesson?.id || ""}`
  );
  return {
    id: `hook_trap_${lesson?.id || "ls"}`,
    type: CARD_TYPES.HOOK_POLL,
    badge: "Câu mồi Bẫy Người Việt • 20 giây",
    title: "Chọn câu tiếng Anh CHUẨN NGỮ PHÁP (cẩn thận bẫy dịch từng từ!):",
    question: {
      id: `hook_trap_q_${lesson?.id || "ls"}`,
      stem: `Đâu là câu viết ĐÚNG chuẩn "${lesson?.title_vi || "ngữ pháp"}"?`,
      instruction: "Chạm chọn câu chuẩn xác",
      answers: [trap.right],
      primaryAnswer: trap.right,
      tapOptions: twoOpts,
      topic_name: lesson?.title_vi || "Ngữ pháp",
    },
    shortFeedback: trap.whyVi || `Câu chuẩn là: "${trap.right}".`,
  };
}

/**
 * Phase 19 (M19.4): Build an ErrorSurgeonCard directly from vietnameseTraps
 * by locating the exact mismatched token between `wrong` and `right`.
 */
function buildRichErrorSurgeonFromTrap(lesson, enrichment) {
  const traps = Array.isArray(enrichment?.vietnameseTraps) ? enrichment.vietnameseTraps : [];
  for (let tIdx = 0; tIdx < traps.length; tIdx += 1) {
    const trap = traps[tIdx];
    if (!trap?.wrong || !trap?.right) continue;
    const wrongWords = String(trap.wrong).trim().split(/\s+/).filter(Boolean);
    const rightWords = String(trap.right).trim().split(/\s+/).filter(Boolean);
    if (wrongWords.length < 4 || wrongWords.length > 20 || wrongWords.length !== rightWords.length) {
      continue;
    }
    const diffIndices = [];
    for (let i = 0; i < wrongWords.length; i += 1) {
      const wClean = wrongWords[i].replace(/[.,!?]+$/, "").toLowerCase();
      const rClean = rightWords[i].replace(/[.,!?]+$/, "").toLowerCase();
      if (wClean !== rClean) diffIndices.push(i);
    }
    if (diffIndices.length === 1) {
      const targetIdx = diffIndices[0];
      const brokenWord = wrongWords[targetIdx].replace(/[.,!?]+$/, "");
      const correctFix = rightWords[targetIdx].replace(/[.,!?]+$/, "");
      const fallbackDistractor =
        /ing$/i.test(correctFix)
          ? correctFix.replace(/ing$/i, "ed")
          : /ed$/i.test(correctFix)
          ? correctFix.replace(/ed$/i, "ing")
          : "being " + correctFix;
      const fixOptions = shuffleDeterministic(
        Array.from(new Set([correctFix, brokenWord, fallbackDistractor])).slice(0, 3),
        `rich_surg_${lesson?.id || ""}_${targetIdx}`
      );
      return {
        id: `surgeon_rich_${lesson?.id || "ls"}_${tIdx}`,
        type: CARD_TYPES.ERROR_SURGEON,
        badge: "Phẫu thuật Bẫy Người Việt • Chạm sửa",
        title: `Bắt bệnh câu sai: ${lesson?.title_vi || "Ngữ pháp"}`,
        tokens: wrongWords,
        errorTokenIndex: targetIdx,
        brokenWord,
        correctFix,
        fixOptions,
        sentenceVi: `Câu chuẩn: "${trap.right}"`,
        explanation: trap.whyVi || `Sửa "${brokenWord}" thành "${correctFix}".`,
      };
    }
  }
  return null;
}

export const QUEST_TRACKS = [
  {
    id: "foundation",
    label: "Học từ gốc",
    subtitle: "5–7 phút • Từng bước dễ hiểu",
    badge: "Người mới",
    icon: "book",
  },
  {
    id: "commuter",
    label: "Ôn nhanh 3 phút",
    subtitle: "2–3 phút • Pre-Check 3 câu, đúng nhảy tắt",
    badge: "Đi làm",
    icon: "bolt",
  },
  {
    id: "mastery",
    label: "Săn bẫy Nâng cao",
    subtitle: "4–5 phút • Ngoại lệ & Speed Blitz 15s",
    badge: "650+ / C1",
    icon: "flame",
  },
];

export const CARD_TYPES = {
  HOOK_POLL: "HOOK_POLL",
  CONCEPT_BITE: "CONCEPT_BITE",
  FORMULA_BUILDER: "FORMULA_BUILDER",
  SIGNAL_SPOTTER: "SIGNAL_SPOTTER",
  VISUAL_EXPLORE: "VISUAL_EXPLORE",
  TRAP_ALERT: "TRAP_ALERT",
  SUMMARY_30S: "SUMMARY_30S",
  MICRO_PRACTICE: "MICRO_PRACTICE",
  BOSS_BLITZ: "BOSS_BLITZ",
  ERROR_SURGEON: "ERROR_SURGEON",
  AUDIO_CLOZE_BLITZ: "AUDIO_CLOZE_BLITZ",
};

const FALLBACK_SIGNAL_KEYWORDS = [
  "by the time",
  "at the moment",
  "in order to",
  "even though",
  "a lot of",
  "as soon as",
  "used to",
  "would rather",
  "if only",
  "so that",
  "since",
  "yesterday",
  "already",
  "tomorrow",
  "usually",
  "always",
  "often",
  "seldom",
  "never",
  "while",
  "when",
  "before",
  "after",
  "unless",
  "although",
  "despite",
  "because",
  "however",
  "whose",
  "which",
  "whom",
  "who",
  "than",
  "must",
  "should",
  "might",
  "wish",
  "ago",
  "for",
  "yet",
  "now",
  "if",
  "by",
];

function stripMd(text = "") {
  return String(text || "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/\[NOT\s+[^\]]+\]/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(text = "", maxLen = 220) {
  const clean = stripMd(text);
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, "") + "…";
}

function extractAnswersList(q) {
  if (!q) return [];
  if (Array.isArray(q.answers) && q.answers.length > 0) {
    return q.answers
      .map((a) => (typeof a === "string" ? a : a?.correct || a?.answer || ""))
      .map((s) => String(s || "").trim())
      .filter(Boolean);
  }
  if (q.answer) return [String(q.answer).trim()];
  return [];
}

function normalizeCmp(s = "") {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "")
    .replace(/\s+/g, " ");
}

function shuffleDeterministic(arr, seedStr = "") {
  const list = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = list.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function classifyFormulaTokenRole(tok = "") {
  const low = tok.toLowerCase().trim();
  if (/^(s|subject|it|there|if\s*\+?\s*s|wh-?word|n|noun)\b/.test(low) || low === "s") {
    return "subject";
  }
  if (
    /\b(am|is|are|was|were|be|been|have|has|had|will|would|do|does|did|can|could|must|should|modal|not)\b/.test(
      low
    )
  ) {
    return "aux";
  }
  if (/^v\b|^v[0-9]|v-ing|v-ed|v3|v2|bare|inf|verb/.test(low)) {
    return "verb";
  }
  return "other";
}

function pickFormulaDistractors(expectedTexts = [], seedStr = "") {
  const lowerSet = new Set(expectedTexts.map((t) => t.toLowerCase()));
  const candidates = [];
  const joined = expectedTexts.join(" ").toLowerCase();

  if (joined.includes("v-ing")) candidates.push("V3/ed", "V(s/es)");
  if (joined.includes("v3") || joined.includes("v-ed")) candidates.push("V-ing", "V-bare");
  if (joined.includes("have/has")) candidates.push("had", "am/is/are");
  if (joined.includes("was/were")) candidates.push("have/has", "did");
  if (joined.includes("will")) candidates.push("would", "had");
  if (joined.includes("am/is/are")) candidates.push("do/does", "was/were");

  const defaults = ["V-ing", "V3/ed", "had", "did", "to-V"];
  const pool = [...candidates, ...defaults].filter((c) => !lowerSet.has(c.toLowerCase()));
  const unique = Array.from(new Set(pool));
  return shuffleDeterministic(unique, `dist_${seedStr}`).slice(0, 2);
}

function buildFormulaBuilderCard(lesson, preferNegativeOrQuestion = false) {
  const candidates = [];
  const csFormulas = Array.isArray(lesson?.cheatSheet?.formulas) ? lesson.cheatSheet.formulas : [];
  for (const f of csFormulas) {
    if (f?.text) {
      candidates.push({
        text: stripMd(f.text),
        type: f.type || "",
        exampleEn: stripMd(f.example || ""),
      });
    }
  }

  if (candidates.length === 0 && Array.isArray(lesson?.sections)) {
    for (const sec of lesson.sections) {
      const fList = Array.isArray(sec.formulas) ? sec.formulas : [];
      for (const f of fList) {
        const txt = stripMd(typeof f === "string" ? f : f?.text || f?.formula || "");
        if (txt && txt.includes("+")) {
          candidates.push({ text: txt, type: sec.title || "", exampleEn: "" });
        }
      }
    }
  }

  if (candidates.length === 0 && Array.isArray(lesson?.rules)) {
    for (const r of lesson.rules) {
      if (r?.formula && String(r.formula).includes("+")) {
        candidates.push({ text: stripMd(r.formula), type: r.title || "", exampleEn: "" });
      }
    }
  }

  const parsedValid = candidates
    .map((c) => {
      const primaryFormula = c.text.split(/[|;]/)[0].trim();
      const rawParts = primaryFormula
        .split(/\s*\+\s*/)
        .map((p) => p.trim())
        .filter((p) => p.length > 0 && p.length <= 28);
      return { ...c, primaryFormula, parts: rawParts };
    })
    .filter((c) => c.parts.length >= 2 && c.parts.length <= 6);

  if (parsedValid.length === 0) return null;

  let chosen = parsedValid[0];
  if (preferNegativeOrQuestion && parsedValid.length > 1) {
    const alt = parsedValid.find((c) => c.type.includes("(-)") || c.type.includes("(?)"));
    if (alt) chosen = alt;
  }

  const expectedTokens = chosen.parts.map((txt, idx) => ({
    id: `exp_${idx}_${txt}`,
    text: txt,
    role: classifyFormulaTokenRole(txt),
  }));

  const distractors = pickFormulaDistractors(chosen.parts, lesson?.id || chosen.primaryFormula).map(
    (txt, idx) => ({
      id: `dist_${idx}_${txt}`,
      text: txt,
      role: classifyFormulaTokenRole(txt),
      isDistractor: true,
    })
  );

  const bankTokens = shuffleDeterministic(
    [...expectedTokens, ...distractors],
    `bank_${lesson?.id || ""}_${chosen.primaryFormula}`
  );

  const exampleFallback = Array.isArray(lesson?.examples) ? lesson.examples[0] : null;
  const formLabel = chosen.type ? ` (${chosen.type})` : "";

  return {
    id: `formula_${lesson?.id || "ls"}_${preferNegativeOrQuestion ? "adv" : "core"}`,
    type: CARD_TYPES.FORMULA_BUILDER,
    badge: "Ghép công thức • Chạm-Ghép",
    title: `Ghép đúng công thức: ${lesson?.title_vi || "Ngữ pháp"}${formLabel}`,
    subtitle: "Chạm lần lượt các khối thành phần đúng trật tự để ghi nhớ cấu trúc ngay lập tức.",
    rawFormula: chosen.primaryFormula,
    expectedTokens,
    bankTokens,
    exampleEn: chosen.exampleEn || stripMd(exampleFallback?.en || ""),
    exampleVi: stripMd(exampleFallback?.vi || ""),
  };
}

function buildSignalSpotterCard(lesson) {
  const examplesPool = [];
  const csFormulas = Array.isArray(lesson?.cheatSheet?.formulas) ? lesson.cheatSheet.formulas : [];
  for (const f of csFormulas) {
    if (f?.example) examplesPool.push({ en: stripMd(f.example), vi: "" });
  }
  const lessonExamples = Array.isArray(lesson?.examples) ? lesson.examples : [];
  for (const ex of lessonExamples) {
    if (ex?.en) examplesPool.push({ en: stripMd(ex.en), vi: stripMd(ex.vi || "") });
  }

  if (examplesPool.length === 0) return null;

  const lessonSignals = Array.isArray(lesson?.cheatSheet?.signals)
    ? lesson.cheatSheet.signals
        .map((s) => stripMd(s).replace(/\(.*?\)/g, "").trim())
        .filter((s) => s.length >= 2 && s.length <= 28)
    : [];

  const searchList = [...lessonSignals, ...FALLBACK_SIGNAL_KEYWORDS];

  for (const ex of examplesPool) {
    const words = ex.en.split(/\s+/).filter(Boolean);
    if (words.length < 4 || words.length > 22) continue;
    const normalizedWords = words.map((w) =>
      w.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "")
    );

    for (const sig of searchList) {
      const sigWords = sig
        .toLowerCase()
        .replace(/[^a-z0-9'\s-]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
      if (sigWords.length === 0 || sigWords.length > 4) continue;

      for (let i = 0; i <= normalizedWords.length - sigWords.length; i += 1) {
        let matched = true;
        for (let k = 0; k < sigWords.length; k += 1) {
          if (normalizedWords[i + k] !== sigWords[k]) {
            matched = false;
            break;
          }
        }
        if (matched) {
          const targetIndices = [];
          for (let k = 0; k < sigWords.length; k += 1) targetIndices.push(i + k);
          const matchedPhrase = words.slice(i, i + sigWords.length).join(" ");
          return {
            id: `signal_${lesson?.id || "ls"}_${i}`,
            type: CARD_TYPES.SIGNAL_SPOTTER,
            badge: "Săn từ khóa vàng • Chạm từ",
            title: `Tìm dấu hiệu nhận biết của "${lesson?.title_vi || "bài học"}"`,
            prompt: "Chạm trực tiếp vào từ/cụm từ khóa quyết định cấu trúc ngữ pháp trong câu sau:",
            sentenceEn: ex.en,
            sentenceVi: ex.vi,
            tokens: words,
            targetIndices,
            signalText: matchedPhrase.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""),
            explanation:
              lesson?.cheatSheet?.concept ||
              `Từ khóa "${matchedPhrase}" là tín hiệu trực tiếp giúp bạn nhận diện nhanh "${lesson?.title_vi}" trong đề thi.`,
          };
        }
      }
    }
  }

  return null;
}

function collectChapterQuestions(chapter) {
  const out = [];
  const exercises = Array.isArray(chapter?.exercises) ? chapter.exercises : [];
  for (const ex of exercises) {
    const qs = Array.isArray(ex.questions) ? ex.questions : [];
    const siblingAnswers = qs
      .map((q) => extractAnswersList(q)[0])
      .filter((a) => a && a.split(/\s+/).length <= 5);
    const uniqueSiblings = Array.from(new Set(siblingAnswers));

    for (const q of qs) {
      const answers = extractAnswersList(q);
      if (!q?.stem || answers.length === 0) continue;
      const primaryAnswer = answers[0];
      const rawOpts =
        Array.isArray(q.options) && q.options.length >= 2
          ? q.options
          : Array.isArray(q.choices) && q.choices.length >= 2
          ? q.choices
          : null;

      let tapOptions = null;
      if (rawOpts) {
        tapOptions = rawOpts
          .map((o) =>
            typeof o === "string" ? o : o?.text || o?.label || String(o?.value || "")
          )
          .filter(Boolean);
      } else if (primaryAnswer.split(/\s+/).length <= 4 && !q.starter_prompt) {
        const distractors = uniqueSiblings.filter(
          (cand) => normalizeCmp(cand) !== normalizeCmp(primaryAnswer)
        );
        if (distractors.length >= 2) {
          const picked = shuffleDeterministic(distractors, q.id || primaryAnswer).slice(0, 3);
          tapOptions = shuffleDeterministic(
            [primaryAnswer, ...picked],
            `opt_${q.id || primaryAnswer}`
          );
        }
      }

      out.push({
        id: q.id || `q_${out.length}`,
        stem: String(q.stem).replace(/\\_/g, "_"),
        starter_prompt: q.starter_prompt || "",
        instruction: q.instruction || ex.instruction_vi || ex.title || "Chọn hoặc nhập đáp án đúng",
        answers,
        primaryAnswer,
        tapOptions,
        explanation: q.explanation || "",
        pedagogy: q.pedagogy || null,
        topic_name: chapter?.title_vi || "Ngữ pháp",
        isHardCandidate:
          Boolean(q.starter_prompt) ||
          ex.type === "REWRITE_SENTENCES" ||
          ex.type === "SENTENCE_TRANSFORMATION" ||
          ex.type === "ERROR_CORRECTION" ||
          primaryAnswer.split(/\s+/).length >= 4,
      });
    }
  }
  return out;
}

function buildConceptBites(lesson) {
  const bites = [];
  const cs = lesson?.cheatSheet || null;
  const examples = Array.isArray(lesson?.examples) ? lesson.examples : [];

  if (cs?.concept) {
    bites.push({
      id: `bite_core_${lesson.id}`,
      type: CARD_TYPES.CONCEPT_BITE,
      badge: "Bản chất cốt lõi",
      title: lesson.title_vi || "Khái niệm trọng tâm",
      body: truncateText(cs.concept, 240),
      formula: cs.formulas?.[0]?.text || "",
      exampleEn: cs.formulas?.[0]?.example || examples[0]?.en || "",
      exampleVi: examples[0]?.vi || "",
      signals: Array.isArray(cs.signals) ? cs.signals.slice(0, 6) : [],
    });
  } else if (lesson?.overview) {
    bites.push({
      id: `bite_ov_${lesson.id}`,
      type: CARD_TYPES.CONCEPT_BITE,
      badge: "Tổng quan bài học",
      title: lesson.title_vi || "Trọng tâm bài học",
      body: truncateText(lesson.overview, 240),
      formula: "",
      exampleEn: examples[0]?.en || "",
      exampleVi: examples[0]?.vi || "",
      signals: [],
    });
  }

  const sections = Array.isArray(lesson?.sections) ? lesson.sections : [];
  for (let i = 0; i < sections.length && bites.length < 3; i += 1) {
    const sec = sections[i];
    const firstBullet = Array.isArray(sec.bullets) && sec.bullets[0] ? stripMd(sec.bullets[0]) : "";
    const firstPara =
      Array.isArray(sec.paragraphs) && sec.paragraphs[0] ? stripMd(sec.paragraphs[0]) : "";
    const bodyText = firstBullet || firstPara;
    if (!bodyText) continue;
    const secFormula =
      Array.isArray(sec.formulas) && sec.formulas[0]
        ? typeof sec.formulas[0] === "string"
          ? sec.formulas[0]
          : sec.formulas[0]?.text || sec.formulas[0]?.formula || ""
        : "";
    bites.push({
      id: `bite_sec_${lesson.id}_${i}`,
      type: CARD_TYPES.CONCEPT_BITE,
      badge: sec.badge || `Điểm chính #${i + 1}`,
      title: stripMd(sec.title || `Phần ${i + 1}`),
      body: truncateText(bodyText, 240),
      formula: stripMd(secFormula),
      exampleEn: examples[bites.length]?.en || "",
      exampleVi: examples[bites.length]?.vi || "",
      signals: [],
    });
  }

  if (bites.length === 0) {
    bites.push({
      id: `bite_fallback_${lesson?.id || "ls"}`,
      type: CARD_TYPES.CONCEPT_BITE,
      badge: "Tóm tắt",
      title: lesson?.title_vi || "Bài học ngữ pháp",
      body: "Hãy nắm chắc cấu trúc câu, vị trí từ loại và làm các câu phản xạ bên dưới để ghi nhớ tức thì.",
      formula: "",
      exampleEn: examples[0]?.en || "",
      exampleVi: examples[0]?.vi || "",
      signals: [],
    });
  }

  return bites;
}

function buildTrapCard(lesson) {
  const cs = lesson?.cheatSheet || null;
  const sections = Array.isArray(lesson?.sections) ? lesson.sections : [];
  const noteSec = sections.find(
    (s) =>
      String(s.badge || "").toUpperCase().includes("LƯU Ý") ||
      String(s.title || "").toLowerCase().includes("lưu ý") ||
      String(s.title || "").toLowerCase().includes("ngoại lệ")
  );
  const trapBody =
    cs?.examTip ||
    (Array.isArray(noteSec?.notes) && noteSec.notes[0]) ||
    (Array.isArray(noteSec?.bullets) && noteSec.bullets[0]) ||
    "Chú ý dấu hiệu thời gian, hòa hợp chủ ngữ – động từ và các trường hợp ngoại lệ thường gặp trong đề thi.";

  const exceptionItems = [];
  if (Array.isArray(noteSec?.notes)) {
    for (const n of noteSec.notes.slice(0, 3)) {
      const clean = stripMd(n);
      if (clean && clean !== stripMd(trapBody)) exceptionItems.push(clean);
    }
  }
  if (exceptionItems.length < 2 && Array.isArray(noteSec?.bullets)) {
    for (const b of noteSec.bullets.slice(0, 2)) {
      const clean = stripMd(b);
      if (clean && clean !== stripMd(trapBody)) exceptionItems.push(clean);
    }
  }

  return {
    id: `trap_${lesson?.id || "ls"}`,
    type: CARD_TYPES.TRAP_ALERT,
    badge: "Bẫy đề thi & Ngoại lệ",
    title: `Bẫy thường gặp: ${lesson?.title_vi || "Chuyên đề"}`,
    body: truncateText(trapBody, 280),
    exceptions: exceptionItems.slice(0, 3),
    signals: Array.isArray(cs?.signals) ? cs.signals.slice(0, 6) : [],
    exampleEn: lesson?.examples?.[0]?.en || "",
    exampleVi: lesson?.examples?.[0]?.vi || "",
  };
}

/**
 * Milestone M11.3: Ultra-compact 30-Second Summary Card for Commuter Fast-Track
 */
function buildSummary30sCard(lesson, trapCard) {
  const cs = lesson?.cheatSheet || null;
  const formulas = Array.isArray(cs?.formulas)
    ? cs.formulas.slice(0, 3).map((f) => `${f.type ? `${f.type} ` : ""}${stripMd(f.text)}`)
    : [];
  return {
    id: `summary30s_${lesson?.id || "ls"}`,
    type: CARD_TYPES.SUMMARY_30S,
    badge: "Tóm tắt 30 giây • Fast-Track",
    title: `Chốt nhanh kiến thức: ${lesson?.title_vi || "Bài học"}`,
    concept: truncateText(cs?.concept || lesson?.overview || "", 200),
    formulas,
    signals: Array.isArray(cs?.signals) ? cs.signals.slice(0, 6) : [],
    examTip: trapCard?.body || "",
    exampleEn: cs?.formulas?.[0]?.example || lesson?.examples?.[0]?.en || "",
    exampleVi: lesson?.examples?.[0]?.vi || "",
  };
}

function toPracticeCard(q, type = CARD_TYPES.MICRO_PRACTICE, label = "Phản xạ nhanh", extra = {}) {
  const shortRule =
    q.pedagogy?.rule ||
    q.pedagogy?.signal ||
    (typeof q.explanation === "string" && q.explanation.trim()
      ? truncateText(q.explanation.replace(/【[^】]+】/g, " "), 180)
      : `Đáp án chuẩn là "${q.primaryAnswer}".`);

  return {
    id: `${type.toLowerCase()}_${q.id}`,
    type,
    badge: label,
    question: q,
    shortFeedback: shortRule,
    ...extra,
  };
}

/**
 * Main compiler: builds an interactive card deck for the selected lesson & track.
 */

const ERROR_SURGEON_MUTATIONS = [
  {
    match: /\bhave\b/,
    broken: "has",
    fixOptions: ["have", "has", "having"],
    tip: "Chủ ngữ số nhiều hoặc 'I/You/We/They' đi với trợ động từ 'have' thay vì 'has'.",
  },
  {
    match: /\bhas\b/,
    broken: "have",
    fixOptions: ["has", "have", "having"],
    tip: "Chủ ngữ ngôi thứ 3 số ít đi với 'has' thay vì 'have'.",
  },
  {
    match: /\bwere\b/,
    broken: "was",
    fixOptions: ["were", "was", "been"],
    tip: "Chủ ngữ số nhiều hoặc câu điều kiện giả định dùng 'were'.",
  },
  {
    match: /\bsince\b/i,
    broken: "for",
    fixOptions: ["since", "for", "ago"],
    tip: "Trước một mốc thời gian cụ thể dùng 'since' (kể từ khi), còn 'for' đi với khoảng thời gian.",
  },
  {
    match: /\balthough\b/i,
    broken: "Despite",
    fixOptions: ["Although", "Despite", "Because of"],
    tip: "Phía sau là một mệnh đề đầy đủ (S + V) nên phải dùng liên từ 'Although' thay vì giới từ 'Despite'.",
  },
  {
    match: /\bdespite\b/i,
    broken: "Although",
    fixOptions: ["Despite", "Although", "Because"],
    tip: "Phía sau chỉ là cụm danh từ/V-ing nên dùng giới từ 'Despite'.",
  },
];

function buildErrorSurgeonCard(lesson) {
  const examples = Array.isArray(lesson?.examples) ? lesson.examples : [];
  for (const ex of examples) {
    const cleanEn = stripMd(ex?.en || "");
    const words = cleanEn.split(/\s+/).filter(Boolean);
    if (words.length < 5 || words.length > 18) continue;

    for (const mut of ERROR_SURGEON_MUTATIONS) {
      const targetIdx = words.findIndex((w) => mut.match.test(w.replace(/[.,!?]/g, "")));
      if (targetIdx > 0) {
        const origPunct = (words[targetIdx].match(/[.,!?]+$/) || [""])[0];
        const cleanOrig = words[targetIdx].replace(/[.,!?]+$/, "");
        const brokenTokens = [...words];
        brokenTokens[targetIdx] = mut.broken + origPunct;
        return {
          id: `surgeon_${lesson?.id || "ls"}_${targetIdx}`,
          type: CARD_TYPES.ERROR_SURGEON,
          badge: "Phẫu thuật lỗi sai • Chạm sửa",
          title: `Bắt bệnh câu sai: ${lesson?.title_vi || "Ngữ pháp"}`,
          tokens: brokenTokens,
          errorTokenIndex: targetIdx,
          brokenWord: mut.broken,
          correctFix: cleanOrig,
          fixOptions: mut.fixOptions,
          sentenceVi: stripMd(ex?.vi || ""),
          explanation: mut.tip,
        };
      }
    }
  }
  return null;
}

function buildAudioClozeCard(lesson) {
  const examples = Array.isArray(lesson?.examples) ? lesson.examples : [];
  for (const ex of examples) {
    const cleanEn = stripMd(ex?.en || "");
    const words = cleanEn.split(/\s+/).filter(Boolean);
    if (words.length < 5 || words.length > 16) continue;
    const candidateIdx = words.findIndex(
      (w, idx) =>
        idx >= 1 &&
        /^(have|has|had|will|would|was|were|been|since|for|although|despite|unless|whose|which|am|is|are)$/i.test(
          w.replace(/[.,!?]/g, "")
        )
    );
    if (candidateIdx > 0) {
      const targetWord = words[candidateIdx].replace(/[.,!?]/g, "");
      const maskedWords = [...words];
      maskedWords[candidateIdx] = "_______";
      const pool = ["have", "has", "had", "will", "was", "were", "since", "for", "although", "despite"].filter(
        (d) => d.toLowerCase() !== targetWord.toLowerCase()
      );
      const options = shuffleDeterministic(
        [targetWord, ...pool.slice(0, 2)],
        `acloze_${lesson?.id || ""}_${targetWord}`
      );
      return {
        id: `audiocloze_${lesson?.id || "ls"}_${candidateIdx}`,
        type: CARD_TYPES.AUDIO_CLOZE_BLITZ,
        badge: "Nghe bắt từ khóa • Loa 0-Mic",
        title: `Nghe và điền từ khóa: ${lesson?.title_vi || "Ngữ pháp"}`,
        fullSentenceEn: cleanEn,
        maskedSentenceEn: maskedWords.join(" "),
        targetWord,
        options,
        sentenceVi: stripMd(ex?.vi || ""),
      };
    }
  }
  return null;
}

export function buildLessonQuestDeck({ lesson, chapter, track = "foundation" } = {}) {
  if (!lesson) return [];
  const pool = collectChapterQuestions(chapter);
  const easyPool = pool.filter((q) => q.tapOptions && !q.isHardCandidate);
  const hardPool = pool.filter((q) => q.isHardCandidate);
  const fallbackPool = pool.length > 0 ? pool : [];

  const pickedIds = new Set();
  const pickNext = (preferredList, count = 1) => {
    const res = [];
    for (const q of [...preferredList, ...fallbackPool]) {
      if (res.length >= count) break;
      if (pickedIds.has(q.id)) continue;
      pickedIds.add(q.id);
      res.push(q);
    }
    return res;
  };

  const enrichment = getLessonEnrichment(lesson);
  const toeicBossPool = buildToeicBossQuestions(enrichment, lesson?.title_vi || chapter?.title_vi || "New TOEIC 2027");
  const bites = buildConceptBites(lesson);
  const trapCard = buildTrapCard(lesson);
  const summary30sCard = buildSummary30sCard(lesson, trapCard);
  const formulaCard = buildFormulaBuilderCard(lesson, track === "mastery");
  const signalCard = buildSignalSpotterCard(lesson);
  const surgeonCard = buildRichErrorSurgeonFromTrap(lesson, enrichment) || buildErrorSurgeonCard(lesson);
  const audioClozeCard = buildAudioClozeCard(lesson);
  const hasVisualization = Boolean(getVisualizationForLesson(lesson, chapter));

  const visualCard = hasVisualization
    ? {
        id: `visual_${lesson.id}`,
        type: CARD_TYPES.VISUAL_EXPLORE,
        badge: "Mô hình trực quan 3D/SVG",
        title: `Trực quan hóa: ${lesson.title_vi}`,
        subtitle: "Tương tác trực tiếp với sơ đồ bên dưới để hiểu sâu bản chất trong 20 giây.",
      }
    : null;

  const deck = [];

  if (track === "commuter") {
    // M11.3: Commuter 3-Min Adaptive Pre-Check
    // 3 Pre-Check questions -> If 3/3 right, InteractiveLessonDeck fast-tracks directly to SUMMARY_30S!
    // If any miss, deck dynamically injects gap-patch bite + retry question before summary.
    const preCheckQs = pickNext(easyPool, 3);
    const totalPre = preCheckQs.length;
    preCheckQs.forEach((q, idx) => {
      deck.push(
        toPracticeCard(q, CARD_TYPES.MICRO_PRACTICE, `Pre-Check ${idx + 1}/${totalPre}`, {
          isPreCheck: true,
          preCheckIndex: idx,
          preCheckTotal: totalPre,
          remedialBite: bites[idx] || bites[0] || null,
        })
      );
    });
    if (signalCard) {
      deck.push({ ...signalCard, isSkippableOnFastTrack: true });
    }
    deck.push({ ...trapCard, isSkippableOnFastTrack: true });
    deck.push(summary30sCard);
    return deck;
  }

  if (track === "mastery") {
    // M11.3: Mastery Track — Skip basics -> Trap & Exceptions -> Formula (-) -> Speed Blitz 15s/q (x2 Combo)
    deck.push(trapCard);
    if (formulaCard) deck.push(formulaCard);
    const masteryWarmup = pickNext(hardPool.length > 0 ? hardPool : pool, 1);
    const masteryBosses =
      toeicBossPool.length > 0
        ? toeicBossPool.slice(0, 3)
        : pickNext(hardPool.length > 0 ? hardPool : pool, 3);
    const masteryQs = [...masteryWarmup, ...masteryBosses];
    masteryQs.forEach((q, idx) => {
      deck.push(
        toPracticeCard(
          q,
          idx >= 1 ? CARD_TYPES.BOSS_BLITZ : CARD_TYPES.MICRO_PRACTICE,
          idx >= 1
            ? `Speed Blitz Boss ${idx}/${Math.max(1, masteryQs.length - 1)}${q.sourceBadge ? ` · ${q.sourceBadge}` : ""}`
            : "Speed Blitz Khởi động",
          {
            isSpeedBlitz: true,
            timeLimitSec: 15,
          }
        )
      );
    });
    if (deck.length === 1 && bites[0]) {
      deck.push(bites[0]);
    }
    return deck;
  }

  // Track 1 (Default): Foundation
  const richHookCard = buildRichHookPollCard(lesson, enrichment);
  const hookQ = richHookCard ? null : pickNext(easyPool, 1)[0];
  if (richHookCard) {
    deck.push(richHookCard);
  } else if (hookQ && hookQ.tapOptions && hookQ.tapOptions.length >= 2) {
    const distractor = hookQ.tapOptions.find(
      (o) => normalizeCmp(o) !== normalizeCmp(hookQ.primaryAnswer)
    );
    const twoOpts = distractor
      ? shuffleDeterministic([hookQ.primaryAnswer, distractor], `hook_${hookQ.id}`)
      : hookQ.tapOptions.slice(0, 2);
    deck.push({
      id: `hook_${hookQ.id}`,
      type: CARD_TYPES.HOOK_POLL,
      badge: "Câu mồi Aha! • 20 giây",
      title: "Thử đoán trực giác trước khi học quy tắc!",
      question: { ...hookQ, tapOptions: twoOpts },
      shortFeedback: `Đáp án đúng là "${hookQ.primaryAnswer}". Xem ngay quy tắc ở thẻ tiếp theo!`,
    });
  }

  if (bites[0]) deck.push(bites[0]);
  if (formulaCard) deck.push(formulaCard);

  const micro1 = pickNext(easyPool, 1)[0];
  if (micro1) deck.push(toPracticeCard(micro1, CARD_TYPES.MICRO_PRACTICE, "Thực hành ngay #1"));

  if (signalCard) {
    deck.push(signalCard);
  } else if (bites[1]) {
    deck.push(bites[1]);
  }

  if (visualCard) deck.push(visualCard);
  if (surgeonCard) deck.push(surgeonCard);
  if (audioClozeCard) deck.push(audioClozeCard);

  const micro2 = pickNext(easyPool, 1)[0];
  if (micro2) deck.push(toPracticeCard(micro2, CARD_TYPES.MICRO_PRACTICE, "Thực hành ngay #2"));

  deck.push(trapCard);

  const bossQs = toeicBossPool.length > 0 ? toeicBossPool.slice(0, 2) : pickNext(pool, 2);
  bossQs.forEach((q, idx) => {
    deck.push(
      toPracticeCard(
        q,
        CARD_TYPES.BOSS_BLITZ,
        `Boss cuối bài ${idx + 1}/${bossQs.length}${q.sourceBadge ? ` · ${q.sourceBadge}` : ""}`
      )
    );
  });

  return deck;
}

/**
 * Milestone M11.4: Builds a 5-Card "Daily 3-Minute Commute Quest" for Dashboard Zone A.
 * Composition:
 *   - Up to 2 mistake revenge cards from savedMistakes
 *   - Up to 2 tactile review cards (FORMULA_BUILDER / SIGNAL_SPOTTER) from completed or recommended lessons
 *   - 1 hook / quick practice card from the recommended next lesson
 * Guaranteed to return up to `count` (default 5) valid cards with zero empty-deck edge cases.
 */
export function buildDailyCommuteDeck({
  savedMistakes = [],
  chapters = [],
  completedLessons = [],
  recommendedChapter = null,
  recommendedLesson = null,
  count = 5,
} = {}) {
  const deck = [];
  const usedIds = new Set();

  // 1. Up to 2 cards from savedMistakes (Mistake Revenge)
  for (const m of (savedMistakes || []).slice(0, 2)) {
    const answers = extractAnswersList(m);
    if (!m?.stem || answers.length === 0) continue;
    const primaryAnswer = answers[0];
    deck.push({
      id: `commute_mistake_${m.id}`,
      type: CARD_TYPES.MICRO_PRACTICE,
      badge: "Phục thù câu sai",
      fromMistakeId: m.id,
      question: {
        id: m.id,
        stem: String(m.stem).replace(/\\_/g, "_"),
        starter_prompt: m.starter_prompt || "",
        instruction: m.instruction || `Ôn lại lỗi sai (${m.topic_name || "Ngữ pháp"})`,
        answers,
        primaryAnswer,
        tapOptions: null,
        topic_name: m.topic_name || "Ngữ pháp",
      },
      shortFeedback:
        m.pedagogy?.rule ||
        (typeof m.explanation === "string" && m.explanation.trim()
          ? truncateText(m.explanation.replace(/【[^】]+】/g, " "), 160)
          : `Đáp án chuẩn là "${primaryAnswer}".`),
    });
    usedIds.add(m.id);
  }

  // Locate full chapters (hydrated from preview_data.json)
  const validChapters = Array.isArray(chapters) ? chapters : [];
  const completedSet = new Set(completedLessons || []);
  const targetReviewLessons = [];

  for (const ch of validChapters) {
    for (const ls of ch.lessons || []) {
      if (completedSet.has(ls.id)) {
        targetReviewLessons.push({ lesson: ls, chapter: ch });
      }
    }
  }

  const hydratedRecChapter =
    validChapters.find((c) => c.id === recommendedChapter?.id) || validChapters[0] || null;
  const hydratedRecLesson =
    hydratedRecChapter?.lessons?.find((l) => l.id === recommendedLesson?.id) ||
    hydratedRecChapter?.lessons?.[0] ||
    null;

  if (targetReviewLessons.length === 0 && hydratedRecLesson) {
    targetReviewLessons.push({ lesson: hydratedRecLesson, chapter: hydratedRecChapter });
  }

  // 2. Up to 2 tactile cards (Formula Builder + Signal Spotter)
  for (const entry of targetReviewLessons.slice(0, 2)) {
    if (deck.length >= count - 1) break;
    const sig = buildSignalSpotterCard(entry.lesson);
    if (sig && !usedIds.has(sig.id)) {
      deck.push({ ...sig, badge: "Săn từ khóa • Ôn nhanh" });
      usedIds.add(sig.id);
      if (deck.length >= count - 1) break;
    }
    const form = buildFormulaBuilderCard(entry.lesson, false);
    if (form && !usedIds.has(form.id)) {
      deck.push({ ...form, badge: "Ghép công thức • Ôn nhanh" });
      usedIds.add(form.id);
    }
  }

  // 3. Fill remaining slots up to `count` with quick tap questions from recommendedChapter
  const chapterForQs = hydratedRecChapter || validChapters[0];
  if (chapterForQs && deck.length < count) {
    const qPool = collectChapterQuestions(chapterForQs);
    const easyQs = qPool.filter((q) => q.tapOptions && !usedIds.has(q.id));
    const fallbackQs = qPool.filter((q) => !usedIds.has(q.id));
    for (const q of [...easyQs, ...fallbackQs]) {
      if (deck.length >= count) break;
      usedIds.add(q.id);
      deck.push(
        toPracticeCard(
          q,
          deck.length === count - 1 ? CARD_TYPES.BOSS_BLITZ : CARD_TYPES.MICRO_PRACTICE,
          deck.length === count - 1 ? "Chốt phiên 3 phút" : "Phản xạ nhanh"
        )
      );
    }
  }

  // 4. Ultimate fallback bite if still under count
  if (deck.length === 0 && hydratedRecLesson) {
    const bites = buildConceptBites(hydratedRecLesson);
    if (bites[0]) deck.push(bites[0]);
  }

  return deck.slice(0, count);
}

