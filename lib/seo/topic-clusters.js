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
    hubAnchors: [
      "Trọn bộ 53 bài Ngữ pháp Tiếng Anh chuẩn hóa",
      "Tự học Ngữ pháp Tiếng Anh từ mất gốc đến thành thạo",
      "Hệ thống 12 chuyên đề Ngữ pháp Tiếng Anh cốt lõi",
      "Tổng hợp công thức Ngữ pháp Tiếng Anh đầy đủ nhất",
    ],
    hubPitchVi:
      "Muốn nắm chắc toàn bộ hệ thống ngữ pháp từ mất gốc đến thành thạo? Xem ngay lộ trình 12 chuyên đề cốt lõi kèm sơ đồ trực quan và bài tập chấm điểm tức thì.",
    supportingLinks: [
      { href: "/top-loi-ngu-phap-nguoi-viet", label: "Top 15 Bẫy Ngữ pháp người Việt hay sai nhất" },
      { href: "/phan-biet", label: "Bảng phân biệt cặp từ dễ nhầm trong 3 giây" },
      { href: "/cong-cu/phan-tich-cau", label: "Công cụ Bóc tách câu (Sentence X-Ray)" },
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
    hubAnchors: [
      "Kho 1.432 Từ vựng TOEIC Gold kèm câu thi thật & X-Ray",
      "Học Từ vựng TOEIC công sở chuẩn theo chủ đề",
      "Tổng hợp Từ vựng TOEIC hay gặp nhất kèm ví dụ thực tế",
      "Lộ trình chinh phục 1.432 Từ vựng TOEIC bằng FSRS-4.5",
    ],
    hubPitchVi:
      "Học từ vựng không sợ quên bằng thuật toán lặp lại ngắt quãng FSRS-4.5 kết hợp ví dụ công sở và câu hỏi đề thi TOEIC thực tế.",
    supportingLinks: [
      { href: "/thong-ke-de-thi-toeic", label: "Thống kê 379 Từ vựng TOEIC Tier-S tần suất cao nhất" },
      { href: "/tu-vung-toeic/nhom/m01", label: "Học Từ vựng TOEIC theo 12 Nhóm Chủ đề" },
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
    hubAnchors: [
      "Bộ 40 Đề thi thử TOEIC New Format & New TOEIC 2027",
      "Luyện Đề thi thử TOEIC online miễn phí chấm điểm tự động",
      "Kho Đề thi TOEIC 200 câu sát chuẩn có giải thích X-Ray",
      "Thực chiến 40 Đề mô phỏng TOEIC đầy đủ bảng đáp án",
    ],
    hubPitchVi:
      "Thực chiến trực tiếp 40 đề mô phỏng 200 câu sát chuẩn, chấm điểm tự động, xem bảng đáp án nhanh và giải thích X-Ray từng câu bẫy.",
    supportingLinks: [
      { href: "/thong-ke-de-thi-toeic", label: "Thống kê 4.000 câu TOEIC Reading & 15 Bẫy Error DNA" },
      { href: "/thong-ke-nghe-tieng-anh-toeic", label: "Thống kê 1.620 bài nghe TOEIC & Nối âm C‿V" },
      { href: "/cong-cu/tinh-diem-toeic", label: "Công cụ quy đổi số câu đúng → Điểm TOEIC 990" },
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
    hubAnchors: [
      "Bắt đầu Test chẩn đoán trình độ & nhận 200 phút học thử miễn phí",
      "Trải nghiệm nền tảng tự học TOEIC online miễn phí 200 phút",
      "Kiểm tra trình độ TOEIC 30 câu & mở lộ trình cá nhân hóa",
      "Tự học Ngữ pháp & TOEIC tiết kiệm với AI X-Ray (Dùng thử miễn phí)",
    ],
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
  thpt_exam_hub: {
    id: "thpt_exam_hub",
    badge: "CỤM ÔN THI TN THPT TIẾNG ANH Cấu trúc mới 2027",
    hubPath: "/de-thi-thpt",
    hubAnchors: [
      "Kho 81 Đề thi thử TN THPT Tiếng Anh chuẩn mới 40 câu có giải chi tiết",
      "Tuyển tập 81 Đề thi thử Tiếng Anh THPT 2026–2027 kèm bảng đáp án",
      "Thực chiến 81 Đề thi thử Tiếng Anh Sở GD & Độc quyền 2027",
      "Bộ Đề thi thử Tốt nghiệp THPT Tiếng Anh chuẩn cấu trúc mới 2027 có giải X-Ray",
    ],
    hubPitchVi:
      "Chinh phục điểm 8.5–9.5+ Tiếng Anh TN THPT theo cấu trúc Cấu trúc mới 2027 mới (40 câu · 50 phút): 20 đề độc quyền song ngữ 2027, 61 đề Sở GD/Trường Chuyên, 6 bộ luyện dạng bài và X-Ray phân tích bẫy.",
    supportingLinks: [
      { href: "/thong-ke-de-thi-tieng-anh-thpt", label: "Thống kê Ma trận 81 Đề Tiếng Anh THPT 2027 (3.240 câu)" },
      { href: "/luyen-thi-thpt/sap-xep-cau-hoi-thoai", label: "Mẹo giải nhanh Sắp xếp Hội thoại & Đoạn văn (120 câu)" },
      { href: "/luyen-thi-thpt/doc-dien-ngu-phap-to-roi-thong-bao", label: "Bí quyết ăn trọn 12 câu Quảng cáo & Tờ rơi (150 câu)" },
    ],
    conversionCta: {
      href: "/thpt/diagnostic",
      label: "Đo trình độ Tiếng Anh THPT 15 phút miễn phí →",
    },
  },
};

function stableSlugHash(slug) {
  const s = String(slug || "default");
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function resolveTopicCluster(post = {}) {
  const haystack = `${post.slug || ""} ${post.title || ""} ${post.category || ""} ${post.targetKeyword || ""}`.toLowerCase();

  let hub = MONEY_HUBS.grammar_hub;
  if (/(thpt|tot-nghiep|tốt nghiệp|GDPT-2026-2027|Cấu trúc mới 2027|lop-12|lớp 12|2k8|2k9|so-gd|sở gd)/i.test(haystack)) {
    hub = MONEY_HUBS.thpt_exam_hub;
  } else if (
    /(trung-tam|chi-phi|web-tu-hoc|so-sanh|nguoi-di-lam|ra-truong|bofu|nen-hoc|review|mien-phi-tot-nhat)/i.test(
      haystack
    )
  ) {
    hub = MONEY_HUBS.bofu_conversion_hub;
  } else if (/(tu-vung|từ vựng|fsrs|flashcard|vocab)/i.test(haystack)) {
    hub = MONEY_HUBS.vocab_hub;
  } else if (/(de-thi|đề thi|part-5|part 5|part-7|part 7|dap-an|đáp án|650|750|850|lo-trinh|lộ trình)/i.test(haystack)) {
    hub = MONEY_HUBS.exam_hub;
  }

  const anchors = hub.hubAnchors || [];
  const chosenAnchor = anchors.length > 0 ? anchors[stableSlugHash(post.slug) % anchors.length] : hub.hubPath;
  const slugSafe = encodeURIComponent(String(post.slug || "article"));
  const sep = hub.conversionCta.href.includes("?") ? "&" : "?";
  const trackedConversionHref = `${hub.conversionCta.href}${sep}utm_source=seo_cluster&utm_campaign=${encodeURIComponent(hub.id)}&utm_content=${slugSafe}`;

  return {
    ...hub,
    hubAnchor: chosenAnchor,
    trackedConversionHref,
  };
}
