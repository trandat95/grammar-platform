import fs from "fs";
import path from "path";

/**
 * Milestone M7.1: Generates lightweight UI metadata indexes from heavy JSON banks
 * without modifying a single byte of the source educational data.
 */
const ROOT = process.cwd();
const QUIZ_BANK_PATH = path.join(ROOT, "data/ui/quiz_bank.json");
const QUIZ_META_OUT = path.join(ROOT, "data/ui/quiz_topics_meta.json");
const PREVIEW_DATA_PATH = path.join(ROOT, "data/ui/preview_data.json");
const PREVIEW_INDEX_OUT = path.join(ROOT, "data/ui/preview_index.json");

const rawQuiz = JSON.parse(fs.readFileSync(QUIZ_BANK_PATH, "utf8"));
const topics = (rawQuiz.topics || []).map((t) => ({
  id: t.id,
  number: t.number,
  title_vi: t.title_vi,
  question_count: Number(t.question_count ?? (Array.isArray(t.questions) ? t.questions.length : 0)),
}));

const totalQuestions = (rawQuiz.topics || []).reduce(
  (sum, t) => sum + (Array.isArray(t.questions) ? t.questions.length : 0),
  0
);

const metaPayload = {
  generated_at: "2026-12-03",
  total_topics: topics.length,
  total_questions: totalQuestions,
  topics,
};

fs.writeFileSync(QUIZ_META_OUT, JSON.stringify(metaPayload, null, 2) + "\n", "utf8");

const srcKb = (fs.statSync(QUIZ_BANK_PATH).size / 1024).toFixed(1);
const outKb = (fs.statSync(QUIZ_META_OUT).size / 1024).toFixed(2);
console.log(`Generated data/ui/quiz_topics_meta.json (${outKb} KB from ${srcKb} KB)`);
console.log(`Integrity check (Quiz): ${topics.length} topics, ${totalQuestions} total questions`);
if (totalQuestions !== 2939) {
  console.error(`DATA INTEGRITY ERROR: expected 2939 questions, found ${totalQuestions}`);
  process.exit(1);
}

// Milestone M7.2: Lightweight chapter/lesson index (~12-15 KB) from preview_data.json (1.39 MB)
const rawPreview = JSON.parse(fs.readFileSync(PREVIEW_DATA_PATH, "utf8"));
let totalLessons = 0;
let totalSections = 0;
const lightChapters = (rawPreview.chapters || []).map((ch) => {
  const lightLessons = (ch.lessons || []).map((l) => {
    totalLessons += 1;
    totalSections += Array.isArray(l.sections) ? l.sections.length : 0;
    return {
      id: l.id,
      code: l.code,
      title: l.title,
      title_en: l.title_en,
      title_vi: l.title_vi,
      rules: [],
      examples: [],
      sections: [],
      overview: "",
      cheatSheet: null,
    };
  });
  return {
    id: ch.id,
    number: ch.number,
    code: ch.code,
    title_en: ch.title_en,
    title_vi: ch.title_vi,
    lessons: lightLessons,
    exercises: [],
  };
});

const previewIndexPayload = {
  stats: rawPreview.stats || null,
  chapters: lightChapters,
};

fs.writeFileSync(PREVIEW_INDEX_OUT, JSON.stringify(previewIndexPayload) + "\n", "utf8");
const previewSrcKb = (fs.statSync(PREVIEW_DATA_PATH).size / 1024).toFixed(1);
const previewOutKb = (fs.statSync(PREVIEW_INDEX_OUT).size / 1024).toFixed(2);
console.log(`Generated data/ui/preview_index.json (${previewOutKb} KB from ${previewSrcKb} KB)`);
console.log(`Integrity check (Preview): ${lightChapters.length} chapters, ${totalLessons} lessons, ${totalSections} sections`);
if (lightChapters.length !== 12 || totalLessons !== 53) {
  console.error(`DATA INTEGRITY ERROR: expected 12 chapters & 53 lessons, found ${lightChapters.length} & ${totalLessons}`);
  process.exit(1);
}
