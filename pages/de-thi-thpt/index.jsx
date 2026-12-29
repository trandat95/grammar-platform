import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import { getThptSeoIndex } from "../../lib/seo/thpt-loader";
import { getClusterBlogArticles } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

const HUB_FAQS = [
  {
    question: "Cấu trúc đề thi Tốt nghiệp THPT môn Tiếng Anh mới 2027 gồm mấy phần?",
    answer:
      "Đề thi gồm 40 câu trắc nghiệm làm trong 50 phút (thang điểm 10.0), chia thành 6 phần: Đọc điền Quảng cáo (6 câu), Đọc điền Tờ rơi (6 câu), Sắp xếp Hội thoại/Đoạn văn (5 câu), Đọc điền Khuyết mệnh đề (5 câu), Đọc hiểu 8 câu và Đọc hiểu chuyên sâu 10 câu.",
  },
  {
    question: "Kho 81 đề thi thử THPT trên GrammarPro có đáp án và lời giải chi tiết không?",
    answer:
      "Toàn bộ 81 đề (gồm 13 đề Sở GD & Liên trường 2026, 20 đề Độc quyền Song ngữ 2027 và 48 đề Sở GD/Trường Chuyên 2025) đều có bảng đáp án 40 câu, mức điểm chuẩn hóa IRT từng câu và giải thích X-Ray 5 tầng chỉ rõ bẫy nhiễu.",
  },
  {
    question: "Làm sao biết mình đang yếu dạng bài nào để ôn trúng trọng tâm?",
    answer:
      "Bạn có thể làm bài Đo trình độ Tiếng Anh THPT 15 phút (20 câu miễn phí) để biết ngay điểm dự kiến thang 10 và luyện riêng 6 gói chuyên đề theo đúng dạng bài mình hay mất điểm.",
  },
];

function projectExamCard(e) {
  return {
    seoSlug: e.seoSlug,
    provinceName: e.provinceName || "",
    targetBand: e.targetBand || "",
    displayTitle: e.displayTitle || "",
  };
}

export async function getStaticProps() {
  const index = getThptSeoIndex();
  const exams = (index.exams || []).filter((e) => e.isIndexable);
  const thptArticles = await getClusterBlogArticles("thpt_exam_hub", 4);
  return {
    props: {
      totalRawExams: index.totalRawExams || 81,
      totalExams: exams.length,
      thptArticles,
      provinces: (index.provinces || [])
        .filter((p) => p.isIndexable)
        .map((p) => ({
          provinceSlug: p.provinceSlug,
          provinceName: p.provinceName,
          examCount: p.examCount || 0,
        })),
      drills: (index.drills || []).map((d) => ({
        seoSlug: d.seoSlug,
        totalQuestionsInPack: d.totalQuestionsInPack || 0,
        shortLabel: d.shortLabel || "",
        examWeightVi: d.examWeightVi || "",
      })),
      exams2026: exams.filter((e) => e.year === 2026 && !e.isExclusiveOriginal).map(projectExamCard),
      exams2027: exams.filter((e) => e.isExclusiveOriginal || e.year === 2027).map(projectExamCard),
      exams2025: exams.filter((e) => e.year === 2025 && !e.isExclusiveOriginal).map(projectExamCard),
    },
    revalidate: 86400,
  };
}

export default function DeThiThptHubPage({
  totalRawExams = 81,
  totalExams = 58,
  thptArticles = [],
  provinces = [],
  drills = [],
  exams2026 = [],
  exams2027 = [],
  exams2025 = [],
}) {
  const breadcrumbs = [{ name: "Đề thi thử TN THPT Tiếng Anh", path: "/de-thi-thpt" }];
  const description = `Tuyển tập ${totalExams} đề thi thử Tốt nghiệp THPT môn Tiếng Anh chuẩn cấu trúc mới 2027 (40 câu/50 phút): đề Sở GD 2026, 20 đề Độc quyền Song ngữ 2027, bảng đáp án và giải X-Ray 5 tầng.`;

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Kho ${totalExams} Đề Thi Thử TN THPT Tiếng Anh Chuẩn Mới 2027 Có Đáp Án`,
      description,
      path: "/de-thi-thpt",
      educationalLevel: "Lớp 12 / Ôn thi Tốt nghiệp THPT",
    }),
    buildSpeakableWebPageJsonLd({
      name: `Kho ${totalExams} Đề Thi Thử TN THPT Tiếng Anh 2027 Có Đáp Án`,
      description,
      path: "/de-thi-thpt",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(HUB_FAQS),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`81 Đề Thi Thử THPT Tiếng Anh 2026–2027 Có Đáp Án X-Ray`}
        description={description}
        path="/de-thi-thpt"
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <span style={pillStyle}>CHUẨN ĐỀ MINH HỌA Cấu trúc mới 2027 · 40 CÂU / 50 PHÚT</span>
          <h1 style={{ margin: "0.55rem 0 0.65rem", fontSize: "1.65rem", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.3 }}>
            Kho {totalExams} Đề Thi Thử Tốt Nghiệp THPT Tiếng Anh 2026–2027 Có Đáp Án &amp; Giải Chi Tiết
          </h1>
          <p className="geo-quotable-fact answer-first" style={{ margin: 0, fontSize: "0.96rem", lineHeight: 1.65, color: "var(--ds-text-secondary)" }}>
            <strong>Tóm tắt kho đề:</strong> Tuyển tập {totalExams} đề thi thử Tiếng Anh THPT chọn lọc không trùng mã đề ({exams2026.length} đề khảo sát Sở GD &amp; Liên trường 2026,{" "}
            {exams2025.length} đề Sở GD/Trường Chuyên 2025 và {exams2027.length} đề mẫu cấu trúc mới 2027 song ngữ; toàn bộ kho {totalRawExams} đề mở đầy đủ trong phòng thi bấm giờ 50 phút) kèm bảng 40 đáp án và giải thích X-Ray 5 tầng.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.15rem" }}>
            <Link href="/thpt/diagnostic" rel="nofollow" style={primaryBtnStyle}>
              Đo trình độ THPT 15 phút (Miễn phí) →
            </Link>
            <Link href="/thpt" rel="nofollow" style={secondaryBtnStyle}>
              Mở Phòng Thi Bấm Giờ 50 Phút ({totalRawExams} đề)
            </Link>
            <Link href="/thong-ke-de-thi-tieng-anh-thpt" style={secondaryBtnStyle}>
              Báo cáo Thống kê Ma trận 81 Đề &amp; Top Từ vựng 2027
            </Link>
          </div>
        </header>

        {/* 6 New Question Type Guides */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Chuyên Đề 6 Dạng Bài Mới Trong Đề Thi THPT (Cấu trúc mới 2027)</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(275px, 1fr))", gap: "0.85rem" }}>
            {drills.map((d) => (
              <Link key={d.seoSlug} href={`/luyen-thi-thpt/${d.seoSlug}`} style={itemCardStyle}>
                <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                  {d.totalQuestionsInPack} CÂU THỰC CHIẾN
                </div>
                <div style={{ fontSize: "0.98rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.2rem" }}>
                  {d.shortLabel}
                </div>
                <div style={{ fontSize: "0.83rem", color: "var(--ds-text-secondary)", marginTop: "0.3rem", lineHeight: 1.5 }}>
                  {d.examWeightVi}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 10 Province Silos */}
        {provinces.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Đề Thi Thử Tiếng Anh Theo Sở GD &amp; Tỉnh Thành Trọng Điểm</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {provinces.map((p) => (
                <Link key={p.provinceSlug} href={`/de-thi-thpt/tinh/${p.provinceSlug}`} style={provincePillStyle}>
                  {p.provinceName} ({p.examCount} đề)
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 2026 Sở GD */}
        <ExamGroupSection
          title={`Đề Khảo Sát Sở GD & Liên Trường Mới Nhất Năm 2026 (${exams2026.length} đề)`}
          exams={exams2026}
        />

        {/* 2027 Exclusive */}
        <ExamGroupSection
          title={`Đề Thi Thử THPT Tiếng Anh 2027 Chuẩn Cấu Trúc Mới — Có Dịch Song Ngữ (${exams2027.length} đề tiêu biểu)`}
          exams={exams2027}
        />

        {/* 2025 Sở GD & Chuyên */}
        <ExamGroupSection
          title={`Tuyển Tập Đề Sở GD & Trường THPT Chuyên 2025 (${exams2025.length} đề)`}
          exams={exams2025}
        />

        {/* 2-Way Reverse Silo: Latest Published THPT Strategy Articles */}
        {thptArticles.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Chiến Thuật &amp; Bài Viết Chuyên Sâu Ôn Thi THPT Mới Nhất</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(275px, 1fr))", gap: "0.85rem" }}>
              {thptArticles.map((art) => (
                <Link key={art.slug} href={`/bai-viet/${art.slug}`} style={itemCardStyle}>
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                    {art.category} · {art.readMinutes} PHÚT ĐỌC
                  </div>
                  <div style={{ fontSize: "0.96rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.25rem", lineHeight: 1.45 }}>
                    {art.title}
                  </div>
                  {art.description && (
                    <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.3rem", lineHeight: 1.5 }}>
                      {art.description}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu Hỏi Thường Gặp Khi Ôn Thi Tiếng Anh TN THPT</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
            {HUB_FAQS.map((f, idx) => (
              <div key={idx} style={faqBoxStyle}>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" }}>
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

function ExamGroupSection({ title, exams = [] }) {
  if (!exams.length) return null;
  return (
    <section style={cardStyle}>
      <h2 style={h2Style}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "0.85rem" }}>
        {exams.map((e) => (
          <div key={e.seoSlug} style={itemCardStyle}>
            <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--ds-accent)" }}>
              {e.provinceName.toUpperCase()} · {e.targetBand}
            </div>
            <Link
              href={`/de-thi-thpt/${e.seoSlug}`}
              style={{ textDecoration: "none", color: "var(--ds-text-heading)", fontWeight: 800, fontSize: "0.95rem", marginTop: "0.25rem", display: "block", lineHeight: 1.45 }}
            >
              {e.displayTitle}
            </Link>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.6rem", fontSize: "0.82rem", fontWeight: 700 }}>
              <Link href={`/de-thi-thpt/${e.seoSlug}`} style={{ color: "var(--ds-accent)", textDecoration: "none" }}>
                Xem đề &amp; câu mẫu →
              </Link>
              <Link href={`/de-thi-thpt/${e.seoSlug}/dap-an`} style={{ color: "var(--ds-text-secondary)", textDecoration: "none" }}>
                Bảng 40 đáp án
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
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
const h2Style = { margin: "0 0 0.9rem", fontSize: "1.18rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const itemCardStyle = {
  display: "block",
  padding: "0.95rem 1.05rem",
  borderRadius: "13px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  textDecoration: "none",
  color: "var(--ds-text)",
};
const provincePillStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.45rem 0.9rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontSize: "0.86rem",
  fontWeight: 700,
  textDecoration: "none",
};
const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.65rem 1.15rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 800,
  fontSize: "0.9rem",
  textDecoration: "none",
};
const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.65rem 1.15rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 700,
  fontSize: "0.9rem",
  textDecoration: "none",
};
const faqBoxStyle = {
  padding: "0.9rem 1rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
