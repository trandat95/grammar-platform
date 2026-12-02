# 🔎 DEEP-DIVE TEARDOWN: `toituhoctiengtrung.com` (SEO · SẢN PHẨM · VẬN HÀNH · KỸ THUẬT)

> **Mục đích tài liệu:** Tài liệu tham chiếu nội bộ cho team phát triển **GrammarPro.io.vn**, phân tích sâu cách `toituhoctiengtrung.com` (*Tôi Tự Học Tiếng Trung*) thiết kế hệ thống **Programmatic SEO**, cấu trúc bài học, phễu chuyển đổi không ma sát (Zero-Friction), cơ chế vận hành và hạ tầng kỹ thuật.  
> **Ngày khảo sát:** 02/12/2026

---

## 1. Tổng quan Kiến trúc & Hạ tầng Kỹ thuật

| Thành phần | Triển khai thực tế trên `toituhoctiengtrung.com` | Bài học áp dụng cho GrammarPro.io.vn |
| :--- | :--- | :--- |
| **Framework** | **Next.js App Router (15+)** với SSG/ISR (`x-nextjs-prerender: 1`, `x-nextjs-cache: HIT`, `x-nextjs-stale-time: 300`, `Cache-Control: s-maxage=31536000`) | Dùng SSG/ISR (`getStaticProps` + `revalidate`) cho mọi trang nội dung public để Googlebot nhận HTML hoàn chỉnh ngay lập tức và TTFB `< 200ms`. |
| **Hosting & Network** | Self-hosted tại VN (`103.138.88.14`, Mắt Bão DNS), **LiteSpeed + PleskLin**, bật **HTTP/3 (QUIC)** | Vercel Edge Network (`hkg1`) của GrammarPro đã rất nhanh — chỉ cần bật cache header hợp lý cho các trang SEO tĩnh/ISR thay vì `max-age=0`. |
| **PWA** | `/manifest.webmanifest` đầy đủ (`display: standalone`, icon `192/512` + `maskable`, màu nền ấm `#faf6ef`, theme `#2f4a9c`) | GrammarPro đã có `manifest.json` & `sw.js` — cần đảm bảo đồng bộ tốt trên cả các route SEO mới. |
| **HTTP Security** | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(self), geolocation=()` | GrammarPro đã đạt chuẩn tương đương (có thêm HSTS & CSP chặt hơn). |
| **Analytics** | **Không nhúng GA4/Meta Pixel nặng ở HTML đầu trang**; dùng first-party telemetry tự xây | Giữ trang nhẹ (Core Web Vitals xanh), tập trung đo hành vi học tập cốt lõi (lỗi sai lần đầu, tỷ lệ hoàn thành bài, nguồn in-app browser). |
| **Open Data & Pháp lý** | Ghi nguồn dữ liệu mở minh bạch (`CVDICT` CC BY-SA 4.0, `Make Me a Hanzi`, `wordfreq`) + Chính sách bảo mật cập nhật theo **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** & **Nghị định 356/2025/NĐ-CP** | Tuyệt đối giữ sạch bản quyền/thương hiệu bên thứ ba trên các trang public; công khai `/bao-mat` và `/dieu-khoan` theo luật VN mới nhất. |

---

## 2. Kiến trúc Programmatic SEO (6.216 URL) & Cách Thiết kế Bài SEO

### 2.1. Phân bổ URL trong `sitemap.xml`
`toituhoctiengtrung.com` không dựa vào blog đại trà (chỉ có đúng 1 bài `/post`), mà biến **toàn bộ cơ sở dữ liệu học thuật** thành trang đích SEO có giá trị thực:

| Nhóm URL | Số lượng URL | Vai trò trong phễu SEO |
| :--- | :---: | :--- |
| `/tu/[tu-vung]` | **4.313** | Bắt toàn bộ long-tail search tra nghĩa, cách viết, ghép từ |
| `/chu/[chu-han]` | **1.801** | Bắt search về cấu tạo chữ, bộ thủ, chiết tự, lời giảng |
| `/hsk-1/[chu-de]` | **36** | Hub + 35 bài học theo chủ đề có câu chuyện song ngữ |
| `/luyen-de/[de-thi]` | **26** | 13 đề thi thử + 13 trang đáp án chi tiết |
| `/ngu-phap/[diem-ngu-phap]` | **22** | Hub + 21 bài điểm ngữ pháp thực chiến |
| `/cong-cu/[ten-cong-cu]` | **4** | Lead-magnet tools miễn phí (`/pinyin`, `/viet-chu`, `/phan-tich-cau`) |
| Trang cốt lõi & Trust | **14** | `/`, `/chuan-doan`, `/luyen-nghe`, `/de-thi-hsk`, `/lich-thi-hsk`, `/tra-tu`, `/bang-gia`, `/ve-chung-toi`, `/lien-he`, `/dieu-khoan`, `/bao-mat`, `/post/...` |

**`robots.txt` mẫu rất gọn:**
```txt
User-Agent: *
Allow: /
Disallow: /admin
Disallow: /checkout
Disallow: /on-tap
Disallow: /api/

Sitemap: https://toituhoctiengtrung.com/sitemap.xml
```

---

### 2.2. Công thức On-Page SEO & JSON-LD cho 5 Loại Trang Chủ lực

Đây là phần đáng học nhất — mỗi loại trang đều có **công thức Title/Description giàu số liệu thực**, cấu trúc **H1/H2 bám đúng search intent**, và **JSON-LD chuẩn Schema.org**:

#### A. Trang Chủ đề Bài học (`/hsk-1/xin-chao`)
* **Title formula:** `{Tên chủ đề} — {N} từ {Cấp độ} kèm câu chuyện | {Brand}`
* **Meta Description formula:** `{N} từ {Cấp độ} chủ đề "{Tên}": {5 từ mẫu}… — kèm nghĩa tiếng Việt và câu chuyện {M} câu có phiên âm, bản dịch.`
* **Heading hierarchy:**
  * `H1`: Tên chủ đề (`Xin chào!`)
  * `H2`: `Từ vựng (14 từ)` → `Câu chuyện: ...` → `Ngữ pháp trong bài`
* **JSON-LD:** Mảng gồm `LearningResource` (`isAccessibleForFree: true`, `educationalLevel`, `inLanguage: "vi"`) + `BreadcrumbList`.
* **Điểm tinh tế:** Cho học & nghe thử **ngay trên trang SEO**, có nút bật/tắt phiên âm và bản dịch để tự kiểm tra → tăng mạnh **Dwell Time** (thời gian ở lại trang).

#### B. Trang Ngữ pháp (`/ngu-phap/hoi-co-khong`)
* **Title formula:** `{Cấu trúc/Mẫu câu}: {Công dụng ngắn} | {Brand}`
* **Meta Description formula:** `{Quy tắc 1} · {Quy tắc 2}. {N} điểm ngữ pháp, {M} câu hội thoại có phiên âm, nghĩa và tiếng đọc.`
* **Heading hierarchy:** `H1` là chủ điểm lớn, **mỗi mẫu câu/công thức con là một `H2`** (giúp Google dễ trích xuất Featured Snippet / Sitelinks).
* **JSON-LD:** `LearningResource` + `BreadcrumbList`.

#### C. Trang Từ vựng (`/tu/爱好`) & Trang Chữ đơn (`/chu/好`)
* **Title formula:** `Từ {Word} ({Pronunciation}) – {Nghĩa ngắn}: cách viết, ghép chữ`
* **Heading hierarchy:** `H1: Học từ ...` → `H2: Cách viết` | `H2: Ghép chữ thành từ` | `H2: Cấu tạo từng chữ` | `H2: Câu ví dụ` | `H2: Các chữ trong từ`.
* **JSON-LD:** `LearningResource` lồng `about: { "@type": "DefinedTerm", "name": "...", "alternateName": "...", "description": "..." }` + `BreadcrumbList`.
* **Mạng lưới Internal Linking khép kín (Mesh):**
  * Trang Chủ đề (`/hsk-1/...`) ↔ link xuống từng Từ (`/tu/...`) và Ngữ pháp (`/ngu-phap/...`).
  * Trang Từ (`/tu/...`) ↔ link xuống từng Chữ cấu tạo (`/chu/...`) và ngược lại lên Chủ đề.
  * Trang Chữ (`/chu/...`) ↔ link sang "Chữ cùng chủ đề" và "Chữ tiếp theo".
  * *Kết quả:* Googlebot chỉ cần đi từ trang chủ là chạm được tới toàn bộ 6.216 URL trong tối đa 3–4 bước click (crawl depth nông).

#### D. Trang Công cụ Miễn phí (`/cong-cu/phan-tich-cau`) & Nội dung Độc bản (`/quy-tac-chuyen-am`)
* **Bóc tách câu:** Không cần login, có sẵn **4 câu bấm thử nhanh** ngay trên màn hình để người dùng thấy kết quả trong 1 giây (zero effort).
* **Quy tắc chuyển âm Hán Việt → Pinyin:** Tự thống kê thực nghiệm trên **876 chữ**, gắn nhãn màu độ chính xác (`≥ 95%`, `85–94%`, `gợi ý`). Đây là dạng tài nguyên có giá trị nghiên cứu gốc (Original Research) rất dễ được cộng đồng chia sẻ và trích dẫn.

#### E. Trang Bài viết Pillar (`/post/cach-nhan-biet-yeu-gi-khi-tu-hoc-tieng-trung`)
* **JSON-LD:** `Article` (`headline`, `description`, `datePublished`) + `BreadcrumbList`.
* **Cấu trúc:** Đưa ra **khung tư duy độc quyền** (*Mô hình 5 trụ kỹ năng*) → cuối bài dẫn trực tiếp về công cụ `/chuan-doan` (phễu chuyển đổi bài đọc → người dùng thực).

---

## 3. Chiến lược Vận hành, Sản phẩm & Chuyển đổi (Operations & Growth)

### 3.1. Zero-Friction Entry & Xử lý In-App Browser (Cực kỳ đáng học)
* **Học ngay chưa cần tài khoản:** Lưu toàn bộ tiến độ bài đầu tiên, bài chẩn đoán, và 45 phút học thử ngay trên trình duyệt khách.
* **Cơ chế Handoff vượt rào Google OAuth trong TikTok / Facebook / Zalo:**
  1. Phát hiện người dùng đang mở web bên trong in-app browser (nơi Google chặn OAuth).
  2. Đóng gói tiến độ ẩn danh gửi lên server kèm **mã dùng 1 lần** (không chứa tên/email/IP, hết hạn sau **1 giờ**).
  3. Sinh link chuyển tiếp để người dùng mở sang Chrome/Safari → nạp lại toàn bộ tiến độ và xóa ngay bản ghi trên server sau khi mở.

### 3.2. First-Party Telemetry & Vòng lặp Cải thiện Nội dung (Editorial Loop)
Thay vì chỉ đếm pageview, hệ thống thu thập dữ liệu sư phạm thực chiến:
* Ghi lại **lỗi gõ sai ở lần đầu tiên** (giới hạn 30 ký tự) + phân loại lỗi (sai thanh điệu, nhầm chữ) + thời gian phản hồi.
* Cho phép người dùng tự viết **mẹo nhớ cá nhân** → quản trị viên đọc ẩn danh các mẹo này để biết từ nào người Việt khó nhớ nhất và biên tập lại bài giảng chuẩn hơn.
* Nút **"Báo lỗi"** ngay tại từng câu hỏi tự động đính kèm ngữ cảnh câu hỏi đó.

### 3.3. Mô hình Định giá & Tâm lý Thanh toán tại Việt Nam (`/bang-gia`)
* **Trial theo "Phút học chủ động" (200 phút đầu dùng đủ tính năng):**
  * Chỉ trừ phút khi đang học bài mới / nghe giảng / luyện hội thoại.
  * **Ôn tập SRS, tra từ, làm đề không trừ phút.**
  * Nếu mua gói khi chưa dùng hết 200 phút → **bảo lưu số phút dư** để dùng tiếp sau khi hết gói.
  * *Lợi ích tâm lý:* Loại bỏ cảm giác "đăng ký trial 7 ngày nhưng bận quá chưa kịp học đã hết hạn".
* **Chống rủi ro niềm tin khi mua:**
  * Công khai bảng giá không cần đăng nhập (`149k/tháng`, `379k/quý -15%`, `1.430k/năm -20%`).
  * Thanh toán **VietQR tự kích hoạt trong vài giây** và nhấn mạnh **"Không tự gia hạn"**.
* **Tính năng giữ chân & upsell cho phụ huynh/người tự học:** Gửi báo cáo học tập định kỳ qua email (ngày/tuần/tháng) + xuất PDF.

---

## 4. Bảng Ánh xạ Áp dụng cho `GrammarPro.io.vn`

| Điểm mạnh của `toituhoctiengtrung.com` | Cách chuyển hóa sang `GrammarPro.io.vn` (100% thương hiệu riêng) |
| :--- | :--- |
| `robots.txt` + `sitemap.xml` (6.216 URL) | Sửa 404 ngay, sinh `sitemap.xml` động cho **1.100+ URL** (`/ngu-phap`, `/tu-vung-toeic`, `/de-thi-toeic`, `/cong-cu`) |
| 35 trang chủ đề + 21 trang ngữ pháp SSG | Bung **53 bài ngữ pháp chuẩn hóa** thành 53 trang SSG có công thức, sơ đồ trực quan, **2–3 câu mini-quiz tương tác ngay trên trang SEO** |
| 4.313 trang `/tu` + `DefinedTerm` JSON-LD | Bung **1.000 từ vựng TOEIC FSRS** thành 1.000 trang ISR có IPA, audio, ngữ cảnh, họ từ, câu ví dụ & nút lưu vào FSRS |
| `/cong-cu/phan-tich-cau` miễn phí | Bung **Sentence X-Ray** sẵn có thành công cụ bóc tách câu tiếng Anh miễn phí không cần login |
| `/quy-tac-chuyen-am` (thống kê 876 chữ) | Tạo trang **Top 15 Bẫy Ngữ pháp Người Việt hay sai nhất** dựa trên dữ liệu thực nghiệm `Error DNA` của GrammarPro |
| `/lich-thi-hsk` + Review thi thật | Tạo trang **Lịch thi TOEIC & Review Đề thi theo tháng** |
| In-App Browser 1-hour Handoff Token | Triển khai bảng `ephemeral_progress_handoffs` + banner 1 chạm cho traffic TikTok/Facebook/Zalo |
| 200 phút học chủ động + Email Report | A/B test trial theo phút/bài chủ động trong `paywall-ab-engine.js` + Weekly Email Digest từ `Mastery Radar` & `Error DNA` |
