import Link from "next/link";
import PublicSeoLayout from "../../../components/layout/PublicSeoLayout";
import SeoHead from "../../../components/seo/SeoHead";
import { getAllThptProvinceSlugs, getThptProvinceBySlug } from "../../../lib/seo/thpt-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../../lib/seo/constants";

export async function getStaticPaths() {
  const slugs = getAllThptProvinceSlugs();
  return {
    paths: slugs.map((provinceSlug) => ({ params: { provinceSlug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const data = getThptProvinceBySlug(params.provinceSlug);
  if (!data) return { notFound: true };
  return { props: data };
}

export default function ThptProvinceSiloPage({ province, otherProvinces = [] }) {
  const pagePath = `/de-thi-thpt/tinh/${province.provinceSlug}`;
  const breadcrumbs = [
    { name: "Đề thi thử TN THPT", path: "/de-thi-thpt" },
    { name: `Đề Tiếng Anh ${province.provinceName}`, path: pagePath },
  ];

  const faqs = [
    {
      question: `Bộ đề thi thử Tiếng Anh THPT ${province.provinceName} trên GrammarPro gồm bao nhiêu đề?`,
      answer: `Hiện có ${province.examCount} đề khảo sát chất lượng của Sở GD & các trường THPT tại ${province.provinceName} theo đúng cấu trúc 40 câu / 50 phút mới 2027, đầy đủ bảng đáp án và phân tích bẫy X-Ray.`,
    },
    {
      question: `Độ khó đề thi thử Tiếng Anh của ${province.provinceName} như thế nào so với đề chính thức?`,
      answer: `Các đề khảo sát tại ${province.provinceName} bám rất sát đề minh họa Bộ GD&ĐT, có độ phân hóa tốt ở phần Điền mệnh đề, Sắp xếp đoạn văn và Đọc hiểu 10 câu (mức điểm phân loại 8.0–9.5).`,
    },
  ];

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: province.seoTitle,
      description: province.metaDescription,
      path: pagePath,
      educationalLevel: "Lớp 12 / Tốt nghiệp THPT",
    }),
    ...(province.isIndexable
      ? [
          buildSpeakableWebPageJsonLd({
            name: province.seoTitle,
            description: province.metaDescription,
            path: pagePath,
          }),
        ]
      : []),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(faqs),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={province.seoTitle}
        description={province.metaDescription}
        path={pagePath}
        noIndex={!province.isIndexable}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={pillStyle}>TUYỂN TẬP ĐỀ SỞ GD &amp; TRƯỜNG THPT {province.provinceName.toUpperCase()}</span>
          <h1 style={{ margin: "0.5rem 0 0.6rem", fontSize: "1.55rem", fontWeight: 900, color: "var(--ds-text-heading)" }}>
            {province.seoTitle} (Chuẩn cấu trúc mới 2027)
          </h1>
          <p className="geo-quotable-fact answer-first" style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
            <strong>Tổng quan bộ đề {province.provinceName}:</strong> Tuyển tập <strong>{province.examCount} đề thi thử môn Tiếng Anh</strong> chính thức không trùng mã đề từ Sở GD&amp;ĐT và các trường THPT tại{" "}
            <strong>{province.provinceName}</strong> theo đúng cấu trúc 40 câu / 50 phút GDPT 2018 (0,25 điểm/câu), đầy đủ câu mẫu X-Ray, bảng 40 đáp án và phòng thi chấm điểm tự động.
          </p>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>Danh Sách {province.examCount} Đề Thi Thử Tại {province.provinceName}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
            {province.exams.map((e) => (
              <div key={e.seoSlug} style={itemRowStyle}>
                <div>
                  <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                    NĂM {e.year} · {e.targetBand}
                  </div>
                  <Link
                    href={`/de-thi-thpt/${e.seoSlug}`}
                    style={{ fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)", textDecoration: "none", display: "block", marginTop: "0.2rem" }}
                  >
                    {e.displayTitle}
                  </Link>
                </div>
                <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                  <Link href={`/de-thi-thpt/${e.seoSlug}`} style={btnPrimaryStyle}>
                    Xem đề &amp; câu mẫu
                  </Link>
                  <Link href={`/de-thi-thpt/${e.seoSlug}/dap-an`} style={btnOutlineStyle}>
                    Bảng 40 đáp án
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {otherProvinces.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Đặc Điểm Ma Trận Đề Khảo Sát Tại {province.provinceName} &amp; Lộ Trình Đạt 8.5+</h2>
            <p style={{ margin: "0 0 0.75rem", fontSize: "0.92rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
              Các đề khảo sát chất lượng lớp 12 tại <strong>{province.provinceName}</strong> tuân thủ chặt chẽ cấu trúc đề minh họa Tốt nghiệp THPT mới 2027: <strong>12 câu Đọc điền Tờ rơi &amp; Quảng cáo</strong> (kiểm tra từ loại, trật tự từ OSASCOMP, rút gọn mệnh đề, collocations), <strong>5 câu Sắp xếp Hội thoại/Đoạn văn</strong>, <strong>5 câu Đọc điền Mệnh đề</strong> và <strong>18 câu Đọc hiểu học thuật</strong> (có câu chèn vị trí [I]–[IV] và Paraphrase).
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.1rem" }}>
              <Link href="/thpt/diagnostic" rel="nofollow" style={btnPrimaryStyle}>
                Đo trình độ THPT 15 phút miễn phí →
              </Link>
              <Link href="/luyen-thi-thpt/sap-xep-cau-hoi-thoai" style={btnOutlineStyle}>
                Luyện 120 câu Sắp xếp Hội thoại
              </Link>
              <Link href="/luyen-thi-thpt/doc-dien-ngu-phap-to-roi-thong-bao" style={btnOutlineStyle}>
                Luyện 150 câu Quảng cáo &amp; Tờ rơi
              </Link>
            </div>
            <h3 style={{ margin: "0 0 0.65rem", fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
              Khám Phá Đề Thi Thử Các Tỉnh Thành Khác
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {otherProvinces.map((op) => (
                <Link key={op.provinceSlug} href={`/de-thi-thpt/tinh/${op.provinceSlug}`} style={btnOutlineStyle}>
                  {op.provinceName} ({op.examCount} đề)
                </Link>
              ))}
              <Link href="/de-thi-thpt" style={btnOutlineStyle}>
                ← Xem tất cả 81 đề THPT
              </Link>
            </div>
          </section>
        )}
      </article>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "16px",
  padding: "1.4rem 1.5rem",
  boxShadow: "var(--ds-shadow-sm)",
};
const pillStyle = {
  display: "inline-block",
  padding: "0.22rem 0.65rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.74rem",
  fontWeight: 800,
};
const h2Style = { margin: "0 0 0.85rem", fontSize: "1.15rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const itemRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "0.75rem",
  padding: "0.95rem 1.1rem",
  borderRadius: "13px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const btnPrimaryStyle = {
  padding: "0.5rem 0.95rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 800,
  fontSize: "0.84rem",
  textDecoration: "none",
};
const btnOutlineStyle = {
  padding: "0.5rem 0.95rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 700,
  fontSize: "0.84rem",
  textDecoration: "none",
};
