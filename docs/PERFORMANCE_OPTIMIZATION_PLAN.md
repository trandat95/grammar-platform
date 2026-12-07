# ⚡ MASTER PLAN TỐI ƯU HIỆU NĂNG TOÀN DIỆN 360° (v3.0 — FULL-STACK DEEP-DIVE)

> **Hệ thống:** GrammarPro (`https://grammarpro.io.vn`) — Next.js 14 (248 trang) • Vercel `sin1` • Supabase Postgres (`500 MB`) • Turso Singapore (`5 GB`) • Upstash Redis (`256 MB`)
> **Ngày hoàn thiện phân tích:** 07/12/2026 (100% số liệu đo trực tiếp trên Production & 3 Database thật)
> **Cam kết triển khai:** **0 Breaking Change · 0 Rò rỉ dữ liệu VIP/Cá nhân qua CDN · 0 Mất dữ liệu · Có Script Benchmark đối chiếu Trước/Sau + Rollback < 30 giây từng Wave.**

---

## PHẦN A — BỨC TRANH TOÀN CẢNH 5 TẦNG (360° FORENSIC AUDIT)

### Tầng 1: Độ trễ Mạng Trực tiếp tới 3 Site Database (Đo thực tế 3 lượt từ VN)
| Site Database | Region | Lượt 1 (TLS Cold) | Lượt 2 (Warm) | Lượt 3 (Warm) | Kết luận |
|---|---|---:|---:|---:|---|
| **Turso libSQL** | `aws-ap-southeast-1` (Singapore) | `252 ms` | `94 ms` | **`34 ms`** | 🟢 Cực nhanh, đồng region `sin1` |
| **Upstash Redis** | REST Edge | `385 ms` | **`51 ms`** | `88 ms` | 🟢 Nhanh ở lượt warm; cần L1 RAM để triệt tiêu cold TCP/TLS |
| **Supabase Postgres** | Cloud REST | `1,746 ms` | `53 ms` | **`632 ms`** | 🟡 Tail-latency dao động mạnh → phải giảm tối đa query đập vào Supabase |

### Tầng 2: Audit Nội bộ Supabase Postgres (`26 MB / 500 MB` · `77` bảng)
* **Top bảng bị quét toàn bảng (`seq_scan`) cao nhất:**
  * Nhóm Leaderboard (`user_learning_trackers`: `3,358`, `user_streaks`: `2,730`, `user_concept_progress`: `2,524`, `user_xp`: `2,016` → tổng **10,628 seq_scans**).
  * Nhóm Cấu hình tĩnh Monetization (`feature_entitlements`: `2,916`, `subscription_plans`: `2,631`, `ab_experiments`/`paywall_configs`/`pricing_campaigns`: `964` mỗi bảng → tổng **8,439 seq_scans**).
  * Nhóm Cấu hình tĩnh Gamification (`daily_challenges`: `1,202`, `achievements`: `885` → tổng **2,087 seq_scans**).
* **Index chưa từng được dùng (`idx_scan = 0`) đang chiếm dung lượng & làm chậm lệnh ghi:**
  * `idx_toeic_flashcards_meaning_trgm` (`696 kB`, `0 scans`) & `idx_toeic_flashcards_word_trgm` (`216 kB`, `0 scans`) → **912 kB dead weight**.
  * `web_traffic_events` & `web_visitors` cũ trên Supabase (gồm `idx_web_traffic_events_session` `296 kB`, `idx_web_traffic_events_type_time` `264 kB`, tổng **~2.22 MB**) → đã chuyển 100% sang Turso, sẵn sàng dọn sau 7 ngày vận hành ổn định.

### Tầng 3: Audit Ghi Log trên Turso Singapore (`62` visitors · `4,147` events)
| `event_type` | `event_name` | Số dòng | Tỷ trọng | Phân tích tối ưu |
|---|---|---:|---:|---|
| `action` | `click_button` | **1,796** | **43.3%** | 🔴 Chiếm gần nửa số dòng ghi do bắt mọi click nhanh (< 400ms) |
| `session_end` | `session_heartbeat` | **734** | **17.7%** | 🟡 Ghi cả khi ở lại 1–2 giây rồi chuyển tab |
| `action` | `switch_view` | 650 | 15.7% | 🟢 Dữ liệu hành trình quan trọng (giữ nguyên) |
| `page_view` | `page_view` | 554 | 13.4% | 🟢 Dữ liệu lưu lượng cốt lõi (giữ nguyên) |
| `session_end` | `page_leave` | 218 | 5.3% | 🟢 Dữ liệu thời lượng đọc trang (giữ nguyên) |
| `action` / `auth` | `click_link` / `user_identified` | 195 | 4.7% | 🟢 Dữ liệu chuyển đổi quan trọng (giữ nguyên) |

### Tầng 4: Audit Tốc độ API Production (`https://grammarpro.io.vn`)
| API Route | Cold | Warm (TB) | Payload | Edge | Redis | Nút thắt gốc rễ |
|---|---:|---:|---:|---|---|---|
| `/api/learning/knowledge-graph` | 158ms | **63ms** | 0.2 KB | `HIT` | — | Chuẩn mẫu Edge HIT |
| `/api/health` (Zero-DB) | 1,127ms | **116ms** | 0.1 KB | `MISS` | — | Baseline VN → `sin1` |
| `/api/gamification/leaderboard` | 346ms | **162ms** | 2.0 KB | `MISS` | L1+L2 | Chưa bật Edge Cache cho public request |
| `/api/monetization/overview` | 467ms | **253ms** | 7.8 KB | `MISS` | L1+L2 | Ổn (lượt 3 chỉ 136ms) |
| `POST /api/analytics/track` | 481ms | **406ms** | 0 KB | — | — | Tốn **2 round-trip** Turso (`SELECT` + `batch`) |
| **`/api/toeic/tests/ETS2024/1`** | **1,298ms** | **1,649ms** | **1,134 KB** | **`MISS`** | — | 🔴 **Nút thắt #1:** `max-age=0` + map 200 flashcard mỗi lần + dư `ai_tutor_rag_context` |
| **`/api/sync/status`** | 250ms | **1,910ms** | 0.4 KB | `MISS` | `HIT` | 🔴 **Nút thắt #2:** Không có L1 RAM + gọi `verifyServerSession` thừa khi khách chưa login |

### Tầng 5: Audit Frontend HTML, `__NEXT_DATA__` & Tài nguyên tĩnh (`public/`)
* **HTML & `__NEXT_DATA__`:** Rất sạch! Trang `/` (`121.4 KB` HTML, `__NEXT_DATA__` chỉ **`0.2 KB`**), `/toeic` (`124.2 KB`, `__NEXT_DATA__` **`0.2 KB`**), `/ngu-phap/thi-hien-tai-don` (`137.8 KB`, `__NEXT_DATA__` `14.3 KB`).
* **Nút thắt cực lớn về Mobile LCP & Băng thông Vercel trong `public/` (`28.8 MB`):**
  * **8 file ảnh PNG game/track khổng lồ (`976 KB – 1.49 MB` / ảnh):** `arcade-trap-spotter.png` (`1.49 MB`), `track-foundation.png` (`1.47 MB`), `track-mastery.png` (`1.41 MB`), `arcade-pvp-buzzer.png` (`1.38 MB`), `track-commuter.png` (`1.21 MB`), `arcade-streak-tower.png` (`1.16 MB`), `arcade-collocation-wheel.png` (`1.06 MB`), `arcade-syntax-rush.png` (`976 KB`).
  * **Ảnh Banner & Badge JPG chưa nén (`637 KB – 918 KB` / ảnh):** `03-gamification-streak-community.jpg` (`918 KB`), `01-hero-dashboard-vn-foreign.jpg` (`755 KB`), `master_13_tenses.jpg` (**`717 KB` cho 1 icon huy hiệu nhỏ!**), `daily_learner_3.jpg` (`650 KB`), `night_owl_hidden.jpg` (`638 KB`).
  * **File tĩnh JSON:** `public/data/toeic-flashcards/lite.json` (`2.53 MB`).

---

## PHẦN B — 6 LUẬT CHỐNG CONFLICT & KHÓA AN TOÀN (SAFETY GUARDRAILS)

1. **G1 — Khóa VIP tuyệt đối trên Edge Cache:** Chỉ đặt `public, s-maxage=3600, stale-while-revalidate=86400` cho đúng đề Free (`ETS2024` Test 1–2 khi **không có** `Authorization`). Mọi đề VIP (`Test 3–10`, `ETS2026`, `HACKER_*`) bắt buộc trả `private, no-store`.
2. **G2 — Khóa dữ liệu cá nhân Leaderboard:** Chỉ đặt `public, s-maxage=30, stale-while-revalidate=60` khi `!req.headers.authorization && !req.query.userId`. Có đăng nhập bắt buộc `private, no-store`.
3. **G3 — Bảo toàn 100% UI Practice & Sentence X-Ray:** Giữ nguyên `sentence_xray`, `option_deep_analysis`, `explanation_vi`, `matched_flashcards`. Chỉ lược bỏ `ai_analysis.ai_tutor_rag_context` (đã xác minh `git grep` chỉ dùng tại server `pages/api/toeic/ai-tutor/ask.js:75`).
4. **G4 — Đồng bộ Invalidation L1 + L2:** `l1MemoryCache` giới hạn `TTL ≤ 30s`, `MAX_L1_KEYS = 200` (chống memory leak). `deleteCacheKeys()` xóa đồng thời cả L1 RAM lẫn L2 Upstash.
5. **G5 — Không vỡ đường dẫn ảnh khi nén WebP:** Khi tối ưu ảnh trong `public/assets/`, **nén tối ưu hóa dung lượng (resize + optimize) hoặc cập nhật đồng bộ cả đường dẫn code + kiểm tra 0 link ảnh 404** trước khi commit.
6. **G6 — Fail-Open & Atomic Turso:** Upstash timeout cứng `600ms` (fail-open về Supabase); Turso dùng 1 `turso.batch()` nguyên tử (`ON CONFLICT DO UPDATE`) chống race-condition khi mở nhiều tab.

---

## PHẦN C — CHI TIẾT 5 WAVE THỰC THI (STEP-BY-STEP IMPLEMENTATION)

### 🌊 WAVE 1: Core Multi-DB Cache & Auth Fast-Path *(Không đụng UI, rủi ro ≈ 0%)*
* **Step 1.1 — Sửa [lib/cache/redis-cache.js](file:///d:/grammarproject/grammar-platform/lib/cache/redis-cache.js):**
  1. Đổi `FETCH_TIMEOUT_MS = 600`.
  2. Thêm `l1MemoryCache = new Map()` (`MAX_L1_KEYS = 200`, `l1TtlMs = Math.min(30, ttlSeconds) * 1000`).
  3. Cập nhật `getOrSetCache()` trả `cacheStatus`: `"L1_HIT" | "L2_HIT" | "MISS" | "BYPASS"`.
  4. Cập nhật `deleteCacheKeys()` xóa cả key trong `l1MemoryCache` trước khi gọi Upstash `DEL`.
* **Step 1.2 — Sửa [pages/api/sync/status.js](file:///d:/grammarproject/grammar-platform/pages/api/sync/status.js):**
  1. Đổi `const authUser = req.headers?.authorization ? await verifyServerSession(req) : null;` (bỏ qua auth lookup thừa cho khách ẩn danh).
  2. Giữ nguyên `getOrSetCache("gp:v1:policy:default", 300, ...)` — tự động hưởng `L1_HIT` `< 0.1ms`.
* **Step 1.3 — Sửa [pages/api/gamification/summary.js](file:///d:/grammarproject/grammar-platform/pages/api/gamification/summary.js):**
  1. Bọc `getOrSetCache("gp:v1:gam:catalog", 600, ...)` cho 2 bảng tĩnh `achievements` và `daily_challenges` (triệt tiêu > 2,000 seq_scans Supabase).

### 🌊 WAVE 2: Safe Edge CDN Caching & Payload Slimming *(Tăng tốc 10–20x)*
* **Step 2.1 — Sửa [pages/api/toeic/tests/[series]/[testNum].js](file:///d:/grammarproject/grammar-platform/pages/api/toeic/tests/%5Bseries%5D/%5BtestNum%5D.js):**
  1. Thêm `const enrichedTestCache = new Map();` (cache kết quả map `matched_flashcards` theo `${s}:${tNum}:${mode}` trong RAM).
  2. Lược bỏ duy nhất `ai_analysis.ai_tutor_rag_context` khi trả JSON cho client.
  3. Đặt header bảo mật:
     - Nếu `s === 'ETS2024' && tNum <= 2 && !req.headers.authorization`: `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
     - Ngược lại (VIP / có token): `Cache-Control: private, no-store`.
* **Step 2.2 — Sửa [pages/api/gamification/leaderboard.js](file:///d:/grammarproject/grammar-platform/pages/api/gamification/leaderboard.js):**
  1. Nếu `!req.headers.authorization && !req.query.userId`: `Cache-Control: public, s-maxage=30, stale-while-revalidate=60`.
  2. Ngược lại: `Cache-Control: private, no-store`.

### 🌊 WAVE 3: Turso 1-Round-Trip Atomic Write & Chống Nhiễu Telemetry *(Giảm 50% độ trễ + 50% lượng ghi)*
* **Step 3.1 — Sửa [pages/api/analytics/track.js](file:///d:/grammarproject/grammar-platform/pages/api/analytics/track.js):**
  1. Xóa lệnh `SELECT` kiểm tra `web_visitors` trước đó trên Turso.
  2. Thay bằng 1 lệnh `INSERT INTO web_visitors (...) VALUES (...) ON CONFLICT(visitor_id) DO UPDATE SET ...` gộp chung với các lệnh `INSERT INTO web_traffic_events` trong **1 `turso.batch()` duy nhất**.
* **Step 3.2 — Sửa [lib/analytics/traffic-tracker.js](file:///d:/grammarproject/grammar-platform/lib/analytics/traffic-tracker.js):**
  1. Tăng `FLUSH_INTERVAL_MS` từ `6000` → `12000` (giảm 50% số lượng HTTP call).
  2. Tăng throttle `click_button` từ `400ms` → `1000ms` + chống trùng lặp cùng 1 nút trong `5000ms`.
  3. Chỉ gửi `session_heartbeat` khi `dwellMs >= 5000` (bỏ các lần chuyển tab lướt qua 1–2s).

### 🌊 WAVE 4: Nén Tài nguyên Ảnh `public/assets/` (`23.2 MB` → `~2.5 MB`) & `next.config.js`
* **Step 4.1 — Cập nhật [next.config.js](file:///d:/grammarproject/grammar-platform/next.config.js):**
  1. Thêm `images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2592000 }`.
* **Step 4.2 — Chạy script nén tối ưu ảnh an toàn (giữ nguyên tên file hoặc đổi sang `.webp` đồng bộ):**
  1. Resize & nén in-place các ảnh khổng lồ trong `public/assets/arcade/*.png` (max width `720px`), `public/assets/study/*.png` (max width `720px`), `public/assets/banners/*.jpg` (max width `1280px`, quality `80`), `public/assets/badges/*.jpg` (max width `256px`, quality `80`).
  2. **Lợi ích giữ nguyên extension/path khi nén in-place:** **0% rủi ro 404 hay lệch link ảnh**, giảm ngay **70–85% dung lượng** (`23.2 MB` → **`~3–4 MB`**), tăng tốc Mobile LCP rõ rệt!

### 🌊 WAVE 5: Automated Benchmark, Security Verification & Dọn Supabase *(Nghiệm thu cứng)*
* **Step 5.1 — Tạo script [scripts/benchmark-prod-speed.mjs](file:///d:/grammarproject/grammar-platform/scripts/benchmark-prod-speed.mjs):**
  - Tự động đo 3 lượt trên Production, kiểm tra toàn bộ **KPI tốc độ + Security Gate + X-Ray Integrity Gate**, tự dọn dòng benchmark trên Turso.
* **Step 5.2 — Dọn gọn Supabase *(thực hiện sau khi xác nhận Turso ổn định)*:**
  - Chạy SQL xóa 2 index không dùng trên `toeic_flashcards` (`idx_toeic_flashcards_meaning_trgm`, `idx_toeic_flashcards_word_trgm` — giải phóng `912 kB`) và truncate 2 bảng traffic cũ trên Supabase (`~2.22 MB`).

---

## PHẦN D — BẢNG BENCHMARK NGHIỆM THU BẮT BUỘC (PASS / FAIL GATE)

| Nhóm kiểm định | Chỉ số đo | Baseline (Trước) | Mục tiêu PASS (Sau) |
|---|---|---:|---:|
| **API Speed #1** | `/api/sync/status` (Warm) | `1,910 ms` | **`≤ 160 ms`** (`X-Redis-Cache: L1_HIT`) |
| **API Speed #2** | `/api/toeic/tests/ETS2024/1` (Warm) | `1,649 ms` • `1,134 KB` | **`≤ 250 ms`** (`X-Vercel-Cache: HIT`) |
| **API Speed #3** | `POST /api/analytics/track` (Turso Warm) | `406 ms` (2 round-trip) | **`≤ 240 ms`** (1 atomic batch) |
| **API Speed #4** | `/api/gamification/leaderboard` (Public) | `162 ms` (`MISS`) | **`≤ 100 ms`** (`X-Vercel-Cache: HIT`) |
| **Asset Weight** | Tổng dung lượng `public/assets/` (PNG+JPG) | `23.2 MB` | **`≤ 5.0 MB`** (giảm ≥ 78%) |
| **Security Gate 1** | `GET /api/toeic/tests/ETS2026/1` (no token) | `403` | **`403`** + `private, no-store` |
| **Security Gate 2** | `GET /api/gamification/leaderboard?userId=x` | `private` | **`private, no-store`** |
| **Integrity Gate** | `ETS2024/1` có đủ `sentence_xray` & `matched_flashcards` | Đầy đủ | **100% nguyên vẹn** |
| **Build Gate** | `npm run build` + `tests/toeic-difficulty-rubric.test.mjs` | PASS | **`248/248` trang + `4/4` tests PASS** |

---

## PHẦN E — CHIẾN LƯỢC TRIỂN KHAI & ROLLBACK AN TOÀN

* **Thứ tự khuyến nghị:** Triển khai **Wave 1 + Wave 2 + Wave 3** trước (chỉ sửa 6 file backend/tracker, build & chạy `benchmark-prod-speed.mjs` đo Trước/Sau ngay) → sau đó triển khai **Wave 4** (nén ảnh `public/assets/` & `next.config.js`).
* **Rollback < 30 giây:** Nếu bất kỳ Gate nào Fail → chạy ngay `npx vercel rollback --yes` (quay về bản trước trong 5 giây) và `git revert HEAD`.
