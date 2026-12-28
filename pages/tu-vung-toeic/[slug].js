import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import SafeVisualBox from "../../components/visuals/SafeVisualBox";
import HandcraftedVocabSvg from "../../components/visuals/HandcraftedVocabSvg";
import {
  VocabVisual,
  resolveVisualArchetype,
} from "../../components/visuals/ToeicVocabVisualsV3";
import {
  getBalancedVocabSlugs,
  getVocabWordBySlug,
} from "../../lib/seo/vocab-loader";

const PronunciationShadowChecker = dynamic(
  () =>
    import("../../components/enhancements/PronunciationShadowChecker").then(
      (m) => m.PronunciationShadowChecker
    ),
  { ssr: false }
);
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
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

export default function VocabWordSeoPage({
  card,
  toeicQuestions = [],
  thptBridge = null,
  wordFamily = [],
  relatedConfusablePairs = [],
  handcraftedSvg = null,
  prevWord,
  nextWord,
  siblingWords,
}) {
  const [clozeInput, setClozeInput] = useState("");
  const [clozeChecked, setClozeChecked] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const relatedGrammar = getRelatedGrammarLesson(card.partOfSpeech);

  const pagePath = `/tu-vung-toeic/${card.slug}`;
  const breadcrumbs = [
    { name: "1.919 Từ vựng TOEIC", path: "/tu-vung-toeic" },
    { name: card.word, path: pagePath },
  ];

  const prepMatch = (card.collocation || "").match(
    /\b(with|to|for|from|in|on|at|of|into|upon|about|against|under|over|between|among)\b/i
  );
  const wfPreview = wordFamily.slice(0, 3).map((w) => w.word).join(", ");
  let seoTitle;
  let h1Text;
  if (prepMatch && card.collocation) {
    seoTitle = `${card.word} đi với giới từ gì? Cấu trúc "${card.collocation}" & Bẫy TOEIC`.slice(0, 65);
    h1Text = `${card.word} (${card.partOfSpeech || "TOEIC"}): Nghĩa "${card.meaningVi}" & Cụm "${card.collocation}"`;
  } else if (wordFamily.length >= 2) {
    seoTitle = `Họ từ (Word Family) của ${card.word}: Phân biệt ${wfPreview} trong TOEIC`.slice(0, 65);
    h1Text = `${card.word} (${card.partOfSpeech || "TOEIC"}) — Nghĩa "${card.meaningVi}" & Họ Từ (${wfPreview})`;
  } else {
    seoTitle = `Cách dùng ${card.word} (${card.partOfSpeech || "TOEIC"}) trong TOEIC: Collocation & Part 5`.slice(0, 65);
    h1Text = `${card.word} (${card.partOfSpeech || "TOEIC"}): Nghĩa "${card.meaningVi}" & Ngữ Cảnh Đề Thi`;
  }

  const metaDescription = `${card.word} (${card.partOfSpeech || "TOEIC"}): nghĩa "${card.meaningVi}"${card.collocation ? `, cụm "${card.collocation}"` : ""}${wordFamily.length > 0 ? `, họ từ ${wfPreview}` : ""}${toeicQuestions.length > 0 ? ` và ${toeicQuestions.length} câu TOEIC Part 5 X-Ray` : ""}.`.slice(0, 155);

  const vIdx = Math.abs(Number(card.id || card.word.length)) % 4;
  const firstClue = toeicQuestions[0]?.keyClue || card.collocation || card.exampleEn || "";
  const faqs = [
    [
      {
        question: `${card.word} đi với cụm từ (collocation) nào và nghĩa trong TOEIC là gì?`,
        answer: `${card.word}${card.ipaUs ? ` (${card.ipaUs})` : ""} thuộc loại từ ${card.partOfSpeech || "TOEIC"}, nghĩa là "${card.meaningVi}" (chủ đề ${card.topicNameVi || card.moduleNameVi}).${card.collocation ? ` Cụm kết hợp chuẩn: "${card.collocation}".` : ""}`,
      },
      {
        question: `Ngữ nghĩa và từ loại của "${card.word}" trong tiếng Anh thương mại?`,
        answer: `Trong văn cảnh ${card.moduleNameVi}, "${card.word}" (${card.partOfSpeech || "từ vựng"}) mang nghĩa "${card.meaningVi}"${card.definitionEn ? ` (${card.definitionEn})` : ""}.${card.collocation ? ` Hay đi trong cụm "${card.collocation}".` : ""}`,
      },
      {
        question: `"${card.word}" xuất hiện ở band điểm nào và kết hợp từ ra sao?`,
        answer: `"${card.word}" nằm trong nhóm mục tiêu TOEIC ${card.toeicScoreBand || "550–800"} (${card.topicNameVi}), nghĩa tiếng Việt là "${card.meaningVi}"${card.collocation ? `, thường gặp ở cấu trúc "${card.collocation}"` : ""}.`,
      },
      {
        question: `Cấu trúc "${card.word}" cần nhớ khi đọc văn bản công sở là gì?`,
        answer: `"${card.word}" (${card.partOfSpeech || "TOEIC"}) có nghĩa "${card.meaningVi}".${card.exampleEn ? ` Câu mẫu chuẩn: "${card.exampleEn}".` : ""}`,
      },
    ][vIdx],
    [
      {
        question: `Mẹo phân biệt "${card.word}" trong câu hỏi từ loại TOEIC Part 5?`,
        answer: `${wordFamily.length > 0 ? `Cần tách rõ vị trí của ${card.word} (${card.partOfSpeech}) với họ từ ${wordFamily.map((w) => `${w.word} (${w.partOfSpeech})`).join(", ")}.` : `Xác định theo ${relatedGrammar.label.toLowerCase()}.`}${firstClue ? ` Mỏ neo nhận diện nhanh: "${firstClue}".` : ""}`,
      },
      {
        question: `Dấu hiệu chọn đáp án "${card.word}" ở Part 5 & Part 6 là gì?`,
        answer: `${firstClue ? `Dấu hiệu ngữ cảnh trong đề thật: "${firstClue}". ` : ""}Kiểm tra vai trò ${relatedGrammar.label.toLowerCase()}${card.synonyms?.length ? ` và các từ gần nghĩa (${card.synonyms.slice(0, 3).join(", ")})` : ""}.`,
      },
    ][vIdx % 2],
  ];

  const faqJsonLd = buildFaqJsonLd(faqs);

  const jsonLd = [
    buildLearningResourceJsonLd({
      name: h1Text,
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
    buildSpeakableWebPageJsonLd({
      name: h1Text,
      description: metaDescription,
      path: pagePath,
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(faqJsonLd ? [faqJsonLd] : []),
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
        title={seoTitle}
        description={metaDescription}
        path={pagePath}
        ogImage={`https://grammarpro.io.vn/api/og?type=vocab&title=${encodeURIComponent(card.word)}&pos=${encodeURIComponent(card.partOfSpeech || "")}&ipa=${encodeURIComponent(card.ipaUs || "")}&sub=${encodeURIComponent(card.meaningVi || "")}`}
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
            {Array.isArray(card.examTags) && card.examTags.includes("THPT") && (
              <span style={{ ...badgeStyle, fontWeight: 800 }}>TOEIC &amp; TN THPT</span>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.85rem" }}>
            <h1 style={h1Style}>{h1Text}</h1>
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

          <SafeVisualBox style={{ marginTop: "1.1rem", display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
            {handcraftedSvg ? (
              <HandcraftedVocabSvg
                svgEntry={handcraftedSvg}
                word={card.word}
                meaning={card.meaningVi}
              />
            ) : (
              <VocabVisual
                archetype={resolveVisualArchetype({
                  word: card.word,
                  meaningVi: card.meaningVi,
                  topic: card.topicNameVi,
                })}
                word={card.word}
                meaning={card.meaningVi}
                speakOnClick
              />
            )}
            <div style={{ flex: "1 1 280px" }}>
              <PronunciationShadowChecker targetText={card.word} ipa={card.ipaUs} />
            </div>
          </SafeVisualBox>

          {/* Answer-First Quick Summary Box (Featured Snippet & AI Overview ready) */}
          <div
            className="geo-quotable-fact answer-first"
            style={{
              marginTop: "1rem",
              padding: "0.9rem 1.05rem",
              borderRadius: "var(--ds-radius-lg, 12px)",
              backgroundColor: "var(--ds-bg-elevated)",
              borderLeft: "4px solid var(--ds-accent)",
              fontSize: "0.92rem",
              lineHeight: 1.65,
              color: "var(--ds-text)",
            }}
          >
            <strong>Chốt nhanh:</strong>{" "}
            <strong>{card.word}</strong>{card.ipaUs ? ` (${card.ipaUs})` : ""} là {card.partOfSpeech || "từ vựng"} mang nghĩa{" "}
            <strong>&ldquo;{card.meaningVi}&rdquo;</strong>
            {card.collocation ? `, kết hợp chuẩn trong cụm "${card.collocation}"` : ""}
            {wordFamily.length > 0 ? `; họ từ cùng gốc: ${wordFamily.map((w) => `${w.word} (${w.partOfSpeech})`).join(", ")}` : ""}
            {card.exampleEn ? `. Ví dụ: "${card.exampleEn}".` : "."}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
            <Link href="/toeic/flashcards" rel="nofollow" className="ds-focusable" style={primaryCtaStyle}>
              Ôn Flashcard FSRS-4.5
            </Link>
            <Link href={`/ngu-phap/${relatedGrammar.slug}`} className="ds-focusable" style={secondaryCtaStyle}>
              {relatedGrammar.label}
            </Link>
            <Link href={`/tu-vung-toeic/nhom/${(card.moduleId || "m01").toLowerCase()}`} className="ds-focusable" style={secondaryCtaStyle}>
              Nhóm {card.moduleNameVi}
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

            {Array.isArray(card.additionalContexts) && card.additionalContexts.length > 0 && (
              <div style={{ marginTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ fontSize: "0.86rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                  Ngữ cảnh mở rộng theo chủ đề công sở ({card.additionalContexts.length}):
                </div>
                {card.additionalContexts.map((ctx, cIdx) => (
                  <div
                    key={cIdx}
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "var(--ds-radius-lg, 12px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-text-secondary)", marginBottom: "0.25rem" }}>
                      {ctx.topicNameVi || ctx.moduleNameVi} · ({ctx.partOfSpeech || card.partOfSpeech}) — {ctx.meaningVi}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ds-text-heading)", lineHeight: 1.5 }}>
                      {ctx.exampleEn}
                    </div>
                    {ctx.exampleVi && (
                      <div style={{ fontSize: "0.88rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                        → {ctx.exampleVi}
                      </div>
                    )}
                  </div>
                ))}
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

        {thptBridge && (thptBridge.thptExampleEn || thptBridge.thptRealExamSentences?.length > 0) && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Ứng dụng "{card.word}" trong Đề Thi Thử Tốt Nghiệp THPT</h2>
            {thptBridge.thptExampleEn && (
              <div style={{ padding: "0.85rem 1rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", marginBottom: "0.75rem" }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-accent)", marginBottom: "0.2rem" }}>
                  {thptBridge.thptModuleNameVi}
                </div>
                <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                  {thptBridge.thptExampleEn}
                </div>
                {thptBridge.thptExampleVi && (
                  <div style={{ fontSize: "0.88rem", color: "var(--ds-text-secondary)", marginTop: "0.2rem" }}>
                    → {thptBridge.thptExampleVi}
                  </div>
                )}
              </div>
            )}
            {(thptBridge.thptRealExamSentences || []).map((st, sIdx) => (
              <div key={sIdx} style={{ padding: "0.85rem 1rem", borderRadius: "12px", backgroundColor: "var(--ds-bg-elevated)", border: "1px solid var(--ds-border)", marginTop: "0.55rem" }}>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)", marginBottom: "0.2rem" }}>
                  Trích câu {st.questionNumber} — {st.examTitle}
                </div>
                <div style={{ fontSize: "0.94rem", color: "var(--ds-text-heading)", lineHeight: 1.55 }}>
                  {st.sentenceEn}
                </div>
              </div>
            ))}
          </section>
        )}

        {relatedConfusablePairs && relatedConfusablePairs.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Cặp từ dễ nhầm liên quan đến "{card.word}"</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {relatedConfusablePairs.map((cp) => (
                <Link
                  key={cp.slug}
                  href={`/phan-biet/${cp.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    flexWrap: "wrap",
                    padding: "0.85rem 1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-accent-bg)",
                    border: "1px solid var(--ds-accent-border)",
                    textDecoration: "none",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>
                      {cp.label}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)", marginTop: "0.15rem" }}>
                      {cp.title}
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--ds-accent)" }}>
                    Xem bảng 3 giây →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {wordFamily && wordFamily.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>Họ từ (Word Family) của &ldquo;{card.word}&rdquo;</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.65rem" }}>
              {wordFamily.map((wf) => {
                const wfStyle = {
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.2rem",
                  padding: "0.75rem 0.9rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                  textDecoration: "none",
                };
                const wfInner = (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>{wf.word}</strong>
                      {wf.partOfSpeech && (
                        <span style={{ fontSize: "0.76rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                          ({wf.partOfSpeech})
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>{wf.meaningVi}</span>
                  </>
                );
                return wf.isIndexable ? (
                  <Link
                    key={wf.slug || wf.word}
                    href={`/tu-vung-toeic/${wf.slug}`}
                    className="ds-focusable"
                    style={wfStyle}
                  >
                    {wfInner}
                  </Link>
                ) : (
                  <div key={wf.slug || wf.word} style={wfStyle}>
                    {wfInner}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {toeicQuestions && toeicQuestions.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>
              Câu hỏi TOEIC thực chiến với &ldquo;{card.word}&rdquo; ({toeicQuestions.length} câu)
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {toeicQuestions.map((q, idx) => {
                const chosen = selectedAnswers[idx];
                const isCorrect = chosen && chosen === q.answer;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: "1.1rem",
                      borderRadius: "var(--ds-radius-lg, 12px)",
                      backgroundColor: "var(--ds-bg-elevated)",
                      border: "1px solid var(--ds-border)",
                    }}
                  >
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.55rem" }}>
                      <span style={badgeStyle}>Câu {idx + 1} · Part {q.part}</span>
                      <span style={badgeStyle}>Band {q.band}+</span>
                      <span style={{ ...badgeStyle, backgroundColor: "var(--ds-card)", color: "var(--ds-text-secondary)", borderColor: "var(--ds-border)" }}>
                        {q.topicVi}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 0.85rem", fontSize: "0.98rem", fontWeight: 700, color: "var(--ds-text-heading)", lineHeight: 1.6 }}>
                      {q.stem}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "0.5rem" }}>
                      {["A", "B", "C", "D"].map((letter) => {
                        const text = q.options?.[letter];
                        if (!text) return null;
                        const isPicked = chosen === letter;
                        const isRightOpt = Boolean(chosen) && letter === q.answer;
                        const isWrongPick = isPicked && letter !== q.answer;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [idx]: letter }))}
                            className="ds-focusable"
                            style={{
                              textAlign: "left",
                              minHeight: "42px",
                              padding: "0.5rem 0.75rem",
                              borderRadius: "var(--ds-radius-md, 8px)",
                              border: `1px solid ${
                                isRightOpt
                                  ? "var(--ds-success)"
                                  : isWrongPick
                                  ? "var(--ds-danger)"
                                  : isPicked
                                  ? "var(--ds-accent)"
                                  : "var(--ds-border)"
                              }`,
                              backgroundColor: isRightOpt
                                ? "var(--ds-accent-bg)"
                                : "var(--ds-card)",
                              color: "var(--ds-text-heading)",
                              fontSize: "0.9rem",
                              fontWeight: isPicked || isRightOpt ? 700 : 500,
                              cursor: "pointer",
                            }}
                          >
                            <strong>({letter})</strong> {text}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <div
                        style={{
                          marginTop: "0.75rem",
                          fontSize: "0.88rem",
                          fontWeight: 700,
                          color: isCorrect ? "var(--ds-success)" : "var(--ds-danger)",
                        }}
                      >
                        {isCorrect
                          ? `Chính xác! Đáp án là (${q.answer}) ${q.options?.[q.answer] || ""}.`
                          : `Chưa đúng. Đáp án chuẩn là (${q.answer}) ${q.options?.[q.answer] || ""}.`}
                      </div>
                    )}
                    <details
                      open={Boolean(chosen)}
                      style={{
                        marginTop: "0.7rem",
                        padding: "0.7rem 0.85rem",
                        borderRadius: "var(--ds-radius-md, 8px)",
                        backgroundColor: "var(--ds-card)",
                        border: "1px solid var(--ds-border)",
                        fontSize: "0.86rem",
                        lineHeight: 1.6,
                        color: "var(--ds-text-secondary)",
                      }}
                    >
                      <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--ds-accent)" }}>
                        Giải thích Câu {idx + 1} ({card.word})
                      </summary>
                      {q.keyClue && (
                        <div style={{ marginTop: "0.45rem", color: "var(--ds-text-heading)" }}>
                          <strong>Dấu hiệu vàng:</strong> {q.keyClue}
                        </div>
                      )}
                      {q.explanationVi && (
                        <div style={{ marginTop: "0.35rem" }}>{q.explanationVi}</div>
                      )}
                    </details>
                  </div>
                );
              })}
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

        {/* FAQ Section matching FAQPage JSON-LD */}
        <section style={cardStyle}>
          <h2 style={h2Style}>Câu hỏi thường gặp về từ "{card.word}"</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {faqs.map((item, i) => (
              <div
                key={i}
                style={{
                  padding: "0.9rem 1rem",
                  borderRadius: "var(--ds-radius-lg, 12px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                }}
              >
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "0.96rem", fontWeight: 700, color: "var(--ds-text-heading)" }}>
                  {item.question}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.6 }}>
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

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
