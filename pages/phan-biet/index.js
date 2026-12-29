import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import { getAllConfusablePairsWithDynamic } from "../../lib/seo/confusable-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

export async function getStaticProps() {
  const allPairs = await getAllConfusablePairsWithDynamic();
  const pairs = allPairs.map((p) => ({
    slug: p.slug,
    title: p.title,
    items: p.items,
    category: p.category,
    toeicBand: p.toeicBand,
    answerFirst: p.answerFirst,
  }));
  return { props: { pairs }, revalidate: 86400 };
}

export default function ConfusablePairsHubPage({ pairs }) {
  const breadcrumbs = [{ name: "Phân biệt từ & cấu trúc dễ nhầm", path: "/phan-biet" }];
  const description =
    `Tổng hợp ${pairs.length} cặp từ và cấu trúc tiếng Anh dễ nhầm nhất trong đề TOEIC Part 5 & THPT: bảng so sánh 3 giây, bẫy người Việt hay mắc và bài tập X-Ray.`;

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Phân biệt Từ vựng & Cấu trúc Tiếng Anh dễ nhầm (TOEIC & THPT)",
      description,
      path: "/phan-biet",
      educationalLevel: "TOEIC 450–850 / THPT",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Phân biệt Từ vựng & Cấu trúc Tiếng Anh dễ nhầm",
      description,
      path: "/phan-biet",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Phân biệt Từ vựng & Cấu trúc Tiếng Anh dễ nhầm (Bảng 3 giây) | GrammarPro"
        description={description}
        path="/phan-biet"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>CỤM CHUYÊN ĐỀ TOEIC PART 5 · MẸO NHỚ 3 GIÂY</span>
          <h1 style={h1Style}>Phân biệt Từ vựng &amp; Cấu trúc Tiếng Anh Dễ Nhầm</h1>
          <p className="geo-quotable-fact answer-first" style={{ margin: "0.75rem 0 0", fontSize: "1rem", color: "var(--ds-text-secondary)", lineHeight: 1.65 }}>
            <strong>Cẩm nang {pairs.length} cặp dễ nhầm:</strong> Mỗi chuyên đề đối chiếu trực diện các cặp từ loại, lượng từ và liên từ dễ mất điểm nhất trong TOEIC Part 5 &amp; đề thi THPT bằng <strong>quy tắc chốt đáp án trong 3 giây</strong>, bảng so sánh song song và bài tập trắc nghiệm có giải thích X-Ray.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.1rem" }}>
            <Link href="/bai-viet/phan-biet-although-despite-va-because-because-of" className="ds-focusable" style={secondaryBtnStyle}>
              Xem bài chuyên sâu: Although / Despite &amp; Because / Because of →
            </Link>
            <Link href="/toeic/diagnostic" className="ds-focusable" style={primaryBtnStyle}>
              Test chẩn đoán lỗ hổng ngữ pháp (30 câu)
            </Link>
          </div>
        </header>

        <section
          aria-label="Danh sách cặp từ dễ nhầm"
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}
        >
          {pairs.map((p) => (
            <Link
              key={p.slug}
              href={`/phan-biet/${p.slug}`}
              className="ds-focusable"
              style={{
                ...cardStyle,
                padding: "1.35rem",
                textDecoration: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                <span style={badgeStyle}>{p.category}</span>
                <span style={{ ...badgeStyle, backgroundColor: "var(--ds-bg-elevated)", color: "var(--ds-text-secondary)", borderColor: "var(--ds-border)" }}>
                  Band {p.toeicBand}
                </span>
              </div>
              <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                {p.items.join(" vs ")}
              </h2>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                {p.answerFirst.slice(0, 145)}...
              </p>
              <span style={{ marginTop: "auto", paddingTop: "0.35rem", fontSize: "0.84rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                Xem bảng phân biệt &amp; làm mini-quiz →
              </span>
            </Link>
          ))}
        </section>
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
};

const h1Style = {
  margin: "0.65rem 0 0",
  fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.25,
};

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0.6rem 1.15rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.88rem",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0.6rem 1.15rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.88rem",
  textDecoration: "none",
};
