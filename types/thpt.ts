/**
 * Phase 11 (THPT-2026-ENGINE-V1): Standardized THPT Exam Data Contract
 * 100% compatible with GrammarPro's existing TOEIC (`types/toeic.ts`),
 * 5-Field Pedagogical Explanation (`lib/explanation/explanation.schema.js`),
 * 53-Lesson Knowledge Graph (`lib/knowledge/knowledge-graph.js`),
 * and Supabase Data Science tables (`ds_question_nlp_features`, `explanations`, `question_concepts`).
 */

import type {
  IRT3PLParams,
  LinkedVocabItem,
  OptionDeepAnalysisItem,
  OptionKey,
  SentenceXRay,
} from "./toeic";

export type THPTSkillCategory =
  | "GRAMMAR"
  | "VOCABULARY"
  | "COHERENCE"
  | "READING_COMPREHENSION";

export type THPTRadarGroupCode =
  | "T1_GRAMMAR_STRUCT"
  | "T2_VOCAB_COLLOC"
  | "T3_DISCOURSE_ARR"
  | "T4_CLOZE_LOGIC"
  | "T5_READING_FACT"
  | "T6_READING_INFER";

export type THPTSectionType =
  | "ADV_CLOZE"
  | "LEAFLET_CLOZE"
  | "ARRANGEMENT"
  | "PASSAGE_CLOZE"
  | "READING_8Q"
  | "READING_10Q";

export type THPTQuestionSubtype =
  | "WORD_FORM"
  | "WORD_ORDER"
  | "REDUCED_RELATIVE"
  | "PREPOSITION"
  | "COLLOCATION"
  | "VERB_PATTERN"
  | "DETERMINER_QUANTIFIER"
  | "PHRASAL_VERB"
  | "VOCAB_IN_CONTEXT"
  | "CONJUNCTION"
  | "DIALOGUE_ARRANGEMENT"
  | "LETTER_ARRANGEMENT"
  | "PARAGRAPH_ARRANGEMENT"
  | "CLAUSE_INSERTION"
  | "DETAIL_FACT"
  | "NOT_MENTIONED"
  | "SYNONYM"
  | "ANTONYM"
  | "REFERENCE"
  | "PARAPHRASE"
  | "TRUE_STATEMENT"
  | "PARAGRAPH_LOCATION"
  | "SENTENCE_INSERTION"
  | "MAIN_IDEA_SUMMARY"
  | "INFERENCE"
  | "GENERAL_GRAMMAR";

export interface THPTUtterance {
  label: "a" | "b" | "c" | "d" | "e" | "f";
  speaker: string | null;
  text: string;
}

/** Matches `lib/explanation/explanation.schema.js` strict 5-field contract */
export interface StructuredExplanation5Field {
  schema_version: "1.0";
  question_id: string;
  topic_id: string;
  difficulty: "Beginner" | "Elementary" | "Intermediate" | "Advanced";
  difficulty_score: 1 | 2 | 3 | 4;
  estimated_time_seconds: number;
  language: "vi";
  signal: {
    keywords: string[];
    grammar_clues: string[];
    identified_pattern: string;
  };
  rule: {
    topic: string;
    formula: string;
    explanation: string;
    conditions: string[];
    exceptions: string[];
  };
  translation: {
    original: string;
    vietnamese: string;
    vocabulary: LinkedVocabItem[];
  };
  common_mistakes: Array<{
    mistake: string;
    reason: string;
    correction: string;
    prevention_tip: string;
  }>;
  exam_tips: Array<{
    strategy: string;
    example: string;
    warning: string;
  }>;
}

/** Matches `supabase/migrations/20261209_ds1_nlp_pgvector.sql` (`ds_question_nlp_features`) */
export interface THPTQuestionNLPFeatures {
  question_id: string;
  series: string;
  test_num: number;
  part: number;
  topic_id: string;
  word_count: number;
  dep_tree_depth: number;
  clause_density: number;
  sv_distance: number;
  passive_ratio: number;
  flesch_kincaid_grade: number;
  complexity_score: number;
  pos_signature: string;
}

export interface THPTQuestionAIAnalysis {
  primary_topic_id: string;
  primary_topic_name_vi: string;
  micro_rule_formula_vi: string;
  common_trap_warning_vi: string;
  irt_3pl: IRT3PLParams;
  skill_weight_vector: Partial<Record<THPTRadarGroupCode, number>>;
  sentence_xray: SentenceXRay | null;
  option_deep_analysis: Record<OptionKey, OptionDeepAnalysisItem>;
  solving_steps_vi: string[];
  collocation_highlights: string[];
  similar_question_ids: string[];
  evidence_sentence_en: string | null;
  linked_vocabulary: LinkedVocabItem[];
  ai_tutor_rag_context: string;
}

export interface THPTPassage {
  id: string;
  section_number: number;
  section_type: THPTSectionType;
  questions: number[];
  instruction_en: string;
  title: string | null;
  text: string;
  translation_vi: string | null;
  has_insertion_markers: boolean;
  word_count: number;
}

export interface THPTQuestion {
  id: string;
  exam_id: string;
  exam_family: "THPT";
  number: number; // 1..40
  section_number: number; // 1..6
  section_type: THPTSectionType;
  question_subtype: THPTQuestionSubtype;
  passage_id: string | null;
  stem: string | null;
  utterances: THPTUtterance[];
  context_sentence: string | null;
  options: Record<OptionKey, string>;
  correct_answer: OptionKey | null;
  primary_grammar_topic_id: string;
  secondary_topic_ids: string[];
  linked_lesson_id: string;
  skill_category: THPTSkillCategory;
  radar_group: THPTRadarGroupCode;
  difficulty_level: 1 | 2 | 3 | 4;
  target_score_band: 5.0 | 6.5 | 8.0 | 9.0;
  recommended_time_sec: number;
  key_clue: string;
  explanation_vi: string;
  distractor_analysis: Partial<Record<OptionKey, string>>;
  structured_explanation: StructuredExplanation5Field;
  ai_analysis: THPTQuestionAIAnalysis;
  nlp_features: THPTQuestionNLPFeatures;
}

export interface THPTVocabEntry {
  word: string;
  ipa: string | null;
  pos: string | null;
  meaning_vi: string;
  question_numbers: number[];
}

export interface THPTExam {
  schema_version: "1.0";
  exam_family: "THPT";
  format: "GDPT-2018-40Q";
  id: string;
  slug: string;
  series: "THPT2025" | "THPT2026";
  year: 2025 | 2026;
  test_num: number;
  title: string;
  province_or_school: string;
  time_limit_sec: 3000;
  total_questions: 40;
  max_score: 10.0;
  source_type: string;
  has_answer_key: boolean;
  has_detailed_solution: boolean;
  answer_key: Partial<Record<string, OptionKey>>;
  passages: THPTPassage[];
  questions: THPTQuestion[];
  vocab_bank: THPTVocabEntry[];
}

export interface THPTExamIndexItem {
  id: string;
  slug: string;
  series: "THPT2025" | "THPT2026";
  year: 2025 | 2026;
  test_num: number;
  title: string;
  province_or_school: string;
  total_questions: number;
  time_limit_sec: number;
  has_answer_key: boolean;
  answer_count: number;
  has_detailed_solution: boolean;
  passage_count: number;
  vocab_count: number;
  json_path: string;
  difficulty_avg: number;
}
