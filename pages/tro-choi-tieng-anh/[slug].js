import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildFaqJsonLd,
} from "../../lib/seo/constants";
import {
  getAllArcadeGameSlugs,
  getArcadeGameBySlug,
  buildVideoGameJsonLd,
} from "../../lib/seo/arcade-loader";

const GrammarGameArcadeHub = dynamic(
  () => import("../../components/learning/GrammarGameArcadeHub"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          padding: "2rem",
          borderRadius: "18px",
          backgroundColor: "var(--ds-card)",
          border: "1px solid var(--ds-border)",
          textAlign: "center",
          color: "var(--ds-text-secondary)",
          fontWeight: 700,
        }}
      >
        Đang tải sân đấu tương tác...
      </div>
    ),
  }
);

export async function getStaticPaths() {
  return {
    paths: getAllArcadeGameSlugs().map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const payload = getArcadeGameBySlug(params?.slug);
  if (!payload) return { notFound: true };
  return { props: payload };
}

export default function ArcadeGameSeoDetailPage({ game, others = [] }) {
  const breadcrumbs = [
    { name: "Trò chơi tiếng Anh", path: "/tro-choi-tieng-anh" },
    { name: game.shortTitle, path: `/tro-choi-tieng-anh/${game.slug}` },
  ];

  const jsonLd = [
    buildVideoGameJsonLd(game),
    buildLearningResourceJsonLd({
      name: game.h1,
      description: game.description,
      path: `/tro-choi-tieng-anh/${game.slug}`,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(game.faqs || []),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={game.title}
        description={game.description}
        path={`/tro-choi-tieng-anh/${game.slug}`}
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.65rem" }}>
        {/* ABOVE THE FOLD: INTERACTIVE GAME STAGE */}
        <GrammarGameArcadeHub isLight={true} initialGameId={game.gameId} />

        {/* BELOW THE FOLD: RULES, TIPS & GRAMMAR LINKS */}
        <section style={cardStyle}>
          <span style={badgeStyle}>{game.badge} · {game.rewardLabel}</span>
          <h1 style={h1Style}>{game.h1}</h1>
          <p style={pStyle}>{game.summary}</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem", marginTop: "1.2rem" }}>
            <div style={boxStyle}>
              <h2 style={h2Style}>Luật chơi &amp; Cách tính điểm</h2>
              <ul style={ulStyle}>
                {(game.rules || []).map((r, i) => (
                  <li key={i} style={{ marginBottom: "0.4rem" }}>{r}</li>
                ))}
              </ul>
            </div>

            <div style={boxStyle}>
              <h2 style={h2Style}>Mẹo ăn điểm tốc độ cao</h2>
              <ul style={ulStyle}>
                {(game.proTips || []).map((t, i) => (
                  <li key={i} style={{ marginBottom: "0.4rem" }}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          {Array.isArray(game.grammarLinks) && game.grammarLinks.length > 0 && (
            <div style={{ marginTop: "1.2rem" }}>
              <h2 style={h2Style}>Chuyên đề ngữ pháp liên quan nên ôn kèm</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                {game.grammarLinks.map((gl) => (
                  <Link key={gl.slug} href={`/ngu-phap/${gl.slug}`} style={pillLinkStyle}>
                    📖 {gl.label} →
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* FAQ */}
        {Array.isArray(game.faqs) && game.faqs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Câu hỏi thường gặp về {game.shortTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {game.faqs.map((f, idx) => (
                <div key={idx} style={boxStyle}>
                  <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                    {f.question}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* OTHER 4 GAMES */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Thử sức với 4 trò chơi khác trong Đấu Trường</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "0.75rem" }}>
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/tro-choi-tieng-anh/${o.slug}`}
                style={{
                  padding: "0.9rem",
                  borderRadius: "12px",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                  textDecoration: "none",
                  color: "var(--ds-text)",
                }}
              >
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--ds-accent)" }}>{o.badge}</div>
                <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.2rem" }}>
                  {o.shortTitle}
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--ds-success)", fontWeight: 700, marginTop: "0.25rem" }}>
                  {o.rewardLabel} →
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicSeoLayout>
  );
}

const cardStyle = {
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  borderRadius: "16px",
  padding: "1.5rem",
  boxShadow: "var(--ds-shadow-sm)",
};
const boxStyle = {
  padding: "1rem",
  borderRadius: "12px",
  backgroundColor: "var(--ds-bg-elevated)",
  border: "1px solid var(--ds-border)",
};
const badgeStyle = {
  display: "inline-block",
  padding: "0.22rem 0.65rem",
  borderRadius: "999px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.74rem",
  fontWeight: 800,
  marginBottom: "0.5rem",
};
const h1Style = { margin: "0 0 0.5rem", fontSize: "clamp(1.35rem, 2.6vw, 1.85rem)", fontWeight: 900, color: "var(--ds-text-heading)", lineHeight: 1.25 };
const h2Style = { margin: "0 0 0.6rem", fontSize: "1.08rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const pStyle = { margin: 0, fontSize: "0.92rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" };
const ulStyle = { margin: 0, paddingLeft: "1.15rem", fontSize: "0.86rem", lineHeight: 1.55, color: "var(--ds-text-secondary)" };
const pillLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.45rem 0.85rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.82rem",
  fontWeight: 800,
  textDecoration: "none",
};
