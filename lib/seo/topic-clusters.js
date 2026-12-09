/**
 * Topic Cluster Reverse Silo Router (Long-Tail Spokes -> 4 Short-Tail Money Hubs)
 * Automatically maps any long-tail article (/bai-viet/[slug]) to its parent Short-Tail Money Hub
 * so every long-tail post transfers contextual internal link authority + converts learners to VIP.
 */

export const MONEY_HUBS = {
  grammar_hub: {
    id: "grammar_hub",
    badge: "CỤM NGỮ PHÁP TIẾNG ANH",
    hubPath: "/ngu-phap",
    hubAnchor: "Trọn bộ 53 bài Ngữ pháp Tiếng Anh chuẩn hóa",
    hubPitchVi:
      "Muốn nắm chắc toàn bộ hệ thống ngữ pháp từ mất gốc đến thành thạo? Xem ngay lộ trình 12 chuyên đề cốt lõi kèm sơ đồ trực quan và bài tập chấm điểm tức thì.",
    supportingLinks: [
      { href: "/phan-biet", label: "Bảng phân biệt 12 cặp từ dễ nhầm trong 3 giây" },
      { href: "/cong-cu/phan-tich-cau", label: "Thử công cụ Bóc tách câu (Sentence X-Ray)" },
    ],
    conversionCta: {
      href: "/toeic/diagnostic",
      label: "Test chẩn đoán lỗ hổng ngữ pháp (30 câu miễn phí)",
    },
  },
  vocab_hub: {
    id: "vocab_hub",
    badge: "CỤM TỪ VỰNG TOEIC FSRS",
    hubPath: "/tu-vung-toeic",
    hubAnchor: "Kho 1.432 Từ vựng TOEIC Gold kèm câu thi thật & X-Ray",
    hubPitchVi:
      "Học từ vựng không sợ quên bằng thuật toán lặp lại ngắt quãng FSRS-4.5 kết hợp ví dụ công sở và câu hỏi đề thi TOEIC thực tế.",
    supportingLinks: [
      { href: "/toeic/flashcards", label: "Mở Flashcard FSRS-4.5 ôn từ ngay" },
      { href: "/phan-biet", label: "Phân biệt các cặp từ vựng dễ nhầm Part 5" },
    ],
    conversionCta: {
      href: "/toeic/diagnostic",
      label: "Kiểm tra vốn từ & trình độ TOEIC đầu vào miễn phí",
    },
  },
  exam_hub: {
    id: "exam_hub",
    badge: "CỤM ĐỀ THI THỬ TOEIC",
    hubPath: "/de-thi-toeic",
    hubAnchor: "Bộ 40 Đề thi thử TOEIC New Format & New TOEIC 2027",
    hubPitchVi:
      "Thực chiến trực tiếp 40 đề mô phỏng 200 câu sát chuẩn, chấm điểm tự động, xem bảng đáp án nhanh và giải thích X-Ray từng câu bẫy.",
    supportingLinks: [
      { href: "/cong-cu/tinh-diem-toeic", label: "Công cụ quy đổi số câu đúng → Điểm TOEIC 990" },
      { href: "/de-thi-toeic/de-mo-phong-01/dap-an", label: "Xem mẫu Đáp án & 5 câu bẫy X-Ray" },
    ],
    conversionCta: {
      href: "/toeic/diagnostic",
      label: "Làm bài Test chẩn đoán 30 câu nhận lộ trình cá nhân hóa",
    },
  },
  bofu_conversion_hub: {
    id: "bofu_conversion_hub",
    badge: "LỘ TRÌNH TỰ HỌC & LUYỆN THI TOEIC ONLINE",
    hubPath: "/toeic/diagnostic",
    hubAnchor: "Bắt đầu Test chẩn đoán trình độ & nhận 200 phút học thử miễn phí",
    hubPitchVi:
      "Không cần đóng học phí hàng triệu ở trung tâm: GrammarPro tặng sẵn 200 phút học thực tế (chỉ tính lúc bạn đang học) với 53 bài ngữ pháp, 40 đề TOEIC, 1.432 từ vựng FSRS và AI X-Ray giải thích từng câu.",
    supportingLinks: [
      { href: "/ngu-phap", label: "Khám phá 53 bài Ngữ pháp Tiếng Anh" },
      { href: "/de-thi-toeic", label: "Xem kho 40 Đề thi thử TOEIC trực tuyến" },
      { href: "/tu-vung-toeic", label: "Tra cứu 1.432 Từ vựng TOEIC Gold" },
    ],
    conversionCta: {
      href: "/toeic/diagnostic",
      label: "Trải nghiệm miễn phí 200 phút ngay hôm nay →",
    },
  },
};

export function resolveTopicCluster(post = {}) {
  const haystack = `${post.slug || ""} ${post.title || ""} ${post.category || ""} ${post.targetKeyword || ""}`.toLowerCase();

  if (
    /(trung-tam|chi-phi|web-tu-hoc|so-sanh|nguoi-di-lam|ra-truong|bofu|nen-hoc|review|mien-phi-tot-nhat)/i.test(
      haystack
    )
  ) {
    return MONEY_HUBS.bofu_conversion_hub;
  }
  if (/(tu-vung|từ vựng|fsrs|flashcard|vocab)/i.test(haystack)) {
    return MONEY_HUBS.vocab_hub;
  }
  if (/(de-thi|đề thi|part-5|part 5|part-7|part 7|dap-an|đáp án|650|750|850|lo-trinh|lộ trình)/i.test(haystack)) {
    return MONEY_HUBS.exam_hub;
  }
  return MONEY_HUBS.grammar_hub;
}
