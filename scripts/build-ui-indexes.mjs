import fs from "fs";
import path from "path";

/**
 * Milestone M7.1: Generates lightweight UI metadata indexes from heavy JSON banks
 * without modifying a single byte of the source educational data.
 */
const ROOT = process.cwd();
const QUIZ_BANK_PATH = path.join(ROOT, "data/ui/quiz_bank.json");
const QUIZ_META_OUT = path.join(ROOT, "data/ui/quiz_topics_meta.json");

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
console.log(`Integrity check: ${topics.length} topics, ${totalQuestions} total questions`);
if (totalQuestions !== 2939) {
  console.error(`DATA INTEGRITY ERROR: expected 2939 questions, found ${totalQuestions}`);
  process.exit(1);
}
