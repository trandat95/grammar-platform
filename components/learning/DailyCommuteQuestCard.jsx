import React, { useState, useEffect, useRef } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import KitIcon from "../ui-2026/KitIcon";
import { questSfx } from "../../lib/audio/quest-sfx";
import { buildDailyCommuteDeck, CARD_TYPES } from "../../lib/learning/lesson-quest-builder";
import FormulaBuilderCard from "./quest-cards/FormulaBuilderCard";
import SignalSpotterCard from "./quest-cards/SignalSpotterCard";

function getTodayVnKey() {
  const vnMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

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

/**
 * Milestone M11.4: Dashboard "Ôn Nhanh 3 Phút Hôm Nay" (Daily Commute 5-Card Quest)
 * Mixes 5 bite-sized cards: savedMistakes revenge + completed-lesson tactile review + next lesson hook.
 * Zero initial bundle bloat: loads full preview_data.json lazily only when learner clicks Start.
 */
export default function DailyCommuteQuestCard({
  userId = "guest",
  savedMistakes = [],
  completedLessons = [],
  recommendedChapter = null,
  recommendedLesson = null,
  isLight = false,
  reducedMotion = false,
  onEnsureFullData,
  onPlayAudio,
  onResolveMistake,
  onCompleteDailyQuest,
  onOpenStudy,
}) {
  const T = getThemeTokens(isLight);
  const doneStorageKey = `gp_daily_commute_done_${userId || "guest"}_${getTodayVnKey()}`;

  const [isOpen, setIsOpen] = useState(false);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [cards, setCards] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [answeredCorrect, setAnsweredCorrect] = useState(0);
  const [selectedValue, setSelectedValue] = useState("");
  const [cardResult, setCardResult] = useState(null);
  const [completedToday, setCompletedToday] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const startedAtRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setCompletedToday(window.localStorage.getItem(doneStorageKey) === "1");
    } catch {
      setCompletedToday(false);
    }
  }, [doneStorageKey]);

  const handleStartCommuteQuest = async () => {
    questSfx.playTap();
    setLoadingDeck(true);
    try {
      const fullData = typeof onEnsureFullData === "function" ? await onEnsureFullData() : null;
      const chapters = Array.isArray(fullData?.chapters) ? fullData.chapters : [];
      const built = buildDailyCommuteDeck({
        savedMistakes,
        chapters,
        completedLessons,
        recommendedChapter,
        recommendedLesson,
        count: 5,
      });
      if (built.length === 0) {
        if (typeof onOpenStudy === "function") onOpenStudy();
        return;
      }
      setCards(built);
      setCurrentIdx(0);
      setCombo(0);
      setMaxCombo(0);
      setAnsweredTotal(0);
      setAnsweredCorrect(0);
      setSelectedValue("");
      setCardResult(null);
      setJustFinished(false);
      startedAtRef.current = Date.now();
      setIsOpen(true);
    } finally {
      setLoadingDeck(false);
    }
  };

  const activeCard = cards[currentIdx] || null;
  const totalCards = Math.max(1, cards.length);
  const progressPct = justFinished
    ? 100
    : Math.min(100, Math.round((currentIdx / totalCards) * 100));

  const isQuestionCard =
    activeCard &&
    (activeCard.type === CARD_TYPES.HOOK_POLL ||
      activeCard.type === CARD_TYPES.MICRO_PRACTICE ||
      activeCard.type === CARD_TYPES.BOSS_BLITZ);

  const handleMiniGameSuccess = () => {
    const nextCombo = combo + 1;
    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    setAnsweredTotal((n) => n + 1);
    setAnsweredCorrect((n) => n + 1);
    questSfx.playCorrect(nextCombo);
  };

  const handleMiniGameWrong = () => {
    setCombo(0);
    questSfx.playWrong();
  };

  const evaluateAnswer = (valOverride = null) => {
    if (!activeCard?.question || cardResult?.checked) return;
    const rawVal = valOverride !== null ? valOverride : selectedValue;
    if (!String(rawVal || "").trim()) return;

    const q = activeCard.question;
    const isCorrect = isAnswerMatch(rawVal, q.answers || [q.primaryAnswer]);
    setSelectedValue(rawVal);
    setAnsweredTotal((n) => n + 1);

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setAnsweredCorrect((n) => n + 1);
      questSfx.playCorrect(nextCombo);
      if (activeCard.fromMistakeId && typeof onResolveMistake === "function") {
        onResolveMistake(activeCard.fromMistakeId);
      }
      setCardResult({
        checked: true,
        isCorrect: true,
        message:
          activeCard.fromMistakeId
            ? "Phục thù thành công! Đã đánh dấu vững câu sai này."
            : nextCombo >= 3
            ? `Quá mượt! Chuỗi Combo x${nextCombo}!`
            : "Chính xác!",
      });
    } else {
      setCombo(0);
      questSfx.playWrong();
      setCardResult({
        checked: true,
        isCorrect: false,
        message: `Đáp án chuẩn là "${q.primaryAnswer}".`,
      });
    }
  };

  const handleNextCard = () => {
    questSfx.playTap();
    if (currentIdx + 1 >= cards.length) {
      setJustFinished(true);
      setCompletedToday(true);
      questSfx.playComplete();
      try {
        window.localStorage.setItem(doneStorageKey, "1");
      } catch {}
      const durationSec = Math.max(1, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000));
      if (typeof onCompleteDailyQuest === "function") {
        onCompleteDailyQuest({
          answeredTotal,
          answeredCorrect,
          maxCombo: Math.max(1, maxCombo),
          durationSec,
          dateKey: getTodayVnKey(),
        });
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedValue("");
    setCardResult(null);
  };

  // Collapsed Banner State on Dashboard Zone A
  if (!isOpen) {
    return (
      <div
        className="pg-glass-panel"
        style={{
          border: `1.5px solid ${completedToday ? T.successBorder : T.warningBorder}`,
          borderRadius: "18px",
          padding: "1.05rem 1.25rem",
          marginBottom: "1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.9rem",
          boxShadow: T.shadowSm,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flex: "1 1 280px", minWidth: 0 }}>
          <img
            src={completedToday ? MASCOT_PATHS.celebrate : MASCOT_PATHS.welcome}
            alt="Ôn nhanh 3 phút"
            width={52}
            height={52}
            style={{ width: 52, height: 52, objectFit: "contain", flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.22rem" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.28rem",
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  padding: "0.14rem 0.5rem",
                  borderRadius: "999px",
                  backgroundColor: completedToday ? T.successBg : T.warningBg,
                  border: `1px solid ${completedToday ? T.successBorder : T.warningBorder}`,
                  color: completedToday ? T.success : T.warning,
                }}
              >
                <KitIcon name={completedToday ? "check-circle" : "bolt"} size={12} />
                <span>{completedToday ? "ĐÃ HOÀN THÀNH HÔM NAY" : "ÔN NHANH 3 PHÚT • 5 THẺ"}</span>
              </span>
              {savedMistakes.length > 0 && !completedToday && (
                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: T.danger }}>
                  • {Math.min(2, savedMistakes.length)} câu phục thù lỗi sai
                </span>
              )}
            </div>
            <div style={{ fontSize: "0.98rem", fontWeight: 800, color: T.textHeading, lineHeight: 1.3 }}>
              {completedToday
                ? "Tuyệt vời! Bạn đã giữ nhịp 3 phút hôm nay (+20 XP)"
                : "Phiên ôn siêu tốc 3 phút: Giữ Streak & Nhớ công thức ngay"}
            </div>
            <div style={{ fontSize: "0.78rem", color: T.textSecondary, marginTop: "0.15rem" }}>
              {completedToday
                ? "Muốn ôn thêm một lượt 5 thẻ mới để tăng phản xạ?"
                : "5 thẻ chọn lọc: Phục thù câu sai + Ghép công thức + Săn từ khóa + Câu mồi bài mới."}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={loadingDeck}
          onClick={handleStartCommuteQuest}
          className="ds-focusable"
          style={{
            minHeight: "44px",
            padding: "0.58rem 1.25rem",
            borderRadius: "10px",
            border: "none",
            backgroundColor: completedToday ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
            color: "var(--ds-text-on-accent)",
            fontSize: "0.85rem",
            fontWeight: 800,
            cursor: loadingDeck ? "wait" : "pointer",
            whiteSpace: "nowrap",
            boxShadow: T.shadowSm,
          }}
        >
          {loadingDeck
            ? "Đang trộn 5 thẻ..."
            : completedToday
            ? "Chơi thêm lượt nữa →"
            : "Bắt đầu 3 phút (+20 XP) →"}
        </button>
      </div>
    );
  }

  // Expanded Interactive 5-Card Commute Runner
  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${justFinished ? T.successBorder : T.accentBorder}`,
        borderRadius: "16px",
        padding: "1.2rem 1.35rem",
        marginBottom: "1.35rem",
        boxShadow: T.shadowElevated,
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
      }}
    >
      {/* Top Runner Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.2rem 0.6rem",
              borderRadius: "999px",
              backgroundColor: T.warningBg,
              border: `1px solid ${T.warningBorder}`,
              color: T.warning,
              fontSize: "0.72rem",
              fontWeight: 800,
            }}
          >
            <KitIcon name="bolt" size={12} />
            <span>Ôn nhanh 3 phút</span>
          </span>
          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: T.textHeading }}>
            {justFinished
              ? "Hoàn thành 5/5 thẻ!"
              : `Thẻ ${Math.min(currentIdx + 1, totalCards)} / ${totalCards} • ${activeCard?.badge || ""}`}
          </span>
          {combo >= 2 && !justFinished && (
            <span style={{ fontSize: "0.74rem", fontWeight: 800, color: T.warning }}>
              🔥 x{combo}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="ds-focusable"
          style={{
            minHeight: "32px",
            padding: "0.2rem 0.65rem",
            borderRadius: "8px",
            border: `1px solid ${T.border}`,
            backgroundColor: T.bgElevated,
            color: T.textSecondary,
            fontSize: "0.74rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Thu gọn ✕
        </button>
      </div>

      {/* Progress Track */}
      <div style={{ width: "100%", height: "7px", borderRadius: "999px", backgroundColor: T.bgElevated, overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.max(8, progressPct)}%`,
            height: "100%",
            borderRadius: "999px",
            backgroundColor: justFinished ? T.success : T.accent,
            transition: reducedMotion ? "none" : "width 220ms ease",
          }}
        />
      </div>

      {/* Finished Chest */}
      {justFinished ? (
        <div style={{ textAlign: "center", padding: "0.75rem 0.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem" }}>
          <img
            src={MASCOT_PATHS.celebrate}
            alt="Hoàn thành phiên 3 phút"
            width={74}
            height={74}
            style={{ width: 74, height: 74, objectFit: "contain" }}
          />
          <div style={{ fontSize: "1.12rem", fontWeight: 800, color: T.textHeading }}>
            Xong phiên 3 phút hôm nay! (+20 XP & Giữ Streak)
          </div>
          <div style={{ fontSize: "0.82rem", color: T.textSecondary }}>
            Độ chính xác:{" "}
            <strong style={{ color: T.success }}>
              {answeredTotal > 0 ? Math.round((answeredCorrect / answeredTotal) * 100) : 100}%
            </strong>{" "}
            • Combo cao nhất: <strong style={{ color: T.warning }}>x{Math.max(1, maxCombo)}</strong>
          </div>
          <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.25rem" }}>
            {typeof onOpenStudy === "function" && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenStudy();
                }}
                className="ds-focusable"
                style={{
                  minHeight: "42px",
                  padding: "0.52rem 1.2rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.84rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Học tiếp bài hôm nay →
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="ds-focusable"
              style={{
                minHeight: "42px",
                padding: "0.52rem 1rem",
                borderRadius: "10px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Đóng
            </button>
          </div>
        </div>
      ) : activeCard?.type === CARD_TYPES.FORMULA_BUILDER ? (
        <FormulaBuilderCard
          card={activeCard}
          isLight={isLight}
          reducedMotion={reducedMotion}
          onPlayAudio={onPlayAudio}
          onSuccess={handleMiniGameSuccess}
          onWrong={handleMiniGameWrong}
          onNext={handleNextCard}
        />
      ) : activeCard?.type === CARD_TYPES.SIGNAL_SPOTTER ? (
        <SignalSpotterCard
          card={activeCard}
          isLight={isLight}
          reducedMotion={reducedMotion}
          onPlayAudio={onPlayAudio}
          onSuccess={handleMiniGameSuccess}
          onWrong={handleMiniGameWrong}
          onNext={handleNextCard}
        />
      ) : isQuestionCard && activeCard?.question ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: T.textMuted }}>
            {activeCard.title || activeCard.question.instruction}
          </div>
          <div
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: T.textHeading,
              lineHeight: 1.5,
              backgroundColor: T.bgElevated,
              border: `1px solid ${T.borderSubtle}`,
              borderRadius: "10px",
              padding: "0.85rem 1rem",
            }}
          >
            {activeCard.question.stem}
          </div>

          {Array.isArray(activeCard.question.tapOptions) && activeCard.question.tapOptions.length >= 2 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(195px, 100%), 1fr))", gap: "0.55rem" }}>
              {activeCard.question.tapOptions.map((opt, oIdx) => {
                const isPicked = selectedValue === opt;
                const isRightOpt = isAnswerMatch(opt, activeCard.question.answers || [activeCard.question.primaryAnswer]);
                let borderCol = T.border;
                let bgCol = T.bgElevated;
                let textCol = T.textHeading;
                if (cardResult?.checked) {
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
                    key={oIdx}
                    type="button"
                    disabled={Boolean(cardResult?.checked)}
                    onClick={() => evaluateAnswer(opt)}
                    className="ds-focusable"
                    style={{
                      minHeight: "46px",
                      padding: "0.55rem 0.85rem",
                      borderRadius: "10px",
                      border: `1.5px solid ${borderCol}`,
                      backgroundColor: bgCol,
                      color: textCol,
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      textAlign: "left",
                      cursor: cardResult?.checked ? "default" : "pointer",
                    }}
                  >
                    <strong style={{ marginRight: "0.4rem" }}>{String.fromCharCode(65 + oIdx)}.</strong>
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                evaluateAnswer();
              }}
              style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
            >
              <input
                type="text"
                disabled={Boolean(cardResult?.checked)}
                value={selectedValue}
                onChange={(e) => setSelectedValue(e.target.value)}
                placeholder="Nhập đáp án nhanh..."
                className="ds-focusable"
                style={{
                  flex: "1 1 220px",
                  minHeight: "44px",
                  padding: "0.5rem 0.85rem",
                  borderRadius: "10px",
                  border: `1.5px solid ${T.border}`,
                  backgroundColor: T.inputBg,
                  color: T.text,
                  fontSize: "0.9rem",
                }}
              />
              {!cardResult?.checked && (
                <button
                  type="submit"
                  className="ds-focusable"
                  style={{
                    minHeight: "44px",
                    padding: "0.5rem 1.15rem",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Kiểm tra
                </button>
              )}
            </form>
          )}

          {cardResult?.checked && (
            <div
              style={{
                backgroundColor: cardResult.isCorrect ? T.successBg : T.dangerBg,
                border: `1px solid ${cardResult.isCorrect ? T.successBorder : T.dangerBorder}`,
                borderRadius: "10px",
                padding: "0.75rem 0.9rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.6rem",
              }}
            >
              <div>
                <div style={{ fontSize: "0.84rem", fontWeight: 800, color: cardResult.isCorrect ? T.success : T.danger }}>
                  {cardResult.isCorrect ? "✓ " : "✕ "}
                  {cardResult.message}
                </div>
                {activeCard.shortFeedback && (
                  <div style={{ fontSize: "0.76rem", color: T.textSecondary, marginTop: "0.2rem" }}>
                    {activeCard.shortFeedback}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleNextCard}
                className="ds-focusable"
                style={{
                  minHeight: "40px",
                  padding: "0.45rem 1.1rem",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: cardResult.isCorrect ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {currentIdx + 1 >= cards.length ? "Nhận +20 XP →" : "Tiếp tục →"}
              </button>
            </div>
          )}
        </div>
      ) : activeCard ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ fontSize: "1.02rem", fontWeight: 800, color: T.textHeading }}>{activeCard.title}</div>
          <div style={{ fontSize: "0.88rem", color: T.text, lineHeight: 1.55 }}>{activeCard.body}</div>
          {activeCard.formula && (
            <div style={{ padding: "0.65rem 0.85rem", borderRadius: "8px", backgroundColor: T.bgElevated, borderLeft: `4px solid ${T.accent}`, fontWeight: 800, fontSize: "0.9rem", color: T.textHeading }}>
              {activeCard.formula}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={handleNextCard}
              className="ds-focusable"
              style={{
                minHeight: "42px",
                padding: "0.5rem 1.25rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.84rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {currentIdx + 1 >= cards.length ? "Nhận +20 XP →" : "Đã hiểu →"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
