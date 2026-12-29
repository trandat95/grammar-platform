import fs from "fs";
import path from "path";
import Link from "next/link";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import InteractiveErrorClinic from "../components/seo/InteractiveErrorClinic";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
  sanitizePublicText,
} from "../lib/seo/constants";

export async function getStaticProps() {
  const filePath = path.join(process.cwd(), "data", "toeic", "error_pattern_catalog.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));

  const patterns = (raw.error_patterns || []).map((p, idx) => ({
    index: idx + 1,
    code: sanitizePublicText(p.code || ""),
    nameVi: sanitizePublicText(p.name_vi || ""),
    diagnosisVi: sanitizePublicText(p.ai_diagnosis_vi || ""),
    remediationVi: sanitizePublicText(
      String(p.remediation_action || "").replace(/bộ Vocabulary\s*\w*/gi, "bộ 1.000 Từ vựng TOEIC FSRS-4.5")
    ),
  }));

  return {
    props: { patterns },
  };
}

export default function TopLoiNguPhapPage({ patterns }) {
  const pagePath = "/top-loi-ngu-phap-nguoi-viet";
  const breadcrumbs = [{ name: "Top 15 Bẫy Ngữ pháp Người Việt", path: pagePath }];

  const faqs = [
    {
      question: "Vì sao người Việt hay mất điểm ở phần Ngữ pháp dù đã học thuộc công thức?",
      answer:
        "Phần lớn lỗi sai đến từ 3 nhóm bẫy nhận thức: dịch từng từ từ tiếng Việt sang tiếng Anh (nhầm Giới từ với Liên từ), chia động từ theo danh từ đứng sát chỗ trống thay vì Chủ ngữ chính (bẫy SVA), và không kiểm tra động từ chia thì chính của mệnh đề.",
    },
    {
      question: "Làm sao biết mình đang mắc nhóm bẫy ngữ pháp nào nhiều nhất?",
      answer:
        "Bạn có thể làm bài Chẩn đoán trình độ trên GrammarPro để hệ thống tự động lập bản đồ Error DNA, xếp hạng chính xác 3 nhóm bẫy khiến bạn mất nhiều điểm nhất.",
    },
  ];

  const metaDesc =
    "Thống kê 15 bẫy ngữ pháp tiếng Anh người Việt hay sai nhất trong đề TOEIC & THPT: bẫy từ loại, hòa hợp chủ vị, giới từ vs liên từ và cách khắc phục.";

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Sai Nhất (Error DNA)",
      description:
        "Phân tích 15 bẫy ngữ pháp và nhận thức phổ biến nhất khiến người Việt mất điểm trong bài thi tiếng Anh & TOEIC kèm nguyên nhân gốc rễ và cách khắc phục.",
      path: pagePath,
      dateModified: "2026-12-29",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Sai Nhất",
      description: metaDesc,
      path: pagePath,
      dateModified: "2026-12-29",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Top 15 Bẫy Ngữ Pháp Tiếng Anh Người Việt Hay Sai Nhất"
        description={metaDesc}
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>PHÂN TÍCH ERROR DNA · DÀNH RIÊNG CHO NGƯỜI VIỆT</span>
          <h1 style={h1Style}>Top {patterns.length} Bẫy Ngữ pháp Người Việt Hay Sai Nhất</h1>
          <div
            className="geo-quotable-fact answer-first"
            style={{
              padding: "0.95rem 1.1rem",
              borderRadius: "12px",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.94rem",
              lineHeight: 1.65,
              color: "var(--ds-text-heading)",
            }}
          >
            <strong>Kết luận từ dữ liệu Error DNA:</strong> Phân tích trên 4.000 câu hỏi TOEIC Reading và 3.240 câu đề thi THPT tại GrammarPro cho thấy hơn 75% lỗi mất điểm ngữ pháp của người Việt tập trung vào <strong>3 nhóm bẫy nhận thức</strong>: (1) dịch từng từ khiến nhầm <em>Giới từ (+ N/V-ing)</em> với <em>Liên từ (+ S + V)</em>, (2) chia động từ theo danh từ đứng sát chỗ trống thay vì Chủ ngữ chính, và (3) chọn <em>V-ing / To-V</em> vào vị trí cần Động từ chia thì chính.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryCtaStyle}>
              Chẩn đoán Error DNA của bạn miễn phí
            </Link>
            <Link href="/cong-cu/phan-tich-cau" className="ds-focusable" style={secondaryCtaStyle}>
              Thử công cụ Bóc tách câu
            </Link>
            <Link href="/thong-ke-de-thi-toeic" className="ds-focusable" style={secondaryCtaStyle}>
              Xem Báo cáo 4.000 Câu TOEIC
            </Link>
          </div>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>Bảng Tóm Tắt {patterns.length} Mẫu Bẫy Ngữ Pháp (Tra Nhanh 10 Giây)</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
              <thead>
                <tr style={{ backgroundColor: "var(--ds-bg-elevated)", textAlign: "left" }}>
                  <th style={{ padding: "0.6rem 0.7rem", borderBottom: "2px solid var(--ds-border)", fontWeight: 800 }}>#</th>
                  <th style={{ padding: "0.6rem 0.7rem", borderBottom: "2px solid var(--ds-border)", fontWeight: 800 }}>Tên bẫy ngữ pháp</th>
                  <th style={{ padding: "0.6rem 0.7rem", borderBottom: "2px solid var(--ds-border)", fontWeight: 800 }}>Nguyên tắc phá bẫy cốt lõi</th>
                </tr>
              </thead>
              <tbody>
                {patterns.map((p) => (
                  <tr key={p.code} style={{ borderBottom: "1px solid var(--ds-border)" }}>
                    <td style={{ padding: "0.55rem 0.7rem", fontWeight: 800, color: "var(--ds-accent)", whiteSpace: "nowrap" }}>
                      #{String(p.index).padStart(2, "0")}
                    </td>
                    <td style={{ padding: "0.55rem 0.7rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>{p.nameVi}</td>
                    <td style={{ padding: "0.55rem 0.7rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>{p.remediationVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <InteractiveErrorClinic />

        <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {patterns.map((item) => (
            <div key={item.code} style={cardStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.45rem" }}>
                <span style={badgeStyle}>BẪY #{String(item.index).padStart(2, "0")}</span>
              </div>
              <h2 style={{ margin: "0 0 0.55rem", fontSize: "1.12rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                {item.nameVi}
              </h2>
              <p style={{ margin: "0 0 0.65rem", fontSize: "0.94rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
                <strong>Vì sao dễ sai:</strong> {item.diagnosisVi}
              </p>
              <div
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "var(--ds-radius-md, 8px)",
                  backgroundColor: "var(--ds-accent-bg)",
                  border: "1px solid var(--ds-accent-border)",
                  fontSize: "0.9rem",
                  lineHeight: 1.6,
                }}
              >
                <strong>Cách khắc phục:</strong> {item.remediationVi}
              </div>
            </div>
          ))}
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {faqs.map((f) => (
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
  padding: "1.65rem",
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
};

const h1Style = {
  margin: "0.55rem 0 0.65rem",
  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const h2Style = {
  margin: "0 0 0.9rem",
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
