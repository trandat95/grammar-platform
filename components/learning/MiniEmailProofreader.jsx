import React, { useState, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";

const EMAIL_SCENARIOS = [
  {
    id: "ep_1",
    subject: "Re: Quarterly Budget Review & Vendor Contract Renewal",
    sender: "Minh Tran <minh.tran@apex-logistics.vn>",
    recipient: "Finance & Operations Team",
    difficulty: "Trung bình · 3 lỗi",
    // Each paragraph contains tokens; error tokens have `errorId`, `wrong`, `correct`, `options`, `ruleVi`
    paragraphs: [
      [
        { text: "Dear" },
        { text: "Team," },
      ],
      [
        {
          id: "e1_1",
          text: "Despite of",
          isError: true,
          correct: "Despite",
          options: ["Despite", "Despite of", "Although"],
          ruleVi: "'Despite' là giới từ đứng trực tiếp trước cụm danh từ ('the tight schedule'), KHÔNG đi kèm 'of'.",
        },
        { text: "the" },
        { text: "tight" },
        { text: "schedule," },
        { text: "our" },
        { text: "department" },
        { text: "has" },
        { text: "completed" },
        { text: "the" },
        { text: "Q3" },
        { text: "audit." },
      ],
      [
        { text: "However," },
        { text: "each" },
        { text: "of" },
        { text: "the" },
        { text: "regional" },
        { text: "managers" },
        {
          id: "e1_2",
          text: "need",
          isError: true,
          correct: "needs",
          options: ["needs", "need", "needing"],
          ruleVi: "Chủ ngữ chính là 'Each' (số ít) chứ không phải 'managers' → động từ chia số ít 'needs'.",
        },
        { text: "to" },
        { text: "approve" },
        { text: "the" },
        { text: "updated" },
        { text: "figures" },
        { text: "before" },
        { text: "Friday." },
      ],
      [
        { text: "We" },
        { text: "will" },
        { text: "notify" },
        { text: "the" },
        { text: "supplier" },
        { text: "as" },
        { text: "soon" },
        { text: "as" },
        { text: "the" },
        { text: "director" },
        {
          id: "e1_3",
          text: "will sign",
          isError: true,
          correct: "signs",
          options: ["signs", "will sign", "signed"],
          ruleVi: "Mệnh đề thời gian bắt đầu bằng 'as soon as' chỉ tương lai phải chia Hiện tại đơn ('signs'), cấm dùng 'will'.",
        },
        { text: "the" },
        { text: "agreement." },
      ],
      [
        { text: "Best" },
        { text: "regards," },
        { text: "Minh" },
      ],
    ],
  },
  {
    id: "ep_2",
    subject: "Client Onboarding & Server Maintenance Notice",
    sender: "Linh Nguyen <linh.nguyen@cloudnova.io>",
    recipient: "Enterprise Support Group",
    difficulty: "Nâng cao · 3 lỗi",
    paragraphs: [
      [
        { text: "Hi" },
        { text: "Everyone," },
      ],
      [
        { text: "We" },
        { text: "are" },
        { text: "pleased" },
        { text: "to" },
        { text: "announce" },
        { text: "that" },
        { text: "the" },
        { text: "cloud" },
        { text: "migration" },
        {
          id: "e2_1",
          text: "will complete",
          isError: true,
          correct: "will have been completed",
          options: ["will have been completed", "will complete", "completes"],
          ruleVi: "Dấu hiệu 'By next Monday' + chủ ngữ vật 'migration' → Tương lai hoàn thành bị động ('will have been completed').",
        },
        { text: "by" },
        { text: "next" },
        { text: "Monday." },
      ],
      [
        { text: "Please" },
        { text: "advise" },
        { text: "our" },
        { text: "clients" },
        {
          id: "e2_2",
          text: "do not",
          isError: true,
          correct: "not to",
          options: ["not to", "do not", "to not"],
          ruleVi: "Cấu trúc tường thuật mệnh lệnh/lời khuyên: advise + Object + NOT TO + V-bare ('advise clients not to upload').",
        },
        { text: "upload" },
        { text: "large" },
        { text: "archives" },
        { text: "during" },
        { text: "the" },
        { text: "maintenance" },
        { text: "window." },
      ],
      [
        { text: "I" },
        { text: "look" },
        { text: "forward" },
        { text: "to" },
        {
          id: "e2_3",
          text: "hear",
          isError: true,
          correct: "hearing",
          options: ["hearing", "hear", "heard"],
          ruleVi: "'to' trong 'look forward to' là Giới từ → theo sau bắt buộc là V-ing ('hearing').",
        },
        { text: "your" },
        { text: "confirmation" },
        { text: "by" },
        { text: "EOD." },
      ],
    ],
  },
  {
    id: "ep_3",
    subject: "Proposal Follow-Up & Marketing Analytics Summary",
    sender: "David Pham <david.pham@nexgen-media.vn>",
    recipient: "VP of Marketing",
    difficulty: "Thực chiến · 3 lỗi",
    paragraphs: [
      [
        { text: "Dear" },
        { text: "Ms. Hoa," },
      ],
      [
        { text: "Our" },
        { text: "analytics" },
        { text: "team" },
        { text: "has" },
        {
          id: "e3_1",
          text: "significant",
          isError: true,
          correct: "significantly",
          options: ["significantly", "significant", "significance"],
          ruleVi: "Đứng giữa trợ động từ 'has' và phân từ 'improved' cần Trạng từ (-ly): 'significantly'.",
        },
        { text: "improved" },
        { text: "conversion" },
        { text: "rates" },
        { text: "since" },
        { text: "last" },
        { text: "quarter." },
      ],
      [
        { text: "We" },
        { text: "partnered" },
        { text: "with" },
        { text: "a" },
        { text: "creative" },
        { text: "agency" },
        {
          id: "e3_2",
          text: "which",
          isError: true,
          correct: "whose",
          options: ["whose", "which", "who"],
          ruleVi: "Ngay sau chỗ trống là danh từ không mạo từ 'campaigns' chỉ sự sở hữu của agency → dùng 'whose'.",
        },
        { text: "campaigns" },
        { text: "generated" },
        { text: "record" },
        { text: "engagement." },
      ],
      [
        { text: "We" },
        { text: "spent" },
        { text: "two" },
        { text: "weeks" },
        {
          id: "e3_3",
          text: "to prepare",
          isError: true,
          correct: "preparing",
          options: ["preparing", "to prepare", "prepared"],
          ruleVi: "Cấu trúc 'spend + khoảng thời gian + V-ing' ('spent two weeks preparing'), không dùng 'to V'.",
        },
        { text: "the" },
        { text: "attached" },
        { text: "deck" },
        { text: "for" },
        { text: "your" },
        { text: "review." },
      ],
    ],
  },
];

/**
 * Phase 20 — Milestone M20.4: 60-Second Mini-Email Proofreader
 * Multi-sentence workplace email proofreading studio (Part 6 & real business writing bridge).
 * Learners tap embedded grammatical traps inside a realistic business email, fix all 3 errors,
 * and submit to earn +30 XP with instant rule-by-rule feedback.
 */
export default function MiniEmailProofreader({
  isLight = false,
  onAwardXp,
}) {
  const T = getThemeTokens(isLight);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [activeErrorId, setActiveErrorId] = useState(null);
  const [fixes, setFixes] = useState({}); // { [errorId]: chosenWord }
  const [submitted, setSubmitted] = useState(false);
  const [wrongClicks, setWrongClicks] = useState(0);

  const current = EMAIL_SCENARIOS[scenarioIdx % EMAIL_SCENARIOS.length];

  const allErrors = useMemo(() => {
    const out = [];
    for (const para of current.paragraphs) {
      for (const tok of para) {
        if (tok.isError) out.push(tok);
      }
    }
    return out;
  }, [current]);

  const activeErrorObj = allErrors.find((e) => e.id === activeErrorId) || null;
  const fixedCount = Object.keys(fixes).length;
  const allFixed = fixedCount >= allErrors.length;

  const handleTokenClick = (tok) => {
    if (submitted) return;
    if (tok.isError) {
      questSfx.playTap();
      setActiveErrorId(tok.id);
    } else {
      questSfx.playWrong();
      setWrongClicks((c) => c + 1);
    }
  };

  const handlePickReplacement = (errObj, optionWord) => {
    questSfx.playTap();
    setFixes((prev) => ({ ...prev, [errObj.id]: optionWord }));
    setActiveErrorId(null);
  };

  const handleSubmitEmail = () => {
    if (!allFixed || submitted) return;
    setSubmitted(true);
    const correctFixes = allErrors.filter((e) => fixes[e.id] === e.correct).length;
    if (correctFixes === allErrors.length) {
      questSfx.playComplete();
      if (typeof onAwardXp === "function") onAwardXp(30);
    } else {
      questSfx.playCorrect(1);
      if (typeof onAwardXp === "function") onAwardXp(15);
    }
  };

  const handleNextEmail = () => {
    questSfx.playTap();
    setScenarioIdx((i) => (i + 1) % EMAIL_SCENARIOS.length);
    setActiveErrorId(null);
    setFixes({});
    setSubmitted(false);
    setWrongClicks(0);
  };

  const scoreCount = allErrors.filter((e) => fixes[e.id] === e.correct).length;

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${T.accentBorder}`,
        borderRadius: "18px",
        padding: "1.35rem 1.5rem",
        boxShadow: T.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.2rem 0.65rem",
              borderRadius: "999px",
              backgroundColor: T.accentBg,
              border: `1px solid ${T.accentBorder}`,
              color: T.accent,
              fontSize: "0.72rem",
              fontWeight: 900,
            }}
          >
            <KitIcon name="mail" size={13} />
            <span>SOÁT LỖI EMAIL 60 GIÂY · PART 6 &amp; CÔNG SỞ</span>
          </span>
          <h2 style={{ margin: "0.35rem 0 0.1rem", fontSize: "1.14rem", fontWeight: 900, color: T.textHeading }}>
            Tìm &amp; Sửa {allErrors.length} Lỗi Ngữ Pháp Trong Email Trước Khi Gửi
          </h2>
          <div style={{ fontSize: "0.8rem", color: T.textSecondary }}>
            Chạm trực tiếp vào cụm từ sai trong nội dung email bên dưới để mở bảng sửa lỗi ({fixedCount}/{allErrors.length} chỗ đã sửa).
          </div>
        </div>

        <span style={{ fontSize: "0.76rem", fontWeight: 800, color: T.textMuted }}>
          Email {(scenarioIdx % EMAIL_SCENARIOS.length) + 1}/{EMAIL_SCENARIOS.length} · {current.difficulty}
        </span>
      </div>

      {/* Email Client Mock Frame */}
      <div
        style={{
          borderRadius: "14px",
          border: `1px solid ${T.border}`,
          backgroundColor: T.bgElevated,
          overflow: "hidden",
        }}
      >
        {/* Email Header Bar */}
        <div
          style={{
            padding: "0.75rem 1rem",
            borderBottom: `1px solid ${T.borderSubtle}`,
            backgroundColor: T.card,
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            fontSize: "0.78rem",
          }}
        >
          <div>
            <span style={{ color: T.textMuted, fontWeight: 700 }}>Từ: </span>
            <span style={{ color: T.textHeading, fontWeight: 700 }}>{current.sender}</span>
          </div>
          <div>
            <span style={{ color: T.textMuted, fontWeight: 700 }}>Đến: </span>
            <span style={{ color: T.textSecondary }}>{current.recipient}</span>
          </div>
          <div>
            <span style={{ color: T.textMuted, fontWeight: 700 }}>Chủ đề: </span>
            <span style={{ color: T.accent, fontWeight: 800 }}>{current.subject}</span>
          </div>
        </div>

        {/* Email Body Tokens */}
        <div style={{ padding: "1.05rem 1.15rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.95rem", lineHeight: 1.85, color: T.textHeading }}>
          {current.paragraphs.map((para, pIdx) => (
            <p key={pIdx} style={{ margin: 0, display: "flex", flexWrap: "wrap", gap: "0.32rem", alignItems: "center" }}>
              {para.map((tok, tIdx) => {
                const chosenFix = tok.isError ? fixes[tok.id] : null;
                const isEditing = tok.isError && activeErrorId === tok.id;
                const isCorrectAfterSubmit = submitted && tok.isError && chosenFix === tok.correct;
                const isWrongAfterSubmit = submitted && tok.isError && chosenFix !== tok.correct;

                let bg = "transparent";
                let border = "1px solid transparent";
                let color = T.textHeading;

                if (tok.isError) {
                  if (submitted) {
                    bg = isCorrectAfterSubmit ? T.successBg : T.dangerBg;
                    border = `1.5px solid ${isCorrectAfterSubmit ? T.success : T.danger}`;
                    color = isCorrectAfterSubmit ? T.success : T.danger;
                  } else if (chosenFix) {
                    bg = T.accentBg;
                    border = `1.5px solid ${T.accent}`;
                    color = T.accent;
                  } else if (isEditing) {
                    bg = T.warningBg;
                    border = `1.5px solid ${T.warning}`;
                    color = T.warning;
                  }
                }

                return (
                  <button
                    key={`${pIdx}_${tIdx}`}
                    type="button"
                    onClick={() => handleTokenClick(tok)}
                    className="ds-focusable"
                    style={{
                      padding: tok.isError && (chosenFix || isEditing || submitted) ? "0.08rem 0.42rem" : "0.05rem 0.12rem",
                      borderRadius: "7px",
                      border,
                      backgroundColor: bg,
                      color,
                      fontSize: "inherit",
                      fontWeight: tok.isError && (chosenFix || isEditing || submitted) ? 800 : 500,
                      cursor: submitted ? "default" : "pointer",
                      transition: "all 0.14s ease",
                    }}
                  >
                    {chosenFix || tok.text}
                  </button>
                );
              })}
            </p>
          ))}
        </div>
      </div>

      {/* Interactive Fix Popover Box when an error token is clicked */}
      {activeErrorObj && !submitted && (
        <div
          style={{
            padding: "0.85rem 1rem",
            borderRadius: "12px",
            backgroundColor: T.warningBg,
            border: `1.5px solid ${T.warningBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
          }}
        >
          <div style={{ fontSize: "0.82rem", fontWeight: 800, color: T.warning }}>
            🎯 Chọn phương án thay thế chuẩn cho cụm “{activeErrorObj.text}”:
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {activeErrorObj.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handlePickReplacement(activeErrorObj, opt)}
                className="ds-focusable gp-study-keycap"
                style={{
                  minHeight: "40px",
                  padding: "0.4rem 0.9rem",
                  borderRadius: "9px",
                  border: `1.5px solid ${T.border}`,
                  backgroundColor: T.card,
                  color: T.textHeading,
                  fontSize: "0.86rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {wrongClicks > 0 && !submitted && !activeErrorObj && (
        <div style={{ fontSize: "0.78rem", color: T.textMuted }}>
          💡 Gợi ý: Chữ đó đã đúng ngữ pháp rồi! Hãy soi kỹ các liên từ, chia động từ theo chủ ngữ và dạng V-ing/To-V.
        </div>
      )}

      {/* Submit CTA or Result Breakdown */}
      {!submitted ? (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: T.textSecondary }}>
            Tiến độ soát lỗi: <strong>{fixedCount}/{allErrors.length}</strong> vị trí
          </span>
          <button
            type="button"
            disabled={!allFixed}
            onClick={handleSubmitEmail}
            className="ds-focusable gp-study-keycap"
            style={{
              minHeight: "44px",
              padding: "0.55rem 1.35rem",
              borderRadius: "11px",
              border: "none",
              backgroundColor: allFixed ? "var(--ds-btn-primary)" : T.bgElevated,
              color: allFixed ? "var(--ds-text-on-accent)" : T.textMuted,
              fontSize: "0.86rem",
              fontWeight: 800,
              cursor: allFixed ? "pointer" : "not-allowed",
            }}
          >
            📨 Gửi Email &amp; Chấm điểm (+30 XP)
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: "1rem 1.15rem",
            borderRadius: "14px",
            backgroundColor: scoreCount === allErrors.length ? T.successBg : T.warningBg,
            border: `1.5px solid ${scoreCount === allErrors.length ? T.successBorder : T.warningBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.65rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <img src={MASCOT_PATHS.celebrate} alt="Kết quả" width={42} height={42} style={{ width: 42, height: 42, objectFit: "contain" }} />
            <div style={{ fontSize: "0.96rem", fontWeight: 900, color: scoreCount === allErrors.length ? T.success : T.warning }}>
              Kết quả soát lỗi: {scoreCount}/{allErrors.length} chỗ chuẩn xác (+{scoreCount === allErrors.length ? 30 : 15} XP)
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {allErrors.map((err, idx) => {
              const ok = fixes[err.id] === err.correct;
              return (
                <div key={err.id} style={{ padding: "0.65rem 0.85rem", borderRadius: "10px", backgroundColor: T.card, border: `1px solid ${T.border}`, fontSize: "0.82rem" }}>
                  <div style={{ fontWeight: 800, color: ok ? T.success : T.danger }}>
                    {ok ? `✓ Vị trí ${idx + 1}: Đã sửa chuẩn thành "${err.correct}"` : `✕ Vị trí ${idx + 1}: Bạn chọn "${fixes[err.id]}" → Đáp án chuẩn là "${err.correct}"`}
                  </div>
                  <div style={{ color: T.textSecondary, marginTop: "0.2rem", lineHeight: 1.5 }}>{err.ruleVi}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={handleNextEmail}
              className="ds-focusable gp-study-keycap"
              style={{
                minHeight: "42px",
                padding: "0.5rem 1.2rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.84rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Soát Email tiếp theo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
