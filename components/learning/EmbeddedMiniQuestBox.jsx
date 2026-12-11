import React, { useState, useEffect, useRef } from "react";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";
import FormulaBuilderCard from "./quest-cards/FormulaBuilderCard";
import SignalSpotterCard from "./quest-cards/SignalSpotterCard";

function normalizeAnswer(str = "") {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "")
    .replace(/\s+/g, " ");
}

function isAnswerMatch(userInput, answersList = []) {
  const clean = normalizeAnswer(userInput);
  if (!clean) return false;
  return answersList.some((acc) => {
    const parts = String(acc || "").split("/").map((p) => normalizeAnswer(p));
    return parts.includes(clean) || normalizeAnswer(acc) === clean;
  });
}

function emitPublicSeoEvent(eventName, properties = {}) {
  if (typeof window === "undefined") return;
  try {
    const anonId =
      window.localStorage.getItem("gp_anon_visitor_id") ||
      (() => {
        const id = `anon_${Math.random().toString(36).slice(2, 10)}`;
        window.localStorage.setItem("gp_anon_visitor_id", id);
        return id;
      })();
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        userId: anonId,
        eventName,
        feature: "seo_mini_quest",
        properties,
      }),
    }).catch(() => {});
  } catch {}
}

function getCssTokens() {
  return {
    card: "var(--ds-card)",
    cardBorder: "var(--ds-card-border)",
    bgElevated: "var(--ds-bg-elevated)",
    border: "var(--ds-border)",
    borderSubtle: "var(--ds-border)",
    text: "var(--ds-text)",
    textHeading: "var(--ds-text-heading)",
    textSecondary: "var(--ds-text-secondary)",
    textMuted: "var(--ds-text-secondary)",
    accent: "var(--ds-accent)",
    accentBg: "var(--ds-accent-bg)",
    accentBorder: "var(--ds-accent-border)",
    success: "var(--ds-success, #16a34a)",
    successBg: "var(--ds-success-bg, rgba(22,163,74,0.12))",
    successBorder: "var(--ds-success-border, rgba(22,163,74,0.35))",
    danger: "var(--ds-danger, #dc2626)",
    dangerBg: "var(--ds-danger-bg, rgba(220,38,38,0.12))",
    dangerBorder: "var(--ds-danger-border, rgba(220,38,38,0.35))",
    warning: "var(--ds-warning, #d97706)",
    warningBg: "var(--ds-warning-bg, rgba(217,119,6,0.12))",
    warningBorder: "var(--ds-warning-border, rgba(217,119,6,0.35))",
    shadow: "var(--ds-shadow-sm)",
  };
}

/**
 * Milestone M12.1 + M12.2 + M12.4: Embedded 60-Second Interactive Mini-Quest on 53 SEO Pages (/ngu-phap/[slug])
 */
export default function EmbeddedMiniQuestBox({
  lessonId,
  lessonSlug,
  lessonTitle,
  cards = [],
}) {
  const T = getCssTokens();
  const [step, setStep] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState("");
  const [textInput, setTextInput] = useState("");
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(false);
  const startedTrackedRef = useRef(false);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const syncTheme = () => {
      setIsLightTheme(document.documentElement.getAttribute("data-theme") === "light");
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  if (!Array.isArray(cards) || cards.length === 0) return null;

  const markStarted = () => {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      emitPublicSeoEvent("seo_quest_started", { lesson_id: lessonId, lesson_slug: lessonSlug });
    }
  };

  const activeCard = cards[step] || null;
  const totalSteps = cards.length;
  const progressPct = finished ? 100 : Math.min(100, Math.round((step / totalSteps) * 100));

  const advanceStep = () => {
    markStarted();
    questSfx.playTap();
    setSelectedOpt("");
    setTextInput("");
    setChecked(false);
    setIsCorrect(false);
    if (step + 1 >= totalSteps) {
      setFinished(true);
      questSfx.playComplete();
      emitPublicSeoEvent("seo_quest_completed", {
        lesson_id: lessonId,
        lesson_slug: lessonSlug,
        score,
        total_steps: totalSteps,
      });
      try {
        window.localStorage.setItem(
          "gp_pending_seo_quest_v1",
          JSON.stringify({
            lessonId,
            lessonSlug,
            lessonTitle,
            xp: 25,
            score,
            completedAt: Date.now(),
          })
        );
      } catch {}
      return;
    }
    setStep((s) => s + 1);
  };

  const handleCheckTap = (opt) => {
    if (checked || !activeCard?.question) return;
    markStarted();
    questSfx.playTap();
    setSelectedOpt(opt);
    const right = isAnswerMatch(opt, activeCard.question.answers || [activeCard.question.primaryAnswer]);
    setChecked(true);
    setIsCorrect(right);
    if (right) {
      setScore((s) => s + 1);
      questSfx.playCorrect(step + 1);
    } else {
      questSfx.playWrong();
    }
  };

  const handleCheckText = (e) => {
    e.preventDefault();
    if (checked || !activeCard?.question || !textInput.trim()) return;
    markStarted();
    const right = isAnswerMatch(textInput, activeCard.question.answers || [activeCard.question.primaryAnswer]);
    setChecked(true);
    setIsCorrect(right);
    if (right) {
      setScore((s) => s + 1);
      questSfx.playCorrect(step + 1);
    } else {
      questSfx.playWrong();
    }
  };

  const handoffHref = `/?view=study&lessonId=${encodeURIComponent(lessonId || "")}&seoClaimXp=25`;

  return (
    <section
      aria-label="Mini-Quest Tương Tác 60 Giây"
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${finished ? T.successBorder : T.accentBorder}`,
        borderRadius: "var(--ds-radius-xl, 16px)",
        padding: "1.45rem 1.55rem",
        boxShadow: T.shadow,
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
            backgroundColor: finished ? T.successBg : T.accentBg,
            border: `1px solid ${finished ? T.successBorder : T.accentBorder}`,
            color: finished ? T.success : T.accent,
            fontSize: "0.75rem",
            fontWeight: 800,
          }}
        >
          <KitIcon name="bolt" size={13} />
          <span>THỬ THÁCH TƯƠNG TÁC 60 GIÂY · MIỄN PHÍ</span>
        </span>

        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: T.textSecondary }}>
          {finished ? `Hoàn thành ${totalSteps}/${totalSteps} thẻ` : `Thẻ ${step + 1} / ${totalSteps} • ${activeCard?.badge || ""}`}
        </span>
      </div>

      <div style={{ width: "100%", height: "6px", borderRadius: "9999px", backgroundColor: T.bgElevated, overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.max(10, progressPct)}%`,
            height: "100%",
            borderRadius: "9999px",
            backgroundColor: finished ? T.success : T.accent,
            transition: "width 220ms ease",
          }}
        />
      </div>

      {finished ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "0.8rem", padding: "0.6rem 0" }}>
          <img
            src={MASCOT_PATHS.celebrate}
            alt="Chúc mừng hoàn thành Mini-Quest"
            width={72}
            height={72}
            style={{ width: 72, height: 72, objectFit: "contain" }}
          />
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: T.textHeading }}>
            Bạn đã vượt qua Mini-Quest "{lessonTitle}"!
          </h2>
          <p style={{ margin: 0, fontSize: "0.9rem", color: T.textSecondary, maxWidth: "520px", lineHeight: 1.6 }}>
            Mở khóa trọn bộ thẻ tương tác nâng cao, săn bẫy Speed Blitz 15s và lưu ngay{" "}
            <strong style={{ color: T.accent }}>+25 XP</strong> vào hồ sơ học tập của bạn.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", justifyContent: "center", marginTop: "0.25rem" }}>
            <a
              href={handoffHref}
              rel="nofollow"
              onClick={() => emitPublicSeoEvent("seo_handoff_clicked", { lesson_id: lessonId, lesson_slug: lessonSlug })}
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
                gap: "0.4rem",
              }}
            >
              <span>Lưu +25 XP & Học tiếp bài này →</span>
            </a>
            <button
              type="button"
              onClick={() => {
                questSfx.playTap();
                setStep(0);
                setScore(0);
                setFinished(false);
                setChecked(false);
                setSelectedOpt("");
                setTextInput("");
              }}
              className="ds-focusable"
              style={{
                minHeight: "44px",
                padding: "0.65rem 1rem",
                borderRadius: "var(--ds-radius-lg, 12px)",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.text,
                fontSize: "0.84rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Chơi lại 60s
            </button>
          </div>
        </div>
      ) : activeCard?.type === "FORMULA_BUILDER" ? (
        <FormulaBuilderCard
          card={activeCard}
          isLight={isLightTheme}
          onSuccess={() => {
            markStarted();
            setScore((s) => s + 1);
            questSfx.playCorrect(step + 1);
          }}
          onWrong={() => {
            markStarted();
            questSfx.playWrong();
          }}
          onNext={advanceStep}
        />
      ) : activeCard?.type === "SIGNAL_SPOTTER" ? (
        <SignalSpotterCard
          card={activeCard}
          isLight={isLightTheme}
          onSuccess={() => {
            markStarted();
            setScore((s) => s + 1);
            questSfx.playCorrect(step + 1);
          }}
          onWrong={() => {
            markStarted();
            questSfx.playWrong();
          }}
          onNext={advanceStep}
        />
      ) : activeCard?.type === "CONCEPT_BITE" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: T.textHeading }}>
            {activeCard.title}
          </h2>
          <p style={{ margin: 0, fontSize: "0.94rem", color: T.text, lineHeight: 1.65 }}>
            {activeCard.body}
          </p>
          {activeCard.formula && (
            <div
              style={{
                padding: "0.75rem 1rem",
                borderRadius: "10px",
                backgroundColor: T.bgElevated,
                borderLeft: `4px solid ${T.accent}`,
                fontWeight: 800,
                fontSize: "0.94rem",
                color: T.textHeading,
              }}
            >
              {activeCard.formula}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={advanceStep}
              className="ds-focusable"
              style={{
                minHeight: "44px",
                padding: "0.55rem 1.3rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.88rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Đã nắm ý chính — Sang câu chốt →
            </button>
          </div>
        </div>
      ) : activeCard?.question ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: T.textSecondary }}>
            {activeCard.title || activeCard.question.instruction}
          </div>
          <div
            style={{
              padding: "0.95rem 1.1rem",
              borderRadius: "12px",
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.border}`,
              fontSize: "1.02rem",
              fontWeight: 700,
              color: T.textHeading,
              lineHeight: 1.55,
            }}
          >
            {activeCard.question.stem}
          </div>

          {Array.isArray(activeCard.question.tapOptions) && activeCard.question.tapOptions.length >= 2 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "0.55rem" }}>
              {activeCard.question.tapOptions.map((opt, idx) => {
                const isPicked = selectedOpt === opt;
                const isRightOpt = isAnswerMatch(opt, activeCard.question.answers || [activeCard.question.primaryAnswer]);
                let borderCol = T.border;
                let bgCol = T.bgElevated;
                let textCol = T.textHeading;
                if (checked) {
                  if (isRightOpt) {
                    borderCol = T.success;
                    bgCol = T.successBg;
                    textCol = T.success;
                  } else if (isPicked) {
                    borderCol = T.danger;
                    bgCol = T.dangerBg;
                    textCol = T.danger;
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={checked}
                    onClick={() => handleCheckTap(opt)}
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
          ) : (
            <form onSubmit={handleCheckText} style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              <input
                type="text"
                disabled={checked}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Nhập đáp án của bạn..."
                aria-label="Nhập đáp án"
                className="ds-focusable"
                style={{
                  flex: "1 1 220px",
                  minHeight: "44px",
                  padding: "0.55rem 0.85rem",
                  borderRadius: "10px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: T.bgElevated,
                  color: T.text,
                  fontSize: "0.92rem",
                }}
              />
              {!checked && (
                <button
                  type="submit"
                  className="ds-focusable"
                  style={{
                    minHeight: "44px",
                    padding: "0.55rem 1.2rem",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Kiểm tra
                </button>
              )}
            </form>
          )}

          {checked && (
            <div
              role="status"
              aria-live="polite"
              style={{
                backgroundColor: isCorrect ? T.successBg : T.dangerBg,
                border: `1px solid ${isCorrect ? T.successBorder : T.dangerBorder}`,
                borderRadius: "10px",
                padding: "0.8rem 0.95rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.45rem",
              }}
            >
              <div style={{ fontSize: "0.88rem", fontWeight: 800, color: isCorrect ? T.success : T.danger }}>
                {isCorrect ? "✓ Chính xác!" : `✕ Đáp án chuẩn: "${activeCard.question.primaryAnswer}"`}
              </div>
              {activeCard.shortFeedback && (
                <div style={{ fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.55 }}>
                  {activeCard.shortFeedback}
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={advanceStep}
                  className="ds-focusable"
                  style={{
                    minHeight: "42px",
                    padding: "0.5rem 1.25rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: isCorrect ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.85rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {step + 1 >= totalSteps ? "Nhận +25 XP →" : "Thẻ tiếp theo →"}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
