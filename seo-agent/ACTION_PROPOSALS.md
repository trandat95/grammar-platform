# 📬 ACTION PROPOSALS — HỘP THƯ ĐỀ XUẤT CHO CHỦ SỞ HỮU

> Những việc có tác động SEO & doanh thu lớn nhưng **Agent không tự làm được** (cần tài khoản cá nhân, thao tác hạ tầng ngoài hoặc tương tác cộng đồng thật).

---

## 🔴 Ưu tiên Cao Nhất Ngay Sau Khi Deploy Bản Phẫu Thuật SEO + GEO v3.0 (~5 phút thao tác tay)

- [x] **PROP-001 · Bật Redirect `www.grammarpro.io.vn` → `grammarpro.io.vn` (308)**
  - **Đã hoàn tất & xác minh live (07/12 & 13/12):** `https://www.grammarpro.io.vn/` trả chuẩn `HTTP 308 → https://grammarpro.io.vn/`.

- [x] **PROP-003 · Gắn `sameAs` Fanpage Facebook / TikTok / YouTube vào Organization JSON-LD**
  - **Đã hoàn tất:** Gắn 3 link chuẩn hóa (`facebook.com/Grammarprovn`, `tiktok.com/@grammarpro7`, `youtube.com/@grammarprovn`) vào `Organization` JSON-LD (Trang chủ, `/ve-chung-toi`, `/lien-he`) và liên kết `rel="me"` tại `/lien-he`.

- [x] **PROP-005 · Kết nối Google Search Console API (`sc-domain:grammarpro.io.vn`)**
  - **Đã hoàn tất & nâng cấp (`28/12/2026`):** `gsc-optimizer.js` đã tự động đọc Domain Property `sc-domain:grammarpro.io.vn` và nối trực tiếp `velocity7d` vào cầu dao ngắt mạch `evaluateCircuitBreaker()`.

- [ ] **PROP-006 · Nộp lại `https://grammarpro.io.vn/sitemap.xml` (`265` URL tinh nhuệ) & Request Indexing 5 URL Mũi Nhọn trên GSC (2 phút)**
  - **Lý do:** Báo ngay cho Googlebot thu hồi tập `540` URL cũ và ưu tiên lập chỉ mục lại các trang trụ cột đã giảm >60% HTML & có hộp trích dẫn 45–65 từ.
  - **Cách làm:** Mở Google Search Console (`grammarpro.io.vn`) → mục **Sitemaps** → Submit lại `sitemap.xml` → dùng ô **URL Inspection → Request Indexing** cho đúng 5 URL sau:
    1. `https://grammarpro.io.vn/thong-ke-de-thi-tieng-anh-thpt`
    2. `https://grammarpro.io.vn/thong-ke-de-thi-toeic`
    3. `https://grammarpro.io.vn/thong-ke-nghe-tieng-anh-toeic`
    4. `https://grammarpro.io.vn/ngu-phap`
    5. `https://grammarpro.io.vn/de-thi-thpt`

- [ ] **PROP-002 · Import 1-Click từ GSC sang Bing Webmaster Tools để mở khóa ChatGPT Search, Copilot & Cốc Cốc (60 giây)**
  - **Lý do:** ChatGPT Search (`OAI-SearchBot` + Bing Index), Microsoft Copilot và Cốc Cốc lấy chỉ mục xương sống từ Bing. Site đã sẵn sàng IndexNow (`HTTP 200/202`) + `/llms-full.txt` + 3 trang Dataset `< 88 KB`, chỉ còn chờ xác thực chủ sở hữu trên Bing Webmaster Tools.
  - **Cách làm:** Mở `https://www.bing.com/webmasters` → đăng nhập → bấm **Import from Google Search Console** → chọn `grammarpro.io.vn` (tự động nhận `sitemap.xml` trong 60 giây).

## 🟠 Ưu tiên Cao Trong 7 Ngày Tới (Tạo Tín Hiệu Đồng Xuất Hiện Thương Hiệu Cho GEO & Off-Page)

- [ ] **PROP-007 · Xuất bản Kho Dữ Liệu Mở (Open Benchmark Repo) trên GitHub công khai gắn nguồn `grammarpro.io.vn` (10 phút)**
  - **Lý do:** Các mô hình LLM và công cụ tìm kiếm AI (Perplexity, ChatGPT, Claude, Gemini) đánh giá độ tin cậy thực thể cực cao khi dữ liệu thống kê độc bản xuất hiện đồng thời (Entity Co-occurrence) trên GitHub + Web chính thức.
  - **Cách làm:** Tạo 1 public repo gọn (ví dụ `vietnam-english-exam-benchmarks`) chứa 3 bản tóm tắt Markdown + file JSON mở (`public_thpt_benchmark.json`, `public_toeic_benchmark.json`, `public_dictation_benchmark.json`) kèm trích dẫn chuẩn về 3 trang `/thong-ke-*` trên `https://grammarpro.io.vn`.

- [ ] **PROP-004 · Chia sẻ tự nhiên 3 biểu đồ / phát hiện thực nghiệm lên Group Học Sinh 2k8–2k9 & Cộng Đồng Tự Học TOEIC**
  - **Gợi ý:** Đăng bài chia sẻ giá trị thật (không spam quảng cáo) như *"Phân tích 3.240 câu đề thi thử THPT cấu trúc mới 2027 của các Sở GD: 6 chuyên đề ngữ pháp chiếm hơn 70% số câu ăn điểm"* hoặc *"Thống kê 1.620 bài nghe TOEIC: vì sao giọng Anh-Úc làm mất điểm Part 2 nhiều nhất?"* kèm link tham khảo `/thong-ke-de-thi-tieng-anh-thpt`, `/thong-ke-nghe-tieng-anh-toeic` và `/cong-cu/phan-tich-cau`.

- [ ] **PROP-008 · (Tùy chọn) Gắn 1 khóa `GEMINI_GROUNDING_API_KEY` (Paid Tier-1) nếu muốn bật Native Gemini `google_search` Tool 100%**
  - **Lý do:** Hiện 17 khóa AI Studio Free-Tier bị Google giới hạn `HTTP 429` riêng trên công cụ `google_search` (nên Radar đang chạy mượt ở Chế độ B: *Live GSC `sc-domain` + Google News VN RSS + `gemini-3.5-flash-lite`*). Nếu sau này gắn 1 khóa Paid Tier-1 vào biến môi trường `GEMINI_GROUNDING_API_KEY`, Radar sẽ tự động nâng lên Chế độ A (*Native Google Search Grounding*) với chi phí chỉ vài xu/tháng (chạy 1 lần Chủ Nhật hàng tuần).
