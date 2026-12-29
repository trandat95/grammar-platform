import { useState } from "react";
import Link from "next/link";
import PublicSeoLayout from "../../components/layout/PublicSeoLayout";
import SeoHead from "../../components/seo/SeoHead";
import {
  buildBreadcrumbJsonLd,
  buildLearningResourceJsonLd,
  buildSpeakableWebPageJsonLd,
} from "../../lib/seo/constants";

const SAMPLE_SENTENCES = [
  "The marketing manager who reviewed the quarterly report has already approved the new budget.",
  "Although the shipment was delayed by heavy rain, all items were delivered safely yesterday.",
  "If the engineering team finishes the update before Friday, we will launch the product next week.",
  "Employees must submit their expense forms promptly to receive reimbursement from the accounting department.",
];

const PRONOUNS = new Set(["i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them", "my", "your", "his", "its", "our", "their"]);
const DETERMINERS = new Set(["the", "a", "an", "this", "that", "these", "those", "all", "every", "each", "some", "any", "many", "much", "several", "both", "most"]);
const PREPOSITIONS = new Set(["in", "on", "at", "by", "for", "from", "to", "with", "without", "of", "about", "after", "before", "during", "through", "over", "under", "between", "among", "into", "against"]);
const CONJUNCTIONS = new Set(["and", "but", "or", "so", "yet", "although", "though", "even", "because", "since", "while", "whereas", "unless", "if", "when", "whenever", "until", "as"]);
const RELATIVES = new Set(["who", "whom", "whose", "which", "that", "where"]);
const MODALS = new Set(["can", "could", "will", "would", "shall", "should", "may", "might", "must"]);
const AUXILIARIES = new Set(["is", "am", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did"]);
const ADVERBS = new Set(["already", "always", "never", "often", "usually", "sometimes", "yesterday", "today", "tomorrow", "very", "quite", "too", "also", "not", "still", "soon", "here", "there"]);

function classifyToken(rawToken) {
  const clean = rawToken.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
  const lower = clean.toLowerCase();
  if (!clean) return { raw: rawToken, clean: "", role: "Dấu câu", tag: "PUNCT" };
  if (MODALS.has(lower)) return { raw: rawToken, clean, role: "Động từ khuyết thiếu (Modal)", tag: "MODAL" };
  if (AUXILIARIES.has(lower)) return { raw: rawToken, clean, role: "Trợ động từ (Aux)", tag: "AUX" };
  if (RELATIVES.has(lower)) return { raw: rawToken, clean, role: "Đại từ quan hệ (Rel)", tag: "REL" };
  if (CONJUNCTIONS.has(lower)) return { raw: rawToken, clean, role: "Liên từ (Conj)", tag: "CONJ" };
  if (PREPOSITIONS.has(lower)) return { raw: rawToken, clean, role: "Giới từ (Prep)", tag: "PREP" };
  if (PRONOUNS.has(lower)) return { raw: rawToken, clean, role: "Đại từ / Sở hữu", tag: "PRON" };
  if (DETERMINERS.has(lower)) return { raw: rawToken, clean, role: "Mạo từ / Hạn định từ", tag: "DET" };
  if (ADVERBS.has(lower) || (lower.length > 4 && lower.endsWith("ly"))) {
    return { raw: rawToken, clean, role: "Trạng từ (Adv)", tag: "ADV" };
  }
  if (/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist|er|or)$/.test(lower) && lower.length > 4) {
    return { raw: rawToken, clean, role: "Danh từ (Noun)", tag: "NOUN" };
  }
  if (/(ive|ous|ful|less|able|ible|al|ic|ary|ory)$/.test(lower) && lower.length > 4) {
    return { raw: rawToken, clean, role: "Tính từ (Adj)", tag: "ADJ" };
  }
  if (lower.endsWith("ing") && lower.length > 4) {
    return { raw: rawToken, clean, role: "V-ing / Phân từ hiện tại", tag: "VERB" };
  }
  if (lower.endsWith("ed") && lower.length > 4) {
    return { raw: rawToken, clean, role: "Động từ V-ed / Phân từ", tag: "VERB" };
  }
  return { raw: rawToken, clean, role: "Danh từ / Động từ lõi", tag: "CORE" };
}

function detectGrammarStructures(sentence) {
  const lower = sentence.toLowerCase();
  const findings = [];

  if (/\b(is|are|was|were|been|be)\s+\w+ed\b/.test(lower)) {
    findings.push({
      label: "Câu bị động (Passive Voice: be + V3/ed)",
      note: "Chủ ngữ chịu tác động của hành động; kiểm tra xem sau động từ có tân ngữ trực tiếp hay không.",
      slug: "quy-tac-chuyen-cau-chu-dong-sang-cau-bi-dong",
    });
  }
  if (/\b(if|unless)\b/.test(lower)) {
    findings.push({
      label: "Mệnh đề điều kiện (Conditional Clause)",
      note: "Kiểm tra sự phối hợp thì giữa mệnh đề điều kiện (if/unless) và mệnh đề chính (will/would).",
      slug: "menh-de-chi-dieu-kien",
    });
  }
  if (/\b(who|whom|whose|which|that)\b/.test(lower)) {
    findings.push({
      label: "Mệnh đề quan hệ (Relative Clause)",
      note: "Bổ nghĩa cho danh từ đứng trước; chú ý chọn đúng đại từ quan hệ theo người/vật/sở hữu.",
      slug: "menh-de-quan-he",
    });
  }
  if (/\b(has|have|had)\s+(already\s+|never\s+|just\s+)?\w+(ed|en)\b/.test(lower)) {
    findings.push({
      label: "Thì Hoàn thành (Perfect Tense: have/has/had + V3/ed)",
      note: "Diễn tả hành động đã hoàn tất trước một mốc thời gian hoặc còn ảnh hưởng tới hiện tại.",
      slug: "thi-hien-tai-hoan-thanh",
    });
  }
  if (/\b(although|though|despite|because|since|while|whereas)\b/.test(lower)) {
    findings.push({
      label: "Mệnh đề trạng ngữ (Nhượng bộ / Nguyên nhân / Thời gian)",
      note: "Chú ý phân biệt Liên từ (+ S + V) với Giới từ (+ Cụm danh từ / V-ing).",
      slug: "lien-tu",
    });
  }
  if (/\b(must|should|can|could|may|might|will|would)\b/.test(lower)) {
    findings.push({
      label: "Động từ khuyết thiếu (Modal Verb + V nguyên mẫu)",
      note: "Ngay sau động từ khuyết thiếu luôn là động từ nguyên mẫu không 'to' (hoặc be + V3/ed ở bị động).",
      slug: "dong-tu",
    });
  }

  return findings;
}

export default function PhanTichCauPage() {
  const [input, setInput] = useState(SAMPLE_SENTENCES[0]);
  const [analyzed, setAnalyzed] = useState(SAMPLE_SENTENCES[0]);

  const tokens = analyzed
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(classifyToken);
  const structures = detectGrammarStructures(analyzed);

  const breadcrumbs = [{ name: "Bóc tách câu tiếng Anh", path: "/cong-cu/phan-tich-cau" }];
  const toolDesc =
    "Công cụ bóc tách câu tiếng Anh miễn phí (Sentence X-Ray): dán câu để nghe đọc chuẩn Mỹ, gắn nhãn từ loại từng từ và nhận diện cấu trúc ngữ pháp.";
  const jsonLd = [
    buildLearningResourceJsonLd({
      name: "Công cụ Bóc tách câu Tiếng Anh miễn phí (Sentence X-Ray)",
      description: toolDesc,
      path: "/cong-cu/phan-tich-cau",
    }),
    buildSpeakableWebPageJsonLd({
      name: "Công cụ Bóc tách câu Tiếng Anh miễn phí (Sentence X-Ray)",
      description: toolDesc,
      path: "/cong-cu/phan-tich-cau",
    }),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  const speakSentence = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
    } catch {}
  };

  return (
    <PublicSeoLayout breadcrumbs={breadcrumbs}>
      <SeoHead
        title="Bóc tách câu Tiếng Anh miễn phí | GrammarPro"
        description="Công cụ bóc tách câu tiếng Anh miễn phí: dán câu để nghe đọc chuẩn Mỹ, gắn nhãn từ loại từng từ và nhận diện cấu trúc ngữ pháp ngay."
        path="/cong-cu/phan-tich-cau"
        jsonLd={jsonLd}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <header style={cardStyle}>
          <span style={badgeStyle}>CÔNG CỤ MIỄN PHÍ · SENTENCE X-RAY</span>
          <h1 style={h1Style}>Bóc tách câu Tiếng Anh tức thì</h1>
          <p className="geo-quotable-fact answer-first" style={leadStyle}>
            <strong>Sentence X-Ray miễn phí:</strong> Dán một câu tiếng Anh bất kỳ để hệ thống tự động tách nhãn <strong>từ loại &amp; vai trò ngữ pháp từng từ</strong> (Danh từ, Động từ, Tính từ, Trạng từ, Giới từ, Liên từ), phát âm chuẩn Mỹ và chỉ ra cấu trúc câu bị động, điều kiện, mệnh đề quan hệ trong 1 giây không cần đăng nhập.
          </p>

          <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập hoặc dán câu tiếng Anh tại đây..."
              aria-label="Nhập câu tiếng Anh cần bóc tách"
              className="ds-focusable"
              style={{
                width: "100%",
                padding: "0.85rem 1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text)",
                fontSize: "1rem",
                lineHeight: 1.55,
                resize: "vertical",
              }}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
              <button
                type="button"
                onClick={() => setAnalyzed(input)}
                className="ds-focusable"
                style={primaryBtnStyle}
              >
                Bóc tách câu ngay
              </button>
              <button
                type="button"
                onClick={() => speakSentence(input)}
                className="ds-focusable"
                style={secondaryBtnStyle}
              >
                Nghe đọc câu (US)
              </button>
            </div>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--ds-text-secondary)", marginBottom: "0.45rem" }}>
              Thử nhanh câu mẫu:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              {SAMPLE_SENTENCES.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInput(sample);
                    setAnalyzed(sample);
                  }}
                  className="ds-focusable"
                  style={chipBtnStyle}
                >
                  Mẫu {idx + 1}: {sample.slice(0, 38)}…
                </button>
              ))}
            </div>
          </div>
        </header>

        <section style={cardStyle}>
          <h2 style={h2Style}>Phân tích từng từ ({tokens.length} từ)</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
            {tokens.map((t, idx) => (
              <div
                key={idx}
                style={{
                  padding: "0.55rem 0.75rem",
                  borderRadius: "var(--ds-radius-md, 8px)",
                  backgroundColor: "var(--ds-bg-elevated)",
                  border: "1px solid var(--ds-border)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.2rem",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: "1rem", color: "var(--ds-text-heading)" }}>{t.raw}</span>
                <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--ds-accent)" }}>{t.tag}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--ds-text-secondary)" }}>{t.role}</span>
              </div>
            ))}
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={h2Style}>Cấu trúc Ngữ pháp nhận diện được ({structures.length})</h2>
          {structures.length === 0 ? (
            <p style={{ margin: 0, color: "var(--ds-text-secondary)", fontSize: "0.92rem" }}>
              Đây là câu đơn cơ bản. Bạn có thể xem lại trục <strong>Chủ ngữ (S) – Động từ (V) – Tân ngữ (O)</strong> trong chuyên đề <Link href="/ngu-phap" style={{ color: "var(--ds-accent)", fontWeight: 700 }}>Ngữ pháp Tiếng Anh</Link>.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {structures.map((st, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "1rem",
                    borderRadius: "var(--ds-radius-lg, 12px)",
                    backgroundColor: "var(--ds-bg-elevated)",
                    borderLeft: "4px solid var(--ds-accent)",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "var(--ds-text-heading)", marginBottom: "0.25rem" }}>
                    {st.label}
                  </div>
                  <p style={{ margin: "0 0 0.5rem", fontSize: "0.9rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                    {st.note}
                  </p>
                  <Link href={`/ngu-phap/${st.slug}`} style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--ds-accent)", textDecoration: "none" }}>
                    Ôn lại lý thuyết bài này →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h2 style={{ margin: "0 0 0.3rem", fontSize: "1.1rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
              Muốn luyện Sentence X-Ray chuyên sâu trên 4.000 câu TOEIC?
            </h2>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)" }}>
              Mở phòng luyện tập thích ứng trên GrammarPro để xem phân tích 4 đáp án A/B/C/D và chẩn đoán Error DNA.
            </p>
          </div>
          <Link href="/toeic/practice" rel="nofollow" className="ds-focusable" style={primaryBtnStyle}>
            Mở Sentence X-Ray Pro
          </Link>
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
  fontSize: "1.18rem",
  fontWeight: 800,
  color: "var(--ds-text-heading)",
};

const leadStyle = {
  margin: 0,
  fontSize: "0.98rem",
  lineHeight: 1.65,
  color: "var(--ds-text-secondary)",
};

const primaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.25rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  border: "none",
  backgroundColor: "var(--ds-btn-primary)",
  color: "var(--ds-text-on-accent)",
  fontWeight: 700,
  fontSize: "0.9rem",
  cursor: "pointer",
  textDecoration: "none",
};

const secondaryBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "44px",
  padding: "0.6rem 1.15rem",
  borderRadius: "var(--ds-radius-lg, 12px)",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text-heading)",
  fontWeight: 600,
  fontSize: "0.9rem",
  cursor: "pointer",
};

const chipBtnStyle = {
  minHeight: "36px",
  padding: "0.3rem 0.7rem",
  borderRadius: "9999px",
  border: "1px solid var(--ds-border)",
  backgroundColor: "var(--ds-bg-elevated)",
  color: "var(--ds-text)",
  fontSize: "0.8rem",
  cursor: "pointer",
};
