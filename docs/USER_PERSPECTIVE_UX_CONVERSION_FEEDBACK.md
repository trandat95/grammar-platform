# 🧭 BÁO CÁO TRẢI NGHIỆM NGƯỜI DÙNG ĐỘC LẬP (FIRST-TIME USER AUDIT & CONVERSION DEEP-DIVE)

> **Sản phẩm:** `grammarpro.io.vn` (GrammarPro Platform)  
> **Góc nhìn đánh giá:** Người dùng độc lập lần đầu biết đến trang web, chưa có kiến thức nền về sản phẩm, đang tìm nơi tự học tiếng Anh / ôn TOEIC và cân nhắc mua gói VIP.  
> **Ngày ghi nhận:** 03/12/2026  
> **Mục tiêu tài liệu:** Lưu lại toàn bộ cảm nhận thực tế, điểm gãy tâm lý (friction & trust drop), mâu thuẫn giao diện/thông điệp tìm thấy trực tiếp trong mã nguồn đang chạy trên production, kèm **kịch bản test hiệu ứng người dùng (User Testing & A/B Hypotheses)** để đo lường trước và sau khi tối ưu.

---

## 📊 1. TỔNG QUAN NHANH: CHỈ SỐ CẢM XÚC & KHẢ NĂNG CHUYỂN ĐỔI HIỆN TẠI

| Tiêu chí (Thang 10) | Điểm hiện tại | Nhận định ngắn gọn từ góc nhìn người lạ |
| :--- | :---: | :--- |
| **Ấn tượng thị giác lần đầu** | **8.0 / 10** | Sạch, hiện đại, có mascot Cú Tri Thức, cảm giác giống app học bài bản. |
| **Độ rõ ràng giá trị (5 giây đầu)** | **5.5 / 10** | Mở thẳng vào Dashboard `0/53`, chưa có 1 câu định vị rõ web dạy gì & dành cho ai. |
| **Trải nghiệm vào học thử ngay** | **7.5 / 10** | Không ép đăng nhập mới cho học; có Test 15 phút & Từ điển 1 chạm rất ghi điểm. |
| **Độ nhất quán & trung thực dữ liệu** | **4.0 / 10** | Lộ số liệu giả (`142 câu`, `625 điểm` ở TOEIC Hub; `33%` khi chưa học bài nào) & lệch giá/quota giữa các trang. |
| **Độ mượt & niềm tin lúc mua VIP** | **3.5 / 10** | Hứa đăng nhập Google 1 chạm nhưng modal trang chủ thiếu nút Google; thiếu hỗ trợ ngay màn hình QR; nhiều chữ kỹ thuật IT. |

**Kết luận tổng thể của 1 người dùng mới hôm nay:**
- **Ở lại học thử 5–10 phút:** **Khả năng cao (~70%)** vì giao diện đẹp, bấm học ngay không bị chặn cổng đăng nhập.
- **Móc ví chuyển khoản mua VIP trong phiên đầu:** **Khả năng thấp (~25–35%)** — không phải vì học liệu kém, mà vì **đứt gãy niềm tin (Trust Drop)** ở đúng những giây cuối trước khi quét QR.

---

## 🗺️ 2. HÀNH TRÌNH CẢM XÚC QUA 5 CHẶNG (EMOTIONAL JOURNEY MAP)

### Chặng 1: Giây thứ 0–15 — Vừa mở `grammarpro.io.vn`
- **Người dùng thấy gì:**
  - Header 6 mục (*Tổng quan, Học tập, Luyện tập, TOEIC AI, Thành tích, Gói VIP*) + ô tra từ + nút Từ điển 1 chạm + trạng thái đồng bộ + Tài khoản (`AppShell2026.jsx`).
  - Hero chào *"Chào bạn!"*, badge `Cấp 1`, `0 / 100 XP`, lịch `7 ngày`, nút `Nâng cấp VIP`.
  - 4 thẻ hành động lớn: **Học tiếp**, **Test 15 phút (Đo trình độ ngữ pháp)**, **TOEIC 2026 (20 Đề & 24 Dạng bài)**, **1,000 Từ TOEIC (Flashcard 3D · FSRS-4.5)**.
  - 4 thẻ KPI: `Bài học 0/53 (Khởi động • 33%)`, `Câu đúng 0`, `Kinh nghiệm 0 XP`, `Sổ câu sai 0`.
- **Người dùng nghĩ gì / cảm thấy gì:**
  - 👍 *"Ồ, web này nhìn xịn, không giống mấy web ngữ pháp toàn chữ cũ kỹ. Mà không bắt đăng nhập đã cho bấm học luôn!"*
  - 😕 *"Khoan, web này chuyên Ngữ pháp hay chuyên TOEIC? Ai làm web này? Miễn phí hay trả phí?"*
  - 🤨 *"Ủa tôi chưa học chữ nào (`0/53`) mà sao thanh tiến độ lại báo **Khởi động • 33%**? Bị lỗi à?"* (`pages/index.js#L6157`)
  - 😵‍💫 *"Mấy chữ `FSRS-4.5`, `Spaced Repetition`, `Radar 12 Chuyên đề` nghĩa là gì vậy?"*

---

### Chặng 2: Phút thứ 1–5 — Bắt đầu học thử Ngữ pháp & Làm bài tập
- **Người dùng thấy gì:**
  - Vào `Học tập` (`study`) thấy mục lục 12 chuyên đề chia 3 chặng (*Nền tảng 1–4*, *Trung cấp 5–8*, *Nâng cao 9–12*).
  - Bấm vào bài học có lý thuyết, ví dụ, từ điển 1 chạm.
  - Làm đến câu thứ 5 của bài tập thì bị khóa (chỉ mở `FREE_QUESTIONS_PER_EXERCISE = 4` câu/bài).
- **Người dùng nghĩ gì / cảm thấy gì:**
  - 👍 *"Lý thuyết trình bày rõ ràng, bấm tra từ trực tiếp rất tiện."*
  - 😕 *"Đang làm hăng mới tới câu 4 đã bị chặn. Mà lạ nha: dòng trên ghi được làm thử **4 câu đầu tiên mỗi bài tập** (`pages/index.js#L7322`), sao nút nâng cấp ngay bên cạnh lại ghi **Không còn bị giới hạn 10 câu mỗi chương** (`pages/index.js#L7328`)? Rốt cuộc là 4 câu hay 10 câu?"*
  - Tương tự ở phần Quiz: chỗ ghi **2 lượt Quiz/ngày** (`pages/index.js#L2503`), chỗ ghi **3/3 lượt Trộn Đề miễn phí** (`pages/index.js#L2529`).

---

### Chặng 3: Phút thứ 5–10 — Tò mò bấm sang `TOEIC AI` (`/toeic`)
- **Người dùng thấy gì:**
  - Chuyển sang `/toeic` bằng tải lại toàn trang (`window.location.href = '/toeic'`), hơi khựng 1 nhịp.
  - Màn hình TOEIC Hub hiện thống kê cá nhân: **Điểm dự đoán `625`**, **Đã làm `142` câu**, **Độ chính xác `78.5%`**, **Nghe chép `18` đoạn** (`pages/toeic/index.jsx#L24-L62`).
- **Người dùng nghĩ gì / cảm thấy gì:**
  - 🚨 **Cú sốc niềm tin (P0):** *"Ơ khoan?! Tôi mới vào web lần đầu, chưa làm một câu TOEIC nào mà sao nó bảo tôi đã làm **142 câu**, đúng **78.5%**, ước lượng **625 điểm**?! Web này bịp số liệu ảo hay đang bị lẫn tài khoản của ai khác vậy?!"*
  - **Hiệu ứng tâm lý:** Một khi người dùng phát hiện **1 chỗ có số liệu giả**, họ lập tức nghi ngờ **toàn bộ các tính năng AI khác** (AI Coach, dự đoán điểm, chẩn đoán lỗ hổng) cũng là "đồ giả".

---

### Chặng 4: Phút thứ 10–15 — Xem bảng giá & Tìm hiểu gói VIP
- **Người dùng thấy gì (so sánh 3 nơi hiển thị giá/quyền lợi):**
  1. **Trang công khai `/bang-gia`** (`pages/bang-gia.js`):
     - Khẩu hiệu cực hấp dẫn: **"200 phút đầu dùng đủ VIP · 0đ · Không cần trả trước"**.
     - Bảng giá: **99.000đ/tháng · 249.000đ/3 tháng · 699.000đ/năm · 1.990.000đ/trọn đời**.
  2. **Paywall bên TOEIC Hub** (`components/toeic/premium/ToeicSmartPaywallModal.jsx#L28-L61`):
     - Bảng giá hardcode: **29.000đ/tháng · 49.000đ/3 tháng · 79.000đ/năm · 109.000đ/trọn đời**.
  3. **Trang `Gói VIP` trong app** (`components/monetization/MonetizationHub.jsx`):
     - Lấy giá động từ DB, **không hề nhắc tới 200 phút dùng thử VIP**.
     - Thẻ so sánh ghi Free bị khóa ở **4 câu/bài** (`#L771`), bảng so sánh ngay bên dưới lại ghi **10 câu/bài** (`#L11`).
     - Hiện dòng text template cho khách chưa học gì: *"Bạn đã hoàn thành **0 câu hỏi** thực hành và duy trì chuỗi **1 ngày** học tập. Đạt **0%** bản đồ 12 chuyên đề..."* (`lib/monetization/behavioral-engine.js#L152-L156`).
     - Hiện nhiều thuật ngữ lập trình: **`(Idempotent)`**, **`SePay VA`**, **`idempotency_key`**, **`Webhook`**, **`API Key`** (`MonetizationHub.jsx#L1032-L1098`).
- **Người dùng nghĩ gì / cảm thấy gì:**
  - 🚨 **Nghi ngờ vì lệch giá tới 18 lần** (1.990.000đ vs 109.000đ cho gói Trọn đời!):
    - Nếu người dùng từ Google vào `/bang-gia` (699k–1.990k) → thấy hơi đắt cho 1 web chưa có tiếng → bỏ đi luôn mà không biết giá trong app có thể rẻ hơn nhiều.
    - Nếu người dùng thấy cả 2 mức giá → nghĩ web làm ẩu hoặc chưa hoàn thiện.
  - 😐 Đọc mấy chữ `Idempotent`, `Webhook`, `API Key`, `VA` → thấy lạnh lẽo, khó hiểu, thiếu cảm giác thân thiện của một sản phẩm giáo dục.

---

### Chặng 5: Giây quyết định — Bấm mua VIP & Quét mã VietQR
- **Người dùng thấy gì:**
  1. Bấm **"Mở khóa & Xem VietQR"** → Modal hiện: *"Bước 1/2 (1 chạm): Xác thực nhanh bằng **Google** hoặc Email..."* (`MonetizationHub.jsx#L1211`).
  2. Bấm **"Xác thực 1 chạm & Mở mã VietQR →"** → Mở modal đăng ký của `pages/index.js` (`#L3768-L3930`) → **KHÔNG CÓ NÚT GOOGLE**, phải tự gõ Họ tên + Email + Mật khẩu + Xác nhận mật khẩu.
  3. Sau khi đăng ký xong và mở được mã VietQR (`MonetizationHub.jsx#L1240-L1388`):
     - Có mã QR, số tài khoản, nút Copy từng trường, tự kiểm tra mỗi 3 giây.
     - **KHÔNG có thông tin liên hệ hỗ trợ (Zalo / Hotline / Email / Fanpage)** ngay trong màn hình chuyển khoản.
     - Footer trang chủ (`AppShell2026.jsx#L649-L679`) cũng **không link tới** `/ve-chung-toi`, `/lien-he`, `/dieu-khoan`, `/bao-mat` (dù các trang này đã được làm sẵn rất chỉn chu!).
     - **KHÔNG có Social Proof** (đánh giá học viên thật, số lượng người đang học, ảnh/video xem trước tính năng VIP).
- **Người dùng nghĩ gì / cảm thấy gì:**
  - 😤 **Mất đà ở bước Auth:** *"Ủa hứa 1 chạm Google mà mở ra bắt điền 4 dòng + xác nhận email? Thôi lười quá để sau..."*
  - 😰 **Sợ rủi ro trước lúc quét QR:** *"Chuyển tiền xong mà web không tự lên VIP thì biết nhắn cho ai? Không thấy số Zalo, không thấy Fanpage, không thấy ai review... Thôi chưa dám chuyển!"*

---

## 👥 3. PHÂN TÍCH HIỆU ỨNG TRÊN 3 CHÂN DUNG NGƯỜI DÙNG KHÁC NHAU (PERSONAS)

| Chân dung | Mục tiêu khi vào web | Điểm họ thích nhất | Điểm làm họ rời đi nhanh nhất |
| :--- | :--- | :--- | :--- |
| **1. Sinh viên mất gốc tiếng Anh** | Muốn học lại ngữ pháp từ đầu, dễ hiểu, miễn phí càng nhiều càng tốt | Mascot dễ thương, chia 3 chặng Nền tảng/Trung cấp/Nâng cao, Từ điển 1 chạm | Ngợp vì 6 menu + thuật ngữ `FSRS-4.5 / Root Cause`; gặp khóa sau 4 câu quá sớm trước khi kịp thấy "mình tiến bộ" |
| **2. Người đi làm ôn TOEIC cấp tốc (650+)** | Cần luyện đề sát thực tế, tiết kiệm thời gian, sẵn sàng trả tiền nếu đáng | 20 đề TOEIC New Format, Split Reader, Dictation, VietQR tự kích hoạt không tự gia hạn | Sốc vì số liệu giả (`142 câu / 625 điểm`) ở `/toeic`; thiếu nút Google 1 chạm; không thấy Zalo hỗ trợ ngay màn hình QR |
| **3. Khách từ Google Search (`/bang-gia`, blog)** | Đang so sánh giá và độ uy tín trước khi dùng thử | Bài viết `/bang-gia` có cam kết *"200 phút đầu dùng đủ VIP · 0đ"* rất thuyết phục | Bấm vào app không thấy đồng hồ/quyền lợi 200 phút đâu + lệch giá giữa `/bang-gia` và trong app → cảm giác bị "treo đầu dê bán thịt chó" |

---

## 📋 4. DANH SÁCH 10 ĐIỂM CẦN KHẮC PHỤC (XẾP THEO MỨC ĐỘ ẢNH HƯỞNG TỚI CHUYỂN ĐỔI)

### 🔴 P0 — Lỗi phá niềm tin / Gãy luồng mua hàng trực tiếp (Sửa ngay)
1. **Thêm nút Đăng nhập Google vào Auth Modal trang chủ** (`pages/index.js#L3768-L3930`) hoặc dùng chung `UnifiedAuthModal.jsx` để khớp 100% lời hứa *"Xác thực 1 chạm bằng Google"*.
2. **Xóa toàn bộ số liệu giả hardcode cho khách mới ở TOEIC Hub** (`pages/toeic/index.jsx#L24-L62`): thay `625 / 142 / 78.5% / 18` bằng trạng thái `Chưa có dữ liệu — Làm bài test 15 phút để ước lượng điểm` khi `completedCount === 0`.
3. **Đồng bộ 1 nguồn giá & chính sách duy nhất (Single Source of Truth)** giữa:
   - `pages/bang-gia.js` (hiện ghi `99k/249k/699k/1.990k` + `200 phút đầu`)
   - `components/toeic/premium/ToeicSmartPaywallModal.jsx` (hiện hardcode `29k/49k/79k/109k`)
   - `components/monetization/MonetizationHub.jsx` (lấy từ Supabase `subscription_plans`)
   - Thống nhất `4 câu/bài` hay `10 câu/chương`, `2 lượt Quiz` hay `3 lượt`.
4. **Thêm hộp "Hỗ trợ kích hoạt & Cam kết" ngay dưới mã VietQR** (`MonetizationHub.jsx#L1350`): hiển thị rõ Email `support@grammarpro.io.vn` + Zalo/Facebook chính thức + cam kết hỗ trợ đối soát trong X phút nếu chuyển nhầm nội dung.

### 🟡 P1 — Tăng niềm tin & giảm rào cản cho người mới (Nên sửa ngay sau P0)
5. **Dịch toàn bộ thuật ngữ IT sang ngôn ngữ người học** trên trang VIP (`MonetizationHub.jsx`): bỏ `(Idempotent)`, `SePay VA`, `idempotency_key`, `Webhook`, `API Key`.
6. **Gắn link các trang uy tín vào Footer của App** (`AppShell2026.jsx#L649-L679`): thêm link tới `/ve-chung-toi`, `/lien-he`, `/bang-gia`, `/dieu-khoan`, `/bao-mat`.
7. **Sửa trạng thái rỗng (Empty State) cho Khách chưa học gì (`isGuest` / `totalAnswered === 0`):**
   - Trang chủ (`pages/index.js#L6157`): không hiển thị `Khởi động • 33%` khi `completedLessonsCount === 0` (để `0% • Bắt đầu bài đầu tiên`).
   - Trang VIP (`behavioral-engine.js#L152`): không in *"Bạn đã hoàn thành 0 câu hỏi và duy trì chuỗi 1 ngày"* — đổi sang câu chào dành riêng cho người mới.
8. **Thêm 1 dải định vị ngắn gọn cho Khách lần đầu (`isGuest`)** ở đầu trang chủ:
   - 1 dòng rõ ràng: *"Nền tảng tự học Ngữ pháp & Luyện thi TOEIC chuẩn lộ trình — Học thử miễn phí, không cần đăng ký."*
   - Kèm nút chọn nhanh mục tiêu: *"Tôi muốn học lại Ngữ pháp từ gốc"* vs *"Tôi muốn luyện thi TOEIC"*.

### 🟢 P2 — Tối ưu chiều sâu chuyển đổi (Giai đoạn tiếp theo)
9. **Bổ sung Social Proof & Preview VIP thật** trên trang VIP: ảnh chụp màn hình thật (before/after) của lời giải 5 bước, Sentence X-Ray, báo cáo điểm yếu + trích dẫn phản hồi thật của học viên.
10. **Kiểm tra 2 mã giảm giá gợi ý `WELCOME15` và `STUDENT20`** (`MonetizationHub.jsx#L1186`): đảm bảo cả 2 mã đều đang `active` trong DB để khách thử nhập vào là được giảm thật (tạo cảm giác "hời" rất mạnh).

---

## 🧪 5. KẾ HOẠCH DEEP-DIVE & TEST HIỆU ỨNG NGƯỜI DÙNG THỰC TẾ

Để kiểm chứng xem các thay đổi trên có **thực sự làm tăng tỷ lệ ở lại học và mua VIP** hay không, bạn có thể chạy kết hợp 2 phương pháp sau:

### A. Kịch bản "5-User Guerrilla Test" (Test trực tiếp với 3–5 người lạ, chỉ tốn 15 phút/người)
Nhờ 3–5 người bạn/sinh viên **chưa từng xem web này**, quay màn hình (hoặc ngồi cạnh) và yêu cầu họ **nói thành tiếng mọi suy nghĩ (Think-Aloud Protocol)** khi làm 4 nhiệm vụ sau (tuyệt đối không gợi ý):
1. **Nhiệm vụ 1 (30 giây đầu):** *"Mở `grammarpro.io.vn`, chưa bấm gì cả — bạn hiểu trang này làm gì, dành cho ai, miễn phí hay mất tiền?"*
2. **Nhiệm vụ 2 (Học thử):** *"Giả sử bạn muốn học lại tiếng Anh từ đầu, bạn sẽ bấm vào đâu trước?"* → Quan sát xem họ có bị rối giữa 4 thẻ / 6 menu không.
3. **Nhiệm vụ 3 (Khám phá TOEIC):** *"Bấm sang mục TOEIC AI xem thử có gì."* → Quan sát phản ứng khi thấy điểm số/thống kê.
4. **Nhiệm vụ 4 (Giả lập mua VIP):** *"Giả sử bạn thích web này và muốn mua gói VIP 1 năm, hãy thử đi tới bước thanh toán (không cần chuyển tiền thật). Có chỗ nào làm bạn ngập ngừng không?"* → Ghi lại chính xác giây họ khựng lại.

### B. 5 Chỉ số Telemetry cần đo trước & sau khi sửa (dùng hệ thống event có sẵn)
Hệ thống đã có sẵn `learning_event_logs` và `CHECKOUT_STARTED` / `CHECKOUT_ABANDONED` / `PRICING_VIEWED`. Hãy theo dõi phễu 5 bước sau trong 7 ngày trước và 7 ngày sau khi sửa P0+P1:

| Bước phễu | Event / Chỉ số đo | Mục tiêu kỳ vọng sau khi sửa |
| :--- | :--- | :--- |
| **1. Activation** | % khách mới hoàn thành ít nhất 1 bài tập hoặc bắt đầu Test 15 phút trong phiên đầu | Tăng nhờ bỏ cảm giác ngợp & có định vị rõ cho người mới |
| **2. Pricing Interest** | % người dùng mở trang `Gói VIP` (`PRICING_VIEWED`) | Ổn định hoặc tăng khi thông điệp Free/VIP nhất quán |
| **3. Auth Completion** | % khách bấm *"Mở khóa & Xem VietQR"* → hoàn tất đăng nhập/đăng ký | **Tăng mạnh (kỳ vọng +40–80%)** ngay khi thêm nút Google 1 chạm |
| **4. QR Generation** | % người mở modal thanh toán → bấm *"Tạo mã VietQR"* | Tăng khi bỏ thuật ngữ IT & đồng bộ giá |
| **5. Paid Conversion** | % người đã mở mã VietQR → hoàn tất chuyển khoản thành công | **Tăng rõ rệt** khi có thông tin hỗ trợ Zalo/Email + cam kết ngay dưới mã QR |

---

---

## 🔬 6. DEEP-DIVE CHUYÊN SÂU 3 CHẶNG HỌC TẬP CỐT LÕI (CẬP NHẬT 03/12/2026)

Phần này đi sâu vào cảm giác thực tế của một người dùng mới khi **thực sự bấm học, làm bài thi và trải nghiệm tính năng lõi** qua 3 chặng quan trọng nhất.

---

### 6.1. Chặng A — Test 15 phút & Lộ trình cá nhân hóa (`GrammarDiagnosticEngine`)

**Các màn hình đã soi:** `DiagnosticOnboarding.jsx` → `DiagnosticTestSession.jsx` → `DiagnosticAnalysisDashboard.jsx` → `PersonalizedRoadmapView.jsx` → `AiAdvisorDrawer.jsx`.

#### ✅ Điểm tạo hiệu ứng "WOW" (rất nên giữ và đẩy mạnh)
- **Mở miễn phí trọn vẹn 30 câu không bắt đăng nhập:** Người mới được trải nghiệm cảm giác làm bài chuyên nghiệp (đồng hồ 20 phút, phím tắt A/B/C/D, gắn cờ câu phân vân, bảng số câu gọn gàng).
- **Trả kết quả rất "đã mắt" và có chiều sâu:** Có trình độ ước tính (A1–C1), điểm `/100`, danh sách điểm yếu chí mạng, phân tích lỗ hổng gốc, xem lại toàn bộ 30 câu kèm lời giải, **Lộ trình 4 tuần** nối 1 chạm tới 53 bài học và có cả **Cố vấn AI Study Coach**.

#### ⚠️ 4 điểm ma sát & bỏ lỡ cơ hội chuyển đổi VIP
1. **Bỏ lỡ "Thời điểm vàng" để mời đăng nhập (Sunk Cost + Aha Moment):**
   - Khách vừa bỏ ra **15–20 phút** làm xong 30 câu — đây là lúc họ gắn bó với web nhất.
   - Hiện tại kết quả chỉ âm thầm lưu vào `localStorage` (`GrammarDiagnosticEngine.jsx#L177`), **không có thanh nhắc lưu kết quả vào tài khoản** (ví dụ: *"Lưu vĩnh viễn kết quả trình độ B1 & Lộ trình 4 tuần của bạn bằng 1 chạm Google"*). Nếu khách mở tab ẩn danh hoặc đổi sang điện thoại là mất trắng công sức.
2. **Bỏ lỡ "Cầu nối cảm xúc sang VIP" ngay tại Lộ trình 4 tuần:**
   - Khi khách đang hào hứng với Lộ trình 4 tuần, không có thông báo trước về giới hạn miễn phí. Khách bấm vào nhiệm vụ Tuần 1 → làm tới câu thứ 4 bị chặn paywall đột ngột → dễ bị hụt hẫng.
   - **Gợi ý:** Đặt 1 thẻ mềm ngay dưới Lộ trình: *"Lộ trình 4 tuần của bạn cần luyện ~320 câu đúng điểm yếu — Mở VIP để đi hết lộ trình không bị ngắt quãng sau câu thứ 4."*
3. **Lộ thuật ngữ kỹ thuật trên màn hình Lộ trình (`PersonalizedRoadmapView.jsx#L94-L148`):**
   - Các cụm từ như `Roadmap Version v1`, `Tự động Điều chỉnh Thích ứng (Adaptive Engine)`, `Lịch sử Phiên bản (Roadmap Versions)`, `Root Cause` nghe như công cụ cho lập trình viên hơn là gia sư tiếng Anh.
   - **Gợi ý đổi lời:** *"Cập nhật lại lộ trình theo điểm mới nhất"*, *"Nguyên nhân gốc khiến bạn hay sai"*.
4. **Trùng vai trò giữa 2 bài Test Chẩn đoán:**
   - Trang chủ có *"Test 15 phút — Đo trình độ ngữ pháp"* (`/?view=diagnostic`, 30 câu), sang TOEIC Hub lại có *"Kiểm Tra Trình Độ (3 Chặng)"* (`/toeic/diagnostic`, cũng 30 câu, 12–15 phút). Người mới dễ phân vân không biết nên làm bài nào trước.

---

### 6.2. Chặng B — Học 1 bài Ngữ pháp + Làm bài tập + Đọc lời giải 3 cấp độ

**Các màn hình đã soi:** `pages/index.js` (Study Mode `#L6562-L7540`) + `StructuredExplanation.jsx`.

#### ✅ Điểm tạo giá trị rõ rệt
- **Lời giải sư phạm 3 cấp độ (`Cơ bản` / `Sơ cấp` / `Nâng cao VIP`)** (`StructuredExplanation.jsx#L14-L220`) kèm **Audio nghe phát âm** và nút **Hữu ích / Báo lỗi** là một điểm nhấn chất lượng cao, khác hẳn các web chỉ hiện đáp án `A/B/C/D`.
- Lý thuyết chia mục rõ, có sơ đồ trực quan và từ điển 1 chạm.

#### ⚠️ 4 điểm làm người mới khựng lại khi học
1. **Dòng khóa hiện sai thực tế ngay cả khi khách CHƯA làm câu nào (`pages/index.js#L7463`):**
   - Vừa bấm sang tab `Bài tập` (chưa trả lời câu nào, `0/4`), kéo xuống câu 5 đã thấy dòng báo:
     > *"Đã hoàn thành 4/4 câu dùng thử — Còn X câu dành riêng cho Thành viên VIP"*
   - Khách đọc sẽ thấy vô lý/máy móc (*"Mình đã làm câu nào đâu mà bảo hoàn thành 4/4?"*).
   - **Gợi ý:** Đổi thành *"Bản miễn phí mở sẵn 4 câu đầu — Còn X câu luyện sâu dành cho thành viên VIP"*.
2. **Tự mâu thuẫn ngay trên cùng 1 màn hình bài tập (`pages/index.js#L7322` vs `#L7328`):**
   - Bên trái ghi: *"Được phép làm thử **4 câu đầu tiên** cho MỖI bài tập"*.
   - Nút nâng cấp bên phải ghi: *"Không còn bị giới hạn **10 câu mỗi chương**"*.
3. **Lệch phạm vi giữa Lý thuyết (theo Bài) và Bài tập (theo cả Chương):**
   - Người mới vừa học xong *Bài 1.1: Thì hiện tại đơn* rồi bấm sang tab `Bài tập` thì thấy toàn bộ bài tập của **cả Chương 1** (gồm nhiều thì khác nhau). Người mất gốc rất dễ bị khớp: *"Mình mới học 1 bài mà sao bài tập hỏi toàn thứ chưa học?"*
4. **Cơ hội tăng tỷ lệ mua VIP ngay tại tab `Nâng cao` của Lời giải:**
   - Khi khách làm sai và bấm tab `Nâng cao (VIP)` trong `StructuredExplanation.jsx`, đó là lúc **cơn tò mò cao nhất**. Thay vì chỉ khóa cứng, nên cho **mở miễn phí lời giải Nâng cao 2–3 câu đầu/ngày** (hoặc hiển thị 1 dòng preview mờ của *Bẫy đề thi*) để khách thực sự thấy lời giải VIP "xịn" thế nào rồi mới muốn mua.

---

### 6.3. Chặng C — TOEIC: Kho 20 Đề thi, Sentence X-Ray 2.0 & 1,000 Flashcards FSRS

**Các màn hình đã soi:** `pages/toeic/tests/index.jsx`, `pages/toeic/practice/index.jsx`, `components/toeic/SentenceXRayCard.jsx`, `pages/toeic/mistakes-srs.jsx`.

#### ✅ Vũ khí "ăn tiền" mạnh nhất toàn nền tảng (Crown Jewels)
- **Sentence X-Ray 2.0 (`SentenceXRayCard.jsx`):** Tách câu thành các khối vai trò màu sắc, có công cụ gạch loại trừ đáp án (Strike-through), công thức làm nhanh 10 giây và **Câu hỏi sinh đôi (Twin Remediation)** luyện lại ngay khi sai. Đây là tính năng **khiến người học TOEIC sẵn sàng móc ví nhất**.
- **Kho 20 Đề TOEIC New Format 2026 (`pages/toeic/tests/index.jsx`):** Chính sách mở miễn phí rõ ràng **Đề 01 & Đề 02 của Bộ 01** (`Miễn phí (Free)`), 18 đề còn lại gắn nhãn `VIP Premium` viền nét đứt — minh bạch, tạo thiện cảm tốt hơn nhiều so với kiểu khóa vụn ở câu thứ 4.
- **1,000 Từ TOEIC Flashcard 3D + FSRS-4.5 (`pages/toeic/mistakes-srs.jsx`):** Có lật thẻ 3D, chia 10 module/50 chủ đề, lọc theo band điểm và nối trực tiếp với câu làm sai.

#### ⚠️ 4 điểm ma sát cần xử lý ở Chặng C
1. **Giật theme (Dark → Light) khi nhảy từ Trang chủ sang TOEIC:**
   - Các trang TOEIC (`/toeic`, `/toeic/tests`, `/toeic/practice`, `/toeic/mistakes-srs`) đều hardcode `useState(true)` cho `isLight` thay vì đọc chung theme người dùng đang chọn ở Trang chủ, cộng thêm chuyển trang bằng `window.location.href` (reload cứng) → cảm giác như nhảy sang 1 web khác chắp vá vào.
2. **Câu mẫu cứng (`LEGACY_MISTAKE_CARDS`) trong trang Flashcards/Ôn sai (`pages/toeic/mistakes-srs.jsx#L25-L38`):**
   - Người dùng mới chưa làm câu TOEIC nào nếu bấm sang tab Ôn sai có nguy cơ thấy sẵn 1 câu mẫu `The marketing team is currently _______...` → dễ lặp lại hiệu ứng mất niềm tin kiểu *"dữ liệu giả"* giống lỗi `142 câu / 625 điểm` ở TOEIC Hub.
3. **Trang bán VIP chính (`MonetizationHub.jsx`) đang "quên" khoe 2 vũ khí mạnh nhất này:**
   - Người dùng thích nhất là **Sentence X-Ray 2.0** và **20 Đề TOEIC chia đôi màn hình**, nhưng trang `Gói VIP` chính chủ yếu nói về *"2,939 câu ngữ pháp & Radar 12 chuyên đề"*, chưa có ảnh demo thật của X-Ray hay đề thi TOEIC để chốt đơn.
4. **Thuật ngữ tiếng Anh xen dày với người mới band 350–500:**
   - Các cụm `Split-Passage Reader`, `Auto-Highlight`, `FSRS-4.5`, `540 Tracks` nên kèm giải thích siêu ngắn bằng tiếng Việt (ví dụ: *"Chia đôi màn hình đọc hiểu & tự bôi vàng câu chứa đáp án"* — hiện `pages/toeic/tests/index.jsx#L88` đã viết khá gần được như vậy, chỉ cần bỏ bớt chữ tiếng Anh dư ở thẻ từng đề).

---

## 🎯 7. BỔ SUNG HÀNH ĐỘNG ƯU TIÊN SAU DEEP-DIVE 3 CHẶNG

Ngoài 4 lỗi **P0** ở Mục 4, nên bổ sung ngay **4 nâng cấp tỷ suất chuyển đổi cao (Quick Wins)**:
1. **Thêm thanh "Lưu kết quả Test 15 phút & Lộ trình 4 tuần bằng 1 chạm Google"** ngay trên `DiagnosticAnalysisDashboard.jsx` & `PersonalizedRoadmapView.jsx` cho khách `isGuest`.
2. **Sửa dòng khóa sai sự thật** *"Đã hoàn thành 4/4 câu dùng thử"* (`pages/index.js#L7463`) thành câu trung thực khi khách chưa làm xong 4 câu.
3. **Đưa ảnh/demo thật của `Sentence X-Ray 2.0` & `20 Đề TOEIC`** lên trang `Gói VIP` (`MonetizationHub.jsx`) làm lý do chính để nâng cấp.
4. **Đồng bộ Dark/Light theme giữa Trang chủ và toàn bộ phân hệ `/toeic/*`** (đọc chung từ `localStorage`) để trải nghiệm liền mạch như 1 ứng dụng duy nhất.


---

## ✅ 8. ĐÁNH GIÁ LẠI TỪ GÓC NHÌN NGƯỜI DÙNG ĐỘC LẬP SAU PHASE 8 (BEFORE vs AFTER · 03/12/2026)

Sau khi triển khai trọn bộ **Phase 8 (`M8.1` → `M8.5`)** và build sạch `216/216` trang, đứng lại đúng vai **người dùng mới hoàn toàn** đi lại từ đầu qua đủ 5 chặng:

### 📊 Bảng Điểm Trải Nghiệm (Before vs After Phase 8)

| Tiêu chí (Thang 10) | Trước Phase 8 | Sau Phase 8 | Lý do thay đổi từ góc nhìn người dùng thật |
| :--- | :---: | :---: | :--- |
| **Ấn tượng thị giác lần đầu** | 8.0 / 10 | **8.8 / 10** | Bớt rối mắt vì ẩn KPI trống `0/53` và lịch `7 ngày` cho khách mới; Dark/Light đồng bộ 100% sang TOEIC không còn giật sáng. |
| **Độ rõ ràng giá trị (5 giây đầu)** | 5.5 / 10 | **8.8 / 10** | Hero trả lời tức thì: dạy Ngữ pháp + TOEIC, học thử không cần đăng ký, tặng 200p VIP 0đ, có 3 nút chọn mục tiêu rõ ràng. |
| **Trải nghiệm vào học thử ngay** | 7.5 / 10 | **8.5 / 10** | Đã bỏ chữ khóa sai sự thật *"Đã hoàn thành 4/4"* lúc chưa làm câu nào; tab `Nâng cao (VIP)` có preview mờ *Bẫy đề thi* gây tò mò thật. |
| **Độ nhất quán & trung thực dữ liệu** | 4.0 / 10 | **9.0 / 10** | Xóa sạch số liệu giả (`625 / 142 / 78.5% / 18`, `33%`, `LEGACY_MISTAKE_CARDS`); giá `/bang-gia`, `Gói VIP` và `TOEIC Paywall` đọc chung 1 nguồn Supabase. |
| **Độ mượt & niềm tin lúc mua VIP** | 3.5 / 10 | **8.0 / 10** | Không còn nút Google hỏng; có hộp hỗ trợ **Zalo `0901 569 147`** + **Facebook GrammarPro** ngay dưới mã VietQR và Footer; bỏ sạch chữ IT; có showcase X-Ray 2.0 & 20 Đề TOEIC. |

### 🔎 3 điểm nhỏ còn lại có thể nâng từ 8.5 lên 9.5/10 ở giai đoạn sau (khi có thời gian)
1. **Tích hợp Google OAuth thật trên Supabase:** Hiện đăng ký bằng Email đã trung thực và không lỗi, nhưng khi bật được Google Sign-In thật thì tỷ lệ hoàn tất đăng ký sau Test 15p & trước màn hình VietQR sẽ còn nhảy vọt thêm.
2. **Đánh giá thật của học viên (Social Proof thật):** Khi có những học viên VIP đầu tiên phản hồi qua Zalo/Facebook, thêm 3–5 trích dẫn kèm ảnh chụp thật (được phép) ngay trên trang `Gói VIP` sẽ chốt niềm tin cực mạnh cho gói Năm / Trọn đời.
3. **Tách bài tập theo từng Bài nhỏ trong Chặng Ngữ pháp:** Hiện tab `Bài tập` vẫn gom chung cả Chương — nếu sau này gắn filter *"Chỉ hiện bài tập của bài đang học"* thì người mất gốc sẽ thấy dễ thở hơn nữa.

---

## 📱 9. BẰNG CHỨNG KIỂM THỬ TRÌNH DUYỆT DI ĐỘNG THẬT (`390×844` · 2 VÒNG · 03/12/2026)

Để không chỉ suy luận từ mã nguồn, đã chạy trình duyệt Chromium giả lập iPhone thật (`390×844`, `isMobile: true`, `hasTouch: true`) tương tác trực tiếp trên `https://grammarpro.io.vn` (tạo tài khoản thật, gõ đáp án, chấm điểm, mở lời giải Nâng cao, bấm Test 15p, vào TOEIC X-Ray / Đề thi / Dictation / Flashcards, và thử áp mã giảm giá `WELCOME15`).

### Danh sách nguyên nhân gốc đã xác minh 100% (chuyển thành Roadmap Phase 9 `M9.1 – M9.5`):
1. **`M9.1` (P0 — Toàn bộ 213+ trang SEO Public bị cắt viền phải `24px` + Header cao `275px`):** `<main>` trong `PublicSeoLayout.jsx` đạt `width: 414px` trên màn `390px` (`overflowX = 24px`) ở cả `/bang-gia`, `/ngu-phap/*`, `/cong-cu/*`, `/lien-he`; Header 7 link rớt 3 hàng cao `275px`.
2. **`M9.2` (P0 — Chậm đồng bộ 200p VIP ngay sau Đăng ký):** Đăng ký tài khoản mới vào thẳng không cần confirm email (tốt!), nhưng `pages/index.js` set `role: "FREE"` mà chưa sync entitlement `TRIAL_200M` ngay và `ActiveTrialPill` không nghe `onAuthStateChange` → bấm ngay sang Bài tập vẫn bị khóa `4 câu` & hiện `45/45p` cho tới khi đổi URL.
3. **`M9.3` (P0 — Cục nổi `ActiveTrialPill` rộng `255px` che chữ + Lỗi cuộn Test 15p):** Cục đếm phút chiếm 65% chiều ngang màn hình, che thẳng lên Câu 1 bài tập, `? Điểm` TOEIC và giá gói VIP Tháng; bấm *"Bắt đầu"* Test 15p giữ nguyên `scrollY = 431` khiến thanh sticky che mất Câu 1 và đáp án A, B.
4. **`M9.4` (P1 — UX Thanh toán VIP & Mã `WELCOME15`):** Gợi ý khách *"Thử WELCOME15"* ngay trên gói VIP Tháng `49.000đ` nhưng bấm Áp dụng lại báo lỗi đỏ *"Áp dụng cho đơn tối thiểu 50,000đ"* (thiếu đúng 1.000đ); trang VIP hiển thị badge kỹ thuật `TRIAL_200M ACTIVE` & `Phân khúc: Active Learner` + mời *"Tạo tài khoản miễn phí"* dù user đã đăng nhập; giá gạch ngang gói Năm bị override cứng (`468,000đ` vs `1.188.000đ` ở `/bang-gia`).
5. **`M9.5` (P1/P2 — Lỗi `404` Console & Tiện ích Mobile):** `POST /rest/v1/rpc/get_leaderboard_snapshot` bắn `HTTP 404` liên tục trên `/`, `/?view=diagnostic`, `/?view=vip`; 5 link Footer pháp lý & nút Tra từ/Sổ từ vựng vẫn bị ẩn trên mobile.
