import React, { useState } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { questSfx } from "../../lib/audio/quest-sfx";

const WORKPLACE_PROMPTS = [
  {
    id: "sf_1",
    category: "Email Công Sở • Câu Điều Kiện Loại 1",
    scenarioVi: "Viết 1 câu lịch sự báo với khách hàng rằng: Nếu họ gửi bản hợp đồng đã ký trước thứ Sáu, chúng ta sẽ bắt đầu dự án vào thứ Hai.",
    requiredKeywords: ["if", "sign", "will"],
    minWords: 8,
    sampleEn: "If you send the signed contract by Friday, we will start the project on Monday.",
    grammarTip: "Cấu trúc Điều kiện loại 1: If + S + V(hiện tại đơn), S + will + V-bare.",
  },
  {
    id: "sf_2",
    category: "Báo Cáo Tiến Độ • Thì Hiện Tại Hoàn Thành",
    scenarioVi: "Viết 1 câu báo cáo sếp rằng: Đội ngũ kỹ thuật đã hoàn thành việc kiểm tra hệ thống kể từ sáng nay.",
    requiredKeywords: ["have", "since"],
    minWords: 7,
    sampleEn: "The technical team has completed the system check since this morning.",
    grammarTip: "Dùng Hiện tại hoàn thành (have/has + V3/ed) khi có mốc thời gian 'since + mốc quá khứ'.",
  },
  {
    id: "sf_3",
    category: "Thương Lượng Đối Tác • Nhượng Bộ (Despite / Although)",
    scenarioVi: "Viết 1 câu chuyên nghiệp: Mặc dù ngân sách bị cắt giảm, bộ phận marketing vẫn đạt được mục tiêu doanh số.",
    requiredKeywords: ["despite", "although"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "Despite the budget cut, the marketing department still achieved its sales target.",
    grammarTip: "Dùng 'Despite + Cụm danh từ' hoặc 'Although + Mệnh đề (S + V)' để diễn đạt sự nhượng bộ.",
  },
  {
    id: "sf_4",
    category: "Thông Báo Vận Hành • Câu Bị Động",
    scenarioVi: "Viết 1 câu thông báo: Tất cả đơn hàng quốc tế sẽ được giao trong vòng 3 ngày làm việc.",
    requiredKeywords: ["will", "be"],
    minWords: 7,
    sampleEn: "All international orders will be delivered within three business days.",
    grammarTip: "Câu Bị động tương lai: S + will + be + V3/ed (+ within + khoảng thời gian).",
  },
];

/**
 * Milestone M14.4: Sentence Forge Studio (Active Writing Production — No Mic)
 * - Workplace & Business English sentence construction with instant structural rubric check & model answer comparison.
 */
export default function SentenceForgeStudio({
  isLight = false,
  hasVipAccess = false,
  onRequireVip,
  onAwardXp,
}) {
  const T = getThemeTokens(isLight);
  const [promptIdx, setPromptIdx] = useState(0);
  const [userSentence, setUserSentence] = useState("");
  const [evaluation, setEvaluation] = useState(null);

  const current = WORKPLACE_PROMPTS[promptIdx];

  const handleEvaluate = (e) => {
    e.preventDefault();
    const raw = userSentence.trim();
    if (!raw) return;
    questSfx.playTap();

    const words = raw.split(/\s+/).filter(Boolean);
    const low = raw.toLowerCase();
    const startsCapital = /^[A-Z]/.test(raw);
    const endsPunct = /[.!?]$/.test(raw);

    const matchedKeywords = current.matchAnyKeyword
      ? current.requiredKeywords.some((kw) => new RegExp(`\\b${kw}`, "i").test(low))
      : current.requiredKeywords.every((kw) => new RegExp(`\\b${kw}`, "i").test(low));

    const lengthOk = words.length >= current.minWords;
    let score = 40;
    if (matchedKeywords) score += 35;
    if (lengthOk) score += 15;
    if (startsCapital && endsPunct) score += 10;

    const passed = score >= 80;
    if (passed) {
      questSfx.playComplete();
      if (typeof onAwardXp === "function") {
        onAwardXp(20, current.id);
      }
    } else {
      questSfx.playWrong();
    }

    setEvaluation({
      score,
      passed,
      matchedKeywords,
      lengthOk,
      mechanicsOk: startsCapital && endsPunct,
    });
  };

  const handleNextPrompt = () => {
    if (!hasVipAccess && promptIdx >= 1) {
      if (typeof onRequireVip === "function") {
        onRequireVip({
          title: "Mở khóa Sentence Forge Studio (Luyện Viết Công Sở VIP)",
          description: "Luyện đặt câu thương mại, viết email đối tác và nhận chấm cấu trúc ngữ pháp không giới hạn.",
        });
      }
      return;
    }
    questSfx.playTap();
    setPromptIdx((i) => (i + 1) % WORKPLACE_PROMPTS.length);
    setUserSentence("");
    setEvaluation(null);
  };

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${T.accentBorder}`,
        borderRadius: "16px",
        padding: "1.35rem 1.45rem",
        marginBottom: "1.5rem",
        boxShadow: T.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.22rem 0.65rem",
            borderRadius: "999px",
            backgroundColor: T.accentBg,
            border: `1px solid ${T.accentBorder}`,
            color: T.accent,
            fontSize: "0.74rem",
            fontWeight: 800,
          }}
        >
          <KitIcon name="edit" size={13} />
          <span>SENTENCE FORGE · LUYỆN VIẾT CÂU CÔNG SỞ</span>
        </span>
        <span style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary }}>
          Tình huống {promptIdx + 1} / {WORKPLACE_PROMPTS.length} • {current.category}
        </span>
      </div>

      <div
        style={{
          padding: "0.95rem 1.1rem",
          borderRadius: "12px",
          backgroundColor: T.bgElevated,
          border: `1px solid ${T.border}`,
          fontSize: "0.95rem",
          fontWeight: 700,
          color: T.textHeading,
          lineHeight: 1.55,
        }}
      >
        {current.scenarioVi}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: T.textMuted }}>Từ khóa cấu trúc gợi ý:</span>
        {current.requiredKeywords.map((kw) => (
          <span
            key={kw}
            style={{
              padding: "0.18rem 0.55rem",
              borderRadius: "6px",
              backgroundColor: T.card,
              border: `1px solid ${T.border}`,
              color: T.accent,
              fontSize: "0.78rem",
              fontWeight: 800,
            }}
          >
            {kw}
          </span>
        ))}
      </div>

      <form onSubmit={handleEvaluate} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
        <textarea
          rows={2}
          value={userSentence}
          onChange={(e) => {
            setUserSentence(e.target.value);
            if (evaluation) setEvaluation(null);
          }}
          placeholder="Nhập câu tiếng Anh hoàn chỉnh của bạn (viết hoa đầu câu và có dấu chấm cuối câu)..."
          className="ds-focusable"
          style={{
            width: "100%",
            padding: "0.75rem 0.9rem",
            borderRadius: "10px",
            border: `1.5px solid ${T.border}`,
            backgroundColor: T.bgElevated,
            color: T.text,
            fontSize: "0.94rem",
            lineHeight: 1.5,
            resize: "vertical",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <span style={{ fontSize: "0.76rem", color: T.textMuted }}>
            {current.grammarTip}
          </span>
          <button
            type="submit"
            disabled={!userSentence.trim()}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 1.25rem",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "var(--ds-btn-primary)",
              color: "var(--ds-text-on-accent)",
              fontSize: "0.85rem",
              fontWeight: 800,
              cursor: userSentence.trim() ? "pointer" : "not-allowed",
            }}
          >
            Chấm cấu trúc câu (+20 XP)
          </button>
        </div>
      </form>

      {evaluation && (
        <div
          style={{
            padding: "0.95rem 1.1rem",
            borderRadius: "12px",
            backgroundColor: evaluation.passed ? T.successBg : T.warningBg,
            border: `1px solid ${evaluation.passed ? T.successBorder : T.warningBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}
        >
          <div style={{ fontSize: "0.92rem", fontWeight: 800, color: evaluation.passed ? T.success : T.warning }}>
            Điểm cấu trúc: {evaluation.score}/100 — {evaluation.passed ? "Đạt chuẩn giao tiếp công sở! (+20 XP)" : "Cần bổ sung đủ từ khóa cấu trúc mục tiêu"}
          </div>
          <div style={{ fontSize: "0.84rem", color: T.text }}>
            <strong>Câu mẫu chuẩn bản xứ:</strong> “{current.sampleEn}”
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={handleNextPrompt}
              className="ds-focusable"
              style={{
                minHeight: "40px",
                padding: "0.45rem 1.15rem",
                borderRadius: "9px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.83rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Tình huống tiếp theo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
