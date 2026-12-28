# 🧪 SEO EXPERIMENT LOG (NHẬT KÝ THỬ NGHIỆM DÀI HẠN)

> Mỗi thay đổi SEO quan trọng đều phải ghi rõ **Giả thuyết**, **Ngày triển khai**, **Ngày đo lại** và **Kết luận thực tế** để Agent tích lũy kinh nghiệm qua nhiều năm.

---

## EXP-001 · Programmatic SEO Wave 1 (301 URL) + 10-Module Vocab Silo
- **Ngày triển khai:** `2026-12-03`
- **Giả thuyết:** Chuyển từ 1 URL SPA sang 301 URL SSG/ISR chuẩn (`lang="vi"`, JSON-LD, 53 bài ngữ pháp có Mini-Quiz, 10 Silo từ vựng nhẹ `< 136 KB`, 20 đề có 3 câu mẫu Part 5, 5 bài Pillar Blog) sẽ giúp Google lập chỉ mục ổn định `>= 150` URL trong 30 ngày đầu và bắt đầu sinh organic traffic tự nhiên.
- **Chỉ số đo lường:** Số URL được index trên GSC, tổng Impressions, tổng Clicks, và số user có `first_touch_source = 'organic_google'`.
- **Ngày đánh giá đợt 1 (14 ngày):** `2026-12-17`
- **Ngày đánh giá đợt 2 (30 ngày):** `2027-01-02`
- **Cập nhật 2026-12-17 (Mốc đánh giá đợt 1 — 14 ngày):** Sitemap đã mở rộng lên **`485 URL`** (`100% HTTP 200`), Circuit Breaker `G10 = PASS`, chỉ số `organic14d` ghi nhận từ PC Primary tăng đều `5 -> 7 -> 9 -> 10 -> 11 -> 12` phiên organic mới, 4 bài AI Pillar mới đã xuất bản tự động lên `/bai-viet` (nâng tổng lên 9 bài + trang danh mục).
- **Trạng thái:** `RUNNING`

## EXP-002 · Quỹ Trải nghiệm VIP Chủ động & Công Tắc Monetization Động `0s`
- **Ngày triển khai:** `2026-12-02` (nâng cấp công tắc Admin `0s` ngày `2026-12-15`)
- **Giả thuyết:** Áp dụng quỹ VIP trải nghiệm chủ động kèm hợp nhất quyền VIP 3 phân khu (Ngữ pháp + TOEIC + THPT) và công tắc Admin bật/tắt tức thì (`show_pricing_banner`, `enable_auto_payment`) giúp linh hoạt chuyển đổi giữa chế độ cộng đồng (VIP Key + Zalo) và thanh toán tự động SePay VietQR mà không cần redeploy.
- **Chỉ số đo lường:** Tỷ lệ chuyển đổi từ khách vào trang SEO → đăng ký tài khoản → kích hoạt VIP Key / VietQR (đối soát trực tiếp trên `/admin/seo-agent` v3.0 qua Turso Revenue Loop).
- **Ngày đánh giá kế tiếp:** `2026-12-31`
- **Trạng thái:** `RUNNING`

## EXP-003 · Phase 12 Silo THPT 4 Tầng & Mở Van Drip-Feed Wave 1 (`17/12/2026`)
- **Ngày triển khai:** `2026-12-11` (đã mở van Wave 1 đúng lịch `2026-12-17`)
- **Giả thuyết:** Tung hệ sinh thái SEO THPT 4 tầng (`/de-thi-thpt`, 18 Tỉnh, 81 Đề, 81 Đáp án, 6 Dạng bài) theo van nhỏ giọt (`thpt_sitemap_limit = 13` đề + `13` đáp án + `18` tỉnh + `6` drills + `1` hub = `51` URL đề/dạng bài) sau 15 ngày ấm domain sẽ mở nguồn organic học sinh lớp 10–12 an toàn tuyệt đối cho crawl budget.
- **Chỉ số đo lường:** Tốc độ lập chỉ mục cụm `/de-thi-thpt/*` & `/luyen-thi-thpt/*`, tổng Impressions phân khu THPT, và tỷ lệ học sinh dùng luồng từ vựng 3 chế độ (`/thpt/flashcards`).
- **Ngày đánh giá:** `2026-12-31`
- **Trạng thái:** `RUNNING_WAVE_1_LIVE`

## EXP-004 · GEO (Generative Engine Optimization) — Bộ Trích Dẫn AI Search Mũ Trắng
- **Ngày triển khai:** `2026-12-17`
- **Giả thuyết:** Cung cấp dữ liệu nghiên cứu thực nghiệm có cấu trúc (`Dataset` JSON-LD tại `/thong-ke-de-thi-tieng-anh-thpt` phân tích 81 đề / 3.240 câu), hồ sơ ngữ liệu toàn diện `/llms-full.txt` và 18 bảng đối chiếu `/phan-biet` sẽ giúp GrammarPro được ChatGPT, Perplexity, Gemini, Claude và Copilot trích dẫn trực tiếp làm nguồn tham khảo tiếng Việt uy tín cho kỳ thi THPT 2027 & TOEIC.
- **Chỉ số đo lường:** Lượt truy cập từ AI Referral Tracker (`chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`, `copilot.microsoft.com`) và lưu lượng vào `/thong-ke-de-thi-tieng-anh-thpt`.
- **Ngày đánh giá:** `2027-01-15`
- **Trạng thái:** `UPGRADED_BY_EXP_005`

## EXP-005 · Phẫu Thuật Phục Hồi Google SEO & Multi-Engine GEO Rescue v3.0 (`265` URL Tinh Nhuệ)
- **Ngày triển khai:** `2026-12-28`
- **Chẩn đoán gốc (Dữ liệu thật `sc-domain:grammarpro.io.vn`):** Trong 12 ngày Google chạy *Cold-Start Exploration Bandit* (`05/12 – 16/12/2026`), site đạt `9.575 impressions` (đỉnh `1.335/ngày` hôm `13/12`) nhưng chỉ thu được `11 clicks` (`CTR = 0,11%`) vì >45% URL trong sitemap là từ vựng đơn lẻ đối đầu trực tiếp với Google Translate OneBox, kèm rò rỉ internal link sang trang `noindex`, trùng lặp khung HTML (`Jaccard 32,5% – 46%`) và 3 trang Dataset nặng `233 KB` (do `78,38 KB` inline `@font-face` CSS).
- **Giả thuyết:**
  1. Cô đọng `/sitemap.xml` từ `540` xuống **`265` URL tinh nhuệ 100% `indexable` (`0` rò rỉ `noindex` trên `3.179` internal links)**, đổi tiêu đề 40 từ Gold sang truy vấn bẫy giới từ/họ từ/Part 5, hạ `Jaccard` khung HTML xuống **`13,51% – 19,13%`**, và tối ưu `50/50` bài Ngữ pháp theo đúng từ khóa tìm kiếm tiếng Việt sẽ kéo CTR tự nhiên vượt ngưỡng `>= 1,5%` và mở lại phân phối Google Search cho cụm Ngữ pháp, Đề THPT Sở/Trường, Nghe chép chính tả & 3 trang Thống kê.
  2. Giảm >60% dung lượng HTML 3 trang Dataset (`43,52 – 87,60 KB < 135 KB`), gắn capsule `.geo-quotable-fact` (`45–65` từ) + `SpeakableSpecification` trên `50/50` bài Ngữ pháp, mở full quyền AI Search Bots trên `robots.txt` và đồng bộ `/llms-full.txt` (`45.099 B`) sẽ giúp `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended` đọc trọn bảng số liệu trong 1 lượt tải và tăng tỷ lệ trích dẫn thương hiệu.
- **Chỉ số nền (Baseline `28/12/2026`):** GSC `5–15 impressions/ngày`, `CTR 28d = 0,11%`; Sitemap `265` URL (`9/9 Gates PASS`); HTML Datasets `69,86 KB` / `87,60 KB` / `43,52 KB`.
- **Chỉ số đo lường:**
  - Google Search (`sc-domain:grammarpro.io.vn`): Impressions/ngày, CTR 14 ngày (`mục tiêu >= 1,5%`), số URL cụm `/ngu-phap/*`, `/de-thi-thpt/*`, `/nghe-chep-chinh-ta/*`, `/thong-ke-*` vào Top 10–20.
  - AI Search / GEO: Số lượt bot đọc thật trong `public.seo_ai_bot_hits`, chỉ số `Brand SOV %` & `Domain Citation %` trong `public.seo_geo_citation_probes`, và phiên `ai_referral` đổ về web.
- **Ngày đánh giá đợt 1 (14 ngày):** `2027-01-11`
- **Ngày đánh giá đợt 2 (30 ngày):** `2027-01-27`
- **Trạng thái:** `READY_FOR_PRODUCTION_PUSH`

