/**
 * Phase 14 (M14.0): Dynamic White-Hat GEO Knowledge Index Builder
 * - Reads lightweight prebuilt `data/seo/llms_static_corpus.json` (~25 KB, zero runtime parsing of 1.39 MB files)
 * - Merges live Supabase `seo_published_pillars`, `seo_published_confusables`, & `seo_agent_config`
 * - Enforces 100% IP Hygiene (Gate G8 via sanitizePublicText) & 100% HTML Parity (zero cloaking)
 * - Non-blocking daily-aggregated AI Bot crawl telemetry (max ~6 rows/day, 0 PII)
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL, sanitizePublicText } from "./constants.js";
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

/**
 * Fire-and-forget daily counter (1 row per date+bot, zero TTFB impact, zero PII).
 */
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

  let liveConfig = {
    vocabSitemapLimit: 240,
    thptSitemapLimit: 13,
  };

  if (supabaseServer) {
    try {
      const [pillarsRes, confRes, cfgRes] = await Promise.all([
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
        supabaseServer
          .from("seo_agent_config")
          .select("vocab_sitemap_limit, thpt_sitemap_limit")
          .eq("id", "default")
          .maybeSingle(),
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

      if (cfgRes?.data) {
        if (Number(cfgRes.data.vocab_sitemap_limit) > 0) {
          liveConfig.vocabSitemapLimit = Number(cfgRes.data.vocab_sitemap_limit);
        }
        if (Number(cfgRes.data.thpt_sitemap_limit) >= 0) {
          liveConfig.thptSitemapLimit = Number(cfgRes.data.thpt_sitemap_limit);
        }
      }
    } catch {
      // Graceful fallback to static corpus
    }
  }

  return {
    staticCorpus,
    blogPosts: Array.from(blogMap.values()),
    confusablePairs: Array.from(pairMap.values()),
    liveConfig,
  };
}

export async function renderDynamicLlmsTxt({ mode = "short" } = {}) {
  const { staticCorpus, blogPosts, confusablePairs } = await loadDynamicGeoOverlay();

  const totalExams = Number(staticCorpus.totalThptExams || 81);
  const totalThptQuestions = totalExams * 40;
  const totalProvinces = Number((staticCorpus.provinces || []).length || 18);
  const totalDrills = Number((staticCorpus.drills || []).length || 6);
  const totalLessons = Number(staticCorpus.totalLessons || 53);
  const totalChapters = Number(staticCorpus.totalChapters || 12);
  const toeicQuestionsCount = Number(staticCorpus.totalToeicQuestions || 4000);
  const toeicVocabCount = Number(staticCorpus.totalToeicVocab || 1919);

  if (mode !== "full") {
    const shortLines = [
      "# GrammarPro.io.vn — Nền tảng Tự học Ngữ pháp Tiếng Anh, Luyện thi THPT 2027 & TOEIC cho Người Việt",
      "",
      "> GrammarPro (https://grammarpro.io.vn) là nền tảng học Ngữ pháp Tiếng Anh chuẩn hóa, luyện đề Tốt nghiệp THPT cấu trúc mới 2027 (40 câu / 50 phút theo Chương trình GDPT 2018) và luyện thi TOEIC thông minh ứng dụng AI & Khoa học Dữ liệu (Sentence X-Ray, FSRS-4.5, IRT Error DNA) dành cho người học Việt Nam.",
      "",
      `- Danh mục tri thức chi tiết đầy đủ cho AI (Full Corpus & Empirical Tables): ${SITE_URL}/llms-full.txt`,
      `- XML Sitemap chính thức: ${SITE_URL}/sitemap.xml`,
      "",
      "## Báo cáo Số liệu Thực nghiệm & Nghiên cứu Gốc (Original Empirical Benchmarks)",
      `- Thống kê Ma trận ${totalExams} Đề Thi Thử Tiếng Anh THPT 2027 (${totalThptQuestions} câu hỏi thật & Top 25 từ vựng xuất hiện nhiều nhất): ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
      `- Thống kê Thực nghiệm ${toeicQuestionsCount} Câu Hỏi TOEIC Reading (24 chủ điểm ngữ pháp, 15 bẫy Error DNA & Top 30 từ vựng tần suất cao): ${SITE_URL}/thong-ke-de-thi-toeic`,
      `- Thống kê Thực nghiệm 1.620 Bài Nghe Tiếng Anh TOEIC (101.026 từ nói, phân bố đuôi -ed /d/ /ɪd/ /t/, Top 25 cụm nối âm C‿V & 6 Điểm mù của người Việt): ${SITE_URL}/thong-ke-nghe-tieng-anh-toeic (Open Data JSON: ${SITE_URL}/data/seo/public_dictation_benchmark.json)`,
      `- Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Mắc Nhất (Phân tích Error DNA): ${SITE_URL}/top-loi-ngu-phap-nguoi-viet`,
      "",
      "## Các Cụm Học Liệu Cốt Lõi (Tra cứu & Luyện tập Miễn phí)",
      `- Nghe Chép Chính Tả Tiếng Anh & TOEIC Studio 3.0 (Miễn phí không cần đăng nhập, 5 lộ trình Part 1–4 & A1–A2 + 10 chủ đề công sở + Shadowing 10s): ${SITE_URL}/nghe-chep-chinh-ta`,
      `- ${totalLessons} Bài học Ngữ pháp Tiếng Anh (${totalChapters} chương, công thức, ma trận phân biệt & bài tập tương tác): ${SITE_URL}/ngu-phap`,
      `- ${totalExams} Đề thi thử Tốt nghiệp THPT Tiếng Anh 2026–2027 (${totalProvinces} Sở GD/Tỉnh thành + 20 đề độc quyền 2027 có đáp án X-Ray): ${SITE_URL}/de-thi-thpt`,
      `- Luyện ${totalDrills} Dạng bài mới TN THPT 2027 (739 câu thực chiến 40 câu / 50 phút): ${SITE_URL}/luyen-thi-thpt/sap-xep-cau-hoi-thoai`,
      `- Phân biệt ${confusablePairs.length} Cặp từ & Cấu trúc Tiếng Anh dễ nhầm nhất (Bảng chốt 3 giây + Quiz): ${SITE_URL}/phan-biet`,
      `- ${toeicVocabCount} Từ vựng TOEIC kèm câu hỏi thực chiến & bóc tách Sentence X-Ray: ${SITE_URL}/tu-vung-toeic`,
      `- Đề thi thử TOEIC New Format & New TOEIC 2027 (kèm trang đáp án & phân tích bẫy): ${SITE_URL}/de-thi-toeic`,
      `- ${blogPosts.length} Bài viết Chuyên sâu & Lộ trình Tự học Tiếng Anh 2027: ${SITE_URL}/bai-viet`,
      "",
      "## Công Cụ Tương Tác Miễn Phí",
      `- Đo trình độ Tiếng Anh THPT 15 phút (20 câu chấm thang điểm 10): ${SITE_URL}/thpt/diagnostic`,
      `- Test chẩn đoán lỗ hổng Ngữ pháp & TOEIC 30 câu: ${SITE_URL}/toeic/diagnostic`,
      `- Công cụ Bóc tách Cấu trúc Câu Tiếng Anh (Sentence X-Ray): ${SITE_URL}/cong-cu/phan-tich-cau`,
      `- Công cụ Tính & Quy đổi Điểm TOEIC 990: ${SITE_URL}/cong-cu/tinh-diem-toeic`,
      `- Lịch thi TOEIC cập nhật tại Việt Nam: ${SITE_URL}/lich-thi-toeic`,
    ];
    return sanitizeMultiline(shortLines.join("\n"));
  }

  const topVocab20 = staticCorpus.topThptVocab20 || [];
  const topToeicTopics = staticCorpus.topToeicTopics || [];
  const drills = staticCorpus.drills || [];
  const provinces = staticCorpus.provinces || [];
  const chapters = staticCorpus.chapters || [];

  const fullLines = [
    "# GrammarPro.io.vn — Mục Lục Tri Thức Toàn Diện & Số Liệu Thực Nghiệm (llms-full.txt)",
    "",
    "> Tài liệu này tổng hợp cấu trúc học thuật, số liệu thực nghiệm và đường dẫn chính tắc (Canonical URLs) của toàn bộ hệ thống học liệu công khai trên https://grammarpro.io.vn phục vụ tra cứu chính xác.",
    "",
    "## 1. Tóm Tắt Số Liệu Thực Nghiệm Đề Thi Tiếng Anh THPT Cấu Trúc Mới 2027 (Chương Trình GDPT 2018)",
    `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
    `- Dữ liệu mở JSON (Open Data): ${SITE_URL}/data/seo/public_thpt_benchmark.json`,
    `- Quy cách đề chính thức: 40 câu trắc nghiệm / 50 phút (0,25 điểm/câu, thang điểm 10). Không còn phần Ngữ âm, Trọng âm hay Tìm lỗi sai rời rạc như giai đoạn 2018–2024.`,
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
    `## 2. Tóm Tắt Số Liệu Thực Nghiệm ${toeicQuestionsCount} Câu Hỏi TOEIC Reading & 15 Bẫy Error DNA`,
    `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-de-thi-toeic`,
    `- Dữ liệu mở JSON (Open Data): ${SITE_URL}/data/seo/public_toeic_benchmark.json`,
    ...topToeicTopics.map(
      (t, idx) =>
        `- #${idx + 1} ${t.nameVi} (Band ${t.band}+ · Trọng số ${t.weight}% · Thời gian chuẩn ${t.timeSec}s): ${t.summaryVi}`
    ),
    "",
    `## 3. Chuyên Đề ${totalDrills} Dạng Bài Mới TN THPT 2027 (739 Câu Thực Chiến)`,
    ...drills.map(
      (d) =>
        `- [${d.shortLabel}](${SITE_URL}/luyen-thi-thpt/${d.seoSlug}): ${d.examWeightVi} Quy tắc giải nhanh: ${d.formulaSummaryVi}`
    ),
    "",
    `## 4. Kho Đề Khảo Sát Tiếng Anh THPT Theo ${totalProvinces} Sở GD&ĐT / Tỉnh Thành`,
    ...provinces.map(
      (p) =>
        `- [Đề thi thử Tiếng Anh THPT Sở ${p.provinceName} (${p.examCount} đề)](${SITE_URL}/de-thi-thpt/tinh/${p.provinceSlug})`
    ),
    "",
    `## 5. Cẩm Nang Phân Biệt ${confusablePairs.length} Cặp Từ & Cấu Trúc Dễ Nhầm Nhất (Quy Tắc Chốt 3 Giây)`,
    ...confusablePairs.map(
      (p) => `- [${p.title}](${SITE_URL}/phan-biet/${p.slug}): ${p.answerFirst}`
    ),
    "",
    `## 6. Hệ Thống ${totalLessons} Bài Học Ngữ Pháp Tiếng Anh Cốt Lõi (${totalChapters} Chương)`,
    ...chapters.flatMap((ch) => [
      `### Chương ${ch.number}: ${ch.titleVi}`,
      ...(ch.lessons || []).map(
        (l) => `- [${l.titleVi}](${SITE_URL}/ngu-phap/${l.slug})`
      ),
    ]),
    "",
    `## 7. Bài Viết Chuyên Sâu & Lộ Trình Ôn Thi (${blogPosts.length} Bài Pillar)`,
    ...blogPosts.map(
      (b) => `- [${b.title}](${SITE_URL}/bai-viet/${b.slug}): ${b.summary}`
    ),
  ];

  return sanitizeMultiline(fullLines.join("\n"));
}
