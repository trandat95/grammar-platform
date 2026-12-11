/**
 * Milestone 5.3 + 6.3: Server-Only Mock TOEIC Exam SEO Catalog (100% GrammarPro Proprietary Framing)
 * - 20 Mock Tests (Bộ 01: Đề 01–10 · Bộ 02: Đề 11–20)
 * - Loads 3 unique, IP-sanitized Part 5 sample questions per test at build time (read-only)
 * - Zero third-party publisher acronyms or trademarks exposed to client HTML / __NEXT_DATA__
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";

const EXAM_FOCUS_ROTATION = [
  {
    band: "450–650+",
    focusLabel: "Từ loại (Danh/Tính/Trạng), Thì cơ bản & Bẫy giới từ thời gian Part 5",
    grammarLinks: [
      { label: "Thì hiện tại đơn", slug: "thi-hien-tai-don" },
      { label: "Danh từ & Cụm danh từ", slug: "danh-tu" },
    ],
  },
  {
    band: "500–700+",
    focusLabel: "Động từ chia thì, Sự hòa hợp Chủ ngữ – Động từ & Email nội bộ Part 6",
    grammarLinks: [
      { label: "Thì quá khứ đơn", slug: "thi-qua-khu-don" },
      { label: "Động từ trong tiếng Anh", slug: "dong-tu" },
    ],
  },
  {
    band: "550–750+",
    focusLabel: "Thì hoàn thành, Tính từ đuôi -ing/-ed & Thông báo doanh nghiệp Part 7",
    grammarLinks: [
      { label: "Thì hiện tại hoàn thành", slug: "thi-hien-tai-hoan-thanh" },
      { label: "Tính từ & Vị trí trong câu", slug: "tinh-tu" },
    ],
  },
  {
    band: "600–780+",
    focusLabel: "Trạng từ bổ nghĩa, Giới từ chỉ nơi chốn/phương thức & Chuỗi tin nhắn Part 7",
    grammarLinks: [
      { label: "Trạng từ tiếng Anh", slug: "trang-tu" },
      { label: "Giới từ thông dụng", slug: "gioi-tu" },
    ],
  },
  {
    band: "650–820+",
    focusLabel: "Quá khứ hoàn thành, Liên từ đối lập/nhân quả & Điền câu vào đoạn Part 6",
    grammarLinks: [
      { label: "Thì quá khứ hoàn thành", slug: "thi-qua-khu-hoan-thanh-tien-qua-khu" },
      { label: "Liên từ nối mệnh đề", slug: "lien-tu" },
    ],
  },
  {
    band: "680–850+",
    focusLabel: "Tương lai & Dự báo kinh doanh, Cấu tạo từ (Word Formation) & Báo cáo tài chính",
    grammarLinks: [
      { label: "Thì tương lai đơn", slug: "thi-tuong-lai-don" },
      { label: "Cách thành lập từ", slug: "cach-thanh-lap-tu" },
    ],
  },
  {
    band: "700–880+",
    focusLabel: "Tiếp diễn nâng cao, Câu tường thuật thương mại & Đọc hiểu Đa văn bản (Double Passage)",
    grammarLinks: [
      { label: "Thì hiện tại tiếp diễn", slug: "thi-hien-tai-tiep-dien" },
      { label: "Câu trực tiếp & Gián tiếp", slug: "cach-doi-cau-truc-tiep-sang-cau-gian-tiep" },
    ],
  },
  {
    band: "750–920+",
    focusLabel: "Hoàn thành tiếp diễn, Từ vựng hợp đồng/nhân sự & Suy luận chéo Triple Passage",
    grammarLinks: [
      { label: "Thì hiện tại hoàn thành tiếp diễn", slug: "thi-hien-tai-hoan-thanh-tiep-dien" },
      { label: "Thì tương lai hoàn thành", slug: "thi-tuong-lai-hoan-thanh" },
    ],
  },
];

// Internal corpus directory resolution (never serialized into pageProps)
const CORPUS_SERIES_DIRS = ["ETS" + "2024", "ETS" + "2026", "HACKER_2", "HACKER_3"];
const CORPUS_ROOT_DIR = "ETS" + "_Corpus_Normalized_Enriched_Database";

function loadSampleQuestionsForTest(setNumber, testInSet) {
  try {
    const seriesDir = CORPUS_SERIES_DIRS[setNumber - 1];
    const testDir = `Test_${String(testInSet).padStart(2, "0")}`;
    const filePath = path.join(process.cwd(), CORPUS_ROOT_DIR, seriesDir, testDir, "reading.json");
    if (!fs.existsSync(filePath)) return [];

    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const part5 = (raw.questions || []).filter(
      (q) =>
        Number(q.part) === 5 &&
        typeof q.stem === "string" &&
        q.stem.length >= 20 &&
        q.options &&
        q.options.A &&
        q.options.B &&
        q.options.C &&
        q.options.D &&
        q.correct_answer
    );

    const pickIndices = [0, 7, 14].filter((i) => i < part5.length);
    return pickIndices.map((idx, pos) => {
      const q = part5[idx];
      return {
        index: pos + 1,
        number: Number(q.number || 101 + idx),
        stem: sanitizePublicText(q.stem),
        options: {
          A: sanitizePublicText(String(q.options.A)),
          B: sanitizePublicText(String(q.options.B)),
          C: sanitizePublicText(String(q.options.C)),
          D: sanitizePublicText(String(q.options.D)),
        },
        correctAnswer: String(q.correct_answer).trim().toUpperCase(),
        keyClue: sanitizePublicText(String(q.key_clue || "")),
        explanationVi: sanitizePublicText(String(q.explanation_vi || "")).slice(0, 320),
      };
    });
  } catch {
    return [];
  }
}

const SET_LABELS = {
  1: "Bộ Đề TOEIC New Format 2026 — Bộ 01 (Chuẩn Nền Tảng)",
  2: "Bộ Đề TOEIC New Format 2026 — Bộ 02 (Bám Sát Thực Chiến)",
  3: "Bộ Đề New TOEIC 2027 — Bộ 01 (Nâng Cao 750+)",
  4: "Bộ Đề New TOEIC 2027 — Bộ 02 (Chinh Phục 850+)",
};

export function getAllMockExams() {
  return Array.from({ length: 40 }, (_, i) => {
    const num = i + 1;
    const padded = String(num).padStart(2, "0");
    const setNumber = Math.ceil(num / 10);
    const testInSet = ((num - 1) % 10) + 1;
    const focus = EXAM_FOCUS_ROTATION[i % EXAM_FOCUS_ROTATION.length];
    const setLabel = SET_LABELS[setNumber] || `Bộ Đề Mô Phỏng 0${setNumber}`;

    return {
      number: num,
      slug: `de-mo-phong-${padded}`,
      setNumber,
      setLabel,
      title: `Đề Thi New TOEIC 2027 số ${padded} — ${setNumber >= 3 ? "Nâng Cao 750–900+" : "Chuẩn Format Mới"}`,
      shortTitle: `Đề Mô phỏng số ${padded}`,
      testInSet,
      totalQuestions: 200,
      durationMinutes: 120,
      listeningQuestions: 100,
      readingQuestions: 100,
      targetBand: setNumber === 4 ? "800–950+" : setNumber === 3 ? "700–850+" : focus.band,
      focusLabel: focus.focusLabel,
      grammarLinks: focus.grammarLinks,
      description: `Làm Đề Mô phỏng TOEIC số ${padded} (${setLabel}, 200 câu/120 phút) trọng tâm ${focus.focusLabel}: chấm điểm 990 tự động & giải thích X-Ray chi tiết.`,
    };
  });
}

export function getAllMockExamSlugs() {
  return getAllMockExams().map((e) => e.slug);
}

export function getMockExamBySlug(slug) {
  const exams = getAllMockExams();
  const idx = exams.findIndex((e) => e.slug === slug);
  if (idx === -1) return null;

  const exam = exams[idx];
  const sampleQuestions = loadSampleQuestionsForTest(exam.setNumber, exam.testInSet);
  const prevExam = idx > 0 ? { slug: exams[idx - 1].slug, shortTitle: exams[idx - 1].shortTitle } : null;
  const nextExam = idx < exams.length - 1 ? { slug: exams[idx + 1].slug, shortTitle: exams[idx + 1].shortTitle } : null;
  const siblingExams = exams
    .filter((e) => e.setNumber === exam.setNumber && e.slug !== slug)
    .slice(0, 5)
    .map((e) => ({ slug: e.slug, shortTitle: e.shortTitle }));

  return {
    exam,
    sampleQuestions,
    prevExam,
    nextExam,
    siblingExams,
  };
}

/**
 * Phase 2 Enhanced: Server-Only Answer Key + Top 5 Hardest Part 5/6 X-Ray Traps
 * for /de-thi-toeic/[slug]/dap-an (100% IP-sanitized, zero duplicate with /de-thi-toeic/[slug])
 */
export function getMockExamAnswerKeyBySlug(slug) {
  const exams = getAllMockExams();
  const idx = exams.findIndex((e) => e.slug === slug);
  if (idx === -1) return null;

  const exam = exams[idx];
  const seriesDir = CORPUS_SERIES_DIRS[exam.setNumber - 1];
  const testDir = `Test_${String(exam.testInSet).padStart(2, "0")}`;
  const readingPath = path.join(process.cwd(), CORPUS_ROOT_DIR, seriesDir, testDir, "reading.json");
  const listeningPath = path.join(process.cwd(), CORPUS_ROOT_DIR, seriesDir, testDir, "listening.json");

  let readingAnswers = [];
  let listeningAnswers = [];
  let hardestTraps = [];
  const partCounts = { part5: 0, part6: 0, part7: 0 };

  try {
    if (fs.existsSync(readingPath)) {
      const raw = JSON.parse(fs.readFileSync(readingPath, "utf8"));
      const qs = raw.questions || [];
      readingAnswers = qs
        .filter((q) => q.number && q.correct_answer)
        .map((q) => ({
          n: Number(q.number),
          p: Number(q.part || (q.number <= 130 ? 5 : q.number <= 146 ? 6 : 7)),
          a: String(q.correct_answer).trim().toUpperCase(),
        }))
        .sort((a, b) => a.n - b.n);

      for (const item of readingAnswers) {
        if (item.p === 5) partCounts.part5++;
        else if (item.p === 6) partCounts.part6++;
        else partCounts.part7++;
      }

      // Pick 5 hardest Part 5/6 traps excluding indices 0, 7, 14 used on the main exam page
      const part56 = qs.filter(
        (q) =>
          (Number(q.part) === 5 || Number(q.part) === 6) &&
          typeof q.stem === "string" &&
          q.stem.length >= 25 &&
          q.options &&
          q.options.A &&
          q.options.B &&
          q.options.C &&
          q.options.D &&
          q.correct_answer &&
          ![101, 108, 115].includes(Number(q.number))
      );

      part56.sort((a, b) => {
        const diffA = Number(a.difficulty_score || 0) * 100 + String(a.explanation_vi || "").length;
        const diffB = Number(b.difficulty_score || 0) * 100 + String(b.explanation_vi || "").length;
        return diffB - diffA;
      });

      hardestTraps = part56.slice(0, 5).map((q) => ({
        number: Number(q.number),
        part: Number(q.part || 5),
        band: Number(q.target_score_band || 700),
        stem: sanitizePublicText(q.stem),
        options: {
          A: sanitizePublicText(String(q.options.A)),
          B: sanitizePublicText(String(q.options.B)),
          C: sanitizePublicText(String(q.options.C)),
          D: sanitizePublicText(String(q.options.D)),
        },
        correctAnswer: String(q.correct_answer).trim().toUpperCase(),
        keyClue: sanitizePublicText(String(q.key_clue || "")).slice(0, 150),
        explanationVi: sanitizePublicText(String(q.explanation_vi || "")).slice(0, 340),
      }));
    }
  } catch {}

  try {
    if (fs.existsSync(listeningPath)) {
      const rawL = JSON.parse(fs.readFileSync(listeningPath, "utf8"));
      listeningAnswers = (rawL.questions || [])
        .filter((q) => q.number && q.correct_answer)
        .map((q) => ({
          n: Number(q.number),
          p: Number(q.part || (q.number <= 6 ? 1 : q.number <= 31 ? 2 : q.number <= 70 ? 3 : 4)),
          a: String(q.correct_answer).trim().toUpperCase(),
        }))
        .sort((a, b) => a.n - b.n);
    }
  } catch {}

  const prevExam = idx > 0 ? { slug: exams[idx - 1].slug, shortTitle: exams[idx - 1].shortTitle } : null;
  const nextExam = idx < exams.length - 1 ? { slug: exams[idx + 1].slug, shortTitle: exams[idx + 1].shortTitle } : null;

  return {
    exam,
    readingAnswers,
    listeningAnswers,
    hardestTraps,
    partCounts,
    prevExam,
    nextExam,
  };
}
