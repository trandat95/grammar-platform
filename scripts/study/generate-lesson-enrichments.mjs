#!/usr/bin/env node
/**
 * Phase 19 — Milestone M19.1: Rich Learning Content & Auto-TOEIC-2027 Linker
 * - Reads `data/ui/preview_data.json` (53 lessons) & `data/toeic/ets_toeic_ai_grammar_master.json` (2,371 Qs)
 * - Auto-attaches 3 real-world sanitized Part 5 questions (prioritizing New TOEIC 2027) to all 53/53 lessons
 * - Injects handcrafted 5-layer rich pedagogy (Mental Model, Memory Hook, Confusion Matrix,
 *   Workplace Bilingual Examples, Vietnamese Classic Traps) for 6 core Chapter 1 Tenses
 * - Preserves any custom manual enrichments already in `data/ui/lesson_enrichments_v2.json`
 * - Zero third-party publisher/brand names exposed (100% GrammarPro proprietary framing)
 *
 * Usage:
 *   node scripts/study/generate-lesson-enrichments.mjs
 */

import fs from "fs";
import path from "path";
import { HANDCRAFTED_CORE_M19_2 } from "./rich-content-core-18.mjs";
import { HANDCRAFTED_REMAINING_31 } from "./rich-content-remaining-31.mjs";

const RESTRICTED_RE = [
  /mai\s+lan\s+h[uư][oơ]ng/gi,
  /h[aà]\s+thanh\s+uy[eê]n/gi,
  /\bets\b/gi,
  /\bhacker(?:s)?\s*[1-9]?\b/gi,
];

function sanitizeText(str) {
  if (typeof str !== "string" || !str) return "";
  let out = str;
  for (const re of RESTRICTED_RE) {
    out = out.replace(re, "").replace(/\s{2,}/g, " ");
  }
  return out.trim();
}

const HANDCRAFTED_CHAPTER_1 = {
  TENSE_PRES_SIMPLE: {
    mentalModelVi:
      "Thì Hiện tại đơn giống như 'Ảnh chụp Quy luật & Lịch trình': không diễn tả việc đang diễn ra ngay giây này, mà chốt sự thật lặp đi lặp lại, thói quen, hoặc lịch cố định của doanh nghiệp.",
    memoryHookVi: "Cứ thấy 'lịch chạy tàu/họp định kỳ' hoặc 'thói quen công sở' → V1 (He/She/It thêm s/es).",
    confusionMatrix: {
      title: "Phân biệt Hiện tại đơn vs. Hiện tại tiếp diễn",
      leftHeader: "Hiện tại đơn (V1 / V-s/es)",
      rightHeader: "Hiện tại tiếp diễn (am/is/are + V-ing)",
      rows: [
        {
          criterion: "Bản chất",
          left: "Thói quen, quy định cố định, lịch trình công bố sẵn.",
          right: "Hành động đang diễn ra ngay lúc nói hoặc kế hoạch tạm thời.",
        },
        {
          criterion: "Ví dụ công sở",
          left: "Our finance team reviews expense reports every Friday.",
          right: "Our finance team is reviewing your expense report right now.",
        },
        {
          criterion: "Dấu hiệu vàng",
          left: "always, regularly, quarterly, every Monday, typically",
          right: "currently, at the moment, right now, temporarily",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The board of directors meets quarterly to review revenue targets.",
        vi: "Ban giám đốc họp hàng quý để rà soát mục tiêu doanh thu.",
        highlight: "meets quarterly",
      },
      {
        en: "Our express delivery service operates seven days a week.",
        vi: "Dịch vụ giao hàng hỏa tốc của chúng tôi hoạt động 7 ngày mỗi tuần.",
        highlight: "operates",
      },
      {
        en: "The direct flight to Singapore departs at 8:15 A.M. tomorrow.",
        vi: "Chuyến bay thẳng đi Singapore khởi hành lúc 8:15 sáng mai (lịch trình cố định).",
        highlight: "departs at 8:15 A.M.",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "She is work in the marketing department since 2024.",
        right: "She works in the marketing department.",
        whyVi: "Người Việt hay ghép thừa 'is' trước động từ thường ('is work'). Với động từ thường ở Hiện tại đơn, chỉ dùng V-s/es.",
      },
      {
        wrong: "Each of the regional managers submit a weekly report.",
        right: "Each of the regional managers submits a weekly report.",
        whyVi: "Bẫy SVA kinh điển: Chủ ngữ chính là 'Each' (số ít), không phải 'managers' → động từ phải thêm -s ('submits').",
      },
    ],
  },

  TENSE_PRES_CONT: {
    mentalModelVi:
      "Thì Hiện tại tiếp diễn là 'Camera đang quay trực tiếp': bắt trọn hành động đang chạy ngay lúc này hoặc một dự án tạm thời đang diễn ra quanh thời điểm hiện tại.",
    memoryHookVi: "Thấy 'currently / at present / temporarily' → am/is/are + V-ing (cẩn thận động từ trạng thái không thêm -ing).",
    confusionMatrix: {
      title: "Động từ Hành động vs. Động từ Trạng thái (Stative Verbs)",
      leftHeader: "Dùng được V-ing (Action)",
      rightHeader: "Không dùng V-ing (Stative)",
      rows: [
        {
          criterion: "Nhóm từ",
          left: "develop, negotiate, renovate, expand, review",
          right: "know, believe, belong, consist, own, prefer",
        },
        {
          criterion: "Câu chuẩn",
          left: "We are currently renovating the lobby.",
          right: "This software belongs to the IT division. (KHÔNG: is belonging)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The engineering team is currently testing the new payment gateway.",
        vi: "Đội ngũ kỹ sư hiện đang kiểm thử cổng thanh toán mới.",
        highlight: "is currently testing",
      },
      {
        en: "We are temporarily relocating our customer service desk to Floor 2.",
        vi: "Chúng tôi tạm thời chuyển quầy chăm sóc khách hàng lên Tầng 2.",
        highlight: "are temporarily relocating",
      },
      {
        en: "Demand for eco-friendly packaging is rising steadily this year.",
        vi: "Nhu cầu bao bì thân thiện môi trường đang tăng đều trong năm nay.",
        highlight: "is rising steadily",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "I am knowing the exact deadline for the proposal.",
        right: "I know the exact deadline for the proposal.",
        whyVi: "'know' là động từ trạng thái nhận thức, không chia tiếp diễn dù mang nghĩa 'đang biết'.",
      },
      {
        wrong: "The company expanding its retail network across Asia.",
        right: "The company is expanding its retail network across Asia.",
        whyVi: "Thiếu trợ động từ 'to be' (is/are) trước V-ing — lỗi rất hay gặp khi viết nhanh email.",
      },
    ],
  },

  TENSE_PRES_PERF: {
    mentalModelVi:
      "Thì Hiện tại hoàn thành là 'Cây cầu nối Quá khứ → Hiện tại': hành động bắt đầu trong quá khứ nhưng kết quả hoặc tác động vẫn còn nguyên ở hiện tại.",
    memoryHookVi: "Thấy 'since + mốc / for + khoảng / over the past / recently / yet' → have/has + V3/ed (CẤM dùng với mốc quá khứ cụ thể như yesterday/in 2022).",
    confusionMatrix: {
      title: "Hiện tại hoàn thành vs. Quá khứ đơn",
      leftHeader: "Hiện tại hoàn thành (have/has + V3)",
      rightHeader: "Quá khứ đơn (V2/ed)",
      rows: [
        {
          criterion: "Mốc thời gian",
          left: "Chưa chấm dứt hoặc không nói rõ thời điểm cụ thể.",
          right: "Đã kết thúc hoàn toàn ở một mốc quá khứ rõ ràng.",
        },
        {
          criterion: "Dấu hiệu vàng",
          left: "since, for, already, yet, over the last 5 years",
          right: "yesterday, last week, ago, in 2021",
        },
        {
          criterion: "Ví dụ đối chiếu",
          left: "Sales have increased by 20% since January.",
          right: "Sales increased by 20% in January.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "Our firm has partnered with over 40 logistics providers since 2020.",
        vi: "Công ty chúng tôi đã hợp tác với hơn 40 đơn vị kho vận từ năm 2020 đến nay.",
        highlight: "has partnered ... since 2020",
      },
      {
        en: "The committee has not yet finalized the annual conference venue.",
        vi: "Ủy ban vẫn chưa chốt địa điểm tổ chức hội nghị thường niên.",
        highlight: "has not yet finalized",
      },
      {
        en: "Over the past decade, remote work has transformed corporate culture.",
        vi: "Trong suốt thập kỷ qua, làm việc từ xa đã thay đổi văn hóa doanh nghiệp.",
        highlight: "Over the past decade, ... has transformed",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "We have signed the partnership agreement last Tuesday.",
        right: "We signed the partnership agreement last Tuesday.",
        whyVi: "Có mốc quá khứ xác định 'last Tuesday' → bắt buộc chia Quá khứ đơn, tuyệt đối không dùng Hiện tại hoàn thành.",
      },
      {
        wrong: "Ms. Lin works at this branch since 2019.",
        right: "Ms. Lin has worked at this branch since 2019.",
        whyVi: "Có 'since + mốc quá khứ' kéo dài đến hiện tại phải dùng Hiện tại hoàn thành ('has worked'), không dùng Hiện tại đơn.",
      },
    ],
  },

  TENSE_PAST_SIMPLE: {
    mentalModelVi:
      "Thì Quá khứ đơn là 'Hồ sơ đã đóng dấu lưu kho': sự việc đã xảy ra và kết thúc trọn vẹn tại một thời điểm cụ thể trong quá khứ, không còn dây dưa tới hiện tại.",
    memoryHookVi: "Thấy 'yesterday / last + thời gian / ... ago / in + năm quá khứ / previously' → V2/ed (Phủ định & Câu hỏi: did + V nguyên mẫu).",
    confusionMatrix: {
      title: "Quá khứ đơn vs. Quá khứ tiếp diễn",
      leftHeader: "Quá khứ đơn (V2/ed)",
      rightHeader: "Quá khứ tiếp diễn (was/were + V-ing)",
      rows: [
        {
          criterion: "Vai trò trong câu",
          left: "Hành động ngắn xen ngang hoặc chuỗi sự kiện nối tiếp.",
          right: "Hành động nền đang diễn ra tại một giờ cụ thể quá khứ.",
        },
        {
          criterion: "Ví dụ công sở",
          left: "The power went out during the presentation.",
          right: "We were presenting the Q3 deck when the power went out.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The CEO announced a new sustainability initiative last Thursday.",
        vi: "Giám đốc điều hành đã công bố sáng kiến bền vững mới vào thứ Năm tuần trước.",
        highlight: "announced ... last Thursday",
      },
      {
        en: "Three years ago, the startup launched its first mobile application.",
        vi: "Ba năm trước, công ty khởi nghiệp đã ra mắt ứng dụng di động đầu tiên.",
        highlight: "Three years ago, ... launched",
      },
      {
        en: "Did the supplier confirm the revised shipping fee yesterday?",
        vi: "Nhà cung cấp đã xác nhận mức phí vận chuyển điều chỉnh hôm qua chưa?",
        highlight: "Did ... confirm",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "The client did not received our updated quotation yesterday.",
        right: "The client did not receive our updated quotation yesterday.",
        whyVi: "Sau trợ động từ 'did / did not', động từ chính phải trả về nguyên mẫu ('receive'), không giữ đuôi -ed.",
      },
      {
        wrong: "The product launch was happen in Ho Chi Minh City last month.",
        right: "The product launch happened in Ho Chi Minh City last month.",
        whyVi: "'happen' là nội động từ không có dạng bị động ('was happen' là sai kinh điển).",
      },
    ],
  },

  TENSE_PAST_PERF: {
    mentalModelVi:
      "Thì Quá khứ hoàn thành là 'Quá khứ của Quá khứ': khi có 2 việc cùng xảy ra trong quá khứ, việc nào xảy ra TRƯỚC dùng had + V3/ed, việc xảy ra SAU dùng V2/ed.",
    memoryHookVi: "Thấy 'By the time + S + V2/ed' hoặc 'Before + S + V2/ed' → vế kia chia 'had + V3/ed'.",
    confusionMatrix: {
      title: "Quá khứ hoàn thành vs. Quá khứ đơn trong câu 2 mệnh đề",
      leftHeader: "Xảy ra TRƯỚC (had + V3/ed)",
      rightHeader: "Xảy ra SAU (V2/ed)",
      rows: [
        {
          criterion: "Công thức Before",
          left: "S + had + V3/ed",
          right: "before + S + V2/ed",
        },
        {
          criterion: "Công thức After",
          left: "After + S + had + V3/ed,",
          right: "S + V2/ed",
        },
        {
          criterion: "Ví dụ thực tế",
          left: "The team had backed up all files",
          right: "before the server crashed.",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "By the time the auditor arrived, the staff had organized all invoices.",
        vi: "Vào lúc kiểm toán viên tới, nhân viên đã sắp xếp xong toàn bộ hóa đơn.",
        highlight: "By the time ... arrived, ... had organized",
      },
      {
        en: "Ms. Tran had worked in banking for eight years before she joined our firm.",
        vi: "Cô Trần đã làm trong ngành ngân hàng 8 năm trước khi gia nhập công ty chúng tôi.",
        highlight: "had worked ... before she joined",
      },
      {
        en: "We discovered that the vendor had shipped the wrong model.",
        vi: "Chúng tôi phát hiện ra rằng nhà cung cấp đã giao nhầm mẫu sản phẩm.",
        highlight: "discovered ... had shipped",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Before the meeting started, we already sent the agenda.",
        right: "Before the meeting started, we had already sent the agenda.",
        whyVi: "Trong đề thi học thuật/TOEIC, nhấn mạnh hành động hoàn tất trước một mốc quá khứ cần chia chuẩn 'had + V3/ed'.",
      },
      {
        wrong: "After the director had sign the memo, HR distributed it.",
        right: "After the director had signed the memo, HR distributed it.",
        whyVi: "Sau 'had' bắt buộc phải là phân từ quá khứ V3/ed ('signed'), không dùng nguyên mẫu.",
      },
    ],
  },

  TENSE_FUT_SIMPLE: {
    mentalModelVi:
      "Thì Tương lai đơn dùng cho 'Cam kết, Thông báo & Dự đoán tương lai': đặc biệt phổ biến trong email công sở khi hứa hẹn hành động hoặc thông báo chính sách sắp áp dụng.",
    memoryHookVi: "Thấy 'tomorrow / next week / upcoming / soon / effective [ngày tương lai]' → will + V nguyên mẫu (NHỚ: CẤM dùng 'will' ngay sau if / when / as soon as / until).",
    confusionMatrix: {
      title: "Tương lai đơn vs. Mệnh đề thời gian / điều kiện (Bẫy siêu kinh điển)",
      leftHeader: "Mệnh đề Chính (will + V)",
      rightHeader: "Mệnh đề Phụ (if / when / as soon as + V1)",
      rows: [
        {
          criterion: "Quy tắc vàng",
          left: "Chia Tương lai đơn (will + V-bare).",
          right: "Chia Hiện tại đơn (V1 / V-s/es), TUYỆT ĐỐI không dùng 'will'.",
        },
        {
          criterion: "Ví dụ chuẩn",
          left: "We will notify you immediately",
          right: "as soon as the shipment arrives. (KHÔNG: will arrive)",
        },
      ],
    },
    workplaceExamples: [
      {
        en: "The revised parking policy will take effect on the first of next month.",
        vi: "Chính sách đỗ xe sửa đổi sẽ có hiệu lực từ ngày mùng 1 tháng tới.",
        highlight: "will take effect",
      },
      {
        en: "Our technical support team will respond to your inquiry within 24 hours.",
        vi: "Đội ngũ hỗ trợ kỹ thuật của chúng tôi sẽ phản hồi yêu cầu của bạn trong vòng 24 giờ.",
        highlight: "will respond",
      },
      {
        en: "We will issue a full refund once the returned item passes inspection.",
        vi: "Chúng tôi sẽ hoàn tiền đầy đủ ngay khi món hàng trả lại vượt qua kiểm định.",
        highlight: "will issue ... once ... passes",
      },
    ],
    vietnameseTraps: [
      {
        wrong: "Please let us know when the manager will return from Tokyo.",
        right: "Please let us know when the manager returns from Tokyo.",
        whyVi: "Bẫy dịch từng từ từ tiếng Việt ('khi sếp sẽ về'): trong mệnh đề thời gian chỉ tương lai, dùng Hiện tại đơn ('returns').",
      },
      {
        wrong: "The new software will improves our workflow efficiency.",
        right: "The new software will improve our workflow efficiency.",
        whyVi: "Sau động từ khuyết thiếu 'will', động từ chính luôn ở dạng nguyên mẫu không -s/es ('improve').",
      },
    ],
  },
};

function mapLessonToToeicTopics(lesson, chapterNumber) {
  const code = String(lesson.code || "").toUpperCase();
  const title = `${lesson.title_vi || ""} ${lesson.title_en || ""}`.toLowerCase();

  if (chapterNumber === 1 || code.startsWith("TENSE_")) return ["GRM_VERB_TENSE", "GRM_POS_VERB"];
  if (chapterNumber === 2 || code.startsWith("SEQ_")) return ["GRM_VERB_TENSE", "GRM_CONN_PREP_VS_CONJ"];
  if (/điều kiện|condition/.test(title)) return ["GRM_COND_INVERSION", "GRM_VERB_TENSE"];
  if (/quan hệ|relative/.test(title)) return ["GRM_PRON_RELATIVE", "GRM_VERB_PARTICIPLE"];
  if (/phân từ|participle/.test(title)) return ["GRM_VERB_PARTICIPLE", "GRM_POS_ADJ"];
  if (/bị động|passive/.test(title) || chapterNumber === 10) return ["GRM_VERB_PASSIVE", "GRM_VERB_PARTICIPLE"];
  if (/lượng|quantif|số lượng/.test(title) || chapterNumber === 4) return ["GRM_COMP_QUANTIFIER", "GRM_POS_NOUN"];
  if (/hòa hợp|sva/.test(title)) return ["GRM_VERB_SVA", "GRM_VERB_TENSE"];
  if (/danh từ|noun/.test(title)) return ["GRM_POS_NOUN", "VOC_COLLOCATION"];
  if (/tính từ|adjective/.test(title)) return ["GRM_POS_ADJ", "GRM_POS_ADV"];
  if (/trạng từ|adverb/.test(title)) return ["GRM_POS_ADV", "GRM_POS_ADJ"];
  if (/đại từ|pronoun/.test(title)) return ["GRM_PRON_CASE", "GRM_PRON_RELATIVE"];
  if (/giới từ|preposition/.test(title)) return ["GRM_CONN_PREP_MEANING", "VOC_PHRASAL_PREP"];
  if (/liên từ|conjunction|nhượng bộ|nguyên nhân/.test(title)) return ["GRM_CONN_PREP_VS_CONJ", "GRM_CONN_TRANSITION"];
  if (/nguyên mẫu|gerund|infinitive|danh động từ/.test(title)) return ["GRM_VERB_INFINITIVE_GERUND", "GRM_VERB_PARTICIPLE"];
  if (/so sánh|comparison/.test(title)) return ["GRM_COMP_QUANTIFIER", "GRM_POS_ADJ"];
  if (/đảo ngữ|nhấn mạnh|inversion/.test(title) || chapterNumber === 6) return ["GRM_COND_INVERSION", "GRM_CONN_TRANSITION"];
  if (chapterNumber === 8) return ["VOC_COLLOCATION", "VOC_PHRASAL_PREP"];
  return ["VOC_COLLOCATION", "GRM_POS_NOUN", "GRM_VERB_TENSE"];
}

function main() {
  const previewPath = path.join(process.cwd(), "data", "ui", "preview_data.json");
  const masterPath = path.join(process.cwd(), "data", "toeic", "ets_toeic_ai_grammar_master.json");
  const outPath = path.join(process.cwd(), "data", "ui", "lesson_enrichments_v2.json");

  if (!fs.existsSync(previewPath)) {
    console.error(`❌ Không tìm thấy ${previewPath}`);
    process.exit(1);
  }

  const preview = JSON.parse(fs.readFileSync(previewPath, "utf-8"));
  const master = fs.existsSync(masterPath)
    ? JSON.parse(fs.readFileSync(masterPath, "utf-8"))
    : { part5_part6_grammar_bank: [] };

  const existing = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, "utf-8"))
    : { lessons: {} };

  const bank = Array.isArray(master.part5_part6_grammar_bank) ? master.part5_part6_grammar_bank : [];

  // Index eligible Part 5 questions by primary_grammar_topic_id, putting New TOEIC 2027 (HACKER_2/3) first
  const byTopic = new Map();
  for (const q of bank) {
    if (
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
    const tid = q.primary_grammar_topic_id || "VOC_COLLOCATION";
    if (!byTopic.has(tid)) byTopic.set(tid, []);
    byTopic.get(tid).push(q);
  }

  for (const [tid, list] of byTopic.entries()) {
    list.sort((a, b) => {
      const aNew = /^(HACKER_2|HACKER_3)/i.test(String(a.series || a.id || "")) ? 0 : 1;
      const bNew = /^(HACKER_2|HACKER_3)/i.test(String(b.series || b.id || "")) ? 0 : 1;
      return aNew - bNew;
    });
  }

  const topicCursor = new Map();
  const enrichedLessons = { ...(existing.lessons || {}) };
  let totalLessons = 0;
  let totalLinkedQs = 0;
  let handcraftedCount = 0;

  for (const ch of preview.chapters || []) {
    for (const ls of ch.lessons || []) {
      totalLessons++;
      const code = ls.code || ls.id;
      const prevEntry = enrichedLessons[code] || {};
      const handcrafted = HANDCRAFTED_CHAPTER_1[code] || HANDCRAFTED_CORE_M19_2[code] || HANDCRAFTED_REMAINING_31[code] || null;
      if (handcrafted) handcraftedCount++;

      const targetTopics = mapLessonToToeicTopics(ls, Number(ch.number || 1));
      const picked = [];
      const pickedIds = new Set();

      for (const tid of targetTopics) {
        const pool = byTopic.get(tid) || [];
        if (pool.length === 0) continue;
        let cur = topicCursor.get(tid) || 0;
        let attempts = 0;
        while (picked.length < 3 && attempts < pool.length) {
          const cand = pool[cur % pool.length];
          cur++;
          attempts++;
          if (pickedIds.has(cand.id)) continue;
          pickedIds.add(cand.id);
          const is2027 = /^(HACKER_2|HACKER_3)/i.test(String(cand.series || cand.id || ""));
          picked.push({
            id: cand.id,
            sourceBadge: is2027 ? "New TOEIC 2027" : "TOEIC 2026",
            topicId: tid,
            stem: sanitizeText(cand.stem),
            options: {
              A: sanitizeText(String(cand.options.A)),
              B: sanitizeText(String(cand.options.B)),
              C: sanitizeText(String(cand.options.C)),
              D: sanitizeText(String(cand.options.D)),
            },
            correctAnswer: String(cand.correct_answer).trim().toUpperCase(),
            keyClue: sanitizeText(cand.key_clue || ""),
            explanationVi: sanitizeText(cand.explanation_vi || cand.ai_analysis?.micro_rule_formula_vi || "").slice(0, 320),
          });
        }
        topicCursor.set(tid, cur);
        if (picked.length >= 3) break;
      }

      totalLinkedQs += picked.length;

      enrichedLessons[code] = {
        ...prevEntry,
        lessonCode: code,
        chapterNumber: Number(ch.number || 1),
        titleVi: ls.title_vi || ls.title || "",
        ...(handcrafted || {}),
        linkedToeicQuestions: picked,
      };
    }
  }

  const output = {
    schema_version: "2.0.0",
    generated_at: new Date().toISOString(),
    total_lessons: totalLessons,
    handcrafted_rich_lessons: handcraftedCount,
    total_linked_toeic_questions: totalLinkedQs,
    lessons: enrichedLessons,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), "utf-8");

  console.log(`\n📚 [M19.1] Đã sinh dữ liệu làm giàu học tập thành công:`);
  console.log(`   - Tổng bài học được phủ: ${totalLessons}/53 bài`);
  console.log(`   - Bài đã có trọn bộ 5 lớp nội dung sâu (Chương 1 mẫu): ${handcraftedCount} bài`);
  console.log(`   - Tổng câu thực chiến TOEIC 2026 & New TOEIC 2027 đã gắn: ${totalLinkedQs} câu`);
  console.log(`   - File đầu ra: ${path.relative(process.cwd(), outPath)} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

main();
