#!/usr/bin/env node
/**
 * White-Hat GEO Knowledge Index Generator (llmstxt.org standard)
 * Generates BOTH:
 *  - public/llms.txt      (Concise AI Search navigation index)
 *  - public/llms-full.txt (Deep empirical & pedagogical index of all 53 Grammar lessons,
 *                          18 Confusable pairs with 3-second rules, 18 THPT provinces,
 *                          6 THPT 2027 question types, Top 20 THPT frequency vocab, & Pillar articles)
 *
 * Guarantees:
 *  - 100% IP Hygiene (Gate G8 via sanitizePublicText)
 *  - 100% Parity with visible public HTML content (Zero cloaking)
 *  - 0 ms Vercel Active CPU (static files in public/)
 */

import fs from "node:fs";
import path from "node:path";
import { SITE_URL, sanitizePublicText } from "../lib/seo/constants.js";
import { getGrammarHubData } from "../lib/seo/grammar-loader.js";
import { getAllConfusablePairs } from "../lib/seo/confusable-loader.js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx > 0) {
      const k = t.slice(0, idx).trim();
      const v = t.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

async function loadAllLiveBlogPosts() {
  const staticPath = path.join(process.cwd(), "data", "seo", "blog_posts.json");
  const staticPosts = fs.existsSync(staticPath)
    ? JSON.parse(fs.readFileSync(staticPath, "utf8"))
    : [];
  const bySlug = new Map();
  for (const p of staticPosts) {
    if (p?.slug) {
      bySlug.set(p.slug, {
        slug: p.slug,
        title: sanitizePublicText(p.title || ""),
        summary: sanitizePublicText(p.summary || p.description || ""),
      });
    }
  }

  loadEnvLocal();
  const sbUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (sbUrl && sbKey) {
    try {
      const res = await fetch(
        `${sbUrl}/rest/v1/seo_published_pillars?status=eq.published&select=slug,title,answer_first,description&order=published_at.desc`,
        { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } }
      );
      if (res.ok) {
        const rows = await res.json();
        for (const r of rows || []) {
          if (r?.slug) {
            bySlug.set(r.slug, {
              slug: r.slug,
              title: sanitizePublicText(r.title || ""),
              summary: sanitizePublicText(r.answer_first || r.description || ""),
            });
          }
        }
      }
    } catch {}
  }
  return Array.from(bySlug.values());
}

const grammarHub = getGrammarHubData();
const pairs = getAllConfusablePairs();
const thptIdx = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_seo_index.json"), "utf8")
);
const drillsRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "seo", "thpt_drills_seo.json"), "utf8")
);
const fcRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public", "data", "thpt", "thpt_flashcards_lite.json"), "utf8")
);
const blogPosts = await loadAllLiveBlogPosts();

const topVocab20 = [...(fcRaw.items || [])]
  .filter((w) => w.word && w.meaning_vi && Number(w.corpus_freq || 0) > 0)
  .sort((a, b) => Number(b.corpus_freq || 0) - Number(a.corpus_freq || 0))
  .slice(0, 20);

// 1. Concise public/llms.txt
const llmsShort = [
  "# GrammarPro.io.vn — Nền tảng Tự học Ngữ pháp Tiếng Anh, Luyện thi THPT 2027 & TOEIC cho Người Việt",
  "",
  "> GrammarPro (https://grammarpro.io.vn) là nền tảng học Ngữ pháp Tiếng Anh chuẩn hóa, luyện đề Tốt nghiệp THPT cấu trúc mới 2027 (40 câu / 50 phút theo Chương trình GDPT 2018) và luyện thi TOEIC thông minh ứng dụng AI & Khoa học Dữ liệu (Sentence X-Ray, FSRS-4.5, IRT Error DNA) dành cho người học Việt Nam.",
  "",
  "- Danh mục tri thức chi tiết đầy đủ cho AI (Full Corpus & Empirical Tables): https://grammarpro.io.vn/llms-full.txt",
  "- XML Sitemap chính thức: https://grammarpro.io.vn/sitemap.xml",
  "",
  "## Báo cáo Số liệu Thực nghiệm & Nghiên cứu Gốc (Original Empirical Benchmarks)",
  `- Thống kê Ma trận ${(thptIdx.exams || []).length} Đề Thi Thử Tiếng Anh THPT 2027 (${(thptIdx.exams || []).length * 40} câu hỏi thật & Top 25 từ vựng xuất hiện nhiều nhất): ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
  `- Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Mắc Nhất (Phân tích Error DNA): ${SITE_URL}/top-loi-ngu-phap-nguoi-viet`,
  "",
  "## Các Cụm Học Liệu Cốt Lõi (Tra cứu & Luyện tập Miễn phí)",
  `- ${grammarHub.totalLessons} Bài học Ngữ pháp Tiếng Anh (${grammarHub.totalChapters} chương, công thức, ma trận phân biệt & bài tập tương tác): ${SITE_URL}/ngu-phap`,
  `- ${(thptIdx.exams || []).length} Đề thi thử Tốt nghiệp THPT Tiếng Anh 2026–2027 (${(thptIdx.provinces || []).length} Sở GD/Tỉnh thành + 20 đề độc quyền 2027 có đáp án X-Ray): ${SITE_URL}/de-thi-thpt`,
  `- Luyện ${(drillsRaw.drills || []).length} Dạng bài mới TN THPT 2027 (739 câu thực chiến 40 câu / 50 phút): ${SITE_URL}/luyen-thi-thpt/sap-xep-cau-hoi-thoai`,
  `- Phân biệt ${pairs.length} Cặp từ & Cấu trúc Tiếng Anh dễ nhầm nhất (Bảng chốt 3 giây + Quiz): ${SITE_URL}/phan-biet`,
  `- 1.432 Từ vựng TOEIC Gold kèm câu hỏi thực chiến & bóc tách Sentence X-Ray: ${SITE_URL}/tu-vung-toeic`,
  `- Đề thi thử TOEIC New Format & New TOEIC 2027 (kèm trang đáp án & phân tích bẫy): ${SITE_URL}/de-thi-toeic`,
  `- ${blogPosts.length} Bài viết Chuyên sâu & Lộ trình Tự học Tiếng Anh 2027: ${SITE_URL}/bai-viet`,
  "",
  "## Công Cụ Tương Tác Miễn Phí",
  `- Đo trình độ Tiếng Anh THPT 15 phút (20 câu chấm thang điểm 10): ${SITE_URL}/thpt/diagnostic`,
  `- Test chẩn đoán lỗ hổng Ngữ pháp & TOEIC 30 câu: ${SITE_URL}/toeic/diagnostic`,
  `- Công cụ Bóc tách Cấu trúc Câu Tiếng Anh (Sentence X-Ray): ${SITE_URL}/cong-cu/phan-tich-cau`,
  `- Công cụ Tính & Quy đổi Điểm TOEIC 990: ${SITE_URL}/cong-cu/tinh-diem-toeic`,
  `- Lịch thi TOEIC cập nhật tại Việt Nam: ${SITE_URL}/lich-thi-toeic`,
  "",
].join("\n");

// 2. Deep public/llms-full.txt
const llmsFull = [
  "# GrammarPro.io.vn — Mục Lục Tri Thức Toàn Diện & Số Liệu Thực Nghiệm (llms-full.txt)",
  "",
  "> Tài liệu này tổng hợp cấu trúc học thuật, số liệu thực nghiệm và đường dẫn chính tắc (Canonical URLs) của toàn bộ hệ thống học liệu công khai trên https://grammarpro.io.vn phục vụ tra cứu chính xác.",
  "",
  "## 1. Tóm Tắt Số Liệu Thực Nghiệm Đề Thi Tiếng Anh THPT Cấu Trúc Mới 2027 (Chương Trình GDPT 2018)",
  `- Nguồn báo cáo đầy đủ: ${SITE_URL}/thong-ke-de-thi-tieng-anh-thpt`,
  `- Quy cách đề chính thức: 40 câu trắc nghiệm / 50 phút (0,25 điểm/câu, thang điểm 10). Không còn phần Ngữ âm, Trọng âm hay Tìm lỗi sai rời rạc như giai đoạn 2018–2024.`,
  "- Tỷ trọng 6 phần thi chuẩn:",
  "  1. Câu 1–6 (15% · 1,50đ): Đọc điền Quảng cáo / Thông báo ngắn (Từ loại POS, Trật tự tính từ OSASCOMP, Rút gọn mệnh đề, Giới từ).",
  "  2. Câu 7–12 (15% · 1,50đ): Đọc điền Tờ rơi thực tế (Lượng từ other/another/the others, Cụm động từ Phrasal Verbs, Liên từ, Từ vựng ngữ cảnh).",
  "  3. Câu 13–17 (12,5% · 1,25đ): Sắp xếp Hội thoại, Lá thư & Đoạn văn logic.",
  "  4. Câu 18–22 (12,5% · 1,25đ): Đọc điền khuyết Mệnh đề & Câu hoàn chỉnh (Động từ chia thì chính Finite Verb, Mệnh đề quan hệ, Phân từ đồng chủ ngữ).",
  "  5. Câu 23–30 (20% · 2,00đ): Đọc hiểu đoạn văn 8 câu (Thông tin chi tiết, Đồng/Trái nghĩa, Paraphrasing).",
  "  6. Câu 31–40 (25% · 2,50đ): Đọc hiểu chuyên sâu 10 câu B2–C1 (Điền câu vào vị trí [I][II][III][IV], Tóm tắt ý chính, Suy luận Inferred).",
  "",
  "### Top 20 Từ Vựng Học Thuật Tần Suất Cao Nhất Qua 81 Đề Thi Thử THPT Thực Tế:",
  ...topVocab20.map(
    (v, idx) =>
      `- #${idx + 1} ${sanitizePublicText(v.word)} (${sanitizePublicText(v.part_of_speech || "")}, ${sanitizePublicText(v.ipa_us || "")}): ${sanitizePublicText(v.meaning_vi)} — Mức ${v.cefr_level || "B2"}, gặp trong ${v.corpus_freq} đề.`
  ),
  "",
  "## 2. Chuyên Đề 6 Dạng Bài Mới TN THPT 2027 (739 Câu Thực Chiến)",
  ...(drillsRaw.drills || []).map(
    (d) =>
      `- [${sanitizePublicText(d.shortLabel)}](${SITE_URL}/luyen-thi-thpt/${d.seoSlug}): ${sanitizePublicText(d.examWeightVi)} Quy tắc giải nhanh: ${sanitizePublicText(d.formulaSummaryVi)}`
  ),
  "",
  `## 3. Kho Đề Khảo Sát Tiếng Anh THPT Theo ${(thptIdx.provinces || []).length} Sở GD&ĐT / Tỉnh Thành`,
  ...(thptIdx.provinces || []).map(
    (p) =>
      `- [Đề thi thử Tiếng Anh THPT Sở ${sanitizePublicText(p.provinceName)} (${p.examCount} đề)](${SITE_URL}/de-thi-thpt/tinh/${p.provinceSlug})`
  ),
  "",
  `## 4. Cẩm Nang Phân Biệt ${pairs.length} Cặp Từ & Cấu Trúc Dễ Nhầm Nhất (Quy Tắc Chốt 3 Giây)`,
  ...pairs.map(
    (p) =>
      `- [${sanitizePublicText(p.title)}](${SITE_URL}/phan-biet/${p.slug}): ${sanitizePublicText(p.answerFirst)}`
  ),
  "",
  `## 5. Hệ Thống ${grammarHub.totalLessons} Bài Học Ngữ Pháp Tiếng Anh Cốt Lõi (${grammarHub.totalChapters} Chương)`,
  ...grammarHub.chapters.flatMap((ch) => [
    `### Chương ${ch.number}: ${sanitizePublicText(ch.titleVi)}`,
    ...ch.lessons.map(
      (l) => `- [${sanitizePublicText(l.titleVi)}](${SITE_URL}/ngu-phap/${l.slug})`
    ),
  ]),
  "",
  `## 6. Bài Viết Chuyên Sâu & Lộ Trình Ôn Thi (${blogPosts.length} Bài Pillar)`,
  ...blogPosts.map(
    (b) => `- [${b.title}](${SITE_URL}/bai-viet/${b.slug}): ${b.summary}`
  ),
  "",
].join("\n");

const sanitizeMultiline = (txt) =>
  String(txt || "")
    .split("\n")
    .map((line) => (line.trim() ? sanitizePublicText(line) : ""))
    .join("\n");

fs.writeFileSync(path.join(process.cwd(), "public", "llms.txt"), sanitizeMultiline(llmsShort) + "\n", "utf8");
fs.writeFileSync(path.join(process.cwd(), "public", "llms-full.txt"), sanitizeMultiline(llmsFull) + "\n", "utf8");

console.log(
  `GENERATED_LLMS_OK: llms.txt (${Buffer.byteLength(llmsShort, "utf8")} bytes) | llms-full.txt (${Buffer.byteLength(llmsFull, "utf8")} bytes)`
);
