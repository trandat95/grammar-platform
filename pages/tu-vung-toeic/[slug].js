import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import AiContentBadge from "../../components/ui-2026/AiContentBadge";
import {
  getBalancedVocabSlugs,
  getVocabWordBySlug,
} from "../../lib/seo/vocab-loader";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
} from "../../lib/seo/constants";

export async function getStaticPaths() {
  // Pre-render top 100 balanced words at build time; remaining 900 render on-demand via ISR
  const slugs = getBalancedVocabSlugs(100);
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const data = getVocabWordBySlug(params.slug);
  if (!data) {
    return { notFound: true };
  }
  return {
    props: data,
    revalidate: 86400,
  };
}

function getRelatedGrammarLesson(posRaw) {
  const pos = String(posRaw || "").toLowerCase();
  if (pos.includes("n") && !pos.includes("conj") && !pos.includes("pron")) {
    return { slug: "danh-tu", label: "Danh từ & cách dùng trong câu" };
  }
  if (pos.includes("v") && !pos.includes("adv")) {
    return { slug: "dong-tu", label: "Động từ & cách chia động từ" };
  }
  if (pos.includes("adj")) {
    return { slug: "tinh-tu", label: "Tính từ & vị trí trong câu" };
  }
  if (pos.includes("adv")) {
    return { slug: "trang-tu", label: "Trạng từ & cách đặt vị trí" };
  }
  if (pos.includes("prep")) {
    return { slug: "gioi-tu", label: "Giới từ thông dụng" };
  }
  if (pos.includes("conj")) {
    return { slug: "lien-tu", label: "Liên từ & nối mệnh đề" };
  }
  return { slug: "cach-thanh-lap-tu", label: "Cách thành lập từ (Word Formation)" };
}

export default function VocabWordSeoPage({ card, prevWord, nextWord, siblingWords }) {
  const [clozeInput, setClozeInput] = useState("");
  const [clozeChecked, setClozeChecked] = useState(false);
  const relatedGrammar = getRelatedGrammarLesson(card.partOfSpeech);

  const pagePath = `/tu-vung-toeic/${card.slug}`;
  const breadcrumbs = [
    { name: "1.919 Từ vựng TOEIC", path: "/tu-vung-toeic" },
    { name: card.word, path: pagePath },
  ];

  const metaDescription = `Từ vựng TOEIC "${card.word}" ${card.ipaUs ? `(${card.ipaUs})` : ""}: ${card.meaningVi}. Xem collocation, ví dụ song ngữ và bài tập điền từ miễn phí.`.slice(0, 155);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: `Từ vựng TOEIC: ${card.word} (${card.meaningVi})`,
      description: metaDescription,
      path: pagePath,
      educationalLevel: card.toeicScoreBand ? `TOEIC ${card.toeicScoreBand}` : "TOEIC",
      about: {
        "@type": "DefinedTerm",
        name: card.word,
        alternateName: card.ipaUs || undefined,
        description: card.meaningVi,
        inLanguage: "en",
      },
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  const speakWord = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  const targetWord = card.word.trim().toLowerCase();
  const isClozeCorrect =
    clozeChecked &&
    clozeInput.trim().toLowerCase().length > 0 &&
    (clozeInput.trim().toLowerCase() === targetWord ||
      targetWord.startsWith(clozeInput.trim().toLowerCase() + " "));

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title={`${card.word} (${card.partOfSpeech || "TOEIC"}) nghĩa là gì? Ví dụ & Collocation | GrammarPro`}
        description={metaDescription}
        path={pagePath}
        noIndex={!card.isIndexable}
        jsonLd={jsonLd}
      />

      <article style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.75rem" }}>
            <span style={badgeStyle}>{card.moduleNameVi}</span>
            <span style={badgeStyle}>{card.topicNameVi}</span>
            {card.toeicScoreBand && <span style={badgeStyle}>Band {card.toeicScoreBand}</span>}
            {card.cefrLevel && <span style={badgeStyle}>CEFR {card.cefrLevel}</span>}
            <AiContentBadge label="Ví dụ & tổng hợp tạo bởi AI" compact />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.85rem" }}>
            <h1 style={h1Style}>
              {card.word}{" "}
              {card.partOfSpeech && (
                <span style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--ds-accent)" }}>
                  ({card.partOfSpeech})
                </span>
              )}
            </h1>
            <button
              type="button"
              onClick={() => speakWord(card.word)}
              className="ds-focusable"
              style={audioBtnStyle}
              aria-label={`Nghe phát âm từ ${card.word}`}
            >
              Nghe phát âm
            </button>
          </div>

          {card.ipaUs && (
            <div style={{ fontSize: "1.05rem", color: "var(--ds-text-secondary)", marginTop: "0.25rem", fontFamily: "monospace" }}>
              {card.ipaUs}
            </div>
          )}

          <p style={{ margin: "0.9rem 0 0", fontSize: "1.15rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
            Nghĩa tiếng Việt: {card.meaningVi}
          </p>

          {card.definitionEn && (
            <p style={{ margin: "0.45rem 0 0", fontSize: "0.95rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
              <strong>Định nghĩa:</strong> {card.definitionEn}
            </p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/flashcards" className="ds-focusable" style={primaryCtaStyle}>
              Ôn từ này bằng Flashcard FSRS-4.5
            </Link>
            <Link href={`/ngu-phap/${relatedGrammar.slug}`} className="ds-focusable" style={secondaryCtaStyle}>
              Ngữ pháp liên quan: {relatedGrammar.label}
            </Link>
            <Link href="/tu-vung-toeic" className="ds-focusable" style={secondaryCtaStyle}>
              Xem đủ 1.000 từ vựng TOEIC
            </Link>
          </div>
        </header>

        {(card.collocation || card.exampleEn) && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Cụm từ đi kèm (Collocation) & Ví dụ thực tế</h2>
            {card.collocation && (
              <div
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-accent-bg)",
                  border: "1px solid var(--ds-accent-border)",
                  marginBottom: "1rem",
                  fontSize: "0.96rem",
                }}
              >
                <strong>Collocation chuẩn:</strong>{" "}
                <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{card.collocation}</span>
              </div>
            )}

            {card.exampleEn && (
              <div
                style={{
                  padding: "1rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                      {card.exampleEn}
                    </div>
                    {card.exampleVi && (
                      <div style={{ fontSize: "0.92rem", color: "var(--ds-text-secondary)", marginTop: "0.35rem", lineHeight: 1.55 }}>
                        → {card.exampleVi}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakWord(card.exampleEn)}
                    className="ds-focusable"
                    style={audioBtnStyle}
                  >
                    Nghe câu
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {card.synonyms && card.synonyms.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Từ đồng nghĩa & Liên quan</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {card.synonyms.map((syn) => (
                <span
                  key={syn}
                  style={{
                    padding: "0.35rem 0.75rem",
                    borderRadius: "9999px",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    color: "var(--ds-text-heading)",
                  }}
                >
                  {syn}
                </span>
              ))}
            </div>
          </section>
        )}

        {card.clozeSentenceEn && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Tự kiểm tra nhanh trong ngữ cảnh</h2>
            <p style={{ margin: "0 0 0.85rem", fontSize: "1rem", fontWeight: 600, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
              {card.clozeSentenceEn}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              <input
                type="text"
                value={clozeInput}
                onChange={(e) => {
                  setClozeInput(e.target.value);
                  if (clozeChecked) setClozeChecked(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setClozeChecked(true);
                }}
                placeholder="Nhập từ còn thiếu..."
                aria-label="Điền từ còn thiếu"
                className="ds-focusable"
                style={{
                  flex: "1 1 220px",
                  minHeight: "44px",
                  padding: "0.5rem 0.85rem",
                  borderRadius: "var(--ds-radius-md, 8px)",
                  border: "1px solid var(--ds-border)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  color: "var(--ds-text)",
                  fontSize: "0.95rem",
                }}
              />
              <button
                type="button"
                onClick={() => setClozeChecked(true)}
                className="ds-focusable"
                style={{
                  minHeight: "44px",
                  padding: "0.5rem 1.1rem",
                  borderRadius: "var(--ds-radius-md, 8px)",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Kiểm tra
              </button>
            </div>
            {clozeChecked && (
              <div style={{ marginTop: "0.75rem", fontSize: "0.92rem", fontWeight: 700, color: "var(--ds-accent)" }}>
                {isClozeCorrect ? `Chính xác! Đáp án là "${card.word}".` : `Đáp án chuẩn: "${card.word}" (${card.meaningVi}).`}
              </div>
            )}
          </section>
        )}

        <nav aria-label="Điều hướng từ vựng" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          {prevWord ? (
            <Link href={`/tu-vung-toeic/${prevWord.slug}`} className="ds-focusable" style={navCardStyle}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>← Từ trước</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{prevWord.word}</span>
            </Link>
          ) : <div />}
          {nextWord && (
            <Link href={`/tu-vung-toeic/${nextWord.slug}`} className="ds-focusable" style={{ ...navCardStyle, textAlign: "right", alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)" }}>Từ tiếp theo →</span>
              <span style={{ fontWeight: 700, color: "var(--ds-text-heading)" }}>{nextWord.word}</span>
            </Link>
          )}
        </nav>

        {siblingWords && siblingWords.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Từ vựng cùng chủ đề: {card.topicNameVi}</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {siblingWords.map((w) => (
                <Link
                  key={w.slug}
                  href={`/tu-vung-toeic/${w.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "40px",
                    padding: "0.35rem 0.8rem",
                    borderRadius: "var(--ds-radius-md, 8px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    color: "var(--ds-text-heading)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {w.word}
                </Link>
              ))}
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
  margin: 0,
  fontSize: "clamp(1.7rem, 3vw, 2.25rem)",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
  lineHeight: 1.2,
};

const h2Style = {
  margin: "0 0 0.9rem",
  fontSize: "1.18rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const audioBtnStyle = {
  minHeight: "40px",
  padding: "0.4rem 0.85rem",
  borderRadius: "var(--ds-radius-md, 8px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.85rem",
  cursor: "pointer",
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

const navCardStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
  padding: "1rem 1.15rem",
  minHeight: "64px",
  borderRadius: "var(--ds-radius-lg, 12px)",
  backgroundColor: "var(--ds-card)",
  border: "1px solid var(--ds-card-border)",
  textDecoration: "none",
};
