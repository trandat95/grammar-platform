import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import AiContentBadge from "../../components/ui-2026/AiContentBadge";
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

  const metaDescription = `${card.word} (${card.partOfSpeech || "TOEIC"}) nghĩa là "${card.meaningVi}". Xem collocation${toeicQuestions.length > 0 ? `, ${toeicQuestions.length} câu đề TOEIC X-Ray thật` : ""} & bài tập miễn phí.`.slice(0, 155);

  const faqs = [
    {
      question: `"${card.word}" trong TOEIC nghĩa là gì và thuộc từ loại nào?`,
      answer: `"${card.word}" ${card.ipaUs ? `(phát âm ${card.ipaUs}) ` : ""}là ${card.partOfSpeech || "từ vựng TOEIC"} mang nghĩa "${card.meaningVi}", thường xuất hiện ở mức điểm TOEIC ${card.toeicScoreBand || "500–800"} thuộc chủ đề ${card.topicNameVi || card.moduleNameVi}.${card.collocation ? ` Cụm từ đi kèm chuẩn cần nhớ: "${card.collocation}".` : ""}`,
    },
    {
      question: `Cách nhận diện và dùng "${card.word}" trong đề thi TOEIC Part 5 & Part 6?`,
      answer: `Trong bài thi TOEIC, "${card.word}" thường được kiểm tra ở dạng ${relatedGrammar.label.toLowerCase()} hoặc kết hợp từ (collocation).${card.exampleEn ? ` Ví dụ thực tế: "${card.exampleEn}" (${card.exampleVi || card.meaningVi}).` : ""}${wordFamily.length > 0 ? ` Lưu ý phân biệt với các từ cùng họ: ${wordFamily.map((w) => `${w.word} (${w.partOfSpeech})`).join(", ")}.` : ""}`,
    },
    {
      question: `Làm sao ghi nhớ từ "${card.word}" lâu dài không bị quên?`,
      answer: `Thay vì học vẹt nghĩa đơn lẻ, hãy gắn "${card.word}" với cụm "${card.collocation || card.exampleEn || card.meaningVi}", luyện đọc to câu ví dụ và ôn lặp lại ngắt quãng theo thuật toán FSRS-4.5 ngay trên GrammarPro.`,
    },
  ];

  const faqJsonLd = buildFaqJsonLd(faqs);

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
        title={`${card.word} (${card.partOfSpeech || "TOEIC"}) nghĩa là gì? Ví dụ & Collocation | GrammarPro`}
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
              <span style={{ ...badgeStyle, fontWeight: 800 }}>Trọng tâm cả TOEIC &amp; TN THPT</span>
            )}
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
            <strong>Tóm tắt nhanh 5 giây:</strong>{" "}
            <strong>{card.word}</strong> ({card.partOfSpeech || "TOEIC"}) có nghĩa là{" "}
            <strong>{card.meaningVi}</strong>
            {card.collocation ? `, thường gặp nhất trong cụm "${card.collocation}"` : ""}
            {card.toeicScoreBand ? ` (mục tiêu TOEIC ${card.toeicScoreBand})` : ""}.{" "}
            {toeicQuestions.length > 0
              ? `Bên dưới có ${toeicQuestions.length} câu hỏi TOEIC thực tế kèm giải thích X-Ray giúp bạn nắm chắc cách dùng ngay.`
              : `Kết hợp luyện điền từ và ôn bằng FSRS-4.5 để nhớ sâu trong ngữ cảnh công sở.`}
          </div>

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
            <h2 style={h2Style}>Họ từ (Word Family) hay bị bẫy trong TOEIC Part 5</h2>
            <p style={{ margin: "0 0 0.85rem", fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
              Đề TOEIC rất hay đặt 4 dạng từ loại cùng gốc vào 4 đáp án A, B, C, D. Nhấn vào từng từ bên dưới để phân biệt vị trí đứng:
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.65rem" }}>
              {wordFamily.map((wf) => (
                <Link
                  key={wf.slug}
                  href={`/tu-vung-toeic/${wf.slug}`}
                  className="ds-focusable"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.2rem",
                    padding: "0.75rem 0.9rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    border: "1px solid var(--ds-border)",
                    textDecoration: "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <strong style={{ color: "var(--ds-text-heading)", fontSize: "0.95rem" }}>{wf.word}</strong>
                    {wf.partOfSpeech && (
                      <span style={{ fontSize: "0.76rem", color: "var(--ds-accent)", fontWeight: 700 }}>
                        ({wf.partOfSpeech})
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "0.82rem", color: "var(--ds-text-secondary)" }}>{wf.meaningVi}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {toeicQuestions && toeicQuestions.length > 0 && (
          <section style={cardStyle}>
            <h2 style={h2Style}>
              Ứng dụng "{card.word}" trong đề TOEIC thực tế ({toeicQuestions.length} câu kèm X-Ray)
            </h2>
            <p style={{ margin: "0 0 1rem", fontSize: "0.88rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
              Chọn đáp án A, B, C hoặc D để tự kiểm tra ngay. Hệ thống sẽ mở khóa giải thích X-Ray chi tiết chỉ rõ dấu hiệu nhận diện trong câu:
            </p>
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
                        Xem phân tích X-Ray &amp; Dấu hiệu nhận biết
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
