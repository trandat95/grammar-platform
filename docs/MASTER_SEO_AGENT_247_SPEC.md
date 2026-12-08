# 🧠 MASTER SEO AGENT 24/7 — KIẾN TRÚC BỘ NÃO MASTER THỰC THỤ & 12 LỚP KHÓA CHỐNG SPAM (SPEC v3.5)

> **Sản phẩm:** GrammarPro (`https://grammarpro.io.vn`)
> **Mục tiêu:** Vận hành bền bỉ **24/7 năm này qua năm khác** như một **Trưởng phòng SEO 10 năm kinh nghiệm** với 2 chế độ (`🟡 Chờ Duyệt` ↔ `🟢 Tự Động 100%`), tối đa hóa Organic Traffic chuyển đổi thật sang **200 phút VIP & VietQR**, tuyệt đối **KHÔNG dính bất kỳ án phạt Google nào (2026–2030+)**.
> **Cập nhật v3.5 (08/12/2026):** Bổ sung **5 Năng lực Tư duy cấp Master (Section 3C)**: Thí nghiệm A/B đối chứng 28 ngày (`Cohort Experiment Engine`), Lịch Mùa vụ Thi cử Việt Nam (kích hoạt sớm 45 ngày), Chiến lược đánh dứt điểm Topical Authority, Giao ban Thứ 2 nối thẳng hệ sinh thái Video TikTok/Facebook, và Trí nhớ Tự tiến hóa (`seo_lessons_learned`).

---

## 1. KIỂM KÊ TÀI SẢN DỮ LIỆU THẬT (REAL PRODUCT INVENTORY — 08/12/2026)

Master SEO Agent **KHÔNG bịa nội dung AI rỗng**, mà khai thác mỏ dữ liệu độc bản đang nằm sẵn trong hệ thống:

| Tài sản thật trong `grammar-platform` | Tổng kho hiện có | Đang mở trên `sitemap.xml` | Tiềm năng mở rộng an toàn (Information Gain cao) |
|---|---:|---:|---|
| **Từ vựng TOEIC (`flashcards_lite.json`)** | **`1.919` từ** | `200` từ | • **Tier 1 Gold (`1.135` từ):** khớp **`≥ 2` câu TOEIC thật** trong kho `2.371` câu → ưu tiên mở dần theo Drip-Feed!<br>• **Tier 2 Silver (`401` từ):** khớp `1` câu TOEIC thật → mở sau Tier 1.<br>• **Tier 3 Hold (`383` từ):** chưa khớp câu TOEIC thật → **giữ `noindex`** cho đến khi có ví dụ thật. |
| **Ngân hàng câu TOEIC + X-Ray (`ets_toeic_ai_grammar_master.json`)** | **`2.371` câu Part 5/6** | Chưa nhúng vào trang từ vựng | Nhúng **2–3 câu TOEIC thật + giải thích X-Ray rút gọn** vào mỗi trang `/tu-vung-toeic/[slug]` → nâng độ sâu từ `390` từ lên **`750–900` từ độc bản**! |
| **Bài học Ngữ pháp (`preview_data.json`)** | **`53` bài** | `53` bài | Đã mở 100% → Agent định kỳ làm mới, bổ sung FAQ & Answer-First Box cho GEO. |
| **Đề thi Mô phỏng (`/de-thi-toeic`)** | **`40` đề** | `40` đề | Mở thêm cụm **`/de-thi-toeic/[slug]/dap-an`** (40 trang, rải 4–5 trang/tuần) đánh từ khóa *"đáp án & giải chi tiết đề..."*. |
| **Cặp từ & Cấu trúc dễ nhầm (`/phan-biet`)** | `0` *(mới có 1 blog)* | `0` | Xây cụm mới **`100–150` trang `/phan-biet/[slug]`** (`although vs despite`, `other vs another`, `affect vs effect`...) liên kết chéo với `/tu-vung-toeic` & `/ngu-phap`. |
| **Pillar Blog (`data/seo/blog_posts.json`)** | **`5` bài** | `5` bài | Đăng rải rác **1–2 bài sâu/tuần** (≥ 1.200 từ) theo `CONTENT_BACKLOG.json`. |
| **Dữ liệu Traffic thật (Turso 5GB)** | Live 24/7 | — | Agent tự đọc lượt truy cập thật từ `google.com`, `bing.com`, `coccoc.com` vào từng URL để đo hiệu quả & quyết định sửa bài yếu! |

---

## 2. KIẾN TRÚC BỘ NÃO AGENT 24/7 (DATABASE + WORKER + DASHBOARD)

### 2.1. 5 Bảng Trạng thái Bộ Não (Supabase — RLS Admin-only)
1. **`seo_agent_config`** *(1 dòng cấu hình trung tâm)*:
   - `mode`: `'APPROVAL' | 'FULL_AUTO' | 'PAUSED'` (Kill Switch tức thì)
   - `domain_stage`: `1 | 2 | 3 | 4` (tự động nâng cấp theo Organic Clicks/30 ngày từ Turso)
   - `max_pillars_per_week` (mặc định `2`), `max_vocab_releases_per_week` (mặc định `20`), `max_updates_per_week` (mặc định `5`)
   - `min_word_count` (`700`), `min_quality_score` (`75`), `max_similarity_ratio` (`0.35`)
   - `competitors`: `["toituhoctiengtrung.com", ...]`
   - `circuit_breaker_reason`: `text | null`
2. **`seo_url_registry`** *(Sổ cái mọi URL SEO của `grammarpro.io.vn`)*:
   - `path` (PK), `cluster` (`vocab | grammar | exam | blog | compare | answer_key`), `tier` (`gold | silver | hold`), `status` (`queued | draft | published | noindex | pruned`), `content_sha256`, `honest_lastmod`, `word_count`, `quality_score`, `internal_links_count`, `organic_clicks_30d`, `last_audited_at`.
3. **`seo_content_queue`** *(Hàng đợi bài viết / đợt mở rộng chờ duyệt hoặc tự đăng)*:
   - `id`, `task_type` (`NEW_PILLAR | ENRICH_VOCAB_BATCH | NEW_COMPARE_PAGE | REFRESH_OLD_PAGE | EXAM_ANSWER_KEY`), `target_path`, `title`, `target_keyword`, `payload_json`, `quality_report_json` (điểm 10 lớp khóa cứng), `status` (`pending_approval | approved | published | rejected | blocked_by_gate`), `scheduled_for` (có jitter ngẫu nhiên), `reviewed_by`, `created_at`.
4. **`seo_competitor_snapshots`** *(Radar Đối thủ hàng tuần)*:
   - `domain`, `snapshot_date`, `total_sitemap_urls`, `cluster_breakdown_json`, `delta_urls_vs_last_week`, `new_clusters_detected`.
5. **`seo_agent_runs`** *(Nhật ký hoạt động 365 ngày)*:
   - `run_id`, `run_type` (`daily_cycle | weekly_radar | quarterly_prune | manual`), `status`, `actions_taken_json`, `gates_checked_json`, `circuit_breaker_triggered`, `duration_ms`, `created_at`.

### 2.2. Cách chạy 24/7 Quanh Năm (0đ · Không cần bật máy tính)
* **Daily Cycle (Vercel Cron / GitHub Actions chạy mỗi ngày 1 lần vào khung giờ jitter):**
  1. Kiểm tra `seo_agent_config.mode !== 'PAUSED'`.
  2. Chạy **Live Health Check** + kiểm tra **Circuit Breaker (G10)** bằng số liệu Organic Traffic 14 ngày từ **Turso**.
  3. Kiểm tra hạn mức **Pacing Governor (G3)** tuần này còn slot không → nếu còn và hôm nay rơi vào ngày hoạt động theo **Human Jitter (G6)**:
     - Ưu tiên 1: Làm giàu & mở **3–5 trang Tier-1 Gold Vocab** (nhúng 2–3 câu TOEIC thật từ `2.371` câu) hoặc **1 trang `/phan-biet`** hoặc **1 bài Pillar**.
     - Chạy toàn bộ **10 lớp khóa cứng (`G1–G10`)** → chấm điểm `quality_score`.
     - Nếu `mode === 'APPROVAL'`: đưa vào `seo_content_queue` (`pending_approval`) để bạn xem trước & bấm **`[Duyệt & Đăng]`** trên `/admin/seo-agent`.
     - Nếu `mode === 'FULL_AUTO'` và **10/10 Gate PASS**: tự xuất bản (`published`), cập nhật `honest_lastmod`, trigger Next.js **ISR Revalidate** (lên web sau 60s không cần rebuild!), và ping **IndexNow**.
* **Weekly Competitor Radar (Chủ nhật hàng tuần):**
  - Tự quét `sitemap.xml` của các đối thủ (`toituhoctiengtrung.com` & các site TOEIC VN), tính `delta_urls` theo từng cụm, phát hiện cụm mới & đề xuất vào `CONTENT_BACKLOG`.
* **Quarterly Content Pruning (Ngày 1 đầu mỗi quý):**
  - Rà toàn bộ URL đã đăng > 90 ngày nhưng có `organic_clicks_30d === 0` trên Turso → tự tạo task `REFRESH_OLD_PAGE` (viết sâu hơn / đổi Title) hoặc đề xuất `noindex` để bảo vệ **Sitewide Quality Signal**.

---

## 3. CHI TIẾT KỸ THUẬT 10 LỚP KHÓA CỨNG (EXACT FORMULAS & BLOCK CODES)

Mọi bài viết / trang mới đều đi qua hàm `evaluateAllTenGuardrails(draft, registry, tursoStats)` — chỉ cần **1 Gate trả `BLOCK_*`**, Agent **TUYỆT ĐỐI KHÔNG ĐƯỢC XUẤT BẢN** (kể cả ở chế độ `FULL_AUTO`):

| Gate | Tên kỹ thuật | Công thức / Thuật toán chính xác | Ngưỡng PASS | Mã chặn khi vi phạm |
|---|---|---|---|---|
| **G1** | **Information Gain Score** | `score = (realToeicQs * 15, max 30) + (wordCount >= 700 ? 25 : 0) + (hasWordFamily ? 15 : 0) + (hasVietnamMistakeInsight ? 15 : 0) + (hasInteractiveCtaOrQuiz ? 15 : 0)` | **`score >= 75 / 100`** | `BLOCK_LOW_INFORMATION_GAIN` |
| **G2** | **Trigram Similarity Dedup** | Tính Jaccard 3-gram giữa `draft.bodyText` và toàn bộ trang cùng `cluster` trong `seo_url_registry` (loại bỏ boilerplate header/footer). | **`maxSimilarity < 0.35`** | `BLOCK_SCALED_DUPLICATE` |
| **G3** | **Index Budget Governor** | Đếm số URL `published` trong 7 ngày gần nhất theo `domain_stage`:<br>• Stage 1 (`<500` organic/30d): `≤ 2` Pillar & `≤ 20` Vocab/tuần.<br>• Stage 2 (`500–2k`): `≤ 2` Pillar & `≤ 35` Vocab/tuần.<br>• Stage 3 (`2k–10k`): `≤ 3` Pillar & `≤ 60` Vocab/tuần.<br>• Stage 4 (`>10k`): `≤ 4` Pillar & `≤ 100` Vocab/tuần. | **Trong hạn mức tuần** | `HOLD_PACING_LIMIT_REACHED` |
| **G4** | **Cannibalization Guard** | Chuẩn hóa `target_keyword` (bỏ dấu, lowercase) → tính bigram overlap với toàn bộ `title` + `target_keyword` đã đăng trong `seo_url_registry`. | **`overlap < 0.70`** *(nếu ≥ 0.70 → tự đổi sang `REFRESH_OLD_PAGE`)* | `BLOCK_CANNIBALIZATION` |
| **G5** | **Honest `lastmod` SHA-256** | Tính `newHash = sha256(canonicalBodyText)`. So sánh với `seo_url_registry.content_sha256`. Chỉ cập nhật `honest_lastmod = today` khi `newHash !== oldHash`. | **Hash khác thật sự mới đổi ngày** | *(Tự động giữ ngày cũ)* |
| **G6** | **Human Jitter Scheduler** | Dùng hash ngày + seed tuần để chọn ngẫu nhiên 3–5 ngày hoạt động/tuần & khung giờ `08:15–20:45 UTC+7`. Tự động dành ít nhất **1 tuần/tháng** chỉ làm `REFRESH_OLD_PAGE` (không tạo URL mới). | **Không trùng nhịp robot cố định** | `HOLD_JITTER_WINDOW` |
| **G7** | **E-E-A-T & GEO Validator** | Kiểm tra bắt buộc có: (1) `answer_first_summary` (`40–70` từ), (2) `author_reviewer` (*Đội ngũ Học thuật GrammarPro*), (3) `≥ 2` cặp FAQ cho `FAQPage` JSON-LD, (4) `≥ 5` internal links nội bộ hợp lệ (trỏ về `/ngu-phap`, `/tu-vung-toeic`, `/cong-cu/phan-tich-cau`, `/de-thi-toeic`). | **Đủ 4/4 thành phần** | `BLOCK_MISSING_EEAT_GEO` |
| **G8** | **IP Hygiene Hard Gate** | Quét toàn bộ Title, Slug, Meta, Body, JSON-LD bằng bộ regex từ `scripts/validate-seo-hygiene.mjs` (cấm tuyệt đối tên tác giả giáo trình & tên tổ chức khảo thí bản quyền). | **`0 violations`** | `BLOCK_IP_HYGIENE_VIOLATION` |
| **G9** | **No-Cloaking & Mobile UX Gate** | Kiểm tra response trả về cho `Googlebot UA` vs `Chrome Mobile UA` có tỷ lệ khác biệt độ dài text `< 2%` và không có `autoOpenPaywallOnLoad`. | **Diff `< 2%` · 0 Intrusive Popup** | `BLOCK_CLOAKING_RISK` |
| **G10** | **Circuit Breaker (Auto-Pause)** | Trước mỗi lần xuất bản, kiểm tra:<br>1. `audit-live-seo` có trang nào `status >= 400` hoặc mất `canonical`/`H1`?<br>2. Organic traffic từ Google (Turso) 14 ngày gần nhất giảm **> 30%** so với 14 ngày trước đó?<br>3. Tỷ lệ bài bị Admin `rejected` trong 10 bài gần nhất **> 40%**? | **0 điều kiện kích hoạt** | **`AUTO_PAUSE_CIRCUIT_BREAKER`** |
| **G11** | **Orphan Page Prevention (Inbound Links)** | Mọi URL mới trước khi vào `sitemap.xml` **BẮT BUỘC** phải có **`≥ 2` inbound internal links** từ trang Hub/Silo (`/tu-vung-toeic/nhom/mXX`, bài `/ngu-phap` liên quan, hoặc trang cùng cụm) — tuyệt đối không tạo trang mồ côi chỉ tồn tại trên sitemap! | **`inbound_links >= 2`** | `BLOCK_ORPHAN_PAGE` |
| **G12** | **Broken Link & CWV Speed Gate** | Kiểm tra toàn bộ `<a href="/...">` trong bài nháp không có link `404`, kích thước HTML `< 160 KB`, TTFB trên Edge `< 500 ms` và có `loading="lazy"` cho ảnh dưới fold. | **`0` link 404 · TTFB `< 500ms`** | `BLOCK_BROKEN_OR_SLOW_PAGE` |

---

## 3B. 5 CƠ CHẾ TỰ HỌC & BẢO HIỂM ĐA NĂM (MULTI-YEAR INTELLIGENCE LAYER)

1. **Vòng phản hồi Google Search Console — Striking-Distance Optimizer (Top 5–15):**
   - Hỗ trợ đồng bộ GSC API *(hoặc upload file CSV từ Search Console ngay trên `/admin/seo-agent`)*.
   - **Ưu tiên số 1 trước khi viết bài mới:** Nếu phát hiện bất kỳ URL nào đang đứng **Top 5–15**, có **Impressions cao** nhưng **CTR < 2.5%**, Agent tự tạo task **`OPTIMIZE_CTR_TITLE`** (đề xuất viết lại Title + Meta Description + Answer-First Box) để đẩy từ #8 → #3 nhanh gấp 5 lần viết bài mới!
   - Nếu phát hiện tỷ lệ **"Crawled – currently not indexed" > 25%** trong GSC → tự động giảm `max_vocab_releases_per_week` xuống `50%` (tự phanh chống Index Bloat!).
2. **Chấm điểm Ưu tiên theo Doanh thu VIP thật (VIP ROI Attribution):**
   - Kết nối `web_visitors.first_landing_path` (Turso) với `user_subscriptions` / `200m_trial` (Supabase) để tính tỷ lệ chuyển đổi thật của từng cụm SEO.
   - Công thức chọn việc tự động của Agent:
     `PriorityScore = (SearchIntent × 0.30) + (ClusterVipConversionRate × 0.35) + (InformationGain × 0.20) + (CompetitorGap × 0.15)`
   - → Agent tự tập trung nguồn lực vào các cụm **kéo được khách VIP thật**, không chạy theo traffic ảo!
3. **Kiến trúc 85% Deterministic-First (\$0 LLM · 0% Ảo giác):**
   - **85% công việc** (làm giàu `1.135` trang Tier-1 Gold Vocab bằng câu TOEIC thật, tạo `40` trang `/dap-an`, cập nhật `honest_lastmod`, Competitor Radar, gắn Inbound Link) chạy bằng **100% code deterministic đọc dữ liệu thật trong DB** → chi phí LLM = **\$0**, tỷ lệ bịa đặt = **0%**.
   - **15% còn lại** (1–2 bài Pillar sâu/tuần) mới gọi LLM (Gemini API), bị khóa cứng **hard cap `max_llm_calls_per_week = 5`** (~vài nghìn đồng/tháng) và bắt buộc trích dẫn đúng `lesson_id` / `question_id` có thật trong DB.
4. **An toàn chuyển chế độ (Burn-in Gate) & 1-Click Batch Rollback:**
   - **Burn-in Gate:** Hệ thống khuyến nghị (và cảnh báo nếu bỏ qua) hoàn thành ít nhất **5 bản duyệt tay (`APPROVAL_MODE`)** với tỷ lệ từ chối `< 20%` trước khi bật `FULL_AUTO`.
   - **1-Click Batch Rollback:** Mọi đợt xuất bản đều mang `batch_id`. Trên Dashboard có nút **`[Thu hồi đợt này]`** để chuyển toàn bộ URL của đợt đó về `draft / noindex` và gỡ khỏi `sitemap.xml` trong vòng **60 giây**.
5. **Tối ưu Tỷ lệ Cập nhật vs Viết mới (70/30 Evergreen Rule):**
   - Từ tháng thứ 6 trở đi, Agent tự chuyển tỷ lệ làm việc sang **70% viết mới / mở rộng + 30% làm mới & nâng cấp bài cũ** (cập nhật năm hiện tại, thêm câu ví dụ mới, sửa bài 0 click) — đúng cách các trang giáo dục top 1 giữ thứ hạng bền vững suốt 3–5 năm!

---

## 3C. 5 NĂNG LỰC TƯ DUY CẤP MASTER THỰC THỤ (MASTER-LEVEL COGNITIVE BRAIN)

Điểm phân biệt một **Master SEO 10 năm kinh nghiệm** với một **script auto-blog thông thường** nằm ở 5 năng lực chiến lược sau — tất cả đều được lập trình trực tiếp vào Bộ Não Agent:

1. **Thí nghiệm Khoa học có Đối chứng (`Cohort A/B Experiment Engine` — KHÔNG bao giờ làm mò):**
   - Trước khi áp dụng 1 thay đổi diện rộng (VD: đổi mẫu Title, thêm khối X-Ray vào trang từ vựng, đổi CTA VIP), Agent chạy **thí nghiệm 28 ngày trên 1 nhóm nhỏ (VD: 30 trang nhóm `m01` vs 30 trang đối chứng nhóm `m02`)**.
   - Sau 28 ngày, tự đối chiếu Organic Clicks / CTR / VIP Conversion trên Turso & GSC → **chỉ nhân rộng toàn site nếu nhóm Thử nghiệm thắng ≥ +20%**. Nếu thua, tự động ghi bài học vào bảng **`seo_lessons_learned`** để vĩnh viễn không lặp lại.
2. **Tư duy Mùa vụ Thi cử tại Việt Nam (`VN Exam Seasonality Playbook` — Đi trước 45 ngày):**
   - Tự động điều chỉnh trọng tâm nội dung trước mùa cao điểm **45 ngày** (đủ thời gian Google index & leo top đúng đỉnh mùa):
     - **Tháng 1–2 (chuẩn bị cho Tháng 3–5):** Cao điểm sinh viên thi TOEIC ra trường → ưu tiên cụm *lộ trình cấp tốc 30–60 ngày, đáp án đề mô phỏng, mẹo Part 5–6*.
     - **Tháng 4–5 (chuẩn bị cho Tháng 6–7):** Mùa thi THPT & học hè nền tảng → ưu tiên cụm *53 bài Ngữ pháp cơ bản, cặp từ dễ nhầm `/phan-biet`, Trò chơi tiếng Anh*.
     - **Tháng 7–8 (chuẩn bị cho Tháng 9–11):** Đợt thi TOEIC học kỳ mới → ưu tiên *từ vựng TOEIC Tier-1 Gold & chiến thuật Reading/Listening*.
     - **Tháng 11–12:** Mùa lập kế hoạch năm mới → ưu tiên *bài test chẩn đoán 30 câu & lộ trình 90 ngày*.
3. **Chiến lược Đánh Dứt Điểm Thẩm quyền Chủ đề (`Cluster-First Topical Authority`):**
   - Không viết tản mạn mỗi nơi 1 bài. Agent chọn **1 cụm chủ đề duy nhất** (VD: trọn bộ *Câu Điều Kiện* hoặc *Giới từ vs Liên từ*) và phủ kín 100%: Bài Pillar + Các cặp `/phan-biet` + Từ vựng liên quan + Mini-Quiz + Link nội bộ 2 chiều chặt chẽ → chỉ chuyển sang cụm mới khi cụm hiện tại đạt độ phủ ≥ 90%.
4. **Báo cáo Giao ban Thứ 2 & Cầu nối Off-Page Video (`Weekly Executive Brief`):**
   - Mỗi sáng Thứ 2, Agent tự sinh **Báo cáo Giao ban ngắn gọn 1 màn hình** trên `/admin/seo-agent`:
     - Tóm tắt 7 ngày qua: URL mới, Organic Traffic (+%), VIP chuyển đổi từ SEO, trạng thái 12 Gates.
     - **Top 3 Đề xuất Hành động Off-Page cho Chủ web** (VD: *"Bài `/phan-biet/although-va-despite` đang đứng #7 Google — hãy làm 1 video ngắn 45s trên TikTok/Facebook `fb-growth-agent` kéo traffic & Brand Search để đẩy thẳng vào Top 3!"*).
5. **Chẩn đoán Biến động theo Cụm & Trí nhớ Tự Tiến hóa (`Cluster Anomaly Watchdog` + `seo_lessons_learned`):**
   - Theo dõi tăng/giảm Organic **riêng từng cụm** (`/ngu-phap` vs `/tu-vung-toeic` vs `/de-thi-toeic` vs `/bai-viet`). Nếu chỉ 1 cụm tụt sau Google Core Update trong khi cụm khác vẫn tăng → khoanh vùng đúng bệnh của cụm đó để sửa thay vì hoảng loạn dừng sai chỗ.
   - Ghi nhận lâu dài mẫu Title nào có CTR cao nhất, cụm nào chuyển đổi VIP tốt nhất tại Việt Nam để **năm thứ 2, năm thứ 3 Agent chạy thông minh và sắc bén hơn hẳn năm đầu tiên!**

---

## 3D. 5 CHIẾN THUẬT THỰC CHIẾN CỦA TRƯỞNG PHÒNG SEO VIỆT NAM (BATTLE-TESTED STREET SMARTS)

1. **Đánh Du Kích Từ Khóa Ngách trước, Cướp Top Ngắn sau (`Sandbox & KGR Strategy`):**
   - **6 tháng đầu (Stage 1–2):** Cấm lãng phí sức đánh trực diện từ khóa siêu cạnh tranh (*"luyện thi TOEIC online"*) với các ông lớn DR 70+. Agent chỉ tập trung đánh từ khóa ngách ý định cao (*"sau consider dùng V-ing hay to V"*, *"phân biệt prior to và before"*, *"từ vựng hợp đồng abide by"*). Khi gom đủ **50–100 trang ngách vào Top 1–3** → tích đủ Domain Trust rồi mới bung bài Pillar lớn đánh thẳng từ khóa ngắn.
2. **Diệt "Pogo-Sticking" bằng Luật 5 Giây Đầu Tiên (`POGO_STICKING_ALERT`):**
   - Người dùng bấm từ Google vào mà thấy mở bài dài dòng → bấm Back ngay sau 8 giây (tín hiệu tụt top nhanh nhất của Google!).
   - **Khóa thực chiến:** Ngay màn hình đầu tiên (Above-the-Fold, không cần cuộn) bắt buộc hiện **Đáp án / Công thức / Nghĩa cốt lõi + 1 ví dụ**. Agent tự quét Turso: trang SEO nào có **`Bounce Rate > 75%` hoặc `Avg Dwell < 15s`** từ nguồn Google → tự gắn cờ đỏ `POGO_STICKING_ALERT` ưu tiên sửa mở bài & chèn Mini-Quiz giữ chân!
3. **Bơm Máu Nội Bộ từ Power Pages (`Internal Link Juice Router`):**
   - Tự động nhận diện **Top 10 Power Pages** (nhiều traffic nhất trên Turso như `/`, `/cong-cu/phan-tich-cau`, `/cong-cu/tinh-diem-toeic`, `/top-loi-ngu-phap-nguoi-viet`). Khi có bài mới hoặc bài đang đứng **Top 5–10** cần cú hích vào Top 3, Agent tự đề xuất đặt link ngữ cảnh (contextual anchor text) từ Power Pages trỏ thẳng sang bài mục tiêu.
4. **Tối ưu CTR Tâm lý Tìm kiếm Người Việt (`VN CTR Title Scorer`):**
   - Chấm điểm Title trước khi duyệt: độ dài chuẩn Mobile `48–60` ký tự (không bị cắt cụt `...`), từ khóa chính nằm trong `30` ký tự đầu, có móc giá trị cụ thể (con số, bảng so sánh, có bài tập X-Ray, năm hiện tại) để đẩy CTR tự nhiên từ `2% → 5–7%`.
5. **Chống Rò Rỉ Link Equity (`404 & 301 Redirect Hygiene`):**
   - Định kỳ quét log `404` trên Turso; nếu có URL cũ/sai chính tả nhận traffic từ ngoài vào → tự đề xuất cấu hình `301 Redirect` về trang gần nghĩa nhất để không mất 1 giọt điểm SEO nào suốt nhiều năm!

---

## 4. DASHBOARD GIÁM SÁT HÀNG NGÀY (`/admin/seo-agent` v2)

Nâng cấp trực tiếp trên trang `/admin/seo-agent` bạn đang có thành **Trung tâm Chỉ huy 5 Khu vực**:
1. **Thanh Điều khiển Trạng thái (Command Bar):**
   - Nút gạt 3 trạng thái: **`🟡 Chờ Duyệt (Approval)`** | **`🟢 Tự Động 100% (Full Auto)`** | **`🔴 Tạm Dừng (Kill Switch)`**.
   - Hiển thị: `Domain Stage (1–4)`, `Quota tuần này (VD: 1/2 Pillar · 12/20 Vocab)`, `Lần chạy gần nhất`, `Lần chạy kế tiếp`, và đèn trạng thái **Circuit Breaker (10/10 Gates Healthy)**.
2. **Hộp Duyệt Nội dung (Review Queue):**
   - Xem trước bản nháp, điểm `Information Gain (VD: 88/100)`, kết quả `10/10 Gates`, nút **`[Duyệt & Xuất bản ngay]`**, **`[Hẹn lịch Jitter]`**, **`[Từ chối]`**.
3. **Biểu đồ Organic Traffic & Conversion (Đọc trực tiếp từ Turso):**
   - Số lượt truy cập từ `google.com / bing / coccoc` theo tuần, Top 10 trang kéo organic tốt nhất, và danh sách trang **> 90 ngày = 0 click** cần tối ưu lại.
4. **Radar Đối thủ (Competitor Radar):**
   - Bảng theo dõi `toituhoctiengtrung.com` và các đối thủ TOEIC VN: tổng số URL tuần trước vs tuần này (`+delta`), cụm mới họ vừa mở.
5. **Nhật ký 365 ngày (`seo_agent_runs`):**
   - Mọi hành động Agent đã làm, lý do bị chặn (nếu có), thời gian chạy.

---

## 5. LỘ TRÌNH XÂY DỰNG 3 PHASE (AN TOÀN · CHẠY THẬT NGAY TỪ PHASE 1)

* **Phase 1 (Nền tảng Bộ Não + 10 Gates + Dashboard 2 Mode + Fix `lastmod` thật):**
  1. Migration Supabase `022_master_seo_agent_247.sql` (5 bảng + RLS Admin-only).
  2. Thư viện `lib/seo-agent/guardrails-engine.js` cài đặt đầy đủ **10 lớp khóa cứng (`G1–G10`)** + unit test cho cả 10 Gate.
  3. Fix `pages/sitemap.xml.js` dùng `honest_lastmod` thật theo từng URL (hết lỗi 330 URL chung 1 ngày).
  4. Nâng cấp `/api/admin/seo-agent` + `/admin/seo-agent` có công tắc `APPROVAL / FULL_AUTO / PAUSED`, chỉnh Pacing, hộp Duyệt bài & Radar Đối thủ.
* **Phase 2 (Mở rộng Kho Dữ liệu Độc bản + Worker 24/7):**
  1. Nâng cấp `/tu-vung-toeic/[slug]` tự động nhúng **2–3 câu TOEIC thật + X-Ray rút gọn + Word Family + Answer-First Box + FAQ Schema** (tăng từ `390` từ → `750–900` từ cho **1.135 từ Tier-1 Gold**!).
  2. Xây cụm **`/phan-biet/[slug]`** & **`/de-thi-toeic/[slug]/dap-an`**.
  3. Bật **GitHub Actions Cron / Vercel Cron 24/7** chạy Daily Cycle (drip-feed 15–20 Gold Vocab/tuần) & Weekly Competitor Radar.
* **Phase 3 (AI Pillar Writer + Feedback Loop Tự Học từ Turso):**
  1. Tích hợp Gemini API sinh 1–2 bài Pillar sâu/tuần từ `CONTENT_BACKLOG` (đi qua 10/10 Gates).
  2. Tự động đọc Organic Traffic từ Turso để nâng `domain_stage` và chạy Quarterly Content Pruning cho bài 0 click.
