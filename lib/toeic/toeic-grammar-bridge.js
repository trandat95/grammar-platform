/**
 * Phase 13 (Milestone C.1 & C.2): Unified Adaptive Brain — TOEIC <-> Grammar 3-Minute Quest Bridge
 * Maps TOEIC 24 grammar_taxonomy topic IDs & 15 cognitive error_pattern codes
 * directly to the 53 core Grammar Lessons (Chapter + Lesson code/slug) so mistakes in TOEIC
 * launch a targeted 3-minute Commuter Remedial Quest in 1 tap.
 */

export const TOEIC_TOPIC_TO_GRAMMAR_BRIDGE = {
  // G1: Parts of Speech
  GRM_POS_NOUN: {
    chapterNumber: 3,
    lessonCode: "NOUN_PHRASES",
    fallbackSlug: "cum-danh-tu",
    grammarTitleVi: "Danh từ & Cụm danh từ (Noun Phrases)",
    quickRuleVi: "Sau mạo từ (a/an/the), tính từ sở hữu (his/their) hoặc tính từ là Danh từ chính.",
  },
  GRM_POS_ADJ: {
    chapterNumber: 5,
    lessonCode: "ADJ_POSITIONS",
    fallbackSlug: "tinh-tu",
    grammarTitleVi: "Tính từ & Vị trí bổ nghĩa",
    quickRuleVi: "Đứng trước Danh từ (Adj + N) hoặc sau Linking Verbs (be, remain, seem, keep/make + O + Adj).",
  },
  GRM_POS_ADV: {
    chapterNumber: 5,
    lessonCode: "ADV_POSITIONS",
    fallbackSlug: "trang-tu",
    grammarTitleVi: "Trạng từ (-ly) & Vị trí bổ nghĩa",
    quickRuleVi: "Bổ nghĩa cho Động từ thường, Tính từ hoặc Phân từ (be/have + Adv + V3/V-ing).",
  },
  GRM_POS_VERB: {
    chapterNumber: 1,
    lessonCode: "TENSE_PRES_SIMPLE",
    fallbackSlug: "thi-hien-tai-don",
    grammarTitleVi: "Động từ chia thì chính của mệnh đề",
    quickRuleVi: "Mỗi mệnh đề hoàn chỉnh bắt buộc có 1 Động từ chia thì (Finite Verb) sau Chủ ngữ.",
  },

  // G2: Verbs & Tenses
  GRM_VERB_SVA: {
    chapterNumber: 6,
    lessonCode: "SVA_RULES",
    fallbackSlug: "su-hoa-hop-giua-chu-ngu-va-dong-tu",
    grammarTitleVi: "Sự hòa hợp Chủ ngữ – Động từ (SVA)",
    quickRuleVi: "Gạch bỏ cụm giới từ (of/in/with...) chen giữa để chia động từ theo Danh từ chính đầu cụm.",
  },
  GRM_VERB_TENSE: {
    chapterNumber: 1,
    lessonCode: "TENSE_PRES_PERF",
    fallbackSlug: "thi-hien-tai-hoan-thanh",
    grammarTitleVi: "Hệ thống các Thì & Dấu hiệu thời gian",
    quickRuleVi: "Khoanh tròn trạng từ thời gian (since, for, by the time, when...) trước khi chọn thì.",
  },
  GRM_VERB_PASSIVE: {
    chapterNumber: 7,
    lessonCode: "PASSIVE_BASIC",
    fallbackSlug: "cau-bi-dong",
    grammarTitleVi: "Câu Bị động (Passive Voice)",
    quickRuleVi: "Ngoại động từ phía sau KHÔNG có tân ngữ danh từ (gặp giới từ by/in/at...) → chia Bị động (be + V3/ed).",
  },
  GRM_VERB_INFINITIVE_GERUND: {
    chapterNumber: 8,
    lessonCode: "GERUND_INFINITIVE",
    fallbackSlug: "danh-dong-tu-va-dong-tu-nguyen-mau",
    grammarTitleVi: "Danh động từ (V-ing) & Động từ nguyên mẫu (To-V)",
    quickRuleVi: "Sau giới từ dùng V-ing; sau các động từ chỉ mục đích/kế hoạch dùng To-V.",
  },
  GRM_VERB_PARTICIPLE: {
    chapterNumber: 3,
    lessonCode: "PARTICIPLE_CLAUSES",
    fallbackSlug: "menh-de-phan-tu",
    grammarTitleVi: "Phân từ (V-ing / V3-ed) & Rút gọn mệnh đề",
    quickRuleVi: "Chủ động gây ra tác động dùng V-ing; bị động chịu tác động dùng V3/ed.",
  },

  // G3: Pronouns & Relative Clauses
  GRM_PRON_CASE: {
    chapterNumber: 4,
    lessonCode: "PRONOUNS_CASE",
    fallbackSlug: "dai-tu",
    grammarTitleVi: "Đại từ Nhân xưng, Sở hữu & Phản thân",
    quickRuleVi: "Trước Danh từ dùng Tính từ sở hữu (his/their); đứng độc lập làm tân ngữ dùng Đại từ.",
  },
  GRM_REL_CLAUSE: {
    chapterNumber: 3,
    lessonCode: "RELATIVE_CLAUSES",
    fallbackSlug: "menh-de-quan-he",
    grammarTitleVi: "Mệnh đề Quan hệ (Who / Whom / Whose / Which)",
    quickRuleVi: "Ngay sau chỗ trống là Danh từ không mạo từ chỉ sự sở hữu → dùng 'whose + Noun'.",
  },

  // G4: Prepositions & Conjunctions
  GRM_CONN_PREP_VS_CONJ: {
    chapterNumber: 9,
    lessonCode: "CONJ_CONTRAST_REASON",
    fallbackSlug: "lien-tu",
    grammarTitleVi: "Phân biệt Giới từ & Liên từ (Although vs Despite)",
    quickRuleVi: "Sau chỗ trống là Cụm danh từ/V-ing → Giới từ (Despite/Because of); có S + V → Liên từ (Although/Because).",
  },
  GRM_CONN_CORRELATIVE_COORD: {
    chapterNumber: 9,
    lessonCode: "CORRELATIVE_CONJ",
    fallbackSlug: "lien-tu-tuong-quan",
    grammarTitleVi: "Liên từ Tương quan & Cấu trúc Song song",
    quickRuleVi: "Bắt cặp cố định: both...and, either...or, neither...nor, not only...but also.",
  },
  GRM_PREP_TIME_PLACE: {
    chapterNumber: 10,
    lessonCode: "PREPOSITIONS",
    fallbackSlug: "gioi-tu",
    grammarTitleVi: "Giới từ Thời gian, Nơi chốn & Cụm cố định",
    quickRuleVi: "Phân biệt in/on/at, within (trong vòng), by (trước mốc) và until (cho đến khi).",
  },

  // G5: Modifiers, Conditionals & Inversion
  GRM_MOD_CONDITIONAL: {
    chapterNumber: 11,
    lessonCode: "CONDITIONAL_TYPES",
    fallbackSlug: "cau-dieu-kien",
    grammarTitleVi: "Câu Điều kiện & Đảo ngữ Điều kiện",
    quickRuleVi: "Loại 1 (If + HTĐ, will V); Loại 2 (were/V2, would V); Loại 3 (had V3, would have V3).",
  },
  GRM_MOD_COMPARISON: {
    chapterNumber: 12,
    lessonCode: "COMPARISONS",
    fallbackSlug: "cau-so-sanh",
    grammarTitleVi: "So sánh Hơn, So sánh Nhất & So sánh Kép",
    quickRuleVi: "Nhấn mạnh so sánh hơn dùng much/far/significantly + more Adj / Adj-er.",
  },
};

export const ERROR_PATTERN_TO_TOPIC_ID = {
  ERR_POS_NOUN_FOR_ADJ: "GRM_POS_ADJ",
  ERR_POS_ADJ_FOR_ADV: "GRM_POS_ADV",
  ERR_POS_ADV_FOR_ADJ: "GRM_POS_ADJ",
  ERR_POS_NONFINITE_FOR_MAIN_VERB: "GRM_POS_VERB",
  ERR_POS_MAIN_VERB_IN_NP: "GRM_VERB_PARTICIPLE",
  ERR_PRON_CASE_MISMATCH: "GRM_PRON_CASE",
  ERR_REL_PRONOUN_MISMATCH: "GRM_REL_CLAUSE",
  ERR_PREP_VS_CONJ_STRUCTURE: "GRM_CONN_PREP_VS_CONJ",
  ERR_VERB_SVA_TRAP: "GRM_VERB_SVA",
  ERR_VERB_VOICE_DIRECTION: "GRM_VERB_PASSIVE",
  ERR_VERB_TENSE_MARKER: "GRM_VERB_TENSE",
  ERR_VERB_PARTICIPLE_DIRECTION: "GRM_VERB_PARTICIPLE",
  ERR_VOCAB_COLLOCATION_MISMATCH: "GRM_POS_NOUN",
  ERR_CONDITIONAL_INVERSION: "GRM_MOD_CONDITIONAL",
  ERR_COMPARISON_MODIFIER: "GRM_MOD_COMPARISON",
};

/**
 * Resolves a TOEIC topicId or errorPatternCode to a 3-Minute Commuter Quest deep-link
 * inside the main Grammar Quest Engine (`/?view=study&track=commuter&...`).
 */
export function resolveToeicToGrammarQuest({ topicId = "", errorCode = "", topicNameVi = "" } = {}) {
  const cleanTopic = String(topicId || "").trim().toUpperCase();
  const cleanErr = String(errorCode || "").trim().toUpperCase();

  const resolvedTopicId =
    (cleanTopic && TOEIC_TOPIC_TO_GRAMMAR_BRIDGE[cleanTopic] ? cleanTopic : null) ||
    (cleanErr && ERROR_PATTERN_TO_TOPIC_ID[cleanErr]) ||
    inferTopicFromLabel(`${cleanTopic} ${topicNameVi}`);

  const bridge = TOEIC_TOPIC_TO_GRAMMAR_BRIDGE[resolvedTopicId] || {
    chapterNumber: 1,
    lessonCode: "TENSE_PRES_SIMPLE",
    fallbackSlug: "thi-hien-tai-don",
    grammarTitleVi: topicNameVi || "Ngữ pháp Trọng tâm TOEIC",
    quickRuleVi: "Xác định trục Chủ ngữ (S) – Động từ chính (V) và từ khóa neo trước/sau chỗ trống.",
  };

  const questHref = `/?view=study&track=commuter&chapter=${bridge.chapterNumber}&lessonCode=${encodeURIComponent(
    bridge.lessonCode
  )}&fromToeicTopic=${encodeURIComponent(resolvedTopicId || cleanTopic || "TOEIC_GAP")}`;

  return {
    resolvedTopicId,
    ...bridge,
    questHref,
  };
}

function inferTopicFromLabel(text = "") {
  const low = String(text || "").toLowerCase();
  if (/danh từ|noun/.test(low)) return "GRM_POS_NOUN";
  if (/trạng từ|adverb/.test(low)) return "GRM_POS_ADV";
  if (/tính từ|adjective/.test(low)) return "GRM_POS_ADJ";
  if (/hòa hợp|sva|subject-verb/.test(low)) return "GRM_VERB_SVA";
  if (/bị động|passive/.test(low)) return "GRM_VERB_PASSIVE";
  if (/phân từ|participle|rút gọn/.test(low)) return "GRM_VERB_PARTICIPLE";
  if (/nguyên mẫu|gerund|infinitive/.test(low)) return "GRM_VERB_INFINITIVE_GERUND";
  if (/đại từ|pronoun/.test(low)) return "GRM_PRON_CASE";
  if (/quan hệ|relative/.test(low)) return "GRM_REL_CLAUSE";
  if (/liên từ|giới từ|conjunction|preposition/.test(low)) return "GRM_CONN_PREP_VS_CONJ";
  if (/điều kiện|conditional/.test(low)) return "GRM_MOD_CONDITIONAL";
  if (/so sánh|comparison/.test(low)) return "GRM_MOD_COMPARISON";
  return "GRM_VERB_TENSE";
}

/**
 * Records a TOEIC weak grammar gap into localStorage (`gp_toeic_weak_gaps_v1`)
 * so Dashboard & Study Engine can proactively surface a 3-Minute Remedial Quest.
 */
export function recordToeicWeakGap({ topicId, errorCode, topicNameVi, questionId, source = "toeic" } = {}) {
  if (typeof window === "undefined") return null;
  const resolved = resolveToeicToGrammarQuest({ topicId, errorCode, topicNameVi });
  try {
    const key = "gp_toeic_weak_gaps_v1";
    const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
    const list = Array.isArray(existing) ? existing : [];
    const idx = list.findIndex((item) => item.lessonCode === resolved.lessonCode);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        missCount: (list[idx].missCount || 1) + 1,
        lastQuestionId: questionId || list[idx].lastQuestionId,
        updatedAt: Date.now(),
      };
    } else {
      list.unshift({
        ...resolved,
        missCount: 1,
        lastQuestionId: questionId || null,
        source,
        updatedAt: Date.now(),
      });
    }
    window.localStorage.setItem(key, JSON.stringify(list.slice(0, 8)));
  } catch {}
  return resolved;
}
