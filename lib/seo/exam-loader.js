/**
 * Milestone 5.3: Server-Only Mock TOEIC Exam SEO Catalog (100% GrammarPro Proprietary Framing)
 * - 20 Mock Tests (Bộ 01: Đề 01–10 · Bộ 02: Đề 11–20)
 * - Zero third-party publisher acronyms or trademarks
 */

const EXAM_FOCUS_ROTATION = [
  {
    band: "450–650+",
    focusLabel: "Từ loại (POS), Thì cơ bản & Bẫy giới từ Part 5",
    grammarLinks: [
      { label: "Thì hiện tại đơn", slug: "thi-hien-tai-don" },
      { label: "Thì quá khứ đơn", slug: "thi-qua-khu-don" },
    ],
  },
  {
    band: "550–750+",
    focusLabel: "Mệnh đề quan hệ, Câu bị động & Đọc hiểu Email/Thông báo Part 6–7",
    grammarLinks: [
      { label: "Thì hiện tại hoàn thành", slug: "thi-hien-tai-hoan-thanh" },
      { label: "Thì hiện tại tiếp diễn", slug: "thi-hien-tai-tiep-dien" },
    ],
  },
  {
    band: "650–850+",
    focusLabel: "Câu điều kiện, Liên từ đối lập & Suy luận Đa văn bản (Double/Triple Passages)",
    grammarLinks: [
      { label: "Thì quá khứ hoàn thành", slug: "thi-qua-khu-hoan-thanh" },
      { label: "Thì tương lai đơn", slug: "thi-tuong-lai-don" },
    ],
  },
  {
    band: "750–900+",
    focusLabel: "Cấu trúc nâng cao, Từ vựng công sở học thuật & Quản lý tốc độ làm bài",
    grammarLinks: [
      { label: "Thì hiện tại hoàn thành tiếp diễn", slug: "thi-hien-tai-hoan-thanh-tiep-dien" },
      { label: "Thì tương lai hoàn thành", slug: "thi-tuong-lai-hoan-thanh" },
    ],
  },
];

export function getAllMockExams() {
  return Array.from({ length: 20 }, (_, i) => {
    const num = i + 1;
    const padded = String(num).padStart(2, "0");
    const setNumber = num <= 10 ? 1 : 2;
    const testInSet = num <= 10 ? num : num - 10;
    const focus = EXAM_FOCUS_ROTATION[i % EXAM_FOCUS_ROTATION.length];

    return {
      number: num,
      slug: `de-mo-phong-${padded}`,
      setNumber,
      setLabel: `Bộ Đề Mô Phỏng 0${setNumber} (Format Mới 2026)`,
      title: `Đề Luyện thi Mô phỏng TOEIC số ${padded} — Format Mới 2026`,
      shortTitle: `Đề Mô phỏng số ${padded}`,
      testInSet,
      totalQuestions: 200,
      durationMinutes: 120,
      listeningQuestions: 100,
      readingQuestions: 100,
      targetBand: focus.band,
      focusLabel: focus.focusLabel,
      grammarLinks: focus.grammarLinks,
      description: `Thi thử trực tuyến Đề Luyện thi Mô phỏng TOEIC số ${padded} (200 câu · 120 phút) chuẩn Format Mới 2026 trên GrammarPro: chấm điểm tự động, phân tích Sentence X-Ray và bản đồ lỗ hổng Error DNA.`,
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
  const prevExam = idx > 0 ? { slug: exams[idx - 1].slug, shortTitle: exams[idx - 1].shortTitle } : null;
  const nextExam = idx < exams.length - 1 ? { slug: exams[idx + 1].slug, shortTitle: exams[idx + 1].shortTitle } : null;
  const siblingExams = exams
    .filter((e) => e.setNumber === exam.setNumber && e.slug !== slug)
    .slice(0, 5)
    .map((e) => ({ slug: e.slug, shortTitle: e.shortTitle }));

  return {
    exam,
    prevExam,
    nextExam,
    siblingExams,
  };
}
