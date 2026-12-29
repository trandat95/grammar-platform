import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../lib/seo/constants";

const FAQS = [
  {
    question: "Kỳ thi TOEIC Listening & Reading trên máy tính kéo dài bao lâu?",
    answer:
      "Bài thi kéo dài tổng cộng 120 phút gồm 200 câu trắc nghiệm: 45 phút cho 100 câu Listening (Part 1–4) và 75 phút cho 100 câu Reading (Part 5–7).",
  },
  {
    question: "Nên phân bổ thời gian làm bài Reading (Part 5, 6, 7) như thế nào để kịp giờ?",
    answer:
      "Chiến thuật phổ biến để không bị thiếu giờ: Part 5 (30 câu) làm tối đa 10–12 phút (~20–24 giây/câu), Part 6 (16 câu) khoảng 8–10 phút, dành trọn 53–55 phút còn lại cho Part 7 (54 câu đọc hiểu đơn và đa văn bản).",
  },
  {
    question: "Thi TOEIC trên máy tính có khác gì thi giấy không?",
    answer:
      "Cấu trúc đề và thang điểm 990 hoàn toàn tương đương. Khi thi máy tính, bạn không mất thời gian tô chì và có kết quả nhanh hơn, nhưng cần luyện quen giao diện chia đôi màn hình (Split-Passage Reader) để không mỏi mắt ở Part 7.",
  },
];

export default function LichThiToeicPage() {
  const pagePath = "/lich-thi-toeic";
  const breadcrumbs = [{ name: "Lịch thi & Kinh nghiệm thi TOEIC", path: pagePath }];
  const description =
    "Cấu trúc đề thi TOEIC 200 câu (120 phút), lịch thi tại Việt Nam, bảng chiến thuật phân bổ thời gian Part 5–7 trên máy tính và checklist 7 ngày trước thi.";
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Cấu trúc Đề thi TOEIC, Lịch thi & Chiến thuật 120 Phút Phòng thi",
      description,
      path: pagePath,
    }),
    buildSpeakableWebPageJsonLd({
      name: "Cấu trúc Đề thi TOEIC & Chiến thuật Phân bổ 120 Phút",
      description,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(FAQS),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Lịch Thi TOEIC, Cấu Trúc Đề & Chiến Thuật Phòng Thi 2027"
        description={description}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>CẨM NANG PHÒNG THI TOEIC 2027</span>
          <h1 style={h1Style}>Lịch thi TOEIC, Cấu trúc đề & Chiến thuật kịp giờ</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Chiến thuật 120 phút phòng thi TOEIC:</strong> Đề thi TOEIC Listening &amp; Reading gồm 200 câu (45 phút cho 100 câu Nghe Part 1–4 và 75 phút cho 100 câu Đọc Part 5–7). Để không cháy giờ ở cuối bài, thí sinh cần xử lý gọn 30 câu Part 5 trong 10–12 phút, 16 câu Part 6 trong 8–10 phút và dành trọn 53–55 phút cho 54 câu đọc hiểu Part 7.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/de-thi-toeic" className="ds-focusable" style={primaryCtaStyle}>
              Thi thử 20 Đề Mô phỏng Format Mới
            </Link>
            <Link href="/top-loi-ngu-phap-nguoi-viet" className="ds-focusable" style={secondaryCtaStyle}>
              Xem Top 15 Bẫy hay mất điểm
            </Link>
          </div>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>Chiến thuật phân bổ thời gian 120 phút chuẩn phòng thi</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--ds-border)", textAlign: "left" }}>
                  <th style={thStyle}>Phần thi</th>
                  <th style={thStyle}>Số câu</th>
                  <th style={thStyle}>Thời gian mục tiêu</th>
                  <th style={thStyle}>Lưu ý quan trọng</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Listening (Part 1–4)", "100 câu", "45 phút (theo băng)", "Đọc trước câu hỏi Part 3–4 ngay khi băng đọc hướng dẫn."],
                  ["Reading Part 5", "30 câu", "10 – 12 phút", "Dùng Sentence X-Ray: 70% câu từ loại/cấu trúc giải dưới 20 giây."],
                  ["Reading Part 6", "16 câu", "8 – 10 phút", "Đọc 2 câu liền kề cho câu điền cả câu (Discourse Coherence)."],
                  ["Reading Part 7", "54 câu", "53 – 55 phút", "Quen giao diện chia đôi màn hình, bắt từ khóa định vị đoạn văn."],
                ].map(([part, count, time, tip]) => (
                  <tr key={part} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-text-heading)" }}>{part}</td>
                    <td style={tdStyle}>{count}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "var(--ds-accent)" }}>{time}</td>
                    <td style={{ ...tdStyle, color: "var(--ds-text-secondary)" }}>{tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Checklist 7 ngày nước rút trước ngày thi</h2>
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.94rem", lineHeight: 1.7, color: "var(--ds-text-secondary)" }}>
            <li><strong>Làm ít nhất 2–3 đề full 120 phút liên tục</strong> trên máy tính để luyện sức bền chống mệt mỏi (fatigue) ở 25 câu cuối Part 7.</li>
            <li><strong>Rà lại toàn bộ câu sai thay vì cày đề mới tràn lan:</strong> Tập trung vào 3 chủ điểm khiến bạn mất điểm nhiều nhất trên bản đồ Error DNA.</li>
            <li><strong>Ôn nhanh thẻ từ vựng sắp quên (FSRS-4.5):</strong> Chỉ 10–15 phút/ngày giúp giữ phản xạ nhận diện từ vựng công sở tức thì.</li>
            <li><strong>Giấy tờ ngày thi:</strong> Mang CCCD/CMND hoặc Hộ chiếu bản gốc còn nguyên vẹn (không rách/bong ép) và có mặt trước giờ thi ít nhất 30 phút.</li>
          </ul>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {FAQS.map((f) => (
              <div key={f.question}>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "1rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                  {f.answer}
                </p>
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
  padding: "1.75rem",
  boxShadow: "var(--ds-shadow-sm)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "0.22rem 0.65rem",
  borderRadius: "9999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.75rem",
  fontWeight: 700,
  marginBottom: "0.55rem",
};

const h1Style = {
  margin: "0 0 0.65rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 1rem",
  fontSize: "1.2rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "0.98rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};

const thStyle = { padding: "0.7rem 0.75rem", fontWeight: 700, color: "var(--ds-text-heading)" };
const tdStyle = { padding: "0.7rem 0.75rem", lineHeight: 1.55 };

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.25rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.88rem",
  textDecoration: "none",
};

const secondaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.65rem 1.25rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text)",
  fontWeight: 600,
  fontSize: "0.88rem",
  textDecoration: "none",
};
