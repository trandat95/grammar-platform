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

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Sai Nhất (Error DNA)",
      description:
        "Phân tích 15 bẫy ngữ pháp và nhận thức phổ biến nhất khiến người Việt mất điểm trong bài thi tiếng Anh & TOEIC kèm nguyên nhân gốc rễ và cách khắc phục.",
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Top 15 Bẫy Ngữ pháp Tiếng Anh Người Việt Hay Sai Nhất | GrammarPro"
        description="Tổng hợp 15 bẫy ngữ pháp kinh điển người Việt thường mắc khi làm bài tiếng Anh & TOEIC: bẫy từ loại, hòa hợp chủ vị, giới từ vs liên từ, chủ động/bị động và cách tránh triệt để."
        path={pagePath}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>PHÂN TÍCH ERROR DNA · DÀNH RIÊNG CHO NGƯỜI VIỆT</span>
          <h1 style={h1Style}>Top {patterns.length} Bẫy Ngữ pháp Người Việt Hay Sai Nhất</h1>
          <p style={leadStyle}>
            Đây là {patterns.length} khuôn mẫu lỗi nhận thức lặp lại nhiều nhất khi người Việt làm bài ngữ pháp và luyện thi TOEIC. Hiểu rõ nguyên nhân gốc rễ của từng bẫy giúp bạn tránh mất điểm oan ngay từ hôm nay.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/?view=diagnostic" className="ds-focusable" style={primaryCtaStyle}>
              Chẩn đoán Error DNA của bạn miễn phí
            </Link>
            <Link href="/cong-cu/phan-tich-cau" className="ds-focusable" style={secondaryCtaStyle}>
              Thử công cụ Bóc tách câu
            </Link>
          </div>
        </header>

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
