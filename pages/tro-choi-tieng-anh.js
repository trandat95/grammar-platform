import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import PublicSeoLayout from "../components/layout/PublicSeoLayout";
import SeoHead from "../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildFaqJsonLd,
} from "../lib/seo/constants";
import { getAllArcadeGames } from "../lib/seo/arcade-loader";

const GrammarGameArcadeHub = dynamic(
  () => import("../components/learning/GrammarGameArcadeHub"),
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
        Đang khởi động Đấu Trường 5 Game GrammarPro...
      </div>
    ),
  }
);

const HUB_FAQS = [
  {
    question: "Các trò chơi tiếng Anh trên GrammarPro có miễn phí không?",
    answer:
      "Hoàn toàn miễn phí. Bạn có thể chơi ngay cả 5 trò chơi (PK Cướp Ghế 1v1, Leo Tháp Chuỗi Thắng, Xếp Hình Cú Pháp, Săn Bẫy 5 Giây và Vòng Quay Collocation) mà không cần đăng nhập.",
  },
  {
    question: "Chơi game trên web có giúp tăng điểm TOEIC thực sự không?",
    answer:
      "Có. Toàn bộ câu hỏi trong Đấu Trường được rút động từ ngân hàng 2.371 câu ngữ pháp (TOEIC 2026 & New TOEIC 2027) và 1.919 từ vựng thực chiến, kèm liên kết 1 chạm về đúng bài học ngữ pháp khi bạn trả lời sai.",
  },
];

export async function getStaticProps() {
  return {
    props: {
      games: getAllArcadeGames(),
    },
  };
}

export default function TroChoiTiengAnhHubPage({ games = [] }) {
  const breadcrumbs = [{ name: "Trò chơi tiếng Anh", path: "/tro-choi-tieng-anh" }];
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Đấu Trường 5 Trò Chơi Học Tiếng Anh & Phản Xạ TOEIC Miễn Phí",
      description:
        "Chơi ngay 5 game học ngữ pháp và từ vựng tiếng Anh online miễn phí: PK Cướp Ghế 1v1, Leo Tháp Chuỗi Thắng, Xếp Hình Cú Pháp, Săn Bẫy 5 Giây và Vòng Quay Collocation.",
      path: "/tro-choi-tieng-anh",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    buildFaqJsonLd(HUB_FAQS),
  ].filter(Boolean);

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="5 Trò Chơi Học Tiếng Anh & Luyện Phản Xạ TOEIC Miễn Phí | GrammarPro"
        description="Chơi ngay 5 trò chơi ngữ pháp và từ vựng tiếng Anh online miễn phí 0 cần đăng nhập: PK Cướp Ghế 1v1, Leo Tháp Chuỗi Thắng, Xếp Hình Cú Pháp, Săn Bẫy 5 Giây, Vòng Quay Collocation."
        path="/tro-choi-tieng-anh"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        <header style={{ ...cardStyle, padding: "1.15rem 1.5rem" }}>
          <h1 style={{ margin: "0 0 0.35rem", fontSize: "1.45rem", fontWeight: 900, color: "var(--ds-text-heading)" }}>
            Đấu Trường 5 Trò Chơi Học Tiếng Anh &amp; Luyện Phản Xạ TOEIC Miễn Phí
          </h1>
          <p style={pStyle}>
            Rèn phản xạ ngữ pháp, từ loại và cụm Collocation thực chiến qua 5 chế độ game tương tác — chơi ngay không cần đăng nhập.
          </p>
        </header>

        {/* ABOVE THE FOLD: PLAY IMMEDIATELY */}
        <GrammarGameArcadeHub isLight={true} />

        {/* BELOW THE FOLD: SEMANTIC SEO DIRECTORY & INTERNAL LINKS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Khám phá chi tiết từng trò chơi tiếng Anh</h2>
          <p style={pStyle}>
            Mỗi trò chơi rèn luyện một kỹ năng phản xạ riêng biệt — từ tốc độ nhận diện từ loại, sửa lỗi bẫy 5 giây cho đến ghép cụm Collocation chuẩn New TOEIC 2027.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.85rem", marginTop: "1rem" }}>
            {games.map((g) => (
              <Link
                key={g.slug}
                href={`/tro-choi-tieng-anh/${g.slug}`}
                className="ds-focusable"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  padding: "1rem",
                  borderRadius: "14px",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                  textDecoration: "none",
                  color: "var(--ds-text)",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--ds-accent)" }}>{g.badge}</div>
                  <div style={{ fontSize: "1rem", fontWeight: 800, color: "var(--ds-text-heading)", marginTop: "0.2rem" }}>
                    {g.shortTitle}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.3rem", lineHeight: 1.5 }}>
                    {g.summary}
                  </div>
                </div>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                  Xem luật chơi &amp; luyện tập →
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ & INTERNAL ECOSYSTEM LINKS */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {HUB_FAQS.map((f, idx) => (
              <div key={idx} style={{ padding: "0.9rem 1rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)" }}>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.95rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
                  {f.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                  {f.answer}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.25rem" }}>
            <Link href="/ngu-phap" style={pillLinkStyle}>📚 53 Bài Ngữ Pháp Trọng Tâm</Link>
            <Link href="/de-thi-toeic" style={pillLinkStyle}>📝 Ngân Hàng 40 Đề TOEIC (8.000 Câu)</Link>
            <Link href="/tu-vung-toeic" style={pillLinkStyle}>🎴 1.919 Từ Vựng Flashcard 3D</Link>
            <Link href="/toeic/diagnostic" style={pillLinkStyle}>🧭 Test Nhanh Trình Độ Miễn Phí</Link>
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
const h2Style = { margin: "0 0 0.65rem", fontSize: "1.2rem", fontWeight: 800, color: "var(--ds-text-heading)" };
const pStyle = { margin: 0, fontSize: "0.92rem", lineHeight: 1.6, color: "var(--ds-text-secondary)" };
const pillLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  padding: "0.5rem 0.95rem",
  borderRadius: "10px",
  backgroundColor: "var(--ds-accent-bg)",
  border: "1px solid var(--ds-accent-border)",
  color: "var(--ds-accent)",
  fontSize: "0.84rem",
  fontWeight: 800,
  textDecoration: "none",
};
