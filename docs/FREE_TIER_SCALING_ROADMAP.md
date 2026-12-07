# 🚀 ROADMAP TỐI ƯU & CHIA TẢI ĐA SERVER FREE ($0/THÁNG) — GRAMMARPRO

> **Mục tiêu:** Mở rộng sức chịu tải của **GrammarPro (`grammar-platform`)** lên **10.000 – 30.000+ MAU** với chi phí **\$0/tháng** bằng cách tối ưu nội bộ kết hợp chia tải sang các Database & Storage Free chuyên biệt, giữ **Supabase Free** luôn gọn nhẹ dưới 150MB.
> **Ngày lập:** 07/12/2026
> **Trạng thái tổng thể:** `PLANNING / READY TO EXECUTE`

---

## 1. BASELINE HIỆN TRẠNG (ĐO TRỰC TIẾP NGÀY 07/12/2026)

| Hạng mục | Số liệu thực tế | Giới hạn Free Tier | Mức độ rủi ro khi tăng user |
|---|---|---|---|
| **Supabase DB (`bhlhmhvzqcwqenlhioxr`)** | `26 MB` (`77` bảng) | `500 MB` DB • `5 GB` Egress • `50k MAU` | 🟡 Trung bình (sẽ tăng nhanh do bảng log) |
| Top 1: `corpus_item_stats` | `8.531` dòng (`3.71 MB`) | — | 🟢 Ổn định (tăng chậm theo số đề mới) |
| Top 2: `toeic_flashcards` | `1.000` dòng (`2.62 MB`) | — | 🟢 Tĩnh (nên cache ở Edge/Redis) |
| Top 3: `web_traffic_events` | `4.134` dòng (`2.10 MB` sau **5 ngày** / 62 khách) | — | 🔴 **Cao nhất** (~34 KB/khách → 10k khách ≈ 340 MB/tháng!) |
| Core Users (`profiles` + `trackers`) | `26` users (`176 kB`) | — | 🟢 Rất nhẹ (~10 KB/user → chứa tốt 30k+ user) |
| **API nặng query nhất** | `monetization/overview.js` (`29` `.from()`), `sync/batch.js` (`11`), `learning/mastery.js` (`10`) | Egress `5 GB/tháng` | 🟠 Cao khi nhiều user online đồng thời |
| **Tài nguyên tĩnh `public/`** | `11.73 MB` PNG + `11.46 MB` JPG + `5.65 MB` JSON | Vercel `100 GB` Bandwidth/tháng | 🟡 Trung bình (nên nén `.webp` & đẩy R2) |

---

## 2. KIẾN TRÚC ĐÍCH: POLYGLOT FREE-TIER ($0/THÁNG)

```mermaid
flowchart TD
    User["Người học (Browser / Mobile PWA + IndexedDB v2)"] --> Edge["Vercel Edge CDN (Cache-Control s-maxage)"]
    User --> R2["Cloudflare R2 Free (10GB • Egress 0đ)\nAudio TOEIC, Banners, Mascots, Static JSON"]

    Edge --> API["Next.js Serverless API (/pages/api/*)"]

    API --> Redis["Upstash Redis Free (256MB • 500K cmd/tháng)\nHot Cache: Leaderboard, Monetization, Overview, Policies"]
    API --> Turso["Turso libSQL Free (5GB • 500M reads • 10M writes/tháng)\nHeavy Write Logs: web_traffic_events, web_visitors, learning_event_logs"]
    API --> Supabase["Supabase Postgres Free (500MB • 50k MAU)\nCore Auth, Profiles, VIP/SePay, Trackers, Mistakes, Vocab"]
```

---

## 3. LỘ TRÌNH THỰC HIỆN & CHECKLIST THEO DÕI

### 🟢 PHASE S1: Tối ưu Nội bộ 0đ *(Làm ngay — KHÔNG cần đăng ký thêm dịch vụ)*
> **Mục tiêu:** Chặn ngay nguy cơ tràn DB do `web_traffic_events`, giảm 50–60% số query/egress Supabase và giảm 70% dung lượng ảnh tĩnh.

- [ ] **S1.1 — Tự động nén & dọn Traffic Logs > 30 ngày:**
  - Tạo bảng tổng hợp nhẹ `public.web_traffic_daily_stats` (lưu tổng PV, Unique, Returning, Sessions theo ngày — tốn < 50 KB/năm).
  - Tạo endpoint `/api/cron/prune-traffic` (bảo vệ bằng `CRON_SECRET`) chạy rollup + gọi `prune_old_web_traffic_events(30)`.
  - Khai báo lịch chạy hàng tuần trong `vercel.json` (`0 3 * * 0`).
- [ ] **S1.2 — Giảm noise ghi của Client Tracker:**
  - Cập nhật `lib/analytics/traffic-tracker.js`: tăng `FLUSH_INTERVAL_MS` từ `6s` → `12s`, chỉ ghi `click_button`/`click_link` có `data-track` hoặc thuộc nhóm nút nghiệp vụ chính (bỏ click rác lặp lại).
  - Mục tiêu giảm lượng dòng `web_traffic_events` từ ~65 dòng/khách xuống **~15–20 dòng/khách**.
- [ ] **S1.3 — Bổ sung Edge Cache (`Cache-Control: s-maxage`) cho API đọc nhiều:**
  - `pages/api/gamification/leaderboard.js`: `s-maxage=60, stale-while-revalidate=120`.
  - `pages/api/toeic/tests/[series]/[testNum].js`: `s-maxage=3600, stale-while-revalidate=86400`.
  - `pages/api/learning/knowledge-graph.js`: `s-maxage=3600, stale-while-revalidate=86400`.
- [ ] **S1.4 — Nén toàn bộ ảnh PNG/JPG (`23.2 MB`) trong `public/` sang WebP:**
  - Quét và nén các file ảnh lớn trong `public/assets/` sang `.webp` (giữ chất lượng 82–85%) → giảm ~70–80% băng thông Vercel.

---

### 🔵 PHASE S2: Thêm DB #2 — **Turso Free (`5 GB`)** để tách hẳn Traffic & Event Logs
> **Mục tiêu:** Chuyển 100% ghi/đọc Traffic & Event Logs ra khỏi Supabase → giải phóng **85–90% dung lượng & I/O** của Supabase.
> **Hạn mức Turso Free:** `5 GB` storage • `500M` row reads/tháng • `10M` row writes/tháng • Không ngủ sau 7 ngày.

- [x] **S2.1 — Tạo tài khoản & Database trên [turso.tech](https://turso.tech):**
  - Tạo DB `grammarpro-trandat95` tại region `aws-ap-southeast-1` (Singapore — khớp Vercel `sin1`).
  - Đã thêm `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` vào `.env.local` *(nhớ thêm 2 biến này trên Vercel Dashboard → Environment Variables)*.
- [x] **S2.2 — Cài SDK & viết Dual-Mode Adapter:**
  - Đã cài `@libsql/client`.
  - Đã tạo `lib/db/turso-client.js` (tự dùng Turso khi có env, tự fallback về Supabase nếu chưa set env) & schema `database/turso/001_telemetry_tables.sql`.
- [x] **S2.3 — Chuyển luồng ghi & đọc Traffic sang Turso:**
  - Đã cập nhật `pages/api/analytics/track.js` ghi vào Turso.
  - Đã cập nhật `pages/api/admin/traffic.js` đọc từ Turso (join `profiles` từ Supabase) & hiển thị badge `DB: Turso 5GB (Offloaded)` trong `AdminTrafficPanel.jsx`.
- [x] **S2.4 — Di trú dữ liệu sang Turso:**
  - Đã chạy `scripts/migrate-traffic-to-turso.mjs` → di trú **62 `web_visitors` + 4.139 `web_traffic_events`** khớp 100%. *(Giữ bảng cũ trên Supabase làm backup tạm cho tới khi bạn xác nhận đã thêm env lên Vercel thành công, sau đó có thể dọn gọn).*
- [ ] **S2.5 *(Mở rộng)*:** Tiếp tục tách `learning_event_logs` và `behavior_events` sang Turso nếu vượt 50.000 dòng.

---

### 🟣 PHASE S3: Thêm DB #3 — **Upstash Redis Free (`256 MB`)** làm Hot Read Cache & Rate Limit
> **Mục tiêu:** Cắt **70–85% lượt đọc & 5GB Egress** của Supabase, đặc biệt xử lý endpoint nặng nhất (`monetization/overview.js` — 29 query).
> **Hạn mức Upstash Free:** `256 MB` • `500.000` commands/tháng • REST API tương thích 100% Vercel Serverless.

- [x] **S3.1 — Tạo Redis Database trên [upstash.com](https://upstash.com):**
  - Đã kết nối `https://intimate-bat-182619.upstash.io` (`PING → PONG`), nạp `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` vào `.env.local` và Vercel (`Production`, `Preview`, `Development`).
- [x] **S3.2 — Viết Helper Cache an toàn (`lib/cache/redis-cache.js`):**
  - Zero-dependency REST client (native `fetch`, timeout 1.2s, fail-open tuyệt đối): `getOrSetCache`, `deleteCacheKeys`, `checkRedisRateLimit`.
- [x] **S3.3 — Bọc Cache cho các Endpoint tốn query nhất:**
  - `pages/api/monetization/overview.js` (`gp:v1:mon:catalog`, `TTL 300s` + invalidate khi Admin sửa).
  - `pages/api/gamification/leaderboard.js` (`gp:v1:lb:base` & `gp:v1:lb:xp:*`, `TTL 120s` + invalidate).
  - `pages/api/admin/overview.js` (`gp:v1:admin:overview`, `TTL 60s`).
  - `pages/api/sync/status.js` (`gp:v1:policy:default`, `TTL 300s`).
- [ ] **S3.4 — Nâng cấp Rate Limiter dùng Redis:**
  - Chuyển bộ đếm rate-limit trong `lib/admin/admin-guard.js` & `/api/analytics/track` từ in-memory sang Upstash Redis (chống reset khi cold-start).

---

### 🟠 PHASE S4: Offload Static Media & Audio sang **Cloudflare R2 Free (`10 GB` • Egress `0đ`)**
> **Mục tiêu:** Cắt **80–90% băng thông Vercel 100GB/tháng**, sẵn sàng chứa toàn bộ 540 file audio TOEIC & ảnh độ phân giải cao.

- [ ] **S4.1 — Tạo Bucket Cloudflare R2:**
  - Tạo bucket `grammarpro-media`, gắn custom domain công khai (VD: `cdn.grammarpro.io.vn`).
  - Thêm biến `NEXT_PUBLIC_MEDIA_CDN_URL=https://cdn.grammarpro.io.vn` vào `.env.local` & Vercel.
- [ ] **S4.2 — Upload Media & Đổi đường dẫn tải:**
  - Upload audio TOEIC (`ETS2024`, `ETS2026`) và ảnh nặng từ `public/assets/` lên R2.
  - Cấu hình `Cache-Control: public, max-age=31536000, immutable` trên R2.
  - Cập nhật `DictationStudio.jsx` và asset helper dùng `NEXT_PUBLIC_MEDIA_CDN_URL` (fallback về local nếu chưa set).
- [ ] **S4.3 — Xóa file media nặng khỏi repo Git:**
  - Giảm kích thước repo & tăng tốc Vercel build xuống dưới 30 giây.

---

## 4. MA TRẬN NGƯỠNG KÍCH HOẠT (SCALING TRIGGERS)

Theo dõi định kỳ mỗi tuần trên Supabase Dashboard & Vercel Usage để biết đúng lúc cần kích hoạt Phase tiếp theo:

| Chỉ số cảnh báo | Ngưỡng vàng (Chuẩn bị) | Ngưỡng đỏ (Kích hoạt ngay) | Hành động tương ứng |
|---|---|---|---|
| **Supabase DB Size** | `> 150 MB` (`30%`) | `> 300 MB` (`60%`) | Chạy **Phase S1.1** (Prune) & **Phase S2** (Turso 5GB) |
| **Supabase Egress / tháng** | `> 2.5 GB` (`50%`) | `> 4.0 GB` (`80%`) | Chạy **Phase S1.3** (Edge Cache) & **Phase S3** (Upstash Redis) |
| **Vercel Bandwidth / tháng** | `> 40 GB` (`40%`) | `> 75 GB` (`75%`) | Chạy **Phase S1.4** (WebP) & **Phase S4** (Cloudflare R2) |
| **Supabase Auth MAU** | `> 35.000 MAU` | `> 45.000 MAU` | Cân nhắc nâng cấp Supabase Pro (\$25/tháng — lúc này doanh thu VIP đã vượt xa chi phí) |

---

## 5. NHẬT KÝ TIẾN ĐỘ (PROGRESS LOG)

| Ngày | Phase / Mục | Trạng thái | Ghi chú / Kết quả đo |
|---|---|---|---|
| `2026-12-07` | Baseline Audit & Lập Roadmap | ✅ Hoàn thành | Supabase `26 MB / 500 MB`, 77 tables; phát hiện `web_traffic_events` tăng 2.1 MB / 5 ngày. |
| — | Phase S1 (Internal Hardening) | ⏳ Chờ duyệt | — |
| `2026-12-07` | Phase S2 (Turso 5GB Offload) | ✅ Hoàn thành (`S2.1–S2.4`) | Khởi tạo Turso `aws-ap-southeast-1`, di trú 62 visitors + 4.139 events khớp 100%, bật Dual-Mode Adapter + badge UI. |
| `2026-12-07` | Phase S3 (Upstash Redis Cache) | ✅ Hoàn thành (`S3.1–S3.3`) | Kết nối Upstash Redis (`PONG`), nạp env lên Vercel, bọc cache fail-open cho Leaderboard, Monetization Catalog, Admin Overview & Sync Policy. |
| — | Phase S4 (Cloudflare R2 Media) | ⏳ Chờ duyệt | — |
