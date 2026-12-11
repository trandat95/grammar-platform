# 📬 ACTION PROPOSALS — HỘP THƯ ĐỀ XUẤT CHO CHỦ SỞ HỮU

> Những việc có tác động SEO & doanh thu lớn nhưng **Agent không tự làm được** (cần tài khoản cá nhân, thao tác hạ tầng ngoài hoặc tương tác cộng đồng thật).

---

## 🔴 Ưu tiên Cao (Làm ngay tuần này — ~10 phút)

- [x] **PROP-001 · Bật Redirect `www.grammarpro.io.vn` → `grammarpro.io.vn` (308)**
  - **Lý do:** Hiện `https://www.grammarpro.io.vn/` không phản hồi; nếu người dùng hoặc bài báo dẫn link có `www.`, link sẽ bị lỗi thay vì truyền sức mạnh SEO về domain chính.
  - **Cách làm:** Vercel Dashboard → Project `grammar-platform` → Domains → Add `www.grammarpro.io.vn` → chọn *Redirect to `grammarpro.io.vn`* + thêm CNAME tại nhà cung cấp tên miền.

- [ ] **PROP-002 · Import site sang Bing Webmaster Tools (phủ ChatGPT Search & Cốc Cốc)**
  - **Lý do:** ChatGPT Search, Copilot và Cốc Cốc lấy chỉ mục từ Bing. Import từ Google Search Console chỉ mất 30 giây.
  - **Cách làm:** Mở `https://www.bing.com/webmasters` → chọn *Import from Google Search Console* → sau đó chạy `node scripts/ping-indexnow.mjs`.

- [x] **PROP-003 · Gửi link Fanpage Facebook / TikTok / YouTube để gắn `sameAs` vào Organization JSON-LD**
  - **Lý do:** Giúp Google nhận diện GrammarPro là thực thể thương hiệu thật (E-E-A-T), tăng độ uy tín cho toàn bộ 301 URL.
  - **Đã hoàn tất:** Gắn 3 link chuẩn hóa (`facebook.com/Grammarprovn`, `tiktok.com/@grammarpro7`, `youtube.com/@grammarprovn`) vào `Organization` JSON-LD (Trang chủ, `/ve-chung-toi`, `/lien-he`) và liên kết `rel="me"` tại `/lien-he`.

## 🟠 Ưu tiên Trung bình (Trong 2–4 tuần tới)

- [ ] **PROP-004 · Chia sẻ tự nhiên 2 tài nguyên "độc bản" lên hội nhóm tự học tiếng Anh / TOEIC**
  - **Gợi ý:** Đăng chia sẻ hữu ích (không quảng cáo lộ liễu) kèm link `/cong-cu/phan-tich-cau` (Bóc tách câu miễn phí) và `/top-loi-ngu-phap-nguoi-viet` (Top 15 Bẫy Ngữ pháp) để lấy những backlink & social signal đầu tiên.

- [ ] **PROP-005 · Kết nối Google Search Console API (Read-Only Service Account)**
  - **Lý do:** Khi có quyền đọc GSC API, SEO Agent sẽ tự động lấy số liệu **Impressions / Clicks / CTR / Vị trí trung bình** từng từ khóa mỗi tuần để tối ưu Title & nội dung chính xác bằng dữ liệu thật.
