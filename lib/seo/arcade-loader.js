/**
 * Phase 17 (M17.5): Server-Only SEO Catalog for 5 English Grammar & TOEIC Arcade Games
 * - 100% GrammarPro proprietary framing (zero third-party names)
 * - Powers `/tro-choi-tieng-anh`, `/tro-choi-tieng-anh/[slug]`, and `/sitemap.xml`
 */

import { buildCanonicalUrl, sanitizePublicText, SITE_NAME } from "./constants.js";

const ARCADE_SEO_GAMES = [
  {
    slug: "pk-cuop-ghe-ngu-phap",
    gameId: "pvp_buzzer",
    icon3d: "/assets/arcade/arcade-pvp-buzzer.webp",
    iconFallback: "/assets/arcade/arcade-pvp-buzzer.png",
    shortTitle: "PK Cướp Ghế 1v1",
    title: "Game PK Cướp Ghế Ngữ Pháp 1v1 Online Miễn Phí | GrammarPro",
    h1: "PK Cướp Ghế 1v1 — Game Đối Kháng Ngữ Pháp Tiếng Anh",
    badge: "ĐỐI KHÁNG HOT · 1v1",
    rewardLabel: "+35 XP / Trận thắng",
    description:
      "Chơi game đối kháng ngữ pháp tiếng Anh 1v1 miễn phí không cần đăng nhập: bấm chuông cướp ghế trong 10 giây, áp chế đối thủ và luyện phản xạ đề thi New TOEIC 2027.",
    summary:
      "Đấu trường đối kháng 6 vòng tốc độ cao. Cả 2 người chơi cùng nhìn thấy câu hỏi ngữ pháp — ai bấm chuông cướp ghế trước sẽ khóa lượt đối thủ trong 10 giây và giành trọn điểm tốc độ.",
    rules: [
      "Mỗi trận đấu gồm 6 vòng câu hỏi bẫy ngữ pháp và từ loại chuẩn đề thi thực chiến.",
      "Nhấn nút Bấm Nhanh Cướp Ghế (hoặc phím Space trên máy tính) trước đối thủ để giành quyền trả lời trong 10 giây.",
      "Trả lời đúng nhanh được +20 điểm tốc độ; trả lời sai bị trừ 5 điểm và nhường quyền phản công cho đối thủ.",
      "Chiến thắng chung cuộc nhận +35 XP và mở khóa liên kết mời bạn vào phòng riêng.",
    ],
    proTips: [
      "Đọc lướt vị trí trước và sau chỗ trống trước khi bấm chuông để xác định ngay từ loại (Danh / Động / Tính / Trạng).",
      "Dùng phím Space để bấm chuông và phím 1–4 trên máy tính để chọn đáp án A–D nhanh hơn thao tác chuột.",
      "Nếu lỡ sai, bấm ngay liên kết 'Xem công thức bài này' để vá dứt điểm lỗ hổng ngữ pháp tương ứng.",
    ],
    grammarLinks: [
      { label: "Phân biệt Liên từ & Giới từ", slug: "lien-tu" },
      { label: "Sự hòa hợp Chủ ngữ – Động từ", slug: "su-hoa-hop-giua-chu-ngu-va-dong-tu" },
      { label: "Câu điều kiện loại 1, 2, 3", slug: "cau-dieu-kien" },
    ],
    faqs: [
      {
        question: "Chơi game PK Cướp Ghế 1v1 có cần đăng ký tài khoản không?",
        answer:
          "Không cần. Bạn có thể bấm bắt đầu chơi ngay lập tức 0đ trên trình duyệt điện thoại hoặc máy tính. Đăng nhập miễn phí giúp lưu kỷ lục thắng và đồng bộ XP lên bảng xếp hạng.",
      },
      {
        question: "Câu hỏi trong game PK lấy từ đâu?",
        answer:
          "Hệ thống tự động rút câu hỏi động từ ngân hàng 2.371 câu ngữ pháp chuẩn hóa (gồm cả bộ TOEIC 2026 và New TOEIC 2027) nên bạn có thể chơi nhiều trận mà không bị lặp đề.",
      },
    ],
  },
  {
    slug: "leo-thap-chuoi-thang",
    gameId: "streak_tower",
    icon3d: "/assets/arcade/arcade-streak-tower.webp",
    iconFallback: "/assets/arcade/arcade-streak-tower.png",
    shortTitle: "Leo Tháp Chuỗi Thắng",
    title: "Game Leo Tháp Chuỗi Thắng Trắc Nghiệm Tiếng Anh | GrammarPro",
    h1: "Leo Tháp Chuỗi Thắng — Trắc Nghiệm Tiếng Anh Liên Tiếp Không Sai",
    badge: "KỶ LỤC BXH · ENDLESS",
    rewardLabel: "Tối đa +50 XP",
    description:
      "Thử thách trả lời đúng liên tiếp câu hỏi ngữ pháp tiếng Anh không sai 1 câu nào. Chinh phục các mốc Combo x2, x3 và lập kỷ lục Top 1 bảng xếp hạng GrammarPro.",
    summary:
      "Chế độ sinh tồn vô tận (Endless Streak): trả lời đúng liên tiếp để thắp sáng ngọn lửa pha lê qua các mốc tầng 3 → 6 → 10 → 18. Sai 1 câu duy nhất sẽ kết thúc lượt leo tháp.",
    rules: [
      "Hệ thống liên tục đưa ra câu trắc nghiệm ngữ pháp tiếng Anh với độ khó xoay vòng.",
      "Mỗi câu đúng nâng thêm 1 tầng tháp và tự động cập nhật kỷ lục chuỗi bất bại cá nhân.",
      "Đạt chuỗi 5 câu kích hoạt lửa Tím Combo x2; đạt 10 câu kích hoạt lửa Xanh Cyan Siêu Phản Xạ x3.",
      "Sai 1 câu duy nhất sẽ chốt điểm, hiển thị giải thích mẹo làm bài và cộng XP tương ứng.",
    ],
    proTips: [
      "Ở chế độ Leo Tháp không bị áp lực đồng hồ 5 giây, hãy kiểm tra kỹ thì động từ và dấu hiệu thời gian trước khi bấm.",
      "Gạch bỏ nhanh các cụm giới từ chen giữa chủ ngữ và động từ để tránh bẫy hòa hợp S–V.",
    ],
    grammarLinks: [
      { label: "Hệ thống 12 Thì Tiếng Anh", slug: "thi-hien-tai-hoan-thanh" },
      { label: "Câu Bị Động (Passive Voice)", slug: "cau-bi-dong" },
      { label: "Mệnh đề Quan hệ (Who/Which/Whose)", slug: "menh-de-quan-he" },
    ],
    faqs: [
      {
        question: "Làm sao để đạt chuỗi trên 15 câu trong Leo Tháp?",
        answer:
          "Hãy tập trung nhận diện 4 nhóm bẫy xuất hiện nhiều nhất: Từ loại (POS), Sự hòa hợp S–V, Mệnh đề quan hệ rút gọn và Liên từ/Giới từ.",
      },
      {
        question: "Kỷ lục chuỗi thắng có được lưu lại không?",
        answer:
          "Có. Kỷ lục cao nhất của bạn được lưu tự động trên thiết bị và đồng bộ XP khi bạn đăng nhập tài khoản GrammarPro.",
      },
    ],
  },
  {
    slug: "xep-hinh-cu-phap",
    gameId: "syntax_rush",
    icon3d: "/assets/arcade/arcade-syntax-rush.webp",
    iconFallback: "/assets/arcade/arcade-syntax-rush.png",
    shortTitle: "Xếp Hình Cú Pháp",
    title: "Game Xếp Hình Cú Pháp — Luyện Ghép Câu Tiếng Anh | GrammarPro",
    h1: "Xếp Hình Cú Pháp — Game Lắp Ráp & Sắp Xếp Câu Tiếng Anh",
    badge: "GHÉP CÂU · SYNTAX",
    rewardLabel: "+15 XP / Câu",
    description:
      "Luyện tư duy đặt câu tiếng Anh chuẩn cấu trúc thông qua trò chơi lắp ráp khối phím 3D. Phù hợp cho người mất gốc muốn viết câu đúng và học viên luyện Part 6–7.",
    summary:
      "Hệ thống đưa ra câu tiếng Việt trong ngữ cảnh công sở cùng các khối từ bị xáo trộn. Nhiệm vụ của bạn là chạm lắp ghép thành câu tiếng Anh hoàn chỉnh theo đúng trật tự cú pháp.",
    rules: [
      "Đọc nghĩa tiếng Việt mục tiêu ở đầu màn hình.",
      "Chạm lần lượt các khối phím 3D bên dưới để đưa lên khung đáp án theo đúng thứ tự S + V + O.",
      "Có thể bấm 'Hoàn tác' để lùi 1 khối hoặc chạm trực tiếp vào khối đã chọn để gỡ bỏ.",
      "Hoàn thành câu chuẩn cú pháp nhận +15 XP và mẹo ghi nhớ cấu trúc câu.",
    ],
    proTips: [
      "Luôn tìm cặp Chủ ngữ + Động từ chính trước, sau đó mới ghép cụm trạng ngữ chỉ thời gian hoặc nơi chốn ra đầu/cuối câu.",
      "Chú ý dấu phẩy ở cuối mảnh ghép — mảnh có dấu phẩy thường là mệnh đề phụ đứng ở đầu câu.",
    ],
    grammarLinks: [
      { label: "Cụm danh từ (Noun Phrases)", slug: "cum-danh-tu" },
      { label: "Câu điều kiện & Mệnh đề phụ", slug: "cau-dieu-kien" },
      { label: "Câu bị động cơ bản & nâng cao", slug: "cau-bi-dong" },
    ],
    faqs: [
      {
        question: "Game Xếp Hình Cú Pháp giúp ích gì cho người học tiếng Anh?",
        answer:
          "Trò chơi rèn trực giác sắp xếp trật tự từ (Word Order), khắc phục lỗi dịch từng từ từ tiếng Việt sang tiếng Anh khi viết email hoặc làm bài đọc hiểu.",
      },
    ],
  },
  {
    slug: "san-bay-5-giay",
    gameId: "trap_spotter_5s",
    icon3d: "/assets/arcade/arcade-trap-spotter.webp",
    iconFallback: "/assets/arcade/arcade-trap-spotter.png",
    shortTitle: "Săn Bẫy 5 Giây",
    title: "Game Săn Bẫy 5 Giây — Tìm Lỗi Sai Ngữ Pháp Tiếng Anh | GrammarPro",
    h1: "Săn Bẫy 5 Giây — Phản Xạ Tìm Lỗi Sai Ngữ Pháp Tiếng Anh",
    badge: "PHẢN XẠ 5S · SPEED",
    rewardLabel: "+10 XP / Pha bắt bẫy",
    description:
      "Rèn tốc độ đọc quét và phát hiện bẫy ngữ pháp tiếng Anh chỉ trong 5 giây. Tự động bôi đỏ đúng cụm từ sai và giải thích chi tiết ngay sau mỗi lượt.",
    summary:
      "Chỉ với 5 giây đếm ngược trên thanh năng lượng, bạn phải quyết định câu tiếng Anh trên màn hình là Chuẩn Đúng hay Có Bẫy Sai — bài tập phản xạ cốt lõi giúp tăng tốc độ làm Part 5.",
    rules: [
      "Mỗi câu tiếng Anh chỉ có 5 giây đếm ngược liên tục.",
      "Chọn 'Câu Chuẩn Đúng' nếu không có lỗi ngữ pháp, hoặc 'Có Bẫy Sai' nếu phát hiện lỗi bẫy.",
      "Sau khi chọn, hệ thống tự động bôi sáng chính xác cụm từ trọng tâm và giải thích quy tắc sửa lỗi.",
    ],
    proTips: [
      "Quét mắt ngay vào 3 điểm nóng hay cài bẫy nhất: Liên từ (Although/Despite), Động từ chia thì sau chủ ngữ, và Tính từ đuôi -ing/-ed.",
      "Dùng phím 1 (Chuẩn Đúng) và phím 2 (Có Bẫy Sai) trên máy tính để rút ngắn thời gian phản xạ xuống dưới 2 giây.",
    ],
    grammarLinks: [
      { label: "Tính từ & Phân từ (-ing / -ed)", slug: "tinh-tu" },
      { label: "Liên từ đối lập & nguyên nhân", slug: "lien-tu" },
      { label: "Thì Tương lai hoàn thành", slug: "thi-tuong-lai-hoan-thanh" },
    ],
    faqs: [
      {
        question: "Tại sao chỉ cho 5 giây mỗi câu?",
        answer:
          "Trong bài thi thực tế, bạn chỉ có trung bình 15–20 giây cho một câu Part 5. Luyện nhận diện bẫy trong 5 giây giúp hình thành phản xạ tự động, tiết kiệm thời gian cho phần đọc hiểu dài.",
      },
    ],
  },
  {
    slug: "vong-quay-collocation",
    gameId: "collocation_wheel",
    icon3d: "/assets/arcade/arcade-collocation-wheel.webp",
    iconFallback: "/assets/arcade/arcade-collocation-wheel.png",
    shortTitle: "Vòng Quay Collocation",
    title: "Game Vòng Quay Collocation & Từ Vựng TOEIC Online | GrammarPro",
    h1: "Vòng Quay Collocation — Game Ghép Cụm Từ Vựng Tiếng Anh Công Sở",
    badge: "TỪ VỰNG TOEIC · 1.919 TỪ",
    rewardLabel: "+15 XP / Cụm",
    description:
      "Chơi vòng quay ghép cụm từ cố định (Collocation) tiếng Anh thương mại chuẩn New TOEIC 2027, có phát âm mẫu chuẩn Mỹ giúp nhớ từ lâu gấp 3 lần.",
    summary:
      "Xoay vòng quay để nhận từ khóa cốt lõi và chọn đúng cụm từ đi kèm ăn ý nhất. Dữ liệu kết nối trực tiếp với kho 1.919 từ vựng TOEIC giúp bạn học cụm từ theo ngữ cảnh thay vì học từ rời.",
    rules: [
      "Vòng quay chọn ra một động từ hoặc từ khóa cốt lõi kèm nghĩa tiếng Việt mục tiêu.",
      "Chọn 1 trong 4 cụm từ đi kèm tạo thành Collocation tự nhiên trong môi trường công sở.",
      "Bấm nút 'Nghe câu mẫu' sau mỗi lượt để luyện tai nghe phát âm chuẩn Mỹ.",
    ],
    proTips: [
      "Học thuộc theo cặp cố định như 'meet the deadline', 'abide by regulations', 'conduct a survey' để chọn đáp án trong 3 giây.",
      "Kết hợp ôn lại các từ vừa gặp trong phân hệ Flashcard 3D FSRS-4.5 để không bao giờ quên.",
    ],
    grammarLinks: [
      { label: "Cụm danh từ & Từ loại", slug: "cum-danh-tu" },
      { label: "Giới từ cố định hay ra thi", slug: "gioi-tu" },
      { label: "Trạng từ bổ nghĩa", slug: "trang-tu" },
    ],
    faqs: [
      {
        question: "Kho từ vựng trong Vòng Quay Collocation có bao nhiêu từ?",
        answer:
          "Trò chơi kết hợp bộ cụm từ cố định cốt lõi với dữ liệu động trích xuất từ kho 1.919 từ vựng chuẩn TOEIC 2026 & New TOEIC 2027 trên GrammarPro.",
      },
    ],
  },
];

export function getAllArcadeGames() {
  return ARCADE_SEO_GAMES.map((g) => ({
    ...g,
    title: sanitizePublicText(g.title),
    h1: sanitizePublicText(g.h1),
    description: sanitizePublicText(g.description),
    summary: sanitizePublicText(g.summary),
  }));
}

export function getAllArcadeGameSlugs() {
  return ARCADE_SEO_GAMES.map((g) => g.slug);
}

export function getArcadeGameBySlug(slug) {
  const all = getAllArcadeGames();
  const game = all.find((g) => g.slug === slug);
  if (!game) return null;
  const others = all
    .filter((g) => g.slug !== slug)
    .map((g) => ({
      slug: g.slug,
      shortTitle: g.shortTitle,
      badge: g.badge,
      icon3d: g.icon3d,
      iconFallback: g.iconFallback,
      rewardLabel: g.rewardLabel,
    }));
  return { game, others };
}

export function buildVideoGameJsonLd(game) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: sanitizePublicText(game.shortTitle),
    headline: sanitizePublicText(game.h1),
    description: sanitizePublicText(game.description),
    url: buildCanonicalUrl(`/tro-choi-tieng-anh/${game.slug}`),
    inLanguage: "vi",
    genre: ["Educational", "Quiz", "Language Learning"],
    playMode: game.gameId === "pvp_buzzer" ? "MultiPlayer" : "SinglePlayer",
    applicationCategory: "Game",
    operatingSystem: "Web Browser",
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "VND",
    },
  };
}
