import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import ClusterSpokesStrip from "../../components/seo/ClusterSpokesStrip";
import { getAllMockExams } from "../../lib/seo/exam-loader";
import { getClusterBlogArticles } from "../../lib/seo/blog-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticProps() {
  const articles = await getClusterBlogArticles("exam_hub", 6);
  const clusterLinks = articles.map((a) => ({
    href: `/bai-viet/${a.slug}`,
    label: a.title,
    tag: a.category || "Chiến thuật luyện đề",
  }));
  return {
    props: {
      exams: getAllMockExams(),
      clusterLinks,
    },
    revalidate: 86400,
  };
}

export default function DeThiToeicHubPage({ exams, clusterLinks = [] }) {
  const set1 = exams.filter((e) => e.setNumber === 1);
  const set2 = exams.filter((e) => e.setNumber === 2);
  const set3 = exams.filter((e) => e.setNumber === 3);
  const set4 = exams.filter((e) => e.setNumber === 4);

  const breadcrumbs = [{ name: "40 Đề New TOEIC 2027", path: "/de-thi-toeic" }];
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Ngân hàng 40 Đề Luyện thi New TOEIC 2027",
      description:
        "Trọn bộ 40 đề luyện thi mô phỏng New TOEIC 2027 (8.000 câu hỏi, 120 phút/đề) gồm Bộ 01 Chuẩn Nền Tảng, Bộ 02 Bám Sát Thực Chiến, Bộ 03 Nâng Cao 750+ và Bộ 04 Chinh Phục 850+ trên GrammarPro.",
      path: "/de-thi-toeic",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Ngân hàng 40 Đề Luyện thi New TOEIC 2027",
      description:
        "Trọn bộ 40 đề mô phỏng New TOEIC 2027 (200 câu / 120 phút mỗi đề) chia 4 cấp độ từ Nền tảng đến 850+ kèm giải thích Sentence X-Ray.",
      path: "/de-thi-toeic",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="40 Đề Mô Phỏng New TOEIC 2027 (8.000 Câu) | GrammarPro"
        description="Thi thử 40 đề mô phỏng New TOEIC 2027 (8.000 câu) chia 4 bộ từ Chuẩn Nền Tảng đến Nâng Cao 750+ và Chinh Phục 850+: chấm điểm tự động, giải thích Sentence X-Ray và phân tích lỗ hổng Error DNA."
        path="/de-thi-toeic"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>NEW TOEIC 2027 · 40 ĐỀ MÔ PHỎNG · 8.000 CÂU HỎI</span>
          <h1 style={h1Style}>Ngân hàng 40 Đề Luyện thi New TOEIC 2027</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Cấu trúc 40 đề TOEIC 2027:</strong> Mỗi đề gồm đủ 200 câu (100 câu Listening 45 phút · 100 câu Reading 75 phút) chia thành 4 bộ cấp độ từ Nền tảng 450+ đến Chinh phục 850+, tích hợp bảng đáp án, phân tích nguyên văn 8 câu bẫy Part 5–6 khó nhất và chẩn đoán lỗ hổng Error DNA.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/tests" rel="nofollow" className="ds-focusable" style={primaryCtaStyle}>
              Mở phòng luyện đề ngay
            </Link>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={secondaryCtaStyle}>
              Test nhanh trình độ TOEIC
            </Link>
            <Link href="/thong-ke-de-thi-toeic" className="ds-focusable" style={secondaryCtaStyle}>
              Báo cáo Thống kê 4.000 Câu TOEIC &amp; 15 Bẫy Error DNA
            </Link>
          </div>
        </header>

        {[
          { title: "New TOEIC 2027 · Bộ 01 — Chuẩn Nền Tảng (Đề 01 – 10)", list: set1 },
          { title: "New TOEIC 2027 · Bộ 02 — Bám Sát Thực Chiến (Đề 11 – 20)", list: set2 },
          { title: "New TOEIC 2027 · Bộ 03 — Nâng Cao 750+ (Đề 21 – 30)", list: set3 },
          { title: "New TOEIC 2027 · Bộ 04 — Chinh Phục 850+ (Đề 31 – 40)", list: set4 },
        ].map((group) => (
          <section key={group.title} style={cardStyle}>
            <h2 style={h2Style}>{group.title}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.85rem" }}>
              {group.list.map((exam) => (
                <Link
                  key={exam.slug}
                  href={`/de-thi-toeic/${exam.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "0.45rem",
                    padding: "1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    textDecoration: "none",
                    color: "var(--ds-text)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                      Mục tiêu {exam.targetBand} · {exam.totalQuestions} câu · {exam.durationMinutes} phút
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.98rem", color: "var(--ds-text-heading)", marginTop: "0.2rem" }}>
                      {exam.shortTitle}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem", lineHeight: 1.5 }}>
                      {exam.focusLabel}
                    </div>
                  </div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                    Xem cấu trúc & thi thử →
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <section style={cardStyle}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <h2 style={{ ...h2Style, margin: "0 0 0.35rem" }}>Luyện Nghe Chép Chính Tả TOEIC Part 1–4 Miễn Phí</h2>
              <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
                Cải thiện điểm Listening với Studio 3.0: gõ điền từ chấm từng ký tự, nghe chậm 0.75× và nhại Shadowing 10s.
              </p>
            </div>
            <Link href="/nghe-chep-chinh-ta" className="ds-focusable" style={primaryCtaStyle}>
              Mở Phòng Nghe Chép →
            </Link>
          </div>
        </section>

        <ClusterSpokesStrip
          cluster="exam_hub"
          heading="Lộ trình & Kinh nghiệm luyện Đề thi TOEIC chuyên sâu"
          initialLinks={clusterLinks}
        />
      </div>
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
