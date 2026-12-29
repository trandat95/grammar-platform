import { useMemo, useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

/**
 * GrammarPro Signature Tool: Interactive TOEIC Score Calculator & Error-DNA Roadmap Estimator
 * - Zero hardcoded HEX (100% --ds-* Design System tokens)
 * - Zero third-party publisher mentions (100% GrammarPro proprietary scoring reference)
 * - Converts Listening (0-100) & Reading (0-100) to 990 scale + CEFR + personalized GrammarPro action plan
 */

function estimateListeningScore(correct) {
  const c = Math.max(0, Math.min(100, Math.round(Number(correct) || 0)));
  if (c <= 6) return 5;
  if (c >= 93) return 495;
  // Standard monotonic 5-point-step curve calibrated for 100-question Listening section
  const raw = 5 + ((c - 6) / (93 - 6)) * 490;
  return Math.max(5, Math.min(495, Math.round(raw / 5) * 5));
}

function estimateReadingScore(correct) {
  const c = Math.max(0, Math.min(100, Math.round(Number(correct) || 0)));
  if (c <= 9) return 5;
  if (c >= 97) return 495;
  // Reading curve is slightly steeper at the low end and requires ~97/100 for 495
  const raw = 5 + ((c - 9) / (97 - 9)) * 490;
  return Math.max(5, Math.min(495, Math.round(raw / 5) * 5));
}

function getBandDiagnosis(total, readingScore, listeningScore) {
  const gap = listeningScore - readingScore;
  const readingLag = gap >= 45;

  if (total < 450) {
    return {
      cefr: "A2 · Nền tảng",
      badge: "Cần vá gấp nền tảng Ngữ pháp & Từ vựng lõi",
      summary:
        "Ở mức dưới 450 điểm, nguyên nhân phổ biến nhất là hổng cấu trúc câu cơ bản (Thì, Từ loại, Giới từ) và vốn từ vựng công sở dưới 400 từ.",
      dnaFocus: [
        "Học lại 12 chuyên đề ngữ pháp nền tảng (ưu tiên Thì, Danh/Động/Tính/Trạng từ).",
        "Dùng X-Quang Câu (Sentence X-Ray) để tách Chủ ngữ – Động từ trước khi dịch.",
        "Nạp 300 từ vựng TOEIC cốt lõi đầu tiên bằng thẻ FSRS-4.5 (15 phút/ngày).",
      ],
      primaryLink: { href: "/ngu-phap", label: "Học 53 bài Ngữ pháp chuẩn hóa" },
      secondaryLink: { href: "/tu-vung-toeic/nhom/m01", label: "Học Nhóm 100 từ nền tảng" },
    };
  }
  if (total < 650) {
    return {
      cefr: "B1 · Trung cấp",
      badge: readingLag
        ? "Reading đang kéo tụt tổng điểm — Cần trị bẫy Part 5"
        : "Đang tiệm cận mốc 650+ — Cần tối ưu tốc độ & giảm bẫy",
      summary: readingLag
        ? `Điểm Reading (${readingScore}) đang thấp hơn Listening (${listeningScore}) tới ${gap} điểm. Chỉ cần khóa chặt bẫy Part 5 (từ loại, hòa hợp S-V, mệnh đề quan hệ) là bạn tăng thêm 80–120 điểm nhanh nhất.`
        : "Bạn đã có nền tảng khá tốt để giao tiếp cơ bản. Giai đoạn 450 → 650 đòi hỏi phản xạ nhanh với bẫy từ loại Part 5 và tăng tốc độ đọc hiểu Part 6–7.",
      dnaFocus: [
        "Quét Error DNA trên 15 bẫy ngữ pháp người Việt hay sai nhất ở Part 5.",
        "Luyện 5–8 đề mô phỏng bấm giờ thật, phân tích lại từng câu sai bằng X-Quang Câu.",
        "Mở rộng vốn từ lên 600–800 từ công sở qua lịch ôn FSRS-4.5.",
      ],
      primaryLink: { href: "/top-loi-ngu-phap-nguoi-viet", label: "Xem Top 15 Bẫy Ngữ pháp" },
      secondaryLink: { href: "/de-thi-toeic", label: "Luyện 20 Đề Mô phỏng bấm giờ" },
    };
  }
  if (total < 800) {
    return {
      cefr: "B2 · Khá – Giỏi",
      badge: "Sẵn sàng bứt phá 800+ — Tối ưu Part 7 & Paraphrase",
      summary:
        "Ngữ pháp nền tảng của bạn đã chắc. Để vượt ngưỡng 800+, trọng tâm chuyển sang nhận diện Paraphrase ở Part 3–4–7, rút gọn mệnh đề nâng cao và quản trị thời gian 75 phút Reading.",
      dnaFocus: [
        "Giảm thời gian làm Part 5 + 6 xuống dưới 20 phút để dành trọn 55 phút cho Part 7.",
        "Ôn trọn 1.919 từ vựng & collocation văn phòng theo ngữ cảnh bằng FSRS-4.5.",
        "Tập trung các chủ điểm nâng cao: Đảo ngữ, Câu điều kiện hỗn hợp, Mệnh đề phân từ.",
      ],
      primaryLink: { href: "/de-thi-toeic", label: "Luyện Đề Mô phỏng nâng cao" },
      secondaryLink: { href: "/cong-cu/phan-tich-cau", label: "Dùng X-Quang Câu phân tích câu dài" },
    };
  }
  return {
    cefr: "C1 · Thành thạo",
    badge: "Mức điểm xuất sắc — Tinh chỉnh độ chính xác tuyệt đối",
    summary:
      "Bạn đã làm chủ phần lớn cấu trúc đề thi TOEIC. Hãy duy trì phản xạ với các câu bẫy tinh vi ở Part 2, Part 6 và đoạn kép/đoạn ba Part 7 để chạm ngưỡng 900+.",
    dnaFocus: [
      "Luyện đề dưới áp lực thời gian rút gọn (110 phút thay vì 120 phút).",
      "Rà soát các cặp từ dễ nhầm lẫn (confusing words) và sắc thái nghĩa trong ngữ cảnh kinh doanh.",
      "Duy trì ôn SRS 10 phút/ngày để giữ 100% độ nhạy từ vựng.",
    ],
    primaryLink: { href: "/de-thi-toeic", label: "Thử sức bộ 20 Đề Mô phỏng" },
    secondaryLink: { href: "/toeic/diagnostic", label: "Làm bài Chẩn đoán AI chuyên sâu" },
  };
}

const REFERENCE_ROWS = [
  { correct: 25, l: estimateListeningScore(25), r: estimateReadingScore(25) },
  { correct: 40, l: estimateListeningScore(40), r: estimateReadingScore(40) },
  { correct: 50, l: estimateListeningScore(50), r: estimateReadingScore(50) },
  { correct: 60, l: estimateListeningScore(60), r: estimateReadingScore(60) },
  { correct: 70, l: estimateListeningScore(70), r: estimateReadingScore(70) },
  { correct: 75, l: estimateListeningScore(75), r: estimateReadingScore(75) },
  { correct: 80, l: estimateListeningScore(80), r: estimateReadingScore(80) },
  { correct: 85, l: estimateListeningScore(85), r: estimateReadingScore(85) },
  { correct: 90, l: estimateListeningScore(90), r: estimateReadingScore(90) },
  { correct: 95, l: estimateListeningScore(95), r: estimateReadingScore(95) },
  { correct: 100, l: estimateListeningScore(100), r: estimateReadingScore(100) },
];

const FAQS = [
  {
    question: "Thang điểm TOEIC Listening & Reading được tính như thế nào?",
    answer:
      "Bài thi gồm 200 câu chia đều cho Listening (100 câu) và Reading (100 câu). Mỗi kỹ năng chấm từ 5 đến 495 điểm theo bước nhảy 5 điểm, tổng điểm tối đa là 990. Trả lời sai không bị trừ điểm.",
  },
  {
    question: "Cần đúng khoảng bao nhiêu câu để đạt 650 điểm TOEIC?",
    answer:
      "Để đạt mốc 650 điểm, bạn thường cần làm đúng tổng khoảng 132–138 câu trên 200 câu (ví dụ 70 câu Listening ≈ 365 điểm và 65 câu Reading ≈ 315 điểm, tùy độ khó từng đợt thi).",
  },
  {
    question: "Vì sao cùng số câu đúng nhưng điểm Listening thường cao hơn Reading?",
    answer:
      "Theo thang quy đổi chuẩn hóa độ khó, phần Listening thường cho điểm khởi đầu cao hơn một chút so với Reading ở cùng số câu đúng (ví dụ 60 câu đúng Listening đạt khoảng 310 điểm, còn Reading đạt khoảng 290 điểm).",
  },
  {
    question: "Nếu điểm Reading thấp hơn Listening nhiều thì nên ôn phần nào trước?",
    answer:
      "Hãy ưu tiên khóa chặt 30 câu Part 5 trước vì đây là phần dễ tăng điểm nhanh nhất thông qua công thức Từ loại, Thì, Hòa hợp Chủ ngữ – Động từ và công cụ X-Quang Câu trên GrammarPro.",
  },
];

export default function ToeicScoreCalculatorPage() {
  const [listeningCorrect, setListeningCorrect] = useState(65);
  const [readingCorrect, setReadingCorrect] = useState(55);

  const listeningScore = useMemo(() => estimateListeningScore(listeningCorrect), [listeningCorrect]);
  const readingScore = useMemo(() => estimateReadingScore(readingCorrect), [readingCorrect]);
  const totalScore = listeningScore + readingScore;
  const diagnosis = useMemo(
    () => getBandDiagnosis(totalScore, readingScore, listeningScore),
    [totalScore, readingScore, listeningScore]
  );

  const pagePath = "/cong-cu/tinh-diem-toeic";
  const breadcrumbs = [
    { name: "Công cụ miễn phí", path: "/cong-cu/phan-tich-cau" },
    { name: "Tính điểm quy đổi TOEIC", path: pagePath },
  ];

  const description =
    "Bảng tính điểm quy đổi TOEIC 2027 miễn phí từ số câu đúng Listening & Reading sang thang 990, kèm quy chiếu CEFR và chẩn đoán lộ trình Error DNA.";

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Công cụ Tính điểm Quy đổi TOEIC 2027 & Gợi ý Lộ trình Error DNA",
      description,
      path: pagePath,
      educationalLevel: "TOEIC 0 - 990",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Bảng Tính & Quy Đổi Điểm TOEIC 2027 Thang 990",
      description,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(FAQS),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Bảng Tính & Quy Đổi Điểm TOEIC 2027 (Thang 990)"
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.6rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>CÔNG CỤ MIỄN PHÍ · KHÔNG CẦN ĐĂNG NHẬP</span>
          <h1 style={h1Style}>Công cụ Tính điểm Quy đổi TOEIC 2027 & Chẩn đoán Lộ trình</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Quy tắc tính điểm TOEIC 990:</strong> Bài thi TOEIC Listening &amp; Reading gồm 200 câu chia đều hai phần (mỗi phần chấm từ 5 đến 495 điểm theo bước nhảy 5 điểm, sai không trừ điểm; cần khoảng 132–138/200 câu đúng để đạt mốc 650+ điểm). Nhập số câu đúng bên dưới để quy đổi điểm tức thì kèm lộ trình bù đắp Error DNA.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "1rem" }}>
            {[
              { label: "Mốc 450+ (48L / 42R)", l: 48, r: 42 },
              { label: "Mốc 650+ (70L / 62R)", l: 70, r: 62 },
              { label: "Mốc 800+ (84L / 78R)", l: 84, r: 78 },
              { label: "Lệch Reading (75L / 48R)", l: 75, r: 48 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setListeningCorrect(preset.l);
                  setReadingCorrect(preset.r);
                }}
                className="ds-focusable"
                style={chipBtnStyle}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </header>

        {/* Interactive Calculator Grid */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1rem" }}>
          <div style={cardStyle}>
            <h2 style={h2Style}>1. Nhập số câu làm đúng</h2>

            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <label htmlFor="toeic-l-input" style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ds-text-heading)" }}>
                  Listening (Nghe hiểu · 100 câu)
                </label>
                <input
                  id="toeic-l-input"
                  type="number"
                  min={0}
                  max={100}
                  value={listeningCorrect}
                  onChange={(e) => setListeningCorrect(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                  style={numInputStyle}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={listeningCorrect}
                onChange={(e) => setListeningCorrect(Number(e.target.value))}
                aria-label="Số câu đúng phần Listening"
                style={{ width: "100%", accentColor: "var(--ds-accent)" }}
              />
              <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem" }}>
                Quy đổi ước lượng: <strong style={{ color: "var(--ds-accent)" }}>{listeningScore} / 495</strong>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <label htmlFor="toeic-r-input" style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ds-text-heading)" }}>
                  Reading (Đọc hiểu · 100 câu)
                </label>
                <input
                  id="toeic-r-input"
                  type="number"
                  min={0}
                  max={100}
                  value={readingCorrect}
                  onChange={(e) => setReadingCorrect(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                  style={numInputStyle}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={readingCorrect}
                onChange={(e) => setReadingCorrect(Number(e.target.value))}
                aria-label="Số câu đúng phần Reading"
                style={{ width: "100%", accentColor: "var(--ds-accent)" }}
              />
              <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem" }}>
                Quy đổi ước lượng: <strong style={{ color: "var(--ds-accent)" }}>{readingScore} / 495</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              ...cardStyle,
              backgroundColor: "var(--ds-accent-bg)",
              border: "1px solid var(--ds-accent-border)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-accent)", textTransform: "uppercase" }}>
                KẾT QUẢ QUY ĐỔI DỰ KIẾN
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem", marginTop: "0.4rem" }}>
                <span style={{ fontSize: "3rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1 }}>
                  {totalScore}
                </span>
                <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>/ 990 điểm</span>
              </div>
              <div style={{ marginTop: "0.5rem", fontSize: "0.92rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                Trình độ tương đương: <span style={{ color: "var(--ds-accent)" }}>{diagnosis.cefr}</span>
              </div>
              <div style={{ marginTop: "0.35rem", fontSize: "0.86rem", color: "var(--ds-text-secondary)" }}>
                Tổng câu đúng: <strong>{listeningCorrect + readingCorrect}/200</strong> · Listening{" "}
                <strong>{listeningScore}</strong> · Reading <strong>{readingScore}</strong>
              </div>
            </div>

            <div style={{ marginTop: "1.1rem", paddingTop: "0.9rem", borderTop: "1px solid var(--ds-accent-border)" }}>
              <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>{diagnosis.badge}</div>
            </div>
          </div>
        </section>

        {/* GrammarPro Signature Error-DNA Recommendation */}
        <section style={cardStyle}>
          <span style={badgeStyle}>CHẨN ĐOÁN BẢN SẮC GRAMMARPRO · ERROR DNA</span>
          <h2 style={h2Style}>Gợi ý chiến lược tăng điểm cho mức {totalScore} điểm</h2>
          <p style={bodyStyle}>{diagnosis.summary}</p>
          <ul style={{ margin: "0.85rem 0 0", paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.45rem", color: "var(--ds-text)" }}>
            {diagnosis.dnaFocus.map((tip, idx) => (
              <li key={idx} style={{ lineHeight: 1.6, fontSize: "0.94rem" }}>
                {tip}
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href={diagnosis.primaryLink.href} className="ds-focusable" style={primaryCtaStyle}>
              {diagnosis.primaryLink.label}
            </Link>
            <Link href={diagnosis.secondaryLink.href} className="ds-focusable" style={secondaryCtaStyle}>
              {diagnosis.secondaryLink.label}
            </Link>
            <Link href="/?view=vip" rel="nofollow" className="ds-focusable" style={secondaryCtaStyle}>
              Mở khóa VIP &amp; Luyện tập đầy đủ
            </Link>
          </div>
        </section>

        {/* Reference Conversion Table */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Bảng tra cứu nhanh mốc quy đổi TOEIC (Tham khảo 2027)</h2>
          <p style={{ ...bodyStyle, marginBottom: "1rem" }}>
            Điểm quy đổi thực tế có thể dao động nhẹ ±10–15 điểm tùy độ khó của từng đợt thi. Bảng dưới đây giúp bạn ước lượng nhanh mục tiêu số câu cần đạt:
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--ds-border)", textAlign: "left" }}>
                  <th style={thStyle}>Số câu đúng / 100</th>
                  <th style={thStyle}>Điểm Listening (ước lượng)</th>
                  <th style={thStyle}>Điểm Reading (ước lượng)</th>
                  <th style={thStyle}>Tổng nếu cả 2 phần bằng nhau</th>
                </tr>
              </thead>
              <tbody>
                {REFERENCE_ROWS.map((row) => (
                  <tr key={row.correct} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-text-heading)" }}>{row.correct} câu</td>
                    <td style={tdStyle}>{row.l} điểm</td>
                    <td style={tdStyle}>{row.r} điểm</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{row.l + row.r} / 990</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ Section */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp về cách tính điểm TOEIC</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
            {FAQS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "0.9rem 1.05rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-subtle)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.98rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                  {item.question}
                </h3>
                <p style={bodyStyle}>{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "var(--ds-radius-xl, 16px)",
  padding: "1.6rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.25rem 0.7rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.7rem",
};

const h1Style = {
  margin: "0 0 0.75rem",
  fontSize: "clamp(1.55rem, 3vw, 2.1rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.8rem",
  fontSize: "1.15rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "1rem",
  lineHeight: 1.7,
  color: "var(--ds-text-secondary)",
};

const bodyStyle = {
  margin: 0,
  fontSize: "0.93rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};

const chipBtnStyle = {
  padding: "0.4rem 0.75rem",
  borderRadius: "9999px",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-subtle)",
  color: "var(--ds-text-heading)",
  fontSize: "0.82rem",
  fontWeight: 600,
  cursor: "pointer",
};

const numInputStyle = {
  width: "72px",
  padding: "0.35rem 0.5rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg)",
  color: "var(--ds-text-heading)",
  fontWeight: 700,
  textAlign: "center",
};

const thStyle = { padding: "0.65rem 0.75rem", color: "var(--ds-text-heading)", fontWeight: 700 };
const tdStyle = { padding: "0.6rem 0.75rem", color: "var(--ds-text)" };

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.2rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.9rem",
  textDecoration: "none",
};

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.1rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-subtle)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.88rem",
  textDecoration: "none",
};
