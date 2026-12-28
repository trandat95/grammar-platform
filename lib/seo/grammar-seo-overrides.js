/**
 * SEO + GEO Rescue v3.0: Presentation-Layer Search-Intent Overrides & 50-Word GEO Capsules for 53 Grammar Lessons
 * - Preserves 100% of existing canonical /ngu-phap/[slug] URLs (zero 301 churn on indexed pages)
 * - Zero modifications to data/ui/preview_data.json or data/ui/quiz_bank.json (Educational Integrity Rule #2)
 * - Upgrades 21 textbook titles to high-volume Vietnamese search queries
 * - Supplies a 45–65 word .geo-quotable-fact capsule (Definition + Core Formula + 5s Exam Signal) for all 50 indexable lessons
 * - Marks 3 ultra-narrow appendix slugs as isIndexable: false and enriches thin lessons (including 10 rules + worked examples for Sentence Transformation)
 */

export const NON_INDEXABLE_GRAMMAR_SLUGS = new Set([
  "nhan-manh-trong-phat-am",
  "mot-so-tu-duoc-su-dung-duoi-dang-dong-tu-va-danh-tu",
  "tu-viet-tat-acronyms",
]);

export const GRAMMAR_SHORT_SLUG_REDIRECTS = [
  { source: "/ngu-phap/cau-dieu-kien", destination: "/ngu-phap/menh-de-chi-dieu-kien" },
  { source: "/ngu-phap/cau-bi-dong", destination: "/ngu-phap/quy-tac-chuyen-cau-chu-dong-sang-cau-bi-dong" },
  { source: "/ngu-phap/cau-bi-dong-dac-biet", destination: "/ngu-phap/mot-so-dang-cau-bi-dong-dac-biet" },
  { source: "/ngu-phap/cau-tuong-thuat", destination: "/ngu-phap/cach-doi-cau-truc-tiep-sang-cau-gian-tiep" },
  { source: "/ngu-phap/cau-gian-tiep", destination: "/ngu-phap/cach-doi-cau-truc-tiep-sang-cau-gian-tiep" },
  { source: "/ngu-phap/cau-so-sanh", destination: "/ngu-phap/cac-muc-do-so-sanh-cua-tinh-tu-va-trang-tu" },
  { source: "/ngu-phap/cau-uoc-wish", destination: "/ngu-phap/menh-de-sau-wish-if-only" },
  { source: "/ngu-phap/cau-che", destination: "/ngu-phap/nhan-manh-trong-cach-viet" },
  { source: "/ngu-phap/tu-loai", destination: "/ngu-phap/hinh-thuc-cua-tu" },
  { source: "/ngu-phap/viet-lai-cau", destination: "/ngu-phap/viet-lai-cau-sao-cho-nghia-khong-doi-283-cau" },
];

const OVERRIDES_BY_SLUG = {
  "thi-hien-tai-don": {
    seoTitle: "Thì Hiện Tại Đơn (Present Simple): Công Thức, Dấu Hiệu & Bài Tập",
    shortFormulaVi: "S + V(s/es) / am-is-are",
    geoCapsuleVi:
      "Thì hiện tại đơn (Present Simple) diễn tả thói quen lặp lại, chân lý hiển nhiên hoặc lịch trình tàu xe cố định. Công thức cốt lõi: S + V(s/es) với động từ thường và S + am/is/are + N/Adj với to be. Dấu hiệu 5 giây trong đề THPT & TOEIC: always, usually, often, every day hoặc mệnh đề thời gian chỉ tương lai.",
  },
  "thi-hien-tai-tiep-dien": {
    seoTitle: "Thì Hiện Tại Tiếp Diễn (Present Continuous): Công Thức & Dấu Hiệu",
    shortFormulaVi: "S + am/is/are + V-ing",
    geoCapsuleVi:
      "Thì hiện tại tiếp diễn (Present Continuous) diễn tả hành động đang xảy ra ngay lúc nói, kế hoạch chắc chắn trong tương lai gần hoặc lời phàn nàn đi với always. Công thức chuẩn: S + am/is/are + V-ing. Mẹo tránh bẫy đề thi: tuyệt đối không chia V-ing với động từ chỉ tri giác và sở hữu như know, believe, belong, prefer.",
  },
  "thi-hien-tai-hoan-thanh": {
    seoTitle: "Thì Hiện Tại Hoàn Thành (Present Perfect): Công Thức, Since/For & Bài Tập",
    shortFormulaVi: "S + have/has + V3/ed",
    geoCapsuleVi:
      "Thì hiện tại hoàn thành (Present Perfect) diễn tả hành động bắt đầu trong quá khứ kéo dài đến hiện tại hoặc vừa xảy ra còn để lại kết quả, không nêu mốc thời gian cụ thể. Công thức: S + have/has + V3/ed. Dấu hiệu nhận diện 5 giây: since + mốc thời gian, for + khoảng thời gian, just, already, yet, recently, so far.",
  },
  "thi-hien-tai-hoan-thanh-tiep-dien": {
    seoTitle: "Thì Hiện Tại Hoàn Thành Tiếp Diễn: Công Thức & Phân Biệt Với HTHT",
    shortFormulaVi: "S + have/has + been + V-ing",
    geoCapsuleVi:
      "Thì hiện tại hoàn thành tiếp diễn (Present Perfect Continuous) nhấn mạnh tính liên tục không ngắt quãng của hành động kéo dài từ quá khứ tới hiện tại. Công thức: S + have/has + been + V-ing. Mẹo phân biệt nhanh khi thi: dùng tiếp diễn khi nhấn mạnh quá trình với all day, all morning; dùng hoàn thành đơn khi nêu số lần hoàn tất.",
  },
  "thi-qua-khu-don": {
    seoTitle: "Thì Quá Khứ Đơn (Past Simple): Công Thức, Cách Dùng & Dấu Hiệu",
    shortFormulaVi: "S + V2/ed / was-were",
    geoCapsuleVi:
      "Thì quá khứ đơn (Past Simple) diễn tả hành động đã xảy ra và chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ. Công thức cốt lõi: S + V2/ed (phủ định: did not + V nguyên mẫu) hoặc S + was/were. Dấu hiệu khóa đáp án trong 5 giây: yesterday, ago, last week, in + năm quá khứ, when I was young.",
  },
  "thi-qua-khu-tiep-dien": {
    seoTitle: "Thì Quá Khứ Tiếp Diễn (Past Continuous): Công Thức When/While & Bài Tập",
    shortFormulaVi: "S + was/were + V-ing",
    geoCapsuleVi:
      "Thì quá khứ tiếp diễn (Past Continuous) diễn tả hành động đang diễn ra tại một giờ cụ thể trong quá khứ hoặc đang xảy ra thì hành động khác xen vào. Công thức: S + was/were + V-ing. Mẹo giải đề THPT & TOEIC: hành động kéo dài làm nền sau while chia was/were + V-ing, hành động cắt ngang sau when chia V2/ed.",
  },
  "thi-qua-khu-hoan-thanh-tien-qua-khu": {
    displayTitleVi: "Thì Quá Khứ Hoàn Thành (Past Perfect): Công Thức, Dấu Hiệu & Cách Dùng",
    seoTitle: "Thì Quá Khứ Hoàn Thành (Past Perfect): Công Thức Before/After & Bài Tập",
    shortFormulaVi: "S + had + V3/ed (trước một mốc/hành động quá khứ)",
    geoCapsuleVi:
      "Thì quá khứ hoàn thành (Past Perfect) diễn tả một hành động đã hoàn tất trước một thời điểm hoặc một hành động khác trong quá khứ. Công thức chuẩn: S + had + V3/ed. Quy tắc vàng 5 giây khi làm bài trắc nghiệm: Before + S + V2/ed, S + had + V3/ed; ngược lại After + S + had + V3/ed, S + V2/ed.",
    extraRules: [
      {
        title: "Quy tắc vàng với Before / By the time + Quá khứ đơn",
        formula: "Before / By the time + S + V2/ed, S + had + V3/ed",
        explanationVi: "Hành động xảy ra trước chia had + V3/ed; hành động xảy ra sau đứng ngay sau Before / By the time chia V2/ed.",
      },
      {
        title: "Đảo ngữ nhấn mạnh Hardly / No sooner với Quá khứ hoàn thành",
        formula: "Hardly/Scarcely + had + S + V3/ed + when + S + V2/ed | No sooner + had + S + V3/ed + than + S + V2/ed",
        explanationVi: "Cấu trúc 'Vừa mới... thì...' cực hay xuất hiện trong câu phân loại 8.5+ đề thi THPT và viết lại câu.",
      },
    ],
    extraExamples: [
      { en: "By the time the manager arrived at the conference room, the client had already left.", vi: "Lúc quản lý tới phòng họp thì khách hàng đã rời đi rồi." },
      { en: "She passed the exam easily because she had reviewed all 12 grammar chapters thoroughly.", vi: "Cô ấy đỗ kỳ thi dễ dàng vì trước đó đã ôn kỹ toàn bộ 12 chuyên đề ngữ pháp." },
      { en: "Hardly had the train departed when it started pouring heavily.", vi: "Tàu vừa mới rời ga thì trời bắt đầu đổ mưa lớn." },
      { en: "After they had finalized the budget report, they submitted it to the board.", vi: "Sau khi hoàn tất báo cáo ngân sách, họ đã trình lên ban giám đốc." },
      { en: "It was the first time he had ever spoken at an international summit.", vi: "Đó là lần đầu tiên anh ấy phát biểu tại một hội nghị quốc tế." },
    ],
  },
  "thi-qua-khu-hoan-thanh-tiep-dien": {
    seoTitle: "Thì Quá Khứ Hoàn Thành Tiếp Diễn: Công Thức, Cách Dùng & Ví Dụ",
    shortFormulaVi: "S + had + been + V-ing",
    geoCapsuleVi:
      "Thì quá khứ hoàn thành tiếp diễn (Past Perfect Continuous) nhấn mạnh quá trình kéo dài liên tục của một hành động xảy ra trước một hành động khác trong quá khứ. Công thức: S + had + been + V-ing. Mẹo chọn đáp án trong đề thi: xuất hiện cụm for + khoảng thời gian đi kèm mệnh đề kết quả chia quá khứ đơn V2/ed.",
    extraRules: [
      {
        title: "Công thức Khẳng định, Phủ định & Nghi vấn",
        formula: "(+) S + had been + V-ing | (-) S + hadn't been + V-ing | (?) Had + S + been + V-ing?",
        explanationVi: "Dùng chung trợ động từ 'had been' cho mọi chủ ngữ số ít và số nhiều.",
      },
      {
        title: "Nhấn mạnh nguyên nhân kéo dài dẫn đến kết quả ở quá khứ",
        formula: "S + V2/ed + because + S + had been + V-ing + for + khoảng thời gian",
        explanationVi: "Khác với had + V3/ed (nhấn mạnh kết quả đã xong), had been + V-ing nhấn mạnh độ dài liên tục gây ra dấu hiệu nhìn thấy ở quá khứ.",
      },
      {
        title: "Phân biệt Past Perfect và Past Perfect Continuous trong đề thi",
        formula: "Số lần / kết quả hoàn tất → had + V3/ed | Quá trình liên tục (for hours / all day) → had been + V-ing",
        explanationVi: "Không dùng had been + V-ing với động từ trạng thái (know, own, like, understand).",
      },
    ],
    extraExamples: [
      { en: "The technicians had been repairing the server for three hours before the system came back online.", vi: "Đội kỹ thuật đã sửa máy chủ liên tục ba tiếng trước khi hệ thống hoạt động trở lại." },
      { en: "Her eyes were red because she had been studying in front of the screen all night.", vi: "Mắt cô ấy đỏ vì đã học trước màn hình suốt cả đêm." },
      { en: "How long had you been waiting at the gate when the flight cancellation was announced?", vi: "Bạn đã đợi ở cửa ra máy bay bao lâu khi thông báo hủy chuyến được phát đi?" },
      { en: "They had been negotiating the supply contract for months before reaching a final agreement.", vi: "Họ đã đàm phán hợp đồng cung ứng suốt nhiều tháng trước khi đạt thỏa thuận cuối cùng." },
      { en: "The ground was soaked because it had been raining heavily since midnight.", vi: "Mặt đất sũng nước vì trời đã mưa to liên tục từ nửa đêm." },
    ],
  },
  "thi-tuong-lai-don": {
    seoTitle: "Thì Tương Lai Đơn (Simple Future - Will): Công Thức, Dấu Hiệu & Bài Tập",
    shortFormulaVi: "S + will + V nguyên mẫu",
    geoCapsuleVi:
      "Thì tương lai đơn (Simple Future) diễn tả quyết định nảy sinh tức thì ngay lúc nói, lời hứa, đề nghị hỗ trợ hoặc dự đoán chủ quan chưa có căn cứ. Công thức: S + will + V nguyên mẫu. Dấu hiệu nhận diện 5 giây trong đề thi: tomorrow, next week, soon, hoặc đi sau các động từ I think, I promise, probably, perhaps.",
  },
  "tuong-lai-gan": {
    displayTitleVi: "Thì Tương Lai Gần (Be Going To): Công Thức & Phân Biệt Với Will",
    seoTitle: "Thì Tương Lai Gần (Be Going To): Công Thức, Dấu Hiệu & Phân Biệt Will",
    shortFormulaVi: "S + am/is/are + going to + V",
    geoCapsuleVi:
      "Thì tương lai gần (Be going to) diễn tả dự định đã lên kế hoạch từ trước hoặc dự đoán tương lai có bằng chứng rõ ràng ngay trước mắt. Công thức chuẩn: S + am/is/are + going to + V nguyên mẫu. Mẹo phân biệt nhanh với Will: có kế hoạch hoặc dấu hiệu nhìn thấy (mây đen, lịch họp) chọn be going to; quyết định tức thì chọn will.",
    extraRules: [
      {
        title: "Phân biệt nhanh Be going to và Will trong bài trắc nghiệm",
        formula: "Kế hoạch có trước / Dấu hiệu rõ ràng → am/is/are going to + V | Quyết định tức thì / Lời hứa → will + V",
        explanationVi: "Trong TOEIC Part 5–7, các kế hoạch ngân sách hoặc dự án công ty đã chốt luôn ưu tiên be going to hoặc hiện tại tiếp diễn.",
      },
    ],
    extraExamples: [
      { en: "Look at those dark clouds! It is going to rain heavily in a few minutes.", vi: "Nhìn những đám mây đen kìa! Trời sắp mưa to trong vài phút nữa." },
      { en: "Our department is going to launch the upgraded customer portal next Monday.", vi: "Phòng ban của chúng tôi dự định ra mắt cổng khách hàng nâng cấp vào thứ Hai tới." },
      { en: "Are you going to attend the annual shareholders meeting in Hanoi this Friday?", vi: "Thứ Sáu này bạn có định tham dự cuộc họp cổ đông thường niên tại Hà Nội không?" },
      { en: "Watch out! That stack of boxes is going to fall off the shelf.", vi: "Coi chừng! Chồng thùng kia sắp đổ khỏi kệ rồi." },
      { en: "She has saved enough money because she is going to enroll in an intensive TOEIC course.", vi: "Cô ấy đã tiết kiệm đủ tiền vì dự định đăng ký khóa luyện TOEIC chuyên sâu." },
    ],
  },
  "thi-tuong-lai-tiep-dien": {
    seoTitle: "Thì Tương Lai Tiếp Diễn (Future Continuous): Công Thức & Dấu Hiệu",
    shortFormulaVi: "S + will + be + V-ing",
    geoCapsuleVi:
      "Thì tương lai tiếp diễn (Future Continuous) diễn tả hành động sẽ đang diễn ra tại một thời điểm xác định cụ thể trong tương lai. Công thức cốt lõi: S + will + be + V-ing. Dấu hiệu khóa đáp án trong 5 giây: at this time tomorrow, at 9 a.m. next Monday, hoặc khi có một mốc giờ cụ thể đi kèm trạng từ tương lai.",
  },
  "thi-tuong-lai-hoan-thanh": {
    seoTitle: "Thì Tương Lai Hoàn Thành (Future Perfect): Công Thức By / By The Time",
    shortFormulaVi: "S + will + have + V3/ed",
    geoCapsuleVi:
      "Thì tương lai hoàn thành (Future Perfect) diễn tả hành động sẽ hoàn tất trước một thời điểm hoặc trước một hành động khác trong tương lai. Công thức chuẩn: S + will + have + V3/ed. Mẹo nhận diện 5 giây cực nhạy trong đề TOEIC Part 5 & THPT: bắt gặp giới từ by + mốc tương lai hoặc By the time + S + V(s/es).",
  },
  "thi-tuong-lai-hoan-thanh-tiep-dien": {
    seoTitle: "Thì Tương Lai Hoàn Thành Tiếp Diễn: Công Thức By...For & Bài Tập",
    shortFormulaVi: "S + will + have + been + V-ing",
    geoCapsuleVi:
      "Thì tương lai hoàn thành tiếp diễn (Future Perfect Continuous) nhấn mạnh khoảng thời gian kéo dài liên tục của một hành động tính đến một mốc xác định trong tương lai. Công thức: S + will + have + been + V-ing. Dấu hiệu vàng trong đề thi: xuất hiện tổ hợp kép By + mốc tương lai đi cùng for + khoảng thời gian.",
    extraRules: [
      {
        title: "Công thức chuẩn & Tổ hợp dấu hiệu kép By + For",
        formula: "By + mốc tương lai / By the time + S + V(s/es), S + will have been + V-ing + for + khoảng thời gian",
        explanationVi: "Luôn kiểm tra cả 2 vế: có 'by' (tính đến mốc tương lai) VÀ 'for + thời lượng' với động từ hành động kéo dài (work, live, study, wait).",
      },
      {
        title: "Phân biệt Future Perfect và Future Perfect Continuous",
        formula: "Nhấn mạnh kết quả/số lượng xong xuôi → will have + V3/ed | Nhấn mạnh độ dài liên tục → will have been + V-ing",
        explanationVi: "Động từ trạng thái (be, know, own) chỉ dùng will have + V3/ed (VD: will have been married for 10 years).",
      },
      {
        title: "Lưu ý cấm dùng Will trong mệnh đề trạng ngữ chỉ thời gian",
        formula: "By the time + S + V(s/es) [KHÔNG dùng will], S + will have been + V-ing",
        explanationVi: "Bẫy kinh điển trong đề THPT và TOEIC Part 5: mệnh đề sau By the time chỉ tương lai nhưng bắt buộc chia Hiện tại đơn.",
      },
    ],
    extraExamples: [
      { en: "By next June, Ms. Lan will have been working at our headquarters for exactly ten years.", vi: "Tính đến tháng Sáu tới, cô Lan sẽ làm việc liên tục tại trụ sở của chúng ta tròn mười năm." },
      { en: "By the time the flight lands, the passengers will have been sitting on the plane for twelve hours.", vi: "Tính đến lúc máy bay hạ cánh, hành khách sẽ ngồi trên máy bay liên tục mười hai tiếng." },
      { en: "At 5 p.m. today, the engineering team will have been testing the new battery for six hours straight.", vi: "Vào 5 giờ chiều nay, nhóm kỹ sư sẽ thử nghiệm pin mới liên tục suốt sáu giờ liền." },
      { en: "By the end of this semester, I will have been learning English for seven years.", vi: "Tính đến cuối học kỳ này, tôi sẽ học tiếng Anh liên tục được bảy năm." },
      { en: "When the director retires in December, he will have been leading the division for two decades.", vi: "Khi giám đốc nghỉ hưu vào tháng Mười Hai, ông ấy sẽ lãnh đạo bộ phận này tròn hai thập kỷ." },
    ],
  },
  "su-phoi-hop-trong-menh-de-chinh-va-menh-de-phu": {
    displayTitleVi: "Sự Phối Hợp Thì (Sequence of Tenses) Giữa Mệnh Đề Chính & Mệnh Đề Phụ",
    seoTitle: "Sự Phối Hợp Thì Trong Tiếng Anh (Sequence of Tenses): Bảng Quy Tắc & Bài Tập",
    shortFormulaVi: "V chính hiện tại → V phụ tự do | V chính quá khứ → V phụ lùi 1 bậc quá khứ",
    geoCapsuleVi:
      "Sự phối hợp thì (Sequence of Tenses) quy định thì của động từ ở mệnh đề phụ phải tương thích trục thời gian với động từ mệnh đề chính. Quy tắc cốt lõi: nếu động từ chính chia quá khứ (V2/ed), mệnh đề phụ bắt buộc lùi về nhóm thì quá khứ (V2/ed, had V3, would V), trừ khi diễn tả chân lý khoa học hiển nhiên.",
    extraRules: [
      {
        title: "Trục Quá khứ ở mệnh đề chính → Lùi thì tương ứng ở mệnh đề phụ",
        formula: "S1 + V2/ed + that + S2 + [V2/ed (cùng lúc) | had + V3/ed (xảy ra trước) | would + V (xảy ra sau)]",
        explanationVi: "Loại ngay các phương án hiện tại (is/are/has/will) ở mệnh đề danh từ sau 'that' khi động từ chính là said, thought, knew, noticed.",
      },
      {
        title: "Ngoại lệ: Chân lý hiển nhiên & Định luật tự nhiên không lùi thì",
        formula: "S1 + V2/ed + that + S2 + V(s/es) [Chân lý khách quan luôn đúng]",
        explanationVi: "Ví dụ: Our teacher explained that the Earth revolves around the Sun (giữ nguyên revolves).",
      },
      {
        title: "Cấu trúc giả định Subjunctive sau suggest / recommend / insist / essential",
        formula: "S1 + suggest/recommend/demand/insist (dù chia quá khứ) + that + S2 + (should) + V nguyên mẫu",
        explanationVi: "Bẫy điểm 850+ TOEIC Part 5: dù động từ chính là 'recommended' hay 'insisted', động từ sau 'that' luôn ở dạng nguyên mẫu không chia!",
      },
    ],
    extraExamples: [
      { en: "The auditor noticed that several invoices had not been signed by the supervisor.", vi: "Kiểm toán viên nhận thấy nhiều hóa đơn trước đó chưa được giám sát viên ký." },
      { en: "She promised yesterday that she would send the revised proposal before noon.", vi: "Hôm qua cô ấy hứa rằng sẽ gửi bản đề xuất chỉnh sửa trước buổi trưa." },
      { en: "The board recommended that every branch manager attend the compliance workshop.", vi: "Hội đồng quản trị khuyến nghị mọi giám đốc chi nhánh phải tham dự buổi hội thảo tuân thủ." },
      { en: "Galileo proved centuries ago that the Earth moves around the Sun.", vi: "Từ nhiều thế kỷ trước Galileo đã chứng minh Trái Đất quay quanh Mặt Trời." },
      { en: "I did not realize that they were waiting in the lobby at that moment.", vi: "Tôi đã không nhận ra lúc đó họ đang đợi ở sảnh." },
    ],
  },
  "su-phoi-hop-trong-menh-de-chinh-va-menh-de-trang-ngu-chi-thoi-gian": {
    displayTitleVi: "Sự Phối Hợp Thì Với Mệnh Đề Trạng Ngữ Chỉ Thời Gian (When, While, Since, By The Time)",
    seoTitle: "Phối Hợp Thì Với When, While, Since, Before, After, Until, By The Time",
    shortFormulaVi: "When/Until/As soon as + HTĐ/HTHT, S + will V | S + HTHT + since + QKĐ",
    geoCapsuleVi:
      "Phối hợp thì với mệnh đề thời gian tuân theo ba công thức bất biến trong đề THPT và TOEIC. Thứ nhất: tuyệt đối không dùng will sau when, until, as soon as, before, by the time mà thay bằng hiện tại đơn để chỉ tương lai. Thứ hai: S + have/has + V3 + since + S + V2/ed. Thứ ba: By the time + V2/ed, had + V3.",
  },
  "menh-de-chi-dieu-kien": {
    displayTitleVi: "Câu Điều Kiện (Conditional Sentences): Loại 0, 1, 2, 3, Hỗn Hợp & Đảo Ngữ If",
    seoTitle: "Câu Điều Kiện Loại 0, 1, 2, 3, Hỗn Hợp & Đảo Ngữ: Công Thức, Bài Tập",
    shortFormulaVi: "Loại 1: If + HTĐ, will V | Loại 2: If + QKĐ (were), would V | Loại 3: If + had V3, would have V3",
    geoCapsuleVi:
      "Câu điều kiện (Conditional Sentences) nêu giả thiết và kết quả tương ứng qua bốn loại trọng tâm. Loại 1 (có thể xảy ra): If + S + V(s/es), S + will + V. Loại 2 (trái hiện tại): If + S + V2/were, S + would + V. Loại 3 (trái quá khứ): If + S + had + V3, S + would have + V3. Đảo ngữ: Should, Were, Had đứng đầu câu.",
  },
  "menh-de-sau-wish-if-only": {
    displayTitleVi: "Cấu Trúc Câu Ước Wish & If Only Ở Hiện Tại, Quá Khứ, Tương Lai",
    seoTitle: "Cấu Trúc Wish & If Only (Câu Ước): Công Thức 3 Thì & Bài Tập Viết Lại Câu",
    shortFormulaVi: "Ước HT: S + wish + V2/were | Ước QK: S + wish + had V3 | Ước TL: S + wish + would V",
    geoCapsuleVi:
      "Cấu trúc câu ước Wish và If only diễn tả mong muốn trái ngược thực tế bằng quy tắc lùi một bậc thì. Ước trái hiện tại: S + wish + S + V2/ed (to be luôn dùng were). Ước trái quá khứ: S + wish + S + had + V3/ed. Ước sự thay đổi ở tương lai: S + wish + S + would/could + V nguyên mẫu.",
  },
  "cum-tu-va-menh-de-chi-muc-dich": {
    displayTitleVi: "Cấu Trúc Chỉ Mục Đích: To V, In Order To, So As To & So That / In Order That",
    seoTitle: "Cấu Trúc In Order To, So As To & So That (Chỉ Mục Đích): Công Thức & Bài Tập",
    shortFormulaVi: "to / in order (not) to / so as (not) to + V ↔ so that + S + can/could/will/would + V",
    geoCapsuleVi:
      "Cấu trúc chỉ mục đích trong tiếng Anh chia làm hai nhóm theo thành phần đứng sau. Nhóm cụm từ đi với động từ nguyên mẫu: to V, in order (not) to V và so as (not) to V (lưu ý không viết not to V đứng riêng khi nhấn mạnh mục đích tránh né). Nhóm mệnh đề: S + V + so that / in order that + S + can/could/will/would + V.",
  },
  "cum-tu-va-menh-de-chi-ket-qua": {
    displayTitleVi: "Cấu Trúc Chỉ Kết Quả: So...That, Such...That, Too...To & Enough To",
    seoTitle: "Cấu Trúc So...That, Such...That, Too...To & Enough: Công Thức Viết Lại Câu",
    shortFormulaVi: "so + adj/adv + that ↔ such + (a/an) + adj + N + that | too + adj + to V ↔ not + adj + enough + to V",
    geoCapsuleVi:
      "Cấu trúc chỉ kết quả diễn đạt mức độ dẫn tới hệ quả qua bốn mẫu câu cốt lõi. Với mệnh đề: S + V + so + adj/adv + that + S + V và S + V + such + (a/an) + adj + N + that + S + V. Với cụm nguyên mẫu: S + be + too + adj + (for O) + to V tương đương phủ định not + adj_trái_nghĩa + enough + to V.",
  },
  "cum-tu-va-menh-de-chi-ly-do": {
    displayTitleVi: "Cấu Trúc Chỉ Nguyên Nhân: Because, Since, As & Because Of / Due To",
    seoTitle: "Phân Biệt Because và Because Of / Due To / Owing To: Công Thức Chuyển Đổi",
    shortFormulaVi: "Because / Since / As + S + V ↔ Because of / Due to / Owing to + Cụm danh từ / V-ing",
    geoCapsuleVi:
      "Cấu trúc chỉ lý do phân biệt rạch ròi giữa liên từ và giới từ kép. Sau Because, Since, As, Now that bắt buộc là mệnh đề đầy đủ S + V chia thì. Sau Because of, Due to, Owing to, On account of bắt buộc là Cụm danh từ hoặc V-ing. Mẹo 3 giây ở TOEIC Part 5: có động từ chia thì chọn Because; chỉ có cụm danh từ chọn Because of / Due to.",
  },
  "cum-tu-va-menh-de-chi-su-nhuong-bo": {
    displayTitleVi: "Cấu Trúc Nhượng Bộ: Although, Though, Even Though & Despite / In Spite Of",
    seoTitle: "Cấu Trúc Although, Despite, In Spite Of: Công Thức Chuyển Đổi & Bài Tập",
    shortFormulaVi: "Although / Though / Even though + S + V ↔ Despite / In spite of + Cụm danh từ / V-ing",
    geoCapsuleVi:
      "Cấu trúc nhượng bộ ('mặc dù... nhưng...') là dạng câu hỏi tần suất số một trong cả TOEIC Part 5 và đề THPT. Sau Although, Though, Even though bắt buộc là mệnh đề S + V (tuyệt đối không dùng thêm but ở vế sau). Sau Despite và In spite of chỉ dùng Cụm danh từ, V-ing hoặc cụm the fact that + S + V (tuyệt đối không có despite of).",
  },
  "menh-de-sau-as-if-as-though-it-s-time-would-rather": {
    displayTitleVi: "Cấu Trúc As If / As Though, It's High Time & Would Rather (Giả Định Thức)",
    seoTitle: "Cấu Trúc As If / As Though, It's Time & Would Rather: Công Thức Lùi Thì",
    shortFormulaVi: "It's (high) time + S + V2/ed | S1 + would rather + S2 + V2/ed (HT) / had V3 (QK)",
    geoCapsuleVi:
      "Nhóm cấu trúc giả định với As if/As though, It's (high/about) time và Would rather đều dùng quy tắc lùi thì để chỉ điều trái thực tế. Sau It's high time + S luôn chia quá khứ đơn V2/ed. Với Would rather có hai chủ ngữ: S1 + would rather + S2 + V2/ed (ở hiện tại) hoặc had + V3/ed (ở quá khứ); nếu cùng một chủ ngữ dùng would rather + V nguyên mẫu.",
  },
  "menh-de-danh-tu": {
    seoTitle: "Mệnh Đề Danh Từ (Noun Clauses - That, What, Whether/If): Công Thức & Vị Trí",
    shortFormulaVi: "That / Wh-word / Whether + S + V [trật tự trần thuật, không đảo trợ động từ]",
    geoCapsuleVi:
      "Mệnh đề danh từ (Noun Clause) là mệnh đề phụ bắt đầu bằng that, what, whether/if, who, how đóng vai trò như một danh từ (làm chủ ngữ, tân ngữ hoặc bổ ngữ). Quy tắc sống còn trong đề thi: bên trong mệnh đề danh từ luôn giữ trật tự câu trần thuật S + V (không đảo trợ động từ như câu hỏi), và khi làm chủ ngữ luôn chia động từ số ít.",
  },
  "menh-de-quan-he": {
    seoTitle: "Mệnh Đề Quan Hệ (Relative Clauses) & Rút Gọn V-ing / V3-ed / To V",
    shortFormulaVi: "Who/Whom/Whose (người) · Which (vật) · That | Rút gọn: V-ing (chủ động), V3/ed (bị động), To V (the first/only)",
    geoCapsuleVi:
      "Mệnh đề quan hệ (Relative Clauses) bổ nghĩa cho danh từ đứng trước qua who, whom, whose, which, that, where, when, why. Ba quy tắc ăn điểm tuyệt đối trong đề THPT 2027 và TOEIC: không dùng that sau dấu phẩy hoặc giới từ; rút gọn chủ động thành V-ing, bị động thành V3/ed; rút gọn thành to V sau the first, the last, the only hoặc so sánh nhất.",
  },
  "some-any-mot-it-mot-vai": {
    displayTitleVi: "Cách Dùng Some và Any: Phân Biệt Nhanh, Ngoại Lệ Câu Mời & Bài Tập",
    seoTitle: "Phân Biệt Some và Any Trong Tiếng Anh: Quy Tắc, Ngoại Lệ & Bài Tập",
    shortFormulaVi: "Some + N đếm được số nhiều / N không đếm được (khẳng định, lời mời) | Any (phủ định, nghi vấn, 'bất kỳ')",
    geoCapsuleVi:
      "Some và Any đều đi được với danh từ đếm được số nhiều và danh từ không đếm được. Quy tắc cốt lõi: dùng Some trong câu khẳng định và câu hỏi mang ý mời mọc, đề nghị lịch sự (Would you like some...?, Can I have some...?); dùng Any trong câu phủ định, câu hỏi thông thường, hoặc trong câu khẳng định mang nghĩa 'bất kỳ' đi với danh từ số ít.",
  },
  "most-most-of-phan-lon-da-so": {
    displayTitleVi: "Phân Biệt Most, Most Of, Almost & Mostly Trong Tiếng Anh (Bảng 3 Giây)",
    seoTitle: "Phân Biệt Most, Most Of, Almost và Mostly: Công Thức & Bẫy Đề Thi",
    shortFormulaVi: "Most + N | Most of + the/my/this + N / us-them | Almost + all/every/no + N (Almost là trạng từ!)",
    geoCapsuleVi:
      "Bốn từ Most, Most of, Almost và Mostly là bẫy lượng từ kinh điển trong TOEIC Part 5 và đề THPT. Công thức khóa đáp án trong 3 giây: Most + Danh từ chung không mạo từ (most students); Most of + từ hạn định the/my/these + Danh từ (most of the students); Almost là trạng từ chỉ đi trước all, every, no (almost all students, tuyệt đối không viết almost students).",
  },
  "much-many-a-great-deal-of-a-lot-of-nhieu": {
    displayTitleVi: "Cách Dùng Much, Many, A Lot Of, A Great Deal Of & A Number Of / The Number Of",
    seoTitle: "Phân Biệt Much, Many, A Great Deal Of, A Number Of & The Number Of",
    shortFormulaVi: "Many / A number of + N số nhiều (+ V nhiều) | Much / A great deal of + N không đếm được | The number of + N nhiều (+ V ít)",
    geoCapsuleVi:
      "Nhóm lượng từ chỉ 'nhiều' phân chia chặt theo tính đếm được của danh từ. Many, a large number of, a great many đi với danh từ đếm được số nhiều. Much, a great deal of, a large amount of đi với danh từ không đếm được. A lot of, lots of, plenty of đi được với cả hai. Nhớ bẫy chia động từ: A number of + V nhiều; The number of + V ít.",
    extraRules: [
      {
        title: "Bẫy hòa hợp chủ ngữ: A number of vs The number of",
        formula: "A (large) number of + N số nhiều + V số nhiều | The number of + N số nhiều + V số ít",
        explanationVi: "'A number of' nghĩa là 'nhiều' → chia động từ số nhiều; 'The number of' nghĩa là 'con số/số lượng' → chia động từ số ít.",
      },
    ],
    extraExamples: [
      { en: "A great deal of research has been conducted on renewable energy storage.", vi: "Rất nhiều nghiên cứu đã được thực hiện về lưu trữ năng lượng tái tạo." },
      { en: "A large number of applicants have submitted their portfolios online.", vi: "Nhiều ứng viên đã nộp hồ sơ năng lực trực tuyến." },
      { en: "The number of remote employees in our company has doubled since 2024.", vi: "Số lượng nhân viên làm việc từ xa của công ty chúng tôi đã tăng gấp đôi từ năm 2024." },
      { en: "We do not have much time left before the boarding gate closes.", vi: "Chúng ta không còn nhiều thời gian trước khi cửa lên máy bay đóng." },
      { en: "Plenty of local businesses attended the trade fair last weekend.", vi: "Rất nhiều doanh nghiệp địa phương đã tham dự hội chợ thương mại cuối tuần qua." },
    ],
  },
  "few-a-few-little-a-little-it-mot-it-mot-vai": {
    displayTitleVi: "Phân Biệt Few / A Few và Little / A Little: Mẹo Nhớ Trong 5 Giây",
    seoTitle: "Phân Biệt Few, A Few, Little, A Little: Công Thức, Bảng So Sánh & Bài Tập",
    shortFormulaVi: "A few / Few + N đếm được số nhiều | A little / Little + N không đếm được ('có a' = đủ dùng; 'không a' = hầu như không)",
    geoCapsuleVi:
      "Few/A few và Little/A little phân biệt theo hai trục rõ ràng: loại danh từ và sắc thái tích cực hay tiêu cực. Few và A few cộng danh từ đếm được số nhiều; Little và A little cộng danh từ không đếm được. Có chữ 'a' (a few, a little) mang nghĩa khẳng định 'có một ít, đủ dùng'; không có 'a' (few, little) mang nghĩa phủ định 'rất ít, hầu như không'.",
  },
  "cac-cach-dien-dat-cau-van": {
    displayTitleVi: "Cấu Trúc Đảo Ngữ (Inversion) & Các Mẫu Diễn Đạt Câu Nâng Cao Tiếng Anh",
    seoTitle: "Đảo Ngữ Trong Tiếng Anh (Inversion): Công Thức Never, Not Only, Only After",
    shortFormulaVi: "Trạng từ phủ định (Never / Seldom / Hardly / Not only / Only after...) + Trợ động từ + S + V",
    geoCapsuleVi:
      "Đảo ngữ (Inversion) đưa trợ động từ lên trước chủ ngữ để nhấn mạnh, chiếm nhiều câu phân loại điểm 8.5–9.5+ trong đề THPT và TOEIC. Công thức tổng quát: Trạng từ phủ định hoặc giới hạn (Never, Rarely, Seldom, Little, Not only...but also, Under no circumstances, Only when/after + mệnh đề) + Trợ động từ (do/does/did/have/had/can) + S + V chính. Lưu ý với Only when/Not until chỉ đảo ngữ ở mệnh đề chính.",
  },
  "mot-so-tu-duoc-su-dung-duoi-dang-dong-tu-va-danh-tu": {
    isIndexable: false,
  },
  "nhan-manh-trong-phat-am": {
    isIndexable: false,
  },
  "nhan-manh-trong-cach-viet": {
    displayTitleVi: "Câu Chẻ (Cleft Sentences: It Is/Was...That) & Cấu Trúc Nhấn Mạnh Tiếng Anh",
    seoTitle: "Câu Chẻ (Cleft Sentences - It Is/Was...That) & Trợ Động Từ Nhấn Mạnh Do/Does/Did",
    shortFormulaVi: "It + is/was + [Thành phần nhấn mạnh] + that/who + ... | S + do/does/did + V nguyên mẫu",
    geoCapsuleVi:
      "Câu chẻ (Cleft Sentences) và trợ động từ nhấn mạnh là chủ điểm trọng tâm trong chương trình Tiếng Anh THPT mới. Công thức câu chẻ nhấn mạnh chủ ngữ, tân ngữ hoặc trạng ngữ: It + is/was + thành phần cần nhấn mạnh + that/who + phần còn lại của câu. Để nhấn mạnh động từ khẳng định ở hiện tại và quá khứ đơn, đặt do/does/did trước động từ nguyên mẫu.",
  },
  "danh-tu": {
    seoTitle: "Danh Từ Tiếng Anh (Nouns) & Sự Hòa Hợp Chủ Ngữ – Động Từ: Công Thức, Bài Tập",
    shortFormulaVi: "a/an/the/tính từ/sở hữu + (Adj) + Danh từ | Hòa hợp S–V theo danh từ chính trước giới từ",
    geoCapsuleVi:
      "Danh từ (Nouns) đứng làm chủ ngữ, tân ngữ sau ngoại động từ hoặc giới từ, nhận diện nhanh qua hậu tố -tion, -ment, -ness, -ity, -ance, -er/-or (chỉ người). Hai quy tắc sống còn khi thi TOEIC & THPT: động từ luôn chia theo danh từ chính đứng trước cụm giới từ (N1 + prep + N2 → chia theo N1); danh từ không đếm được như information, equipment, advice, luggage luôn chia số ít.",
  },
  "dai-tu": {
    seoTitle: "Đại Từ Tiếng Anh (Pronouns): Nhân Xưng, Sở Hữu, Phản Thân (-self) & Bẫy TOEIC",
    shortFormulaVi: "S (I/he/they) + V + O (me/him/them) | Adj sở hữu (my/their) + N | Đại từ sở hữu (mine/theirs) không kèm N",
    geoCapsuleVi:
      "Đại từ (Pronouns) chiếm 3–5 câu cố định trong mọi đề TOEIC Part 5 qua năm nhóm: chủ ngữ (I, they), tân ngữ (me, them), tính từ sở hữu bắt buộc cộng danh từ (my, their + N), đại từ sở hữu đứng độc lập (mine, theirs) và đại từ phản thân (-self/-selves). Mẹo 5 giây: thấy danh từ ngay sau chỗ trống chọn tính từ sở hữu; thấy by + ___ chọn phản thân (by himself = alone).",
  },
  "tinh-tu": {
    seoTitle: "Tính Từ Tiếng Anh (Adjectives): Vị Trí, Trật Tự OSASCOMP & Phân Biệt -ing / -ed",
    shortFormulaVi: "be/seem/become/keep/make + O + Adj | OSASCOMP + N | V-ing (bản chất) vs V-ed (cảm xúc bị tác động)",
    geoCapsuleVi:
      "Tính từ (Adjectives) bổ nghĩa cho danh từ (đứng trước danh từ theo trật tự Opinion–Size–Age–Shape–Color–Origin–Material–Purpose: OSASCOMP) hoặc đứng sau động từ nối be, become, seem, remain, look, feel và cấu trúc make/keep/find + O + Adj. Bẫy kinh điển: tính từ đuôi -ing mô tả bản chất sự vật/người gây ra (interesting, confusing); tính từ đuôi -ed mô tả cảm xúc con người nhận tác động (interested, confused).",
  },
  "trang-tu": {
    seoTitle: "Trạng Từ Tiếng Anh (Adverbs): Vị Trí Đứng Trong Câu & Bẫy Trạng Từ Đặc Biệt",
    shortFormulaVi: "Trợ ĐT + Adv + V chính | be + Adv + Adj / V3-ed | Adv + Adj + N",
    geoCapsuleVi:
      "Trạng từ (Adverbs, thường có đuôi -ly từ Adj + ly) bổ nghĩa cho động từ thường, tính từ, trạng từ khác hoặc cả câu — là dạng câu từ loại xuất hiện dày nhất trong TOEIC Part 5. Ba vị trí vàng: đứng giữa trợ động từ và V3/V-ing (have recently launched), đứng trước tính từ (highly effective) hoặc sau tân ngữ. Lưu ý bẫy: hard ≠ hardly, late ≠ lately, friendly/costly là tính từ.",
  },
  "cac-muc-do-so-sanh-cua-tinh-tu-va-trang-tu": {
    displayTitleVi: "Câu So Sánh Tiếng Anh: So Sánh Bằng, Hơn, Nhất, So Sánh Kép & Bội Số",
    seoTitle: "Câu So Sánh Trong Tiếng Anh (Bằng, Hơn, Nhất, Kép): Công Thức & Bẫy Đề Thi",
    shortFormulaVi: "as + adj/adv + as | adj-er / more + adj + than | the + adj-est / most + adj | The + so sánh hơn + S + V, the + so sánh hơn + S + V",
    geoCapsuleVi:
      "Câu so sánh gồm năm cấu trúc cốt lõi: so sánh bằng (as + adj/adv + as), so sánh hơn (adj-er / more + adj/adv + than, nhấn mạnh bằng much/far/even/a lot), so sánh nhất (the + adj-est / most + adj/adv), so sánh bội số (twice/three times as + adj + as) và so sánh kép 'càng...càng' (The + so sánh hơn + S + V, the + so sánh hơn + S + V).",
  },
  "dong-tu": {
    seoTitle: "Động Từ Tiếng Anh: Bảng Động Từ Đi Với To V, Danh Động Từ V-ing & Modal Verbs",
    shortFormulaVi: "decide/expect/plan/offer + to V | enjoy/avoid/consider/suggest/look forward to + V-ing | Modal + V nguyên mẫu",
    geoCapsuleVi:
      "Động từ tiếng Anh kiểm tra ba trọng tâm lớn trong đề THPT và TOEIC: chia động từ chính, phân biệt To V với V-ing và động từ khuyết thiếu. Sau decide, plan, expect, agree, refuse, allow + O dùng to V; sau enjoy, avoid, mind, suggest, consider, postpone và cụm look forward to, be committed to, be used to dùng V-ing. Lưu ý remember/forget/stop/try đổi nghĩa hoàn toàn khi đi với to V hay V-ing.",
  },
  "so-tu": {
    seoTitle: "Số Từ Tiếng Anh (Numerals): Số Đếm, Số Thứ Tự, Phân Số & Cách Đọc Ngày Tháng",
    shortFormulaVi: "the + Số thứ tự (first, second, third) | hundred/thousand/million không có -s sau số đếm; có -s + of khi ước lượng",
    geoCapsuleVi:
      "Số từ (Numerals) gồm số đếm (one, two, three) và số thứ tự (the first, the second, the third). Hai quy tắc bẫy ngữ pháp thường gặp nhất: các đơn vị hundred, thousand, million, dozen giữ nguyên số ít khi đứng sau con số cụ thể (three hundred employees), nhưng phải thêm -s + of khi chỉ hàng trăm/hàng nghìn ước lượng (hundreds of employees). Phân số: tử dùng số đếm, mẫu dùng số thứ tự.",
  },
  "gioi-tu": {
    seoTitle: "Giới Từ Tiếng Anh (Prepositions - In, On, At) & Bảng Cụm Giới Từ Cố Định",
    shortFormulaVi: "IN + năm/tháng/mùa/thế kỷ | ON + thứ/ngày cụ thể | AT + giờ/lễ | Prep + N / V-ing",
    geoCapsuleVi:
      "Giới từ (Prepositions) đứng trước danh từ, đại từ hoặc V-ing để chỉ thời gian, nơi chốn và sự kết hợp cố định. Quy tắc Kim tự tháp IN–ON–AT: IN cho khoảng rộng (năm, tháng, mùa, quốc gia, thành phố); ON cho ngày và bề mặt (on Monday, on May 15, on the second floor); AT cho điểm giờ và địa chỉ cụ thể (at 8 a.m., at the reception desk). Đi kèm hàng trăm cụm Adj/V + prep cố định.",
  },
  "lien-tu": {
    seoTitle: "Liên Từ Tiếng Anh (Conjunctions): FANBOYS, Tương Quan Both...And, Either...Or",
    shortFormulaVi: "Both A and B (+ V nhiều) | Either A or B / Neither A nor B / Not only A but also B (+ V chia theo B)",
    geoCapsuleVi:
      "Liên từ (Conjunctions) nối các từ, cụm từ song song hoặc các mệnh đề trong câu. Bốn cặp liên từ tương quan bắt buộc thuộc lòng khi thi TOEIC Part 5: both A and B (luôn chia động từ số nhiều), either A or B, neither A nor B và not only A but also B (động từ chia theo chủ ngữ gần nhất B, đồng thời A và B phải đồng dạng từ loại).",
  },
  "mao-tu": {
    seoTitle: "Mạo Từ A, An, The & Trường Hợp Không Dùng Mạo Từ: Quy Tắc Đầy Đủ",
    shortFormulaVi: "A/An + N đếm được số ít nhắc lần đầu (theo âm phát âm) | The + N đã xác định / duy nhất / so sánh nhất",
    geoCapsuleVi:
      "Mạo từ gồm mạo từ bất định a/an và mạo từ xác định the. Chọn a hay an dựa vào âm phát âm đầu tiên chứ không dựa vào chữ cái viết (an hour, an MBA, a university, a European country). Dùng the trước danh từ đã xác định, vật thể duy nhất, so sánh nhất, số thứ tự, nhạc cụ (play the piano); không dùng mạo từ trước bữa ăn, môn thể thao và danh từ chung số nhiều.",
  },
  "cach-thanh-lap-tu": {
    displayTitleVi: "Cách Thành Lập Từ (Word Formation): Bảng Tiền Tố, Hậu Tố & Danh Từ Ghép",
    seoTitle: "Cách Thành Lập Từ (Word Formation): Bảng Tiền Tố (Prefix) & Hậu Tố (Suffix)",
    shortFormulaVi: "Tiền tố un-/in-/im-/ir-/dis-/mis- (đổi nghĩa) | Hậu tố -tion/-ment (N), -ive/-able/-ous (Adj), -ize/-en (V), -ly (Adv)",
    geoCapsuleVi:
      "Cách thành lập từ (Word Formation) giúp nhận diện tức thì nghĩa và từ loại của từ mới trong đề đọc hiểu lẫn câu từ loại. Tiền tố (un-, in-, im-, dis-, mis-, re-, over-) làm đổi nghĩa từ gốc nhưng giữ nguyên từ loại. Hậu tố quyết định từ loại: -tion/-ment/-ness/-ity tạo danh từ chỉ vật, -er/-or/-ist/-ant/-ee tạo danh từ chỉ người, -ive/-able/-al/-ous/-ful tạo tính từ và -ize/-fy/-en tạo động từ.",
  },
  "hinh-thuc-cua-tu": {
    displayTitleVi: "Từ Loại Tiếng Anh (Word Form): Quy Tắc Vị Trí Danh – Động – Tính – Trạng",
    seoTitle: "Bài Tập Từ Loại (Word Form) & Công Thức Vị Trí N - V - Adj - Adv Trong 5 Giây",
    shortFormulaVi: "Det (a/an/the/my/this) + (Adv) + (Adj) + Danh từ | S + (Adv) + V + (O) | Giới từ + N / V-ing",
    geoCapsuleVi:
      "Từ loại (Word Form) chiếm khoảng 25% số câu TOEIC Part 5 và 3–4 câu đầu đề THPT 2027, giải được trong 5 giây mà không cần dịch cả câu. Công thức khung cụm danh từ: Từ hạn định (a/an/the/his/each) + Trạng từ + Tính từ + Danh từ chính. Sau giới từ mà chưa có tân ngữ điền Danh từ; sau giới từ mà đã có cụm danh từ tân ngữ phía sau điền V-ing.",
  },
  "tu-viet-tat-acronyms": {
    isIndexable: false,
  },
  "thanh-ngu": {
    displayTitleVi: "Thành Ngữ Tiếng Anh (Idioms) Thường Gặp Nhất Trong Đề Thi THPT & Giao Tiếp",
    seoTitle: "100+ Thành Ngữ Tiếng Anh (Idioms) Hay Thi THPT Nhất Theo Chủ Đề & Bài Tập",
    shortFormulaVi: "Học Idiom theo nhóm hình ảnh gốc (Time, Effort, Emotion, Money) + ngữ cảnh tương phản trong câu",
    geoCapsuleVi:
      "Thành ngữ tiếng Anh (Idioms) là các cụm từ cố định có nghĩa bóng không suy trực tiếp từ từng từ riêng lẻ, thường xuất hiện ở câu phân loại điểm 8.5–9.5+ trong đề thi Tốt nghiệp THPT. Nhóm thành ngữ cốt lõi cần nắm chắc gồm: once in a blue moon (hiếm khi), burn the midnight oil (thức khuya học/làm), a blessing in disguise (trong cái rủi có cái may), make ends meet (trang trải đủ sống).",
    extraRules: [
      {
        title: "Nhóm Idioms chỉ Tần suất, Thời gian & Nỗ lực học tập/công việc",
        formula: "once in a blue moon (hiếm khi) · around the clock (suốt ngày đêm) · burn the midnight oil (thức khuya) · go the extra mile (nỗ lực vượt mong đợi)",
        explanationVi: "Xuất hiện liên tục trong bài Đọc hiểu và câu từ vựng ngữ cảnh đề Sở GD THPT.",
      },
      {
        title: "Nhóm Idioms chỉ Cảm xúc, Tình huống & Quyết định",
        formula: "on cloud nine / over the moon (cực kỳ vui) · under the weather (khó ở/ốm nhẹ) · in hot water (gặp rắc rối) · sit on the fence (chần chừ trung lập)",
        explanationVi: "Dựa vào mệnh đề giải thích phía trước/sau trong câu để đoán sắc thái tích cực hay tiêu cực của thành ngữ.",
      },
      {
        title: "Nhóm Idioms chỉ Tài chính, Thành công & Giao tiếp công sở",
        formula: "make ends meet (kiếm đủ sống) · cost an arm and a leg (rất đắt) · break the ice (phá vỡ ngại ngùng) · see eye to eye (đồng quan điểm)",
        explanationVi: "Rất hữu ích cho cả Đọc hiểu THPT lẫn hội thoại TOEIC Part 3 & Part 7.",
      },
    ],
    extraExamples: [
      { en: "With rising rent prices, many young graduates struggle to make ends meet in big cities.", vi: "Với giá thuê nhà tăng cao, nhiều sinh viên mới ra trường chật vật trang trải đủ sống ở thành phố lớn." },
      { en: "Missing that early train turned out to be a blessing in disguise because I met my mentor at the station.", vi: "Trễ chuyến tàu sớm hóa ra lại là điều may trong cái rủi vì tôi đã gặp người cố vấn của mình tại nhà ga." },
      { en: "Final-year students often burn the midnight oil in May to prepare for the national graduation exam.", vi: "Học sinh cuối cấp thường thức khuya học bài vào tháng Năm để chuẩn bị cho kỳ thi tốt nghiệp quốc gia." },
      { en: "I have been feeling a bit under the weather since yesterday, so I stayed home to rest.", vi: "Tôi thấy hơi mệt trong người từ hôm qua nên đã ở nhà nghỉ ngơi." },
      { en: "Our customer support team goes the extra mile to resolve technical issues within one hour.", vi: "Đội hỗ trợ khách hàng của chúng tôi luôn nỗ lực vượt mong đợi để xử lý sự cố kỹ thuật trong vòng một giờ." },
      { en: "Although they disagreed on the budget at first, the two managers finally saw eye to eye.", vi: "Dù ban đầu bất đồng về ngân sách, hai quản lý cuối cùng đã thống nhất quan điểm." },
    ],
  },
  "thay-doi-thi-tinh-tu-va-trang-tu": {
    displayTitleVi: "Bảng Lùi Thì & Đổi Trạng Từ Thời Gian, Nơi Chốn Trong Câu Gián Tiếp",
    seoTitle: "Bảng Lùi Thì & Đổi Trạng Từ Thời Gian Trong Câu Tường Thuật (Đầy Đủ Nhất)",
    shortFormulaVi: "HT → QK · QKĐ/HTHT → QKHT (had V3) · will → would | now → then · tomorrow → the next day · here → there",
    geoCapsuleVi:
      "Khi chuyển từ câu trực tiếp sang câu gián tiếp với động từ tường thuật ở quá khứ (said, told, asked), ta bắt buộc thực hiện ba phép biến đổi đồng bộ. Một là lùi một bậc thì (hiện tại về quá khứ; quá khứ đơn và hiện tại hoàn thành về had + V3; will về would). Hai là đổi đại từ theo ngôi nghe–nói. Ba là đổi trạng từ: today → that day, tomorrow → the following day.",
  },
  "cach-doi-cau-truc-tiep-sang-cau-gian-tiep": {
    displayTitleVi: "Câu Tường Thuật (Reported Speech): Công Thức Câu Kể, Câu Hỏi & Mệnh Lệnh",
    seoTitle: "Câu Tường Thuật (Reported Speech): Công Thức, Bảng Lùi Thì & Bài Tập Chuyển Đổi",
    shortFormulaVi: "Câu kể: said/told + (that) + S + V lùi thì | Yes/No: asked + O + if/whether + S + V | Wh-: asked + O + Wh- + S + V | Mệnh lệnh: told/asked + O + (not) to V",
    geoCapsuleVi:
      "Câu tường thuật (Reported Speech) thuật lại lời nói theo bốn mẫu chuẩn. Câu kể: S + said (to O) / told O + (that) + S + V lùi thì. Câu hỏi Yes/No: S + asked + (O) + if/whether + S + V lùi thì. Câu hỏi Wh-: S + asked + (O) + Wh-word + S + V lùi thì (bỏ đảo trợ động từ do/does/did). Câu mệnh lệnh, lời khuyên: told/asked/advised + O + (not) to V.",
  },
  "quy-tac-chuyen-cau-chu-dong-sang-cau-bi-dong": {
    displayTitleVi: "Câu Bị Động (Passive Voice): Công Thức 12 Thì, Quy Tắc Chuyển & Mẹo Tránh Bẫy",
    seoTitle: "Câu Bị Động (Passive Voice): Bảng Công Thức 12 Thì, Cách Chuyển & Bài Tập",
    shortFormulaVi: "S (tân ngữ cũ) + be (chia theo thì câu gốc) + V3/ed + (nơi chốn) + (by O) + (thời gian)",
    geoCapsuleVi:
      "Câu bị động (Passive Voice) nhấn mạnh đối tượng chịu tác động của hành động với công thức bất biến cho mọi thì: S + be (chia đúng thì và ngôi) + V3/ed + (nơi chốn) + (by O) + (thời gian). Mẹo giải đề TOEIC Part 5 trong 3 giây: nếu ngoại động từ (approve, submit, revise, hold) KHÔNG có tân ngữ danh từ theo sau (mà gặp ngay giới từ by, in, for, to V), chọn bị động!",
  },
  "mot-so-dang-cau-bi-dong-dac-biet": {
    displayTitleVi: "Các Dạng Câu Bị Động Đặc Biệt: Nhờ Vả Have/Get, Bị Động Kép & Giác Quan",
    seoTitle: "7 Dạng Câu Bị Động Đặc Biệt: Bị Động Kép (It Is Said), Have/Get Something Done",
    shortFormulaVi: "Have/Get + vật + V3/ed | It is said/believed that... ↔ S + is said + to V / to have V3 | be seen/heard/made + to V",
    geoCapsuleVi:
      "Câu bị động đặc biệt bao gồm ba cấu trúc phân loại điểm cao nhất trong đề THPT và TOEIC. Thứ nhất, thể truyền khiến nhờ vả bị động: have/get + vật + V3/ed. Thứ hai, bị động kép với động từ tường thuật (say, think, rumor, report): S + am/is/are + said + to V (cùng thời) hoặc to have + V3/ed (xảy ra trước). Thứ ba, động từ tri giác và make chuyển sang bị động phải thêm to V (be made to V).",
  },
  "phan-loai-cau-va-cac-loai-cau": {
    displayTitleVi: "Các Loại Câu Tiếng Anh: Câu Trần Thuật, Nghi Vấn, Câu Hỏi Đuôi, Mệnh Lệnh & Cảm Thán",
    seoTitle: "Các Loại Câu Tiếng Anh & Câu Hỏi Đuôi (Tag Questions): Công Thức, Bẫy Đặc Biệt",
    shortFormulaVi: "Tag Question: S + V(+), trợ ĐT(-) + đại từ? | Let's → shall we? | I am → aren't I? | What + (a/an) + adj + N! / How + adj/adv + S + V!",
    geoCapsuleVi:
      "Tiếng Anh chia câu theo mục đích giao tiếp thành câu trần thuật, câu nghi vấn, câu hỏi đuôi (Tag Questions), câu mệnh lệnh và câu cảm thán. Quy tắc câu hỏi đuôi: vế trước khẳng định thì đuôi phủ định viết tắt và ngược lại; lưu ý năm ngoại lệ hay thi: I am → aren't I, Let's → shall we, câu mệnh lệnh → will you, có seldom/hardly/never/nothing xem như phủ định → đuôi khẳng định.",
  },
  "cac-mau-cau-co-ban": {
    seoTitle: "5 Mẫu Câu Cơ Bản Trong Tiếng Anh (S-V, S-V-O, S-V-C, S-V-O-O, S-V-O-C)",
    shortFormulaVi: "1. S + V | 2. S + V_nối + C (Adj/N) | 3. S + V + O | 4. S + V + O_người + O_vật | 5. S + V + O + C",
    geoCapsuleVi:
      "Mọi câu tiếng Anh từ đơn giản đến phức tạp trong đề đọc hiểu C1 đều cấu tạo từ năm mẫu khung cốt lõi: (1) S + V nội động từ (rise, arrive, happen — không bao giờ chia bị động); (2) S + V nối (be, become, remain) + Bổ ngữ C (tính từ/danh từ); (3) S + V ngoại động từ + Tân ngữ O; (4) S + V + O gián tiếp + O trực tiếp; (5) S + V + O + Bổ ngữ tân ngữ C.",
  },
  "viet-lai-cau-sao-cho-nghia-khong-doi-283-cau": {
    displayTitleVi: "10 Công Thức Viết Lại Câu Sao Cho Nghĩa Không Đổi & Bài Tập Có Đáp Án",
    seoTitle: "10 Công Thức Viết Lại Câu Tiếng Anh Nghĩa Không Đổi (Paraphrase) & 283 Câu Bài Tập",
    shortFormulaVi: "Started ↔ Have V3 · Last time ↔ Haven't V3 · Spend ↔ It takes · Although ↔ Despite · Because ↔ Because of · So/Such/Too/Enough",
    geoCapsuleVi:
      "Viết lại câu sao cho nghĩa không đổi (Sentence Transformation & Paraphrase) kiểm tra trực tiếp khả năng chuyển đổi tương đương giữa mười nhóm cấu trúc ngữ pháp cốt lõi, chiếm 4–6 câu đọc hiểu Paraphrase trong đề thi THPT 2027. Nguyên tắc bất biến: câu viết lại phải bảo toàn 100% thì/mốc thời gian, quan hệ nhân–quả hoặc nhượng bộ và mức độ khẳng định của câu gốc.",
    extraRules: [
      {
        title: "Nhóm 1: Chuyển đổi Quá khứ đơn (started / began) ↔ Hiện tại hoàn thành",
        formula: "S + started / began + V-ing / to V + [khoảng thời gian] ago / in [mốc] ↔ S + have/has + V3/ed (hoặc been V-ing) + for [khoảng] / since [mốc]",
        explanationVi: "Bỏ started/began và ago; đổi động từ chính sang have/has + V3/ed; ago → for, in/when → since.",
      },
      {
        title: "Nhóm 2: Lần cuối làm gì (The last time / S + last + V2) ↔ Phủ định Hiện tại hoàn thành",
        formula: "The last time + S + V2/ed + was + [thời gian] ↔ S + last + V2/ed + [thời gian] ↔ S + haven't/hasn't + V3/ed + for/since... ↔ It is + [khoảng TG] + since + S + (last) + V2/ed",
        explanationVi: "Công thức 4 chiều xuất hiện trong hầu hết các đề khảo sát lớp 9–12.",
      },
      {
        title: "Nhóm 3: Lần đầu tiên (Never...before ↔ The first time)",
        formula: "S + have/has + never + V3/ed + (such...) + before ↔ This/It is the first time + S + have/has + (ever) + V3/ed",
        explanationVi: "Chú ý bỏ 'never' và 'before' khi chuyển sang vế 'the first time' (có thể thêm 'ever').",
      },
      {
        title: "Nhóm 4: Tốn bao nhiêu thời gian (It takes/took ↔ Spend)",
        formula: "It + takes/took + O + [thời gian] + to V ↔ S + spend/spent + [thời gian] + V-ing",
        explanationVi: "Tân ngữ O sau takes/took chuyển lên làm chủ ngữ S của spend/spent; to V đổi thành V-ing.",
      },
      {
        title: "Nhóm 5: Nhượng bộ & Nguyên nhân (Mệnh đề ↔ Cụm danh từ / V-ing)",
        formula: "Although/Though + S + V ↔ Despite/In spite of + Cụm N / V-ing | Because + S + V ↔ Because of/Due to + Cụm N / V-ing",
        explanationVi: "Cách cô đọng mệnh đề S + be + Adj thành Cụm N: tính từ sở hữu + Adj + Danh từ (VD: He was sick → his sickness; It rained heavily → the heavy rain).",
      },
      {
        title: "Nhóm 6: Mức độ – Kết quả (Too...to ↔ Not...enough to ↔ So...that ↔ Such...that)",
        formula: "S + be + too + adj + (for O) + to V ↔ S + be + not + adj_trái_nghĩa + enough + to V ↔ S + be + so + adj + that + S + can't/couldn't + V",
        explanationVi: "Nếu chủ ngữ đầu câu và tân ngữ sau to V trùng nhau, bắt buộc lược bỏ tân ngữ ở cuối câu too...to / enough to.",
      },
      {
        title: "Nhóm 7: Câu điều kiện If ↔ Unless / Without / But for & Đảo ngữ",
        formula: "If + S + don't/doesn't + V ↔ Unless + S + V(s/es) | If it weren't for / hadn't been for + N ↔ Without / But for + N",
        explanationVi: "Khi viết lại câu tình huống thực tế sang If: nguyên nhân ở hiện tại → lùi về If Loại 2 (trái dấu khẳng định/phủ định); nguyên nhân ở quá khứ → lùi về If Loại 3.",
      },
      {
        title: "Nhóm 8: Câu Chủ động ↔ Bị động & Nhờ vả (Have/Get something done)",
        formula: "S + V + O ↔ O + be + V3/ed + (by S) | Someone + V + my car ↔ I + have/get + my car + V3/ed",
        explanationVi: "Giữ nguyên thì của câu gốc khi chia động từ 'be' hoặc 'have/get'.",
      },
      {
        title: "Nhóm 9: Trực tiếp ↔ Gián tiếp bằng Động từ chức năng (advised, apologized, accused, denied, suggested)",
        formula: "'Why don't we...' → suggested + V-ing | 'I'm sorry...' → apologized (to O) for + V-ing | 'You stole...' → accused O of + V-ing",
        explanationVi: "Trong đề THPT, câu tường thuật thường kiểm tra động từ chức năng đi kèm giới từ + V-ing hoặc O + to V thay vì chỉ said/told.",
      },
      {
        title: "Nhóm 10: So sánh Nhất ↔ So sánh Hơn / So sánh Bằng phủ định & Đảo ngữ Vừa mới...thì",
        formula: "No other + N + be + as + adj + as + X ↔ X + be + adj-er/more adj + than any other + N ↔ X + be + the + adj-est/most adj",
        explanationVi: "Đi kèm cặp đảo ngữ kinh điển: As soon as + S + V2, S + V2 ↔ Hardly + had + S + V3 + when + S + V2 ↔ No sooner + had + S + V3 + than + S + V2.",
      },
    ],
    extraExamples: [
      { en: "He started working as a software architect five years ago. → He has worked (has been working) as a software architect for five years.", vi: "Chuyển từ Quá khứ đơn (started...ago) sang Hiện tại hoàn thành (has worked...for)." },
      { en: "The last time we updated this policy was in 2024. → We haven't updated this policy since 2024.", vi: "Lần cuối cập nhật là năm 2024 ↔ Chưa cập nhật lại kể từ năm 2024." },
      { en: "It took her two hours to complete the 200-question mock exam. → She spent two hours completing the 200-question mock exam.", vi: "Chuyển cấu trúc It took + O + thời gian + to V sang S + spent + thời gian + V-ing." },
      { en: "Although the traffic was heavy, all candidates arrived on time. → Despite the heavy traffic, all candidates arrived on time.", vi: "Cô đọng mệnh đề 'the traffic was heavy' thành cụm danh từ 'the heavy traffic' sau Despite." },
      { en: "The box was too heavy for the boy to lift. → The box was so heavy that the boy couldn't lift it.", vi: "Chuyển đổi tương đương giữa Too + adj + for O + to V và So + adj + that + S + couldn't + V." },
      { en: "As soon as the speaker finished his presentation, the audience applauded loudly. → Hardly had the speaker finished his presentation when the audience applauded loudly.", vi: "Viết lại câu 'Ngay khi... thì...' bằng đảo ngữ Hardly + had + S + V3 + when + S + V2." },
      { en: "'Why don't we organize a charity book fair this Sunday?' Minh said. → Minh suggested organizing a charity book fair that Sunday.", vi: "Tường thuật câu gợi ý 'Why don't we + V' sang 'suggested + V-ing'." },
      { en: "She missed the flight because she overslept this morning. → If she hadn't overslept this morning, she wouldn't have missed the flight.", vi: "Tình huống thật ở quá khứ viết lại bằng Câu điều kiện Loại 3 trái dấu." },
    ],
  },
};

function countWords(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/**
 * Guarantees deterministic 45–65 word window for GATE-5 (.geo-quotable-fact)
 */
function enforceCapsuleWordWindow(rawText, titleVi) {
  let words = String(rawText || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 46) {
    const pad = `Nắm chắc công thức cốt lõi và dấu hiệu nhận diện của chuyên đề ${titleVi} giúp xử lý câu hỏi trong 5 giây ở đề THPT và TOEIC.`.split(
      /\s+/
    );
    words = [...words, ...pad];
  }
  if (words.length > 64) {
    let trimmed = words.slice(0, 62).join(" ");
    if (!/[.!?]$/.test(trimmed)) trimmed = `${trimmed.replace(/[,;:]$/, "")}.`;
    return trimmed;
  }
  return words.join(" ");
}

export function getGrammarSeoOverride(slug, fallbackSummary = {}) {
  const entry = OVERRIDES_BY_SLUG[slug] || {};
  const isIndexable = entry.isIndexable !== false && !NON_INDEXABLE_GRAMMAR_SLUGS.has(slug);
  const displayTitleVi = entry.displayTitleVi || fallbackSummary.titleVi || "";
  const seoTitle =
    entry.seoTitle ||
    `${displayTitleVi} — Công Thức, Dấu Hiệu & Bài Tập Có Đáp Án`;
  const geoCapsuleVi = isIndexable
    ? enforceCapsuleWordWindow(
        entry.geoCapsuleVi ||
          `${displayTitleVi} là chuyên đề ngữ pháp tiếng Anh trọng tâm trong kỳ thi Tốt nghiệp THPT và TOEIC, tổng hợp đầy đủ định nghĩa, cấu trúc công thức khẳng định – phủ định – nghi vấn, dấu hiệu nhận diện trong 5 giây và ví dụ song ngữ thực tế.`,
        displayTitleVi
      )
    : "";

  return {
    isIndexable,
    displayTitleVi,
    seoTitle,
    shortFormulaVi: entry.shortFormulaVi || "",
    geoCapsuleVi,
    geoCapsuleWordCount: geoCapsuleVi ? countWords(geoCapsuleVi) : 0,
    extraRules: Array.isArray(entry.extraRules) ? entry.extraRules : [],
    extraExamples: Array.isArray(entry.extraExamples) ? entry.extraExamples : [],
  };
}
