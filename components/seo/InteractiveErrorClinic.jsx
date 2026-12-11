import React, { useState } from "react";
import Link from "next/link";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";

const CLINIC_QUESTIONS = [
  {
    id: "clinic_1",
    trapCode: "ERR_PREP_VS_CONJ_STRUCTURE",
    trapLabel: "Bẫy Giới từ vs Liên từ (Dịch word-by-word)",
    stem: "_______ the heavy rain, the outdoor conference started right on schedule.",
    options: ["Although", "Despite", "Because", "Even though"],
    correct: "Despite",
    explain: "Phía sau chỗ trống là cụm danh từ 'the heavy rain' (không có động từ chia thì), nên bắt buộc dùng giới từ 'Despite' thay vì liên từ 'Although/Even though'.",
  },
  {
    id: "clinic_2",
    trapCode: "ERR_VERB_SVA_TRAP",
    trapLabel: "Bẫy Hòa hợp Chủ ngữ – Động từ (Danh từ chen giữa)",
    stem: "The quality of the newly imported electronic components _______ been strictly verified.",
    options: ["have", "has", "are", "were"],
    correct: "has",
    explain: "Chủ ngữ chính là danh từ số ít 'The quality' (cụm 'of the newly imported electronic components' chỉ là bổ ngữ), nên động từ chia số ít là 'has'.",
  },
  {
    id: "clinic_3",
    trapCode: "ERR_POS_NONFINITE_FOR_MAIN_VERB",
    trapLabel: "Bẫy Thiếu Động từ chia thì chính của mệnh đề",
    stem: "All employees _______ the annual safety workshop must sign the attendance sheet.",
    options: ["attend", "attending", "attended", "to attend"],
    correct: "attending",
    explain: "Câu đã có động từ chính 'must sign'. Chỗ trống là rút gọn mệnh đề quan hệ mang nghĩa chủ động ('who attend') → dùng phân từ 'attending'.",
  },
  {
    id: "clinic_4",
    trapCode: "ERR_POS_ADV_FOR_ADJ",
    trapLabel: "Bẫy Nhầm Trạng từ (-ly) sau Linking Verb / Keep + O",
    stem: "The new automated workflow keeps customer response times remarkably _______.",
    options: ["consistent", "consistently", "consistency", "consist"],
    correct: "consistent",
    explain: "Cấu trúc 'keep + Object + Adjective' (giữ cho cái gì ở trạng thái nào). 'remarkably' là trạng từ bổ nghĩa cho tính từ 'consistent'.",
  },
  {
    id: "clinic_5",
    trapCode: "ERR_REL_PRONOUN_MISMATCH",
    trapLabel: "Bẫy Đại từ quan hệ sở hữu 'Whose + Noun'",
    stem: "We partnered with a logistics firm _______ warehouse network covers all 63 provinces.",
    options: ["which", "who", "whose", "whom"],
    correct: "whose",
    explain: "Ngay sau chỗ trống là cụm danh từ không mạo từ 'warehouse network' thuộc quyền sở hữu của 'a logistics firm' → dùng 'whose'.",
  },
];

/**
 * Milestone M12.3: 90-Second Interactive Vietnamese Grammar Error Clinic
 * Embedded at the top of /top-loi-ngu-phap-nguoi-viet.
 * Diagnoses top cognitive traps in 5 questions and routes 1-tap to Foundation or Commuter track.
 */
export default function InteractiveErrorClinic() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState("");
  const [checked, setChecked] = useState(false);
  const [wrongTraps, setWrongTraps] = useState([]);
  const [finished, setFinished] = useState(false);

  const q = CLINIC_QUESTIONS[step];
  const score = CLINIC_QUESTIONS.length - wrongTraps.length;

  const handleSelect = (opt) => {
    if (checked) return;
    questSfx.playTap();
    setPicked(opt);
    setChecked(true);
    if (opt === q.correct) {
      questSfx.playCorrect(step + 1);
    } else {
      questSfx.playWrong();
      setWrongTraps((prev) => [...prev, q]);
    }
  };

  const handleNext = () => {
    questSfx.playTap();
    setPicked("");
    setChecked(false);
    if (step + 1 >= CLINIC_QUESTIONS.length) {
      setFinished(true);
      questSfx.playComplete();
      try {
        window.localStorage.setItem(
          "gp_preferred_study_track_v1",
          score >= 4 ? "commuter" : "foundation"
        );
      } catch {}
      return;
    }
    setStep((s) => s + 1);
  };

  const recommendedTrack = score >= 4 ? "commuter" : "foundation";
  const recommendedTrackLabel =
    score >= 4
      ? "Mở lộ trình ⚡ Ôn nhanh 3 phút (Đã xếp sẵn)"
      : "Mở lộ trình 🌱 Học từ gốc (Đã xếp sẵn)";

  return (
    <section
      aria-label="Test nhanh 5 bẫy ngữ pháp người Việt (90 giây)"
      style={{
        backgroundColor: "var(--ds-card)",
        border: "1.5px solid var(--ds-accent-border)",
        borderRadius: "var(--ds-radius-xl, 16px)",
        padding: "1.5rem 1.65rem",
        boxShadow: "var(--ds-shadow-sm)",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.24rem 0.7rem",
            borderRadius: "9999px",
            backgroundColor: "var(--ds-accent-bg)",
            border: "1px solid var(--ds-accent-border)",
            color: "var(--ds-accent)",
            fontSize: "0.75rem",
            fontWeight: 800,
          }}
        >
          <KitIcon name="target" size={13} />
          <span>TEST CHẨN ĐOÁN 90 GIÂY · 5 BẪY KINH ĐIỂN</span>
        </span>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ds-text-secondary)" }}>
          {finished ? `Kết quả: ${score}/5 câu chuẩn` : `Câu ${step + 1} / ${CLINIC_QUESTIONS.length}`}
        </span>
      </div>

      {finished ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "0.85rem", padding: "0.5rem 0" }}>
          <img
            src={score >= 4 ? MASCOT_PATHS.celebrate : MASCOT_PATHS.encourage}
            alt="Kết quả chẩn đoán Error DNA"
            width={74}
            height={74}
            style={{ width: 74, height: 74, objectFit: "contain" }}
          />
          <h2 style={{ margin: 0, fontSize: "1.22rem", fontWeight: 800, color: "var(--ds-text-heading)" }}>
            Bạn né thành công {score}/5 bẫy ngữ pháp người Việt!
          </h2>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ds-text-secondary)", maxWidth: "560px", lineHeight: 1.6 }}>
            {score >= 4
              ? "Phản xạ nền tảng của bạn rất tốt! Hệ thống đã tự động chọn sẵn đường học ⚡ Ôn nhanh 3 phút để bạn rà soát siêu tốc."
              : "Bạn vừa phát hiện sớm các bẫy dịch từng từ & hòa hợp chủ-vị. Hệ thống đã xếp sẵn đường học 🌱 Học từ gốc với mini-game chạm-ghép giúp bạn sửa dứt điểm."}
          </p>

          {wrongTraps.length > 0 && (
            <div
              style={{
                width: "100%",
                maxWidth: "560px",
                textAlign: "left",
                padding: "0.85rem 1rem",
                borderRadius: "12px",
                backgroundColor: "var(--ds-bg-elevated)",
                border: "1px solid var(--ds-border)",
                display: "flex",
                flexDirection: "column",
                gap: "0.35rem",
              }}
            >
              <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "var(--ds-accent)" }}>
                Nhóm bẫy cần ưu tiên vá ngay:
              </div>
              {wrongTraps.map((wt) => (
                <div key={wt.id} style={{ fontSize: "0.84rem", color: "var(--ds-text)" }}>
                  • <strong>{wt.trapLabel}</strong>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", justifyContent: "center", marginTop: "0.3rem" }}>
            <Link
              href={`/?view=study&track=${recommendedTrack}`}
              rel="nofollow"
              className="ds-focusable"
              style={{
                minHeight: "44px",
                padding: "0.65rem 1.35rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.9rem",
                fontWeight: 800,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              {recommendedTrackLabel} →
            </Link>
            <button
              type="button"
              onClick={() => {
                questSfx.playTap();
                setStep(0);
                setPicked("");
                setChecked(false);
                setWrongTraps([]);
                setFinished(false);
              }}
              className="ds-focusable"
              style={{
                minHeight: "44px",
                padding: "0.65rem 1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: "1px solid var(--ds-border)",
                backgroundColor: "var(--ds-bg-elevated)",
                color: "var(--ds-text)",
                fontSize: "0.84rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Làm lại bài test
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ds-accent)" }}>
            {q.trapLabel}
          </div>
          <div
            style={{
              padding: "0.95rem 1.1rem",
              borderRadius: "12px",
              backgroundColor: "var(--ds-bg-elevated)",
              border: "1px solid var(--ds-border)",
              fontSize: "1.02rem",
              fontWeight: 700,
              color: "var(--ds-text-heading)",
              lineHeight: 1.55,
            }}
          >
            {q.stem}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "0.55rem" }}>
            {q.options.map((opt, idx) => {
              const isSelected = picked === opt;
              const isRight = opt === q.correct;
              let borderCol = "var(--ds-border)";
              let bgCol = "var(--ds-bg-elevated)";
              let textCol = "var(--ds-text-heading)";
              if (checked) {
                if (isRight) {
                  borderCol = "#16a34a";
                  bgCol = "rgba(22,163,74,0.12)";
                  textCol = "#16a34a";
                } else if (isSelected) {
                  borderCol = "#dc2626";
                  bgCol = "rgba(220,38,38,0.12)";
                  textCol = "#dc2626";
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  onClick={() => handleSelect(opt)}
                  className="ds-focusable"
                  style={{
                    minHeight: "46px",
                    padding: "0.6rem 0.9rem",
                    borderRadius: "10px",
                    border: `1.5px solid ${borderCol}`,
                    backgroundColor: bgCol,
                    color: textCol,
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    textAlign: "left",
                    cursor: checked ? "default" : "pointer",
                  }}
                >
                  <strong style={{ marginRight: "0.4rem" }}>{String.fromCharCode(65 + idx)}.</strong>
                  {opt}
                </button>
              );
            })}
          </div>

          {checked && (
            <div
              role="status"
              aria-live="polite"
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "10px",
                backgroundColor: "var(--ds-bg-elevated)",
                borderLeft: `4px solid ${picked === q.correct ? "#16a34a" : "#dc2626"}`,
                display: "flex",
                flexDirection: "column",
                gap: "0.45rem",
              }}
            >
              <div style={{ fontSize: "0.88rem", fontWeight: 800, color: picked === q.correct ? "#16a34a" : "#dc2626" }}>
                {picked === q.correct ? "✓ Bạn đã né được bẫy này!" : `✕ Dính bẫy rồi! Đáp án đúng là "${q.correct}".`}
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--ds-text-secondary)", lineHeight: 1.55 }}>
                {q.explain}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleNext}
                  className="ds-focusable"
                  style={{
                    minHeight: "42px",
                    padding: "0.5rem 1.25rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {step + 1 >= CLINIC_QUESTIONS.length ? "Xem kết quả Error DNA →" : "Câu tiếp theo →"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
