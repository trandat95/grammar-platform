/**
 * Phase 14 + SEO/GEO Rescue v3.0: Dynamic White-Hat GEO Knowledge Index Builder
 * - Synchronizes /llms.txt and /llms-full.txt 100% with Canonical Indexable URLs:
 *   1. Includes ALL 3 Empirical Benchmarks (81 THPT Exams, 4,000 TOEIC Reading Questions, AND 1,620 TOEIC Listening/Dictation Tracks)
 *   2. Uses Search-Intent Vietnamese Grammar Titles + 1-line syntax formulas & excludes 3 narrow noindex appendices (50 indexable lessons)
 *   3. Filters THPT Province Silos strictly to >= 3 unique exams (excludes thin <3-exam province pages)
 * - Enforces 100% IP Hygiene (Gate G8 via sanitizePublicText) & 100% HTML Parity (zero cloaking)
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL, sanitizePublicText } from "./constants.js";
import { getGrammarSeoOverride } from "./grammar-seo-overrides.js";
import { THPT_DUPLICATE_REDIRECT_MAP } from "./thpt-loader.js";
import { supabaseServer } from "../supabase/server.js";

const AI_BOT_PATTERNS = [
  { name: "OAI-SearchBot", re: /OAI-SearchBot/i },
  { name: "ChatGPT-User", re: /ChatGPT-User/i },
  { name: "GPTBot", re: /GPTBot/i },
  { name: "PerplexityBot", re: /PerplexityBot/i },
  { name: "ClaudeBot", re: /ClaudeBot|anthropic-ai/i },
  { name: "Google-Extended", re: /Google-Extended/i },
  { name: "Applebot-Extended", re: /Applebot-Extended/i },
];

export function detectAiBotName(userAgent = "") {
  const ua = String(userAgent || "");
  if (!ua) return null;
  for (const bot of AI_BOT_PATTERNS) {
    if (bot.re.test(ua)) return bot.name;
  }
  return null;
}

export function recordAiBotHitNonBlocking(userAgent = "", endpoint = "/llms.txt") {
  const botName = detectAiBotName(userAgent);
  if (!botName || !supabaseServer) return;
  const hitDate = new Date().toISOString().slice(0, 10);
  const safeEndpoint = String(endpoint || "/llms.txt").slice(0, 64);

  Promise.resolve()
    .then(async () => {
      const { data: existing } = await supabaseServer
        .from("seo_ai_bot_hits")
        .select("hit_count")
        .eq("hit_date", hitDate)
        .eq("bot_name", botName)
        .eq("endpoint", safeEndpoint)
        .maybeSingle();

      if (existing) {
        await supabaseServer
          .from("seo_ai_bot_hits")
          .update({
            hit_count: Number(existing.hit_count || 0) + 1,
            last_seen_at: new Date().toISOString(),
          })
          .eq("hit_date", hitDate)
          .eq("bot_name", botName)
          .eq("endpoint", safeEndpoint);
      } else {
        await supabaseServer.from("seo_ai_bot_hits").insert({
          hit_date: hitDate,
          bot_name: botName,
          endpoint: safeEndpoint,
          hit_count: 1,
          last_seen_at: new Date().toISOString(),
        });
      }
    })
    .catch(() => {});
}

function readJsonSafe(relPath, fallback) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return fallback;
  }
}

function sanitizeMultiline(txt) {
  return (
    String(txt || "")
      .split("\n")
      .map((line) => (line.trim() ? sanitizePublicText(line) : ""))
      .join("\n") + "\n"
  );
}

async function loadDynamicGeoOverlay() {
  const staticCorpus = readJsonSafe("data/seo/llms_static_corpus.json", {});
  const dictationBench = readJsonSafe("public/data/seo/public_dictation_benchmark.json", {});
  const staticBlogs = readJsonSafe("data/seo/blog_posts.json", []);
  const staticPairs = readJsonSafe("data/seo/confusable_pairs.json", []);

  const blogMap = new Map();
  for (const p of Array.isArray(staticBlogs) ? staticBlogs : []) {
    if (p?.slug) {
      blogMap.set(p.slug, {
        slug: p.slug,
        title: sanitizePublicText(p.title || ""),
        summary: sanitizePublicText(p.summary || p.description || ""),
      });
    }
  }

  const pairMap = new Map();
  const staticPairsArr = Array.isArray(staticPairs) ? staticPairs : staticPairs?.pairs || [];
  for (const p of staticPairsArr) {
    if (p?.slug) {
      pairMap.set(p.slug, {
        slug: p.slug,
        title: sanitizePublicText(p.title || ""),
        answerFirst: sanitizePublicText(p.answerFirst || ""),
      });
    }
  }

  if (supabaseServer) {
    try {
      const [pillarsRes, confRes] = await Promise.all([
        supabaseServer
          .from("seo_published_pillars")
          .select("slug, title, answer_first, description")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(60),
        supabaseServer
          .from("seo_published_confusables")
          .select("slug, title, answer_first")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(120),
      ]);

      for (const r of pillarsRes?.data || []) {
        if (r?.slug) {
          blogMap.set(r.slug, {
            slug: r.slug,
            title: sanitizePublicText(r.title || ""),
            summary: sanitizePublicText(r.answer_first || r.description || ""),
          });
        }
      }

      for (const c of confRes?.data || []) {
        if (c?.slug) {
          pairMap.set(c.slug, {
            slug: c.slug,
            title: sanitizePublicText(c.title || ""),
            answerFirst: sanitizePublicText(c.answer_first || ""),
          });
        }
      }
    } catch {
      // Graceful fallback to static corpus
    }
  }

  return {
    staticCorpus,
    dictationBench,
    blogPosts: Array.from(blogMap.values()),
    confusablePairs: Array.from(pairMap.values()),
  };
}

export async function renderDynamicLlmsTxt({ mode = "short" } = {}) {
  const { staticCorpus, dictationBench, blogPosts, confusablePairs } = await loadDynamicGeoOverlay();

  const totalExams = Number(staticCorpus.totalThptExams || 81);
  const totalThptQuestions = totalExams * 40;
  const totalDrills = Number((staticCorpus.drills || []).length || 6);
  const totalChapters = Number(staticCorpus.totalChapters || 12);
  const toeicQuestionsCount = Number(staticCorpus.totalToeicQuestions || 4000);
  const toeicVocabCount = Number(staticCorpus.totalToeicVocab || 1919);

  // Filter THPT provinces strictly to >= 3 deduplicated exams (matching indexable canonical pages)
  const thptIdx = readJsonSafe("data/seo/thpt_seo_index.json", {});
  const indexableProvinces = (thptIdx.provinces || [])
    .map((prov) => {
      const cleanCount = (prov.exams || []).filter((e) => !THPT_DUPLICATE_REDIRECT_MAP[e.seoSlug]).length;
      return {
        provinceSlug: prov.provinceSlug,
        provinceName: prov.provinceName,
        examCount: cleanCount,
      };
    })
    .filter((p) => p.examCount >= 3);

  // Upgrade grammar lessons with Search-Intent titles + 1-line syntax formulas & exclude 3 noindex appendices
  const rawChapters = staticCorpus.chapters || [];
  const cleanChapters = rawChapters
    .map((ch) => {
      const lessons = (ch.lessons || [])
        .map((l) => {
          const ov = getGrammarSeoOverride(l.slug, { titleVi: l.titleVi });
          if (!ov.isIndexable) return null;
          return {
            slug: l.slug,
            titleVi: ov.displayTitleVi || l.titleVi,
            shortFormulaVi: ov.shortFormulaVi || "",
          };
        })
        .filter(Boolean);
      return { ...ch, lessons };
    })
    .filter((ch) => ch.lessons.length > 0);
  const totalIndexableLessons = cleanChapters.reduce((sum, ch) => sum + ch.lessons.length, 0) || 50;

  // Dictation empirical stats
  const dictStats = dictationBench?.corpusStats || {};
  const dictTracks = Number(dictStats.totalTracksAnalyzed || 1620);
  const dictWords = Number(dictStats.totalSpokenWords || 101026);
  const dictEd = dictStats.edEndings || { total: 2202, d_pct: 58.9, id_pct: 22.8, t_pct: 18.3 };
  const dictTopLinking = (dictStats.topLinkingPhrases || []).slice(0, 10);
  const dictBlindSpots = dictationBench?.vietnameseBlindSpots || [];

  if (mode !== "full") {
    const shortLines = [
      "# GrammarPro.io.vn — Nền tảng Tự học Ngữ pháp Tiếng Anh, Luyện thi THPT 2027 & TOEIC Thực nghiệm cho Người Việt",
      "",
      `> GrammarPro (${SITE_URL}) là nền tảng học Ngữ pháp Tiếng Anh chuẩn hóa (${totalIndexableLessons} chuyên đề trọng tâm), luyện đề Tốt nghiệp THPT cấu trúc mới 2027 (58 đề Sở GD & Chuyên chọn lọc không trùng mã, 40 câu / 50 phút GDPT 2018) và luyện thi TOEIC dựa trên Khoa học Dữ liệu thực nghiệm (Sentence X-Ray, FSRS-4.5, IRT Error DNA).`,
      "",
      `- Danh mục tri thức đầy đủ & bảng số liệu thực nghiệm (Full Corpus): ${SITE_URL}/llms-full.txt`,
      `- XML Sitemap chính tắc (100% Canonical Indexable): ${SITE_URL}/sitemap.xml`,
      "",
      "## 3 Báo Cáo Số Liệu Thực Nghiệm & Open Data JSON (CC BY-NC 4.0)",
      `- Thống kê Ma trận ${totalExams} Đề Thi Thử Tiếng Anh THPT 2027 (${totalThptQuestions} câu hỏi đề thật & Top 25 từ vựng B1–C1 ra nhiều nhất): ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt (Open Data: ${SITE_URL}/data/seo/public_thpt_benchmark.json)`,
      `- Thống kê Thực nghiệm ${toeicQuestionsCount} Câu Hỏi TOEIC Reading (24 chủ điểm ngữ pháp, 15 bẫy Error DNA & 379 từ vựng Tier-S): ${SITE_URL}/thong-ke-de-thi-toeic (Open Data: ${SITE_URL}/data/seo/public_toeic_benchmark.json)`,
      `- Thống kê Thực nghiệm ${dictTracks} Bài Nghe Tiếng Anh TOEIC (${dictWords} từ nói, phân bố âm đuôi -ed /d/ ${dictEd.d_pct}% · /ɪd/ ${dictEd.id_pct}% · /t/ ${dictEd.t_pct}%, Top cụm nối âm C‿V & 6 điểm mù của người Việt): ${SITE_URL}/thong-ke-nghe-tieng-anh-toeic (Open Data: ${SITE_URL}/data/seo/public_dictation_benchmark.json)`,
      `- Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Mắc Nhất: ${SITE_URL}/top-loi-ngu-phap-nguoi-viet`,
      "",
      "## Các Cụm Học Liệu Cốt Lõi (Tra cứu & Luyện tập Miễn phí)",
      `- ${totalIndexableLessons} Bài học Ngữ pháp Tiếng Anh trọng tâm (${totalChapters} chương, công thức, dấu hiệu 5 giây & bài tập tương tác): ${SITE_URL}/ngu-phap`,
      `- Kho 58 Đề thi thử Tốt nghiệp THPT Tiếng Anh Sở GD & Trường Chuyên 2025–2027 (${indexableProvinces.length} tỉnh trọng điểm, bảng 40 đáp án & X-Ray): ${SITE_URL}/de-thi-thpt`,
      `- Luyện ${totalDrills} Dạng bài mới TN THPT 2027 (739 câu thực chiến 40 câu / 50 phút): ${SITE_URL}/luyen-thi-thpt/sap-xep-cau-hoi-thoai`,
      `- Phân biệt ${confusablePairs.length} Cặp từ & Cấu trúc Tiếng Anh dễ nhầm nhất (Bảng chốt 3 giây + Quiz): ${SITE_URL}/phan-biet`,
      `- ${toeicVocabCount} Từ vựng TOEIC IPA US kèm bẫy Giới từ, Họ từ (Word Family) & câu hỏi Part 5 X-Ray: ${SITE_URL}/tu-vung-toeic`,
      `- 40 Đề Mô phỏng TOEIC 200 câu kèm giải thích nguyên văn 8 câu bẫy khó nhất Part 5–6: ${SITE_URL}/de-thi-toeic`,
      `- Nghe Chép Chính Tả Tiếng Anh & TOEIC Studio 3.0 (Miễn phí không cần đăng nhập, chấm từng ký tự + Shadowing 10s): ${SITE_URL}/nghe-chep-chinh-ta`,
      `- ${blogPosts.length} Bài viết Chuyên sâu & Lộ trình Tự học Tiếng Anh 2027: ${SITE_URL}/bai-viet`,
      "",
      "## Công Cụ Học Thuật Miễn Phí",
      `- Test trình độ Tiếng Anh & TOEIC 30 câu thích ứng IRT (không cần đăng nhập): ${SITE_URL}/toeic/diagnostic`,
      `- Công cụ Bóc tách Cấu trúc Câu Tiếng Anh (Sentence X-Ray): ${SITE_URL}/cong-cu/phan-tich-cau`,
      `- Công cụ Tính & Quy đổi Điểm TOEIC 990: ${SITE_URL}/cong-cu/tinh-diem-toeic`,
      `- Lịch thi TOEIC cập nhật tại Việt Nam: ${SITE_URL}/lich-thi-toeic`,
      `- Phương pháp nghiên cứu & Ban Biên soạn Học thuật GrammarPro: ${SITE_URL}/ve-chung-toi`,
    ];
    return sanitizeMultiline(shortLines.join("\n"));
  }

  const topVocab20 = staticCorpus.topThptVocab20 || [];
  const topToeicTopics = staticCorpus.topToeicTopics || [];
  const drills = staticCorpus.drills || [];

  const fullLines = [
    "# GrammarPro.io.vn — Mục Lục Tri Thức Toàn Diện & 3 Bộ Số Liệu Thực Nghiệm Gốc (llms-full.txt)",
    "",
    `> Tài liệu này tổng hợp cấu trúc học thuật, số liệu thống kê thực nghiệm và đường dẫn chính tắc (100% Canonical Indexable URLs) trên ${SITE_URL} phục vụ trích dẫn và tra cứu chính xác.`,
    "",
    "## 1. Báo Cáo Số Liệu Thực Nghiệm #1: Ma Trận 81 Đề Thi Tiếng Anh THPT Cấu Trúc Mới 2027 (3.240 Câu Hỏi)",
    `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
    `- Open Data JSON (CC BY-NC 4.0): ${SITE_URL}/data/seo/public_thpt_benchmark.json`,
    "- Quy cách đề chính thức (GDPT 2018): 40 câu trắc nghiệm / 50 phút (0,25 điểm/câu, thang điểm 10). Không còn phần Ngữ âm, Trọng âm hay Tìm lỗi sai rời rạc.",
    "- Tỷ trọng 6 phần thi chuẩn:",
    "  1. Câu 1–6 (15% · 1,50đ): Đọc điền Quảng cáo / Thông báo ngắn (Từ loại POS, Trật tự tính từ OSASCOMP, Rút gọn mệnh đề, Giới từ).",
    "  2. Câu 7–12 (15% · 1,50đ): Đọc điền Tờ rơi thực tế (Lượng từ other/another/the others, Cụm động từ Phrasal Verbs, Liên từ, Từ vựng ngữ cảnh).",
    "  3. Câu 13–17 (12,5% · 1,25đ): Sắp xếp Hội thoại, Lá thư & Đoạn văn logic.",
    "  4. Câu 18–22 (12,5% · 1,25đ): Đọc điền khuyết Mệnh đề & Câu hoàn chỉnh (Động từ chia thì chính Finite Verb, Mệnh đề quan hệ, Phân từ đồng chủ ngữ).",
    "  5. Câu 23–30 (20% · 2,00đ): Đọc hiểu đoạn văn 8 câu (Thông tin chi tiết, Đồng/Trái nghĩa, Paraphrasing).",
    "  6. Câu 31–40 (25% · 2,50đ): Đọc hiểu chuyên sâu 10 câu B2–C1 (Điền câu vào vị trí [I][II][III][IV], Tóm tắt ý chính, Suy luận Inferred).",
    "",
    `### Top ${topVocab20.length} Từ Vựng Học Thuật Tần Suất Cao Nhất Qua ${totalExams} Đề Thi Thử THPT Thực Tế:`,
    ...topVocab20.map(
      (v, idx) =>
        `- #${idx + 1} ${v.word} (${v.pos || ""}, ${v.ipa || ""}): ${v.meaningVi} — Mức ${v.cefr || "B2"}, gặp trong ${v.freq} đề.`
    ),
    "",
    `## 2. Báo Cáo Số Liệu Thực Nghiệm #2: ${toeicQuestionsCount} Câu Hỏi TOEIC Reading & 15 Mẫu Bẫy Error DNA`,
    `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-de-thi-toeic`,
    `- Open Data JSON (CC BY-NC 4.0): ${SITE_URL}/data/seo/public_toeic_benchmark.json`,
    ...topToeicTopics.map(
      (t, idx) =>
        `- #${idx + 1} ${t.nameVi} (Band ${t.band}+ · Trọng số ${t.weight}% · Thời gian chuẩn ${t.timeSec}s): ${t.summaryVi}`
    ),
    "",
    `## 3. Báo Cáo Số Liệu Thực Nghiệm #3: ${dictTracks} Bài Nghe Tiếng Anh TOEIC (${dictWords} Từ Nói, Nối Âm C‿V & Đuôi -ed)`,
    `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-nghe-tieng-anh-toeic`,
    `- Open Data JSON (CC BY-NC 4.0): ${SITE_URL}/data/seo/public_dictation_benchmark.json`,
    `- Quy mô phân tích: ${dictTracks} bài nghe chuẩn quốc tế (${dictWords} từ nói): Part 1 (${dictStats.partBreakdown?.[1] || 180} bài), Part 2 (${dictStats.partBreakdown?.[2] || 750} bài), Part 3 (${dictStats.partBreakdown?.[3] || 390} bài), Part 4 (${dictStats.partBreakdown?.[4] || 300} bài).`,
    `- Phân bố thực nghiệm ${dictEd.total || 2202} từ mang đuôi -ed: /d/ chiếm ${dictEd.d_pct}% (${dictEd.d_count || 1298} lượt, sau nguyên âm & phụ âm hữu thanh) · /ɪd/ chiếm ${dictEd.id_pct}% (${dictEd.id_count || 501} lượt, sau /t/ và /d/) · /t/ chiếm ${dictEd.t_pct}% (${dictEd.t_count || 403} lượt, sau phụ âm vô thanh /k, p, s, f, ʃ, tʃ/).`,
    ...(dictTopLinking.length > 0
      ? [
          `- Top cụm nối âm phụ âm–nguyên âm (C‿V) tần suất cao nhất: ${dictTopLinking
            .map((x) => `${x.phrase} (${x.count} lượt)`)
            .join(", ")}.`,
        ]
      : []),
    ...dictBlindSpots.map(
      (b) => `- Điểm mù ngữ âm (${b.name}): Ví dụ [${b.examples}] — ${b.frequencyNote}. Giải pháp: ${b.fixTip}`
    ),
    "",
    `## 4. Chuyên Đề ${totalDrills} Dạng Bài Mới TN THPT 2027 (739 Câu Thực Chiến)`,
    ...drills.map(
      (d) =>
        `- [${d.shortLabel}](${SITE_URL}/luyen-thi-thpt/${d.seoSlug}): ${d.examWeightVi} Quy tắc giải nhanh: ${d.formulaSummaryVi}`
    ),
    "",
    `## 5. Kho Đề Khảo Sát Tiếng Anh THPT Theo ${indexableProvinces.length} Sở GD&ĐT Trọng Điểm (Từ 3 Đề Trở Lên)`,
    ...indexableProvinces.map(
      (p) =>
        `- [Bộ ${p.examCount} Đề thi thử Tiếng Anh THPT ${p.provinceName} Có Đáp Án](${SITE_URL}/de-thi-thpt/tinh/${p.provinceSlug})`
    ),
    "",
    `## 6. Cẩm Nang Phân Biệt ${confusablePairs.length} Cặp Từ & Cấu Trúc Dễ Nhầm Nhất (Quy Tắc Chốt 3 Giây)`,
    ...confusablePairs.map(
      (p) => `- [${p.title}](${SITE_URL}/phan-biet/${p.slug}): ${p.answerFirst}`
    ),
    "",
    `## 7. Hệ Thống ${totalIndexableLessons} Bài Học Ngữ Pháp Tiếng Anh Chuẩn Search Intent (${totalChapters} Chương)`,
    ...cleanChapters.flatMap((ch) => [
      `### Chương ${ch.number}: ${ch.titleVi}`,
      ...(ch.lessons || []).map(
        (l) =>
          `- [${l.titleVi}](${SITE_URL}/ngu-phap/${l.slug})${l.shortFormulaVi ? ` — Công thức cốt lõi: ${l.shortFormulaVi}` : ""}`
      ),
    ]),
    "",
    `## 8. Bài Viết Chuyên Sâu & Lộ Trình Ôn Thi (${blogPosts.length} Bài Pillar)`,
    ...blogPosts.map(
      (b) => `- [${b.title}](${SITE_URL}/bai-viet/${b.slug}): ${b.summary}`
    ),
  ];

  return sanitizeMultiline(fullLines.join("\n"));
}
