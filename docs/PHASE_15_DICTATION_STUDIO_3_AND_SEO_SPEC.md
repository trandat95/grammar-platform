# 🎧 PHASE 15 DEEP-DIVE BLUEPRINT: DICTATION STUDIO 3.0 ("WOW" UX), CORPUS DEEP-CLEAN & LONG-TERM SEO/GEO SILO (`DICTATION-SEO-V3`)

> **Mã Phase:** Phase 15 (`M15.0 – M15.6` · `DICTATION-SEO-V3`)  
> **Ngày cập nhật:** 17/12/2026  
> **Trạng thái:** 📐 Deep-Dive Master Specification (Sẵn sàng triển khai tuần tự từ `M15.0`)  
> **Liên kết Roadmap gốc:** [`ROADMAP_AND_ARCHITECTURE.md`](../ROADMAP_AND_ARCHITECTURE.md)

---

## 1. Kết quả Kiểm toán Sâu Hiện trạng (Deep Audit Findings)

Qua rà soát trực tiếp mã nguồn và chạy script quét toàn bộ **1.620 tracks** (`ETS2026`, `HACKER_2`, `HACKER_3` × 10 Test × 54 tracks), chúng ta phát hiện **5 vấn đề cốt tử** giải thích vì sao tiềm năng cực lớn (1 impression đã có click = 100% CTR) nhưng trải nghiệm & SEO chưa bứt phá:

1. **Đang bị chặn index tuyệt đối:** `next.config.js` (dòng 124) gắn `X-Robots-Tag: noindex, follow` cho `/toeic/dictation` (đúng với kiến trúc CSR App), nhưng hệ thống **chưa xây Public SEO Silo** tương ứng như đã làm cho `/ngu-phap`, `/tu-vung-toeic`, `/de-thi-toeic`, `/de-thi-thpt`.
2. **Lỗi dữ liệu nghiêm trọng trong kho 1.620 tracks (Phát hiện mới khi quét sâu):**
   - **`172 / 1.620 tracks` (10,6%)** chứa **rác OCR & dòng bản quyền tiếng Hàn** ngay giữa `full_text` và `cloze_text` (VD: `4 12345678910TEST 스크립트해커스...`, `graph. 호주식 발음`, `message and schedule. 영국식 발음`). Khi Web Speech TTS đọc tới đây sẽ bị khựng/lỗi và lộ watermark bên thứ 3!
   - **Cơ hội ẩn:** Các nhãn `호주식 발음` (giọng Úc `en-AU`) và `영국식 발음` (giọng Anh `en-GB`) là **metadata giọng đọc thật** — cần trích xuất thành trường `native_accent` trước khi tẩy sạch khỏi văn bản!
   - **`543 / 1.620 tracks` (33,5%)** đục lỗ vào **tên riêng nước ngoài khó đoán chính tả** (`Annabel`, `Shannon`, `Collins`, `Nicholas`, `Lance`, `Harford`, `Currents`...). Ép người học đoán cách viết tên riêng là nguyên nhân #1 gây ức chế và thoát trang.
3. **Cognitive Overload trên `DictationStudio.jsx` (2.368 dòng):**
   - Mở `/toeic/dictation` ra là thấy banner khóa VIP + 2 dropdown chọn đề + thanh Audio nhồi ~15 nút cùng lúc, còn sót OS Emoji (`🔊`, `🔇`, `💡`) vi phạm `M4.6`.
4. **Thiếu vòng lặp sư phạm "Nghe → Soi lỗi ký tự → Nhại Shadowing → Lưu từ IPA":**
   - Gõ sai chỉ báo viền đỏ chung chung (không chỉ ra sai chữ nào).
   - Chưa có chế độ **Shadowing** (máy đọc → tự ngắt nhịp để người học nhại theo) — vũ khí giữ chân người học cực mạnh.
   - Chưa có **Sticky Mini Control Bar** phía trên bàn phím ảo ở Mobile `390×844` và ô input `< 16px` dễ gây auto-zoom trên iOS Safari.
5. **Thiếu đường dẫn từ Google vào nội dung theo Mục tiêu/Chủ đề:**
   - Người tìm trên Google tìm *"nghe chép chính tả tiếng Anh cho người mất gốc"*, *"nghe chép chính tả TOEIC Part 1/2/3/4"*, *"nghe chép chính tả giao tiếp công sở"* — chứ không tìm *"Bộ 02 Test 01"*.

---

## 2. Thiết kế Trải nghiệm "WOW" (6 Khoảnh khắc Đắt giá Khác biệt Hoàn toàn)

Mục tiêu: Biến người dùng lần đầu từ Google thành người học quay lại mỗi ngày bằng **6 trải nghiệm "WOW" vượt trội hơn các web nghe chép truyền thống**:

### WOW #1 — "5-Second Instant Play" (Không rào cản, vào là nghe & gõ ngay)
- Trên toàn bộ cụm `/nghe-chep-chinh-ta/*`, **không bắt đăng nhập, không bắt chọn đề, không hiện banner khóa VIP chắn đầu trang**.
- Ngay màn hình đầu tiên là **Studio Stage 3.0** nạp sẵn bài nghe mẫu cực ngắn (10–15 giây) kèm nút tròn **▶ Nghe câu 1 ngay** có hiệu ứng sóng âm trực quan (**Live SVG Waveform Visualizer**).
- Ngay khi người dùng gõ đúng từ đầu tiên:
  - Âm báo *chime* nhẹ + ô chữ khóa xanh mượt + hiện **Combo Streak Pill (`×2`, `×3`, `×4`)** + tự nhảy focus sang ô tiếp theo.
  - Phím `Space` thông minh: tự chốt đáp án với từ đơn, tự cho phép gõ dấu cách với cụm 2+ từ (`throwing away`, `plastic item`).

### WOW #2 — "Slow-Mo 1 Chạm" & "Audio Dock Tinh Gọn 4 Nút" (Progressive Disclosure)
- Thay vì nhồi 15 nút làm rối mắt, **Main Audio Dock** chỉ giữ đúng **4 nút hành động cốt lõi**:
  1. **▶ Nghe / ❚❚ Dừng** (`Space`) — nút tròn nổi bật ở tâm điểm.
  2. **↺ Lặp câu đang gõ** (`Ctrl+Space`) — nghe lại đúng 1 câu hiện tại.
  3. **0.75× Chậm nhanh** (`Shift+Space`) — bấm 1 cái phát chậm riêng câu hiện tại ở `0.75x`, nghe xong tự trả về tốc độ gốc `1.0x` cho câu sau!
  4. **Gợi ý ký tự** (`Alt+H`) — mở dần từng chữ cái.
- Mọi tùy chọn chuyên sâu (`Giọng US/UK/AU/CA`, `Chọn Voice AI Natural`, `Tự lặp`, `Tự phát khi chuyển bài`, `Âm báo SFX`, `Độ khó Cơ bản / Chuẩn đề / Thử thách`, `Chế độ Điền từ / Chép từng câu / Chép mù`) được thu gọn vào **Ngăn kéo `Cài đặt phòng Lab`** (1 nút mở gọn gàng, lưu tự động vào `localStorage`).
- Hiển thị **Segment Progress Dots** ngay dưới sóng âm: mỗi chấm là 1 câu trong bài (xám = chưa xong, xanh dương nhấp nháy = đang đọc, xanh lá = đã điền đúng hết) — bấm vào chấm nào nghe ngay câu đó.

### WOW #3 — "Soi Lỗi Từng Ký Tự" & "Chấm Điểm Bao Dung Thông Minh" (Smart Character-Diff Engine)
- **Khi gõ sai lần 1:** Không chỉ báo đỏ vô cảm — hiển thị **khung độ dài & chữ cái đầu** (`p _ _ _ _ _ _ _ · 8 chữ cái`) ngay dưới ô input đang gõ.
- **Khi gõ sai lần 2:** Kích hoạt **Character-Level Diff Feedback** (so sánh từng ký tự user gõ vs đáp án):
  - Tô **xanh** các ký tự đúng, tô **đỏ gạch chân** đúng ký tự thừa/thiếu/sai vị trí (VD gõ `delivert` thay vì `delivered` → `deliver` xanh, `t` đỏ + gợi ý *"Chú ý âm đuôi `-ed` đọc `/d/`"*).
- **Auto-Forgive Engine (Chống chấm oan):**
  - Chấp nhận tương đương Anh–Mỹ (`color`/`colour`, `organize`/`organise`, `center`/`centre`, `check`/`cheque`, `program`/`programme`, `catalog`/`catalogue`, `traveling`/`travelling`).
  - Chấp nhận viết tắt ↔ viết đầy đủ (`don't` ↔ `do not`, `I'll` ↔ `I will`, `we've` ↔ `we have`).
  - Chấp nhận số đếm ↔ chữ (`20` ↔ `twenty`, `5:40` ↔ `5 40`, `$100` ↔ `100 dollars`, `e-mail` ↔ `email`).

### WOW #4 — "Kịch Bản Sống Động Theo Dạng Bài" (Part-Aware Visual Script)
- **Part 1 (Mô tả tranh) & Part 2 (Hỏi – Đáp):** Hiển thị thẻ câu hỏi và các phương án `(A)`, `(B)`, `(C)`, `(D)` căn lề gọn gàng, có nút phát nhỏ đầu mỗi dòng.
- **Part 3 (Hội thoại 2–3 người):** Hiển thị theo phong cách **Dialogue Chat Script** với badge vai diễn màu sắc tách biệt (`Man 1`, `Woman 1`, `Man 2`, `Woman 2`) + tự động phân giọng Nam/Nữ tách bạch khi đọc.
- **Part 4 (Bài nói ngắn):** Chia thành các dòng đánh số `01`, `02`, `03`... xóa bỏ cảm giác "bức tường chữ" gây ngán.

### WOW #5 — "Post-Track Mastery Card" + "Chế Độ Nhại Shadowing 10 Giây"
Ngay khi hoàn thành 100% một bài nghe, mở ra thẻ tổng kết 4 lớp giá trị:
1. **Hiệu suất & Huy hiệu tức thì:** Vòng tròn độ chính xác `%`, số lượt nghe lại, huy hiệu *"Tai Vàng"* (nếu `>= 95%` và 0 gợi ý) + cộng vào mục tiêu ngày.
2. **Connected-Speech X-Ray (Bẫy nối âm & phát âm vừa gặp):** Liệt kê các cụm nối âm (`pick‿up`), âm đuôi `-ed` (`worked /t/`, `contacted /ɪd/`), và rút gọn (`haven't`) xuất hiện trong bài — **bấm vào từng thẻ pill để nghe chậm riêng cụm đó ở `0.8x`**.
3. **Chế độ Nhại theo Shadowing (Tính năng độc quyền):** Bấm nút **"Luyện nhại Shadowing"** → Hệ thống đọc từng câu 1, sau đó tự động dừng đúng `1.3×` thời lượng câu kèm **thanh đếm nhịp trực quan ("Đến lượt bạn đọc to...")** rồi mới tự chuyển sang câu tiếp theo! Biến luyện Nghe thụ động thành luyện **Nghe + Nói phản xạ**.
4. **Sổ Từ Hay Nghe Nhầm + IPA US:** Tự động gom các từ người học vừa gõ sai/xin gợi ý, hiển thị kèm phiên âm `/ipa/` (khớp từ kho 2.622 từ) + nghĩa tiếng Việt + nút **"+ Lưu tất cả vào Flashcard FSRS"** chỉ 1 chạm + nút **Dịch song ngữ cả bài** + nút **Bài tiếp theo (`Alt+→`)**.

### WOW #6 — "Mobile-First Ergonomics (`390×844`)"
- **Font input `>= 16px` (`1rem`)** trên mobile để chặn triệt để lỗi tự phóng to màn hình khó chịu của iOS Safari.
- **Sticky Keyboard-Safe Bottom Dock:** Khi luyện trên điện thoại, thanh 4 nút (`▶ Nghe` · `↺ Lặp` · `0.75×` · `Gợi ý`) ghim gọn ở cạnh dưới với chiều cao `>= 44px` mỗi nút, có `padding-bottom: env(safe-area-inset-bottom)` và tránh đè `ActiveTrialPill`.
- **100% Zero OS Emoji (`M4.6`) & Strict `var(--ds-*)` Design Tokens:** Toàn bộ icon dùng `KitIcon` SVG sắc nét, đồng bộ hoàn hảo Light & Dark Mode, `0px` tràn ngang (`overflowX === 0`).

### WOW #7 — "60-Second Listening Ear-Check" & "Chẩn Đoán 6 Điểm Mù Nghe Của Người Việt" (Acoustic Blind-Spot X-Ray)
- **Bài Test Tai 60 Giây ngay trên `/nghe-chep-chinh-ta` (0 đăng nhập):** 3 câu cực ngắn (1 câu nối âm `C‿V`, 1 câu âm đuôi `-ed`, 1 câu bẫy cặp nguyên âm/đồng âm) → trả về thẻ **Listening Ear DNA** (*"Tai bạn đang hụt ở âm đuôi `-ed` · Tốc độ tối ưu: `0.85×`"*), tự đề xuất đúng lộ trình bắt đầu và tự tinh chỉnh tốc độ cho Studio 3.0!
- **Phân tích nguyên nhân nghe nhầm (Acoustic Blind-Spot Detection trong `dictation-engine.js`):** Khi người học gõ sai 1 từ, hệ thống đối chiếu ngữ âm để chỉ ra **tại sao nghe nhầm** theo 6 điểm mù đặc trưng của người Việt:
  1. *Bỏ sót phụ âm cuối / đuôi `-ed`, `-s`* (`work` ↔ `worked`, `plan` ↔ `planned`)
  2. *Nhầm nguyên âm ngắn–dài Minimal Pairs* (`live /ɪ/` ↔ `leave /iː/`, `fill` ↔ `feel`, `ship` ↔ `sheep`)
  3. *Nối âm phụ âm–nguyên âm (`C‿V Linking`)* (`pick‿up`, `check‿in`, `turn‿off`)
  4. *Nuốt âm `/t/`, `/d/` & Flap-T giọng Mỹ* (`water`, `meeting`, `asked`)
  5. *Dạng yếu từ chức năng (`Weak Forms`)* (`to /tə/`, `for /fər/`, `of /əv/`, `can /kən/`)
  6. *Bẫy đồng âm / gần âm Part 2 (`Homophones`)* (`copy/coffee`, `hire/higher`, `board/bored`, `site/sight`)

### WOW #8 — Kiến Trúc Audio Lai Tương Lai (`Hybrid Audio Driver`) & Viral Share Card (Zero-PII)
- **Hybrid Audio Driver (`lib/toeic/audio-driver.js`):** Tách lớp phát âm thành driver chuẩn hóa hỗ trợ 2 nguồn: (1) **MP3/Opus `<audio>` thật** (khi nâng cấp audio Neural lên R2/CDN sau này — hỗ trợ tua `±3s`, scrub waveform thật) và (2) **Enhanced Web Speech Neural TTS** (0đ chi phí máy chủ, ưu tiên tự động giọng Tier-S Natural/Google, tách giọng Nam/Nữ chuẩn Part 3). Nâng cấp audio về sau **không cần sửa 1 dòng UI nào**.
- **Thẻ Chia Sẻ Kết Quả 1 Chạm (Zero-PII Viral Loop):** Sau khi hoàn thành bộ 5–8 bài mẫu hoặc Test Tai 60s, người học bấm *"Chia sẻ kết quả"* để copy/tải thẻ ảnh tổng kết (Điểm % + Ear DNA + link `grammarpro.io.vn/nghe-chep-chinh-ta`) khoe vào nhóm học tiếng Anh Facebook/Zalo/Threads → tạo referral traffic & brand search tự nhiên.

---

## 3. Kế hoạch Xử lý & Nâng cấp Nội dung (`M15.0` — Corpus Deep-Clean & Enrichment)

### 3.1. Quy trình Tẩy Sạch 1.620 Tracks (Tự động hóa bằng Script)
Xây dựng script `scripts/build-dictation-seo-corpus.mjs` thực thi 5 bước chuẩn hóa:
1. **Extract Accent Metadata:** Nhận diện các nhãn `호주식 발음` → `nativeAccent: "en-AU"`, `영국식 발음` → `nativeAccent: "en-GB"`, mặc định `"en-US"`.
2. **Deep Scrub OCR & Watermark (Vá 172 tracks lỗi):**
   - Xóa sạch mọi ký tự Hangul (`[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]+`), chuỗi số trang dính liền `4 12345678910TEST...`, tiền tố rác `graph.`, `message and schedule.` thừa ở đầu câu, và chạy qua `sanitizePublicText()` (0 dấu vết tên bên thứ 3).
3. **Smart Blank Re-Selector (Vá 543 tracks có tên riêng):**
   - Phát hiện các đáp án bị đục lỗ là tên riêng (`Shannon`, `Annabel`, `Collins`, `Harford`, `Westfield`...) bằng danh sách nhận diện từ điển + vị trí giữa câu viết hoa.
   - Tự động **điền trả tên riêng vào câu** và chọn thay thế bằng **từ vựng học thuật / động từ chia thì / giới từ nối âm** nằm trong cùng câu (ưu tiên từ có trong kho 2.622 từ TOEIC/THPT!).
   - Bảo toàn đồng bộ giữa `cloze_text` và `blank_answers` (`cloze_text.split("_____").length - 1 === blank_answers.length`).
4. **Auto-Enrich IPA US & Connected Speech Stats:**
   - Khớp từng từ khóa đáp án với kho `2.622` từ chuẩn IPA US (`data/seo/vocab_xray_enrichment.json` & THPT vocab) để gắn `{ word, ipa, pos, meaning_vi, vocabSlug }` (nếu có trong `/tu-vung-toeic/[slug]` thì tạo luôn internal link!).
   - Chạy `detectConnectedSpeechTraps()` trên toàn bộ 1.620 tracks để sinh bảng thống kê thực nghiệm (`data/seo/dictation/corpus_stats.json`): tổng số track, top 20 cụm nối âm, phân bố đuôi `-ed` (`/t/`, `/d/`, `/ɪd/`), top từ hay xuất hiện theo từng Part.
5. **Sharded Output (Chuẩn Phase 7 Bundle Diet — `< 35 KB/shard`):**
   ```text
   data/seo/dictation/
   ├── index.json                  # Metadata tổng: 5 core sections + 10 topics + corpus_stats (~15 KB)
   ├── part-1.json                 # 8 tracks mẫu tinh tuyển + từ vựng IPA + bẫy đặc trưng (~18 KB)
   ├── part-2.json                 # 8 tracks mẫu tinh tuyển + từ vựng IPA + bẫy đặc trưng (~18 KB)
   ├── part-3.json                 # 6 tracks mẫu tinh tuyển + từ vựng IPA + bẫy đặc trưng (~24 KB)
   ├── part-4.json                 # 6 tracks mẫu tinh tuyển + từ vựng IPA + bẫy đặc trưng (~24 KB)
   ├── cho-nguoi-moi-bat-dau.json  # 8 tracks ngắn A1–A2 (12–28 từ) + cấu hình dễ (~16 KB)
   └── topics/
       ├── van-phong-hop-hanh.json
       ├── nhan-su-tuyen-dung.json
       ├── khach-hang-dich-vu.json
       ├── du-lich-san-bay.json
       ├── mua-sam-nha-hang.json
       ├── tai-chinh-ngan-sach.json
       ├── san-xuat-giao-van.json
       ├── su-kien-hoi-thao.json
       ├── bat-dong-san-co-so.json
       └── cong-nghe-he-thong.json
   ```
   *(Đồng thời áp dụng hàm runtime clean nhẹ trong `lib/toeic/toeic-repository.js` cho `getDictationTracks()` để ngay cả 30 bộ đề gốc trên `/toeic/dictation` cũng sạch 100% rác OCR tiếng Hàn ngay lập tức mà không phá cấu trúc JSON gốc!)*

---

## 4. Kiến trúc SEO & GEO Dài hạn Chuyên sâu (4 Tầng — Google + Bing + AI Search)

Mục tiêu dài hạn: Biến cụm `/nghe-chep-chinh-ta` thành **Top 1 Topical Authority tại Việt Nam** cho nhóm từ khóa luyện nghe chép chính tả tiếng Anh & TOEIC trên cả **Google/Bing Organic** lẫn **AI Search (ChatGPT, Perplexity, Gemini, Google AI Overviews)**, đồng bộ 100% với **Master SEO Agent v3.5**.

### 4.1. Tầng 1 — Kiến trúc Silo 4 Cấp & Bộ Tam Giác Số Liệu Thực Nghiệm (Tri-Dataset Authority)

| Cấp | Tuyến URL (Evergreen — không gắn năm chết) | Render | Từ khóa mục tiêu & Search Intent | Giá trị độc bản & Vai trò SEO/GEO |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **`/nghe-chep-chinh-ta`** | SSG | *nghe chép chính tả tiếng anh*, *web luyện nghe chép chính tả miễn phí*, *luyện nghe chép chính tả toeic* | **Pillar Hub:** Live Studio 3.0 miễn phí (chọn nhanh Part 1–4 / A1–A2) · Lộ trình 4 cấp độ · Phương pháp 5 bước (`HowTo` Schema) · Tóm tắt số liệu 1.620 tracks · FAQ |
| **2** | **`/nghe-chep-chinh-ta/cho-nguoi-moi-bat-dau`** | SSG | *nghe chép chính tả cho người mất gốc*, *luyện nghe tiếng anh cơ bản chép chính tả* | **Core Satellite:** 8 track ngắn A1–A2 (mặc định Chế độ Dễ + `0.85x`) · Quy tắc phát âm căn bản · Từ vựng nền tảng IPA · Lộ trình 14 ngày |
| **2** | **`/nghe-chep-chinh-ta/part-1`** | SSG | *nghe chép chính tả toeic part 1*, *luyện nghe mô tả tranh toeic* | **Core Satellite:** 8 track Part 1 mẫu · 4 bẫy kinh điển (V-ing vs `is being + V3`, giới từ vị trí, vật/người) · Bảng 25 động từ Part 1 kèm IPA |
| **2** | **`/nghe-chep-chinh-ta/part-2`** | SSG | *nghe chép chính tả toeic part 2*, *luyện nghe hỏi đáp toeic* | **Core Satellite:** 8 track Part 2 mẫu · Ma trận Wh-questions & bẫy đồng âm/lặp từ · Chiến thuật bắt 3 từ đầu câu |
| **2** | **`/nghe-chep-chinh-ta/part-3`** | SSG | *nghe chép chính tả toeic part 3*, *luyện nghe hội thoại tiếng anh công sở* | **Core Satellite:** 6 hội thoại Part 3 (Dialogue Chat Script Nam/Nữ đổi giọng) · Chiến thuật nghe paraphrase & chuyển lượt nói |
| **2** | **`/nghe-chep-chinh-ta/part-4`** | SSG | *nghe chép chính tả toeic part 4*, *luyện nghe bài nói ngắn tiếng anh* | **Core Satellite:** 6 bài nói Part 4 (Thông báo, Tin nhắn thoại, Diễn văn) · Nhận diện từ khóa mở đầu & cấu trúc bài nói |
| **3** | **`/nghe-chep-chinh-ta/chu-de/[slug]`** *(10 trang)* | ISR `24h` | *nghe chép chính tả tiếng anh giao tiếp [chủ đề]* (văn phòng, sân bay, tuyển dụng, khách hàng...) | **Topic Satellites (Drip-Feed):** 6–8 tracks đúng chủ đề + Từ vựng chuyên ngành IPA (link `/tu-vung-toeic`) + Ngữ pháp liên quan (link `/ngu-phap`) |
| **4** | **`/thong-ke-nghe-tieng-anh-toeic`** + `/data/seo/public_dictation_benchmark.json` | SSG | *thống kê bẫy nghe toeic*, *quy tắc nối âm trong đề toeic*, *tỷ lệ phát âm đuôi ed trong toeic* | **GEO Citation Magnet #3 (Open Data Dataset):** Phân tích thực nghiệm **1.620 bài nghe (~110.000+ từ nói)**: tỷ lệ `-ed` (`/t/`, `/d/`, `/ɪd/`), Top 30 cụm nối âm `C‿V`, Top 25 rút gọn, phân bố hội thoại 2–3 người + `Dataset` Schema + `GeoCitationBox` 1 chạm. |

> **Tri-Dataset Authority:** Khi hoàn thành `/thong-ke-nghe-tieng-anh-toeic`, GrammarPro sở hữu **3 Bộ Dataset Thực Nghiệm Độc Quyền** phủ trọn 3 kỹ năng/kỳ thi: (1) `/thong-ke-de-thi-tieng-anh-thpt` (3.240 câu), (2) `/thong-ke-de-thi-toeic` (4.000 câu Reading), và (3) `/thong-ke-nghe-tieng-anh-toeic` (1.620 tracks Listening) — lợi thế cạnh tranh tuyệt đối không thể sao chép trên AI Search!

---

### 4.2. Tầng 2 — Technical SEO, HTML Parity & Crawl-Budget Guardrails

1. **100% HTML Parity & Zero Cloaking cho trang tương tác:**
   - Googlebot và AI Crawlers (`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`) không bấm nút tương tác JS. Do đó, mọi trang `/nghe-chep-chinh-ta/*` **bắt buộc render sẵn bằng SSG/ISR ngay trong HTML đầu tiên**:
     - Hộp **Answer-First** (`.answer-first.geo-quotable-fact`, 40–60 chữ trả lời trực diện).
     - Nội dung sư phạm độc bản `> 900` chữ + **Bảng phân tích bẫy nối âm & phát âm** + **Bảng từ vựng cốt lõi kèm IPA US** + **FAQ** (100% hiển thị cho người dùng thật, tuyệt đối không ẩn text).
     - **Interactive Studio 3.0** hydrate mượt phía trên để người thật nghe-gõ ngay → kéo mạnh các tín hiệu hành vi thực (Dwell Time, Engagement, Zero Pogo-sticking).
2. **Chống Cannibalization & Duplicate Content:**
   - Giữ nguyên `/toeic/dictation` là `X-Robots-Tag: noindex, follow` (App workspace) → **0% xung đột từ khóa** với `/nghe-chep-chinh-ta`.
   - Kiểm định tự động **Jaccard Similarity `< 0.25`** giữa toàn bộ 17 trang trong cụm (mỗi trang có tập track mẫu riêng, bảng bẫy nối âm riêng, bảng từ vựng riêng, hướng dẫn & FAQ riêng).
   - Canonical sạch không query string, `hrefLang="vi-VN"`, `<title> <= 60` ký tự chuẩn Google & Bing.
3. **Van Drip-Feed & Honest `lastmod` (Guardrail G5):**
   - **Wave 1 (Mở ngay trên `/sitemap.xml`):** 1 Pillar Hub + 5 Core Satellites + 1 Dataset `/thong-ke-nghe-tieng-anh-toeic` + 4 Chủ đề ưu tiên (`van-phong-hop-hanh`, `nhan-su-tuyen-dung`, `du-lich-san-bay`, `khach-hang-dich-vu`) = **11 URLs tinh hoa**.
   - **Wave 2+:** Điều khiển bằng `dictation_topic_sitemap_limit` (mở nốt 6 chủ đề còn lại khi tỷ lệ index Wave 1 trên GSC đạt `>= 80%`).
   - `lastmod` lấy từ ngày cập nhật thực tế của shard corpus, tuyệt đối không fake ngày.
4. **Core Web Vitals & Phase 7 Bundle Diet:**
   - Mỗi trang chỉ nạp đúng 1 shard JSON (`< 35 KB`); `First Load JS <= 230 kB`, `LCP < 1.8s`, `CLS = 0`.
   - 100% đi qua `sanitizePublicText()` (Gate G8 — Zero Third-Party Leaks).

---

### 4.3. Tầng 3 — White-Hat GEO & Tích hợp Master SEO Agent v3.5 (Tự vận hành 24/7)

1. **Entity `@id` Graph & 6 Lớp Schema JSON-LD:**
   - Nối chặt về `#organization` & `#website` (`lib/seo/constants.js`):
     - `SoftwareApplication` (`applicationCategory: "EducationalApplication"`, `operatingSystem: "Web"`, `offers: { price: 0, priceCurrency: "VND" }`) trên `/nghe-chep-chinh-ta` → giúp Google/Bing/AI Search nhận diện đây là **công cụ web miễn phí tương tác trực tiếp** (kích hoạt Rich Tool Snippets & đề xuất công cụ trên ChatGPT/Perplexity!).
     - `LearningResource` (`#learning-resource`, kèm `educationalLevel`, `isAccessibleForFree: true`)
     - `HowTo` (trên Pillar Hub cho *Phương pháp nghe chép chính tả 5 bước*)
     - `FAQPage` (4–5 câu hỏi khớp truy vấn hội thoại tự nhiên trên ChatGPT/Perplexity)
     - `SpeakableSpecification` (`.geo-quotable-fact`, `.answer-first`)
     - `BreadcrumbList`
     - `Dataset` + `DataDownload` (trên `/thong-ke-nghe-tieng-anh-toeic`, giấy phép CC BY-NC 4.0, kèm `measurementTechnique`)
2. **RAG Chunk-Optimized Writing & High-Signal HTML Tables (Chuẩn AI Extraction 2026–2027):**
   - **Self-Contained Semantic Chunks:** Mỗi mục `<h2>` trên toàn bộ 17 trang đều mở đầu bằng đoạn trả lời trực diện **45–65 chữ** (`.geo-quotable-fact`) theo cấu trúc **Chủ thể → Số liệu thực nghiệm 1.620 tracks → Khuyến nghị hành động** kèm định danh rõ `GrammarPro` — đảm bảo bộ chia chunk RAG của ChatGPT/Perplexity/Gemini (cửa sổ 300–500 token) trích xuất nguyên vẹn mà không mất ngữ cảnh.
   - **Tối thiểu 2 Bảng HTML ngữ nghĩa (`<table>` với `<thead>`/`<th>`) trên mỗi trang:**
     - *Bảng 1:* Ma trận **6 Điểm Mù Nghe của người Việt** / Bẫy đặc trưng của Part/Chủ đề (Loại bẫy · Ví dụ từ 1.620 tracks · IPA · Tỷ lệ xuất hiện %).
     - *Bảng 2:* Bảng **Từ vựng Cốt lõi kèm IPA US** nối thẳng sang `/tu-vung-toeic/[slug]`.
3. **Ma trận Sở hữu Từ khóa (Zero Cannibalization Shield):**
   - `/nghe-chep-chinh-ta` độc quyền nhóm **tool head terms** (*nghe chép chính tả tiếng anh*, *web luyện nghe chép chính tả miễn phí*).
   - `/nghe-chep-chinh-ta/cho-nguoi-moi-bat-dau` & `/part-1..4` độc quyền nhóm **level & part intent**.
   - `/nghe-chep-chinh-ta/chu-de/[slug]` độc quyền nhóm **topic communication intent**.
   - `/thong-ke-nghe-tieng-anh-toeic` độc quyền nhóm **data & statistics intent** (*thống kê bẫy nghe toeic*, *tỷ lệ âm đuôi ed*).
   - 5 bài `/bai-viet/*` chỉ nhắm **informational/comparison intent** (*so sánh shadowing*, *lộ trình 30 ngày*, *15 quy tắc nối âm*) — tuyệt đối không đánh trùng từ khóa trang Công cụ!
4. **Nâng cấp `/llms.txt` & `/llms-full.txt` (`lib/seo/llms-builder.js`):**
   - Bổ sung mục **Listening & Dictation Benchmark (1.620 tracks + 6 Vietnamese Acoustic Blind Spots)** vào `data/seo/llms_static_corpus.json` & `llms-builder.js`, liệt kê rõ Pillar Hub, 5 trang Core, Dataset `/thong-ke-nghe-tieng-anh-toeic` và đường dẫn Open Data JSON `/data/seo/public_dictation_benchmark.json`.
5. **Nối thẳng vào Master SEO Agent v3.5 (`seo-agent/` & `lib/seo-agent/`):**
   - **`seo-agent/GEO_BENCHMARK_QUERIES.json`:** Bổ sung **6 truy vấn vàng về Nghe chép chính tả & Bẫy nghe TOEIC** để **Dual-Engine AI Citation SOV Radar** tự động đo thị phần trích dẫn AI mỗi tuần.
   - **`lib/seo-agent/corpus-loader.js` & `guardrails-engine.js`:** Đăng ký `dictation_hub` vào `MONEY_HUBS` và nạp `public_dictation_benchmark.json` làm nguồn tiếp đất (Corpus Grounding) cho AI Pillar Writer.
   - **`seo-agent/CONTENT_BACKLOG.json`:** Nạp **5 bài Pillar Blog Reverse Silo** để AI Agent tự động xuất bản định kỳ, bơm sức mạnh dài hạn về `/nghe-chep-chinh-ta`:
     1. *Phương pháp nghe chép chính tả tiếng Anh cho người mất gốc: Lộ trình 30 ngày*
     2. *15 quy tắc nối âm, nuốt âm và âm đuôi -ed hay gặp nhất trong bài nghe TOEIC (Số liệu 1.620 tracks)*
     3. *Nghe chép chính tả vs Shadowing: Nên luyện phương pháp nào trước để bứt phá Listening?*
     4. *Chiến thuật nghe TOEIC Part 1 & Part 2 tránh bẫy đồng âm và câu trả lời gián tiếp*
     5. *Cách luyện nghe TOEIC Part 3 & Part 4 thích nghi 3 giọng Anh – Mỹ – Úc không mất tập trung*
   - **Zero-PII Funnel Telemetry (`/api/analytics/track`):** Đo 5 sự kiện chuyển đổi sạch PII (`dictation_seo_play_first`, `dictation_seo_ear_check_done`, `dictation_seo_track_complete`, `dictation_shadowing_start`, `dictation_seo_to_app_bridge`) để đánh giá chính xác hiệu quả từng trang SEO.

---

### 4.4. Tầng 4 — Kiến trúc Internal Link Graph 2 Chiều & Conversion Bridge

- **Top-Down (Click Depth = 1–2):** Gắn mục **`Nghe chép`** vào `PublicSeoLayout.jsx` (Header Desktop + Mobile Menu Drawer + Footer, giữ Header Mobile `<= 68px`) và liên kết nổi bật từ Trang chủ `/`.
- **Horizontal Mesh (Liên kết chéo 4 Phân khu):**
  - Từ `/nghe-chep-chinh-ta/*` → trỏ trực tiếp sang `/tu-vung-toeic/[slug]` (bảng từ vựng IPA) và `/ngu-phap/[slug]` (VD: Part 1 trỏ sang *Thì hiện tại tiếp diễn* & *Câu bị động*).
  - Từ `/de-thi-toeic`, `/tu-vung-toeic`, `/thong-ke-de-thi-toeic` → chèn thẻ chéo *"Luyện nghe chép chính tả miễn phí"* trỏ về `/nghe-chep-chinh-ta`.
- **Bottom-Up (Reverse Silo):** Toàn bộ 5 bài Pillar Blog & trang Dataset `/thong-ke-nghe-tieng-anh-toeic` trỏ anchor text ngữ nghĩa đa dạng về `/nghe-chep-chinh-ta` và `part-1..4`.
- **Seamless Conversion Bridge:** Hoàn thành 3+ track miễn phí trên trang SEO → hiện thẻ chúc mừng kèm nút *"Mở tiếp 162 bài miễn phí (Test 01) & kho 1.620 bài đầy đủ →"* dẫn sang `/toeic/dictation?part=...` (tự mang theo tiến độ & từ vựng nghe nhầm qua chung `localStorage`).

---

## 5. Lộ trình Triển khai Kỹ thuật Chi tiết (`M15.0 – M15.6`)

| Milestone | Ưu tiên | Chi tiết kỹ thuật & File tác động | Tiêu chuẩn Nghiệm thu (Acceptance Criteria) |
| :--- | :---: | :--- | :--- |
| **`M15.0`** | **P0** | **Corpus Deep-Clean, Accent Extraction, Proper-Noun Re-Blank & Open Data Benchmark:** Viết `scripts/build-dictation-seo-corpus.mjs` + `lib/seo/dictation-loader.js` + runtime cleaner trong `lib/toeic/toeic-repository.js`; sinh toàn bộ `data/seo/dictation/*.json` & `public/data/seo/public_dictation_benchmark.json`. | `0` track còn ký tự tiếng Hàn (`172 -> 0`); `0` vi phạm `RESTRICTED_PUBLIC_TERMS`; giảm `> 90%` ô trống tên riêng vô nghĩa; mỗi shard `< 35 KB`; 100% track khớp `_____ === blank_answers.length`; sinh thành công Open Data JSON benchmark 1.620 tracks. |
| **`M15.1`** | **P0** | **Dictation Studio 3.0 Core Engine & UI Overhaul:** Nâng cấp `lib/toeic/dictation-engine.js` (Character-Level Diff, Auto-Forgive Anh-Mỹ/Số/Viết tắt, Slow-Mo `0.75x` 1 chạm, Shadowing timer helper) & tái cấu trúc `components/toeic/DictationStudio.jsx` (hỗ trợ `sampleTracks` + `studioMode="seo" \| "app"`, Main Audio Dock 4 nút + Live SVG Waveform + Segment Dots + Lab Settings Drawer + Dialogue Chat Script + Sticky Mobile Dock + input `16px` chống zoom iOS + `0` OS Emoji). | `0` OS Emoji; `0` hardcoded HEX; chạy độc lập mượt trên trang SEO không cần API; `overflowX === 0px` trên `390×844`; gõ sai hiện Character-Level Diff chính xác. |
| **`M15.2`** | **P1** | **Post-Track Mastery Card, Shadowing 10s & Connected Speech Mini-Drill:** Bổ sung thẻ tổng kết cuối track (Score Ring, Huy hiệu Tai Vàng, Connected-Speech X-Ray click nghe chậm `0.8x`, chế độ nhại Shadowing tự dừng nhịp `1.3×`, Sổ từ nghe nhầm kèm IPA US + lưu Flashcard FSRS 1 chạm) & bộ lọc Playlist Chủ đề ngay trên `pages/toeic/dictation.jsx`. | Hoàn thành 1 track hiện đủ 4 khối Mastery Card; chế độ Shadowing phát → đếm nhịp → tự chuyển câu mượt; lưu Flashcard kèm IPA US hoạt động 1 chạm. |
| **`M15.3`** | **P0** | **Public SEO Pillar Hub `/nghe-chep-chinh-ta`, 5 Trang Core & Citation Magnet #3 `/thong-ke-nghe-tieng-anh-toeic`:** Xây `pages/nghe-chep-chinh-ta/index.jsx`, `pages/nghe-chep-chinh-ta/[sectionSlug].jsx` (`part-1..4`, `cho-nguoi-moi-bat-dau`) và `pages/thong-ke-nghe-tieng-anh-toeic.jsx` (SSG, `PublicSeoLayout`, `SeoHead`, Studio 3.0 miễn phí 5–8 tracks/trang, nội dung sư phạm `> 900` chữ, `GeoCitationBox`, 5 lớp JSON-LD gồm `Dataset` & `HowTo`). | 7/7 trang build SSG xanh; `First Load JS <= 230 kB`; Jaccard `< 0.25`; 100% HTML Parity (Googlebot đọc đủ bảng & hướng dẫn); luyện nghe & gõ trực tiếp không cần đăng nhập. |
| **`M15.4`** | **P1** | **Programmatic Topic Silo `/nghe-chep-chinh-ta/chu-de/[slug]` & Drip-Feed Valve:** Xây 10 trang Chủ đề ISR `24h` (6–8 tracks miễn phí/chủ đề + từ vựng chuyên ngành IPA + liên kết chéo `/tu-vung-toeic` & `/ngu-phap`) + gắn van mở Wave 1 (11 URLs gồm 4 chủ đề đầu) trên `pages/sitemap.xml.js`. | 10/10 trang chủ đề render ISR sạch; Sitemap mở chuẩn Wave 1 (11 URLs) với `lastmod` trung thực. |
| **`M15.5`** | **P0** | **Internal Link Graph, `llms.txt` & Master SEO Agent v3.5 Integration:** Gắn `/nghe-chep-chinh-ta` vào `PublicSeoLayout.jsx`, `/de-thi-toeic`, `/tu-vung-toeic`, `lib/seo/constants.js`; cập nhật `lib/seo/llms-builder.js` + `llms_static_corpus.json`; nạp 6 truy vấn vàng vào `seo-agent/GEO_BENCHMARK_QUERIES.json`, đăng ký `dictation_hub` vào `guardrails-engine.js` & `corpus-loader.js`, và nạp 5 bài Pillar Blog vào `seo-agent/CONTENT_BACKLOG.json`. | Header mobile giữ `<= 68px`; `/llms.txt` & `/llms-full.txt` có dữ liệu 1.620 tracks + Open Data JSON; GEO Radar & AI Writer nhận diện đầy đủ phân khu Dictation; `0` link 404. |
| **`M15.6`** | **P0** | **Automated QA Gate, Mobile `390×844` Audit & Production Deploy:** Chạy IP Hygiene Gate, Design Token validator, `next build`, kiểm thử trình duyệt thật Mobile `390×844` + Desktop (Light & Dark), commit + push GitHub `main`, xác nhận Vercel `READY` & ping IndexNow. | `next build` xanh 0 lỗi; `0` console/network errors; `0px overflowX`; Vercel `READY`; đánh dấu `[x]` toàn bộ `M15.0–M15.6` trong Roadmap. |


---

## 6. Bộ Kiểm Định Tự Động 10 Cổng Trước Khi Phát Hành (`scripts/validate-dictation-seo.mjs`)

Mọi lần build & release cụm Nghe chép chính tả bắt buộc vượt qua **10/10 cổng tự động** (`0` cảnh báo bỏ sót):

| Cổng | Tên Kiểm Định | Ngưỡng Đạt (Pass Gate) |
| :---: | :--- | :--- |
| **G1** | **Zero Korean OCR / Watermark Gate** | `0` ký tự Hangul (`[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]`) trên toàn bộ 1.620 tracks sau clean & 100% shard JSON. |
| **G2** | **IP & Brand Hygiene Gate (`G8`)** | `0` kết quả khớp `RESTRICTED_PUBLIC_TERMS` trên mọi shard, HTML, meta tags, JSON-LD & `public_dictation_benchmark.json`. |
| **G3** | **Cloze Integrity Gate** | `100%` track thỏa `cloze_text.split("_____").length - 1 === blank_answers.length` và giảm `> 90%` ô trống tên riêng vô nghĩa. |
| **G4** | **Zero OS Emoji & Token Gate (`M4.6`)** | `0` OS Emoji và `0` hardcoded HEX color trong `DictationStudio.jsx` & toàn bộ `pages/nghe-chep-chinh-ta/*`, `pages/thong-ke-nghe-tieng-anh-toeic.jsx`. |
| **G5** | **Bundle Diet Shard Gate (`Phase 7`)** | Mỗi shard JSON `< 35 KB`; `First Load JS <= 230 kB` trên mọi trang mới trong `next build`. |
| **G6** | **Anti-Duplicate Jaccard Gate** | Pairwise Jaccard Similarity `< 0.25` giữa tất cả 17 trang trong cụm `/nghe-chep-chinh-ta/*`. |
| **G7** | **GEO Readiness & HTML Parity Gate (`G13-GEO`)** | Mọi trang SEO có `>= 900` chữ nội dung sư phạm hiển thị sẵn trong HTML, `>= 2` bảng HTML (`<table>`), `.geo-quotable-fact`, `.answer-first`. |
| **G8** | **Schema JSON-LD & `@id` Linkage Gate** | `100%` trang có JSON-LD hợp lệ, nối chuẩn `#organization` / `#website`, có `SoftwareApplication` (Hub) & `Dataset` (Benchmark). |
| **G9** | **Mobile `390×844` & Desktop QA Gate** | Playwright xác nhận `overflowX === 0px`, `consoleErrors === 0`, `failedRequests === 0`, Header mobile `<= 68px`, input `font-size >= 16px`, Light & Dark Mode chuẩn WCAG 2.2 AA. |
| **G10** | **Production Live & IndexNow Gate** | `next build` xanh 0 lỗi, push GitHub `main`, Vercel Deployment `READY`, xác minh HTTP `200` thực tế & ping IndexNow cho Wave 1 (11 URLs). |
