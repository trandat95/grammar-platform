import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import KitIcon from "../ui-2026/KitIcon";
import { questSfx } from "../../lib/audio/quest-sfx";
import { buildLessonQuestDeck, CARD_TYPES } from "../../lib/learning/lesson-quest-builder";
import FormulaBuilderCard from "./quest-cards/FormulaBuilderCard";
import SignalSpotterCard from "./quest-cards/SignalSpotterCard";
import ErrorSurgeonCard from "./quest-cards/ErrorSurgeonCard";
import AudioClozeBlitzCard from "./quest-cards/AudioClozeBlitzCard";
import TrackSelectorHeader from "./quest-cards/TrackSelectorHeader";
import SpeedBlitzTimer from "./quest-cards/SpeedBlitzTimer";
import QuestThumbActionBar from "./quest-cards/QuestThumbActionBar";
import ViralMasteryShareButton from "./quest-cards/ViralMasteryShareButton";
import QuestionMistakeStreakBadge from "./QuestionMistakeStreakBadge";
import { recordQuestionAttemptOutcome } from "../../lib/learning/question-mistake-tracker";

const GrammarVisualization = dynamic(
  () => import("../grammar-visualization/GrammarVisualization"),
  { ssr: false }
);

const TRACK_STORAGE_KEY = "gp_preferred_study_track_v1";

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
 * Milestone M11.1 – M11.5: Complete Interactive Grammar Quest Deck
 * - M11.1: Core Dopamine Loop, Combo Meter, Web Audio SFX, Retry Queue
 * - M11.2: Tactile FormulaBuilderCard, SignalSpotterCard & Visual Explore
 * - M11.3: 3-Track Smart Entry, Commuter Adaptive Pre-Check (3/3 Fast-Track) & Mastery Speed Blitz (15s)
 * - M11.4: FTC-Safe Quest Telemetry (quest_track_selected, quest_completed)
 * - M11.5: Mobile Thumb-Zone Sticky Action Bar, Touch Swipe Left, Desktop Keyboard Shortcuts (1-4/Enter/Space) & ARIA Live QA
 */
export default function InteractiveLessonDeck({
  lesson,
  chapter,
  isLight = false,
  isCompleted = false,
  reducedMotion = false,
  hasVipAccess = false,
  onPlayAudio,
  onCompleteLesson,
  onWrongAnswer,
  onCorrectQuestion,
  onSwitchToReference,
  onSwitchToExercises,
  onNextLesson,
  onRequireVip,
  onTrackTelemetry,
}) {
  const T = getThemeTokens(isLight);
  const [track, setTrack] = useState("foundation");
  const [cards, setCards] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [answeredCorrect, setAnsweredCorrect] = useState(0);
  const [speedBonusHits, setSpeedBonusHits] = useState(0);
  const [selectedValue, setSelectedValue] = useState("");
  const [cardResult, setCardResult] = useState(null);
  const [completedQuest, setCompletedQuest] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(() => questSfx.isMuted());
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isZenFocus, setIsZenFocus] = useState(false);

  // M11.3: Commuter Pre-Check & Speed Blitz state
  const [preCheckPassedCount, setPreCheckPassedCount] = useState(0);
  const [preCheckFailedBites, setPreCheckFailedBites] = useState([]);
  const [fastTrackNotice, setFastTrackNotice] = useState("");
  const [blitzExpired, setBlitzExpired] = useState(false);
  const blitzRemainingRef = useRef(15);

  // M11.5: Touch swipe refs
  const touchStartRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const syncMob = () => setIsMobileViewport(window.innerWidth < 768);
    syncMob();
    window.addEventListener("resize", syncMob);
    return () => window.removeEventListener("resize", syncMob);
  }, []);

  // M18.1: Zen Focus Mode body class sync + guaranteed cleanup on unmount
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    document.body.classList.toggle("gp-study-zen-focus", isZenFocus);
    return () => {
      document.body.classList.remove("gp-study-zen-focus");
    };
  }, [isZenFocus]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(TRACK_STORAGE_KEY);
      if (saved && ["foundation", "commuter", "mastery"].includes(saved)) {
        setTrack(saved === "mastery" && !hasVipAccess ? "foundation" : saved);
      }
    } catch {}
  }, [hasVipAccess]);

  const initialDeck = useMemo(
    () => buildLessonQuestDeck({ lesson, chapter, track }),
    [lesson?.id, chapter?.id, track]
  );

  useEffect(() => {
    setCards(initialDeck);
    setCurrentIdx(0);
    setCombo(0);
    setMaxCombo(0);
    setAnsweredTotal(0);
    setAnsweredCorrect(0);
    setSpeedBonusHits(0);
    setSelectedValue("");
    setCardResult(null);
    setCompletedQuest(false);
    setPreCheckPassedCount(0);
    setPreCheckFailedBites([]);
    setFastTrackNotice("");
    setBlitzExpired(false);
    blitzRemainingRef.current = 15;
  }, [initialDeck]);

  const handleSelectTrack = (nextTrack) => {
    if (nextTrack === "mastery" && !hasVipAccess) {
      if (typeof onRequireVip === "function") {
        onRequireVip({
          title: "Mở khóa đường học Săn bẫy Nâng cao (VIP)",
          description:
            "Bỏ qua lý thuyết cơ bản, đi thẳng vào ngoại lệ ngữ pháp, Speed Blitz 15s/câu và câu bẫy điểm 8.5–9+ dành riêng cho thành viên VIP hoặc 100 phút trải nghiệm VIP.",
        });
      }
      return;
    }
    questSfx.playTap();
    setTrack(nextTrack);
    if (typeof onTrackTelemetry === "function") {
      onTrackTelemetry("quest_track_selected", {
        lesson_id: lesson?.id || "unknown",
        track: nextTrack,
      });
    }
    try {
      window.localStorage.setItem(TRACK_STORAGE_KEY, nextTrack);
    } catch {}
  };

  const activeCard = cards[currentIdx] || null;
  const totalCards = Math.max(1, cards.length);
  const progressPct = completedQuest
    ? 100
    : Math.min(100, Math.round((currentIdx / totalCards) * 100));

  const isQuestionCard =
    activeCard &&
    (activeCard.type === CARD_TYPES.HOOK_POLL ||
      activeCard.type === CARD_TYPES.MICRO_PRACTICE ||
      activeCard.type === CARD_TYPES.BOSS_BLITZ);

  const isTactileMiniGame =
    activeCard &&
    (activeCard.type === CARD_TYPES.FORMULA_BUILDER ||
      activeCard.type === CARD_TYPES.SIGNAL_SPOTTER ||
      activeCard.type === (CARD_TYPES.ERROR_SURGEON || "ERROR_SURGEON") ||
      activeCard.type === (CARD_TYPES.AUDIO_CLOZE_BLITZ || "AUDIO_CLOZE_BLITZ"));

  const isVisualCard = activeCard && activeCard.type === CARD_TYPES.VISUAL_EXPLORE;
  const isSummary30s = activeCard && activeCard.type === CARD_TYPES.SUMMARY_30S;

  const canAdvanceNow = Boolean(
    !completedQuest &&
      activeCard &&
      ((!isQuestionCard && !isTactileMiniGame) || (isQuestionCard && cardResult?.checked))
  );

  const activeAudioText =
    activeCard?.exampleEn || activeCard?.sentenceEn || "";

  const mascotSrc =
    completedQuest || combo >= 3
      ? MASCOT_PATHS.celebrate
      : cardResult?.checked && !cardResult.isCorrect
      ? MASCOT_PATHS.encourage
      : MASCOT_PATHS.welcome;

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

  const evaluateAnswer = useCallback(
    (valOverride = null) => {
      if (!activeCard?.question || cardResult?.checked) return;
      const rawVal = valOverride !== null ? valOverride : selectedValue;
      if (!String(rawVal || "").trim()) return;

      const q = activeCard.question;
      const isCorrect = isAnswerMatch(rawVal, q.answers || [q.primaryAnswer]);
      const attemptOutcome =
        activeCard.type !== CARD_TYPES.HOOK_POLL && q?.id
          ? recordQuestionAttemptOutcome({
              questionId: q.id,
              isCorrect,
              selectedChoice: String(rawVal || ""),
            })
          : null;
      setSelectedValue(rawVal);
      setAnsweredTotal((n) => n + 1);

      if (isCorrect) {
        const earnedSpeedBonus = Boolean(
          activeCard.isSpeedBlitz && !blitzExpired && blitzRemainingRef.current > 0
        );
        const comboStep = earnedSpeedBonus ? 2 : 1;
        const nextCombo = combo + comboStep;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setAnsweredCorrect((n) => n + 1);
        if (earnedSpeedBonus) {
          setSpeedBonusHits((s) => s + 1);
        }
        if (activeCard.isPreCheck) {
          setPreCheckPassedCount((c) => c + 1);
        }
        questSfx.playCorrect(nextCombo);
        if (typeof onCorrectQuestion === "function" && activeCard.type !== CARD_TYPES.HOOK_POLL) {
          onCorrectQuestion(q.id);
        }
        setCardResult({
          checked: true,
          isCorrect: true,
          speedBonus: earnedSpeedBonus,
          attemptOutcome,
          message: earnedSpeedBonus
            ? `Phản xạ siêu tốc (${Math.ceil(blitzRemainingRef.current)}s còn lại)! Combo x${nextCombo}!`
            : nextCombo >= 3
            ? `Xuất sắc! Chuỗi Combo x${nextCombo}!`
            : "Chính xác! Tiếp tục phát huy nhé.",
        });
      } else {
        setCombo(0);
        questSfx.playWrong();
        setCardResult({
          checked: true,
          isCorrect: false,
          attemptOutcome,
          message: `Đáp án chuẩn là "${q.primaryAnswer}". Đã đưa câu này về cuối chặng để bạn phục thù!`,
        });
        if (activeCard.isPreCheck && activeCard.remedialBite) {
          setPreCheckFailedBites((prev) => {
            if (prev.some((b) => b.id === activeCard.remedialBite.id)) return prev;
            return [
              ...prev,
              {
                ...activeCard.remedialBite,
                id: `gap_patch_${activeCard.id}`,
                badge: "Vá lỗ hổng Pre-Check",
              },
            ];
          });
        }
        if (typeof onWrongAnswer === "function" && activeCard.type !== CARD_TYPES.HOOK_POLL) {
          onWrongAnswer({
            id: q.id,
            stem: q.stem,
            starter_prompt: q.starter_prompt,
            instruction: q.instruction,
            answers: q.answers,
            explanation: q.explanation,
            pedagogy: q.pedagogy,
            topic_name: q.topic_name,
          });
        }
        if (activeCard.type !== CARD_TYPES.HOOK_POLL && !activeCard.isRetry) {
          setCards((prev) => [
            ...prev,
            {
              ...activeCard,
              id: `retry_${activeCard.id}_${prev.length}`,
              badge: "Phục thù lỗi sai",
              isRetry: true,
              isPreCheck: false,
            },
          ]);
        }
      }
    },
    [activeCard, cardResult, selectedValue, blitzExpired, combo, onCorrectQuestion, onWrongAnswer]
  );

  const handleNextCard = useCallback(() => {
    questSfx.playTap();
    setBlitzExpired(false);
    blitzRemainingRef.current = 15;

    if (
      track === "commuter" &&
      activeCard?.isPreCheck &&
      activeCard.preCheckIndex + 1 === activeCard.preCheckTotal
    ) {
      const totalPre = activeCard.preCheckTotal || 3;
      if (preCheckPassedCount >= totalPre) {
        const summaryIdx = cards.findIndex((c) => c.type === CARD_TYPES.SUMMARY_30S);
        if (summaryIdx >= 0) {
          setFastTrackNotice(
            `⚡ Tuyệt đỉnh ${totalPre}/${totalPre} Pre-Check! Bạn đã nắm vững bài này — nhảy thẳng tới Tóm tắt 30 giây.`
          );
          setCurrentIdx(summaryIdx);
          setSelectedValue("");
          setCardResult(null);
          return;
        }
      } else if (preCheckFailedBites.length > 0) {
        const insertPos = currentIdx + 1;
        const nextCards = [
          ...cards.slice(0, insertPos),
          ...preCheckFailedBites,
          ...cards.slice(insertPos),
        ];
        setCards(nextCards);
        setPreCheckFailedBites([]);
        setCurrentIdx(insertPos);
        setSelectedValue("");
        setCardResult(null);
        return;
      }
    }

    if (currentIdx + 1 >= cards.length) {
      setCompletedQuest(true);
      questSfx.playComplete();
      if (typeof onCompleteLesson === "function" && lesson?.id) {
        onCompleteLesson(lesson.id);
      }
      if (typeof onTrackTelemetry === "function") {
        onTrackTelemetry("quest_completed", {
          lesson_id: lesson?.id || "unknown",
          track,
          accuracy_pct:
            answeredTotal > 0 ? Math.round((answeredCorrect / answeredTotal) * 100) : 100,
          max_combo: Math.max(1, maxCombo),
          speed_bonus_hits: speedBonusHits,
          fast_tracked: Boolean(fastTrackNotice),
        });
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedValue("");
    setCardResult(null);
  }, [
    track,
    activeCard,
    preCheckPassedCount,
    preCheckFailedBites,
    cards,
    currentIdx,
    lesson?.id,
    onCompleteLesson,
    onTrackTelemetry,
    answeredTotal,
    answeredCorrect,
    maxCombo,
    speedBonusHits,
    fastTrackNotice,
  ]);

  // M11.5: Desktop Keyboard Shortcuts (1-4 select option, Enter advance, Space play audio)
  useEffect(() => {
    if (typeof window === "undefined" || completedQuest || !activeCard) return undefined;
    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = String(e.target?.tagName || "").toUpperCase();
      const isTypingField =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        e.target?.isContentEditable;
      if (isTypingField) return;

      // 1-4 or A-D: pick tap option on question cards
      if (
        isQuestionCard &&
        !cardResult?.checked &&
        Array.isArray(activeCard.question?.tapOptions) &&
        activeCard.question.tapOptions.length >= 2
      ) {
        const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const optIdx = keyMap[String(e.key || "").toLowerCase()];
        if (optIdx !== undefined && activeCard.question.tapOptions[optIdx]) {
          e.preventDefault();
          evaluateAnswer(activeCard.question.tapOptions[optIdx]);
          return;
        }
      }

      // Enter: advance to next card when ready
      if (e.key === "Enter" && canAdvanceNow) {
        e.preventDefault();
        handleNextCard();
        return;
      }

      // Space: replay example audio if available
      if (e.code === "Space" && activeAudioText && typeof onPlayAudio === "function") {
        e.preventDefault();
        onPlayAudio(activeAudioText);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    completedQuest,
    activeCard,
    isQuestionCard,
    cardResult?.checked,
    canAdvanceNow,
    activeAudioText,
    onPlayAudio,
    evaluateAnswer,
    handleNextCard,
  ]);

  // M11.5: Touch swipe left to advance card when ready
  const handleTouchStart = (e) => {
    const t = e.changedTouches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || !canAdvanceNow) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (dx < -55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      handleNextCard();
    }
  };

  const handleRestartQuest = () => {
    questSfx.playTap();
    setCards(initialDeck);
    setCurrentIdx(0);
    setCombo(0);
    setMaxCombo(0);
    setAnsweredTotal(0);
    setAnsweredCorrect(0);
    setSpeedBonusHits(0);
    setSelectedValue("");
    setCardResult(null);
    setCompletedQuest(false);
    setPreCheckPassedCount(0);
    setPreCheckFailedBites([]);
    setFastTrackNotice("");
    setBlitzExpired(false);
    blitzRemainingRef.current = 15;
  };

  if (!lesson) return null;

  const badgeIconName =
    activeCard?.type === CARD_TYPES.TRAP_ALERT
      ? "warning"
      : activeCard?.type === CARD_TYPES.BOSS_BLITZ
      ? "trophy"
      : activeCard?.type === CARD_TYPES.SUMMARY_30S ||
        activeCard?.type === CARD_TYPES.FORMULA_BUILDER ||
        activeCard?.type === CARD_TYPES.SIGNAL_SPOTTER
      ? "bolt"
      : isQuestionCard
      ? "target"
      : "bulb";

  const stickyPrimaryLabel = isSummary30s
    ? "Chốt hoàn thành & Nhận +25 XP →"
    : currentIdx + 1 >= cards.length
    ? "Mở rương hoàn thành →"
    : isQuestionCard
    ? "Thẻ tiếp theo →"
    : isVisualCard
    ? "Đã hiểu sơ đồ — Tiếp tục →"
    : "Đã hiểu — Tiếp tục →";

  const stickyPrimaryTone =
    isSummary30s || (isQuestionCard && cardResult?.isCorrect) ? "success" : "primary";

  return (
    <div
      className="gp-study-deck-shell gp-study-sticky-safe"
      style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
    >
      {/* 1. M11.3: Dedicated 3-Track Smart Entry Selector Header */}
      <TrackSelectorHeader
        track={track}
        onSelectTrack={handleSelectTrack}
        hasVipAccess={hasVipAccess}
        isLight={isLight}
        reducedMotion={reducedMotion}
      />

      {/* 2. Top Progress + Combo Meter + Sound Toggle */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: "12px",
          padding: "0.85rem 1.05rem",
          boxShadow: T.shadow,
          display: "flex",
          flexDirection: "column",
          gap: "0.55rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <img
              src={mascotSrc}
              alt="Cú Tri Thức đồng hành"
              width={36}
              height={36}
              style={{ width: 36, height: 36, objectFit: "contain", flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: "0.8rem", fontWeight: 800, color: T.textHeading }}>
                {completedQuest
                  ? "Hoàn thành phiên học tương tác!"
                  : `Thẻ ${Math.min(currentIdx + 1, totalCards)} / ${totalCards} • ${activeCard?.badge || "Học tương tác"}`}
              </div>
              <div style={{ fontSize: "0.72rem", color: T.textMuted }}>
                {isCompleted ? "✓ Bài học đã lưu hoàn thành" : "Hoàn tất bộ thẻ để tự động nhận +25 XP"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            {combo >= 2 && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  padding: "0.22rem 0.6rem",
                  borderRadius: "999px",
                  backgroundColor: T.warningBg,
                  border: `1px solid ${T.warningBorder}`,
                  color: T.warning,
                  fontSize: "0.76rem",
                  fontWeight: 800,
                }}
              >
                <KitIcon name="flame" size={13} />
                <span>Combo x{combo}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsZenFocus((prev) => !prev)}
              aria-pressed={isZenFocus}
              title={isZenFocus ? "Thoát chế độ Tập trung (Zen Focus)" : "Bật chế độ Tập trung (Zen Focus)"}
              className="ds-focusable"
              style={{
                minHeight: "36px",
                padding: "0.25rem 0.65rem",
                borderRadius: "8px",
                border: `1px solid ${isZenFocus ? T.accent : T.border}`,
                backgroundColor: isZenFocus ? T.accentBg : T.bgElevated,
                color: isZenFocus ? T.accent : T.textSecondary,
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <KitIcon name="target" size={13} />
              <span>{isZenFocus ? "Thoát tập trung" : "Tập trung"}</span>
            </button>
            <button
              type="button"
              onClick={() => setSfxMuted(questSfx.toggleMute())}
              title={sfxMuted ? "Bật âm thanh phản hồi" : "Tắt âm thanh phản hồi"}
              aria-label={sfxMuted ? "Bật âm thanh phản hồi" : "Tắt âm thanh phản hồi"}
              className="ds-focusable"
              style={{
                minHeight: "36px",
                padding: "0.25rem 0.65rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: sfxMuted ? T.textMuted : T.accent,
                fontSize: "0.72rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <KitIcon name="tool-audio" size={13} />
              <span>{sfxMuted ? "Tắt SFX" : "SFX Bật"}</span>
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tiến độ bài học tương tác"
          style={{
            width: "100%",
            height: "8px",
            borderRadius: "999px",
            backgroundColor: T.bgElevated,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(6, progressPct)}%`,
              height: "100%",
              borderRadius: "999px",
              backgroundColor: completedQuest ? T.success : combo >= 3 ? T.warning : T.accent,
              transition: reducedMotion ? "none" : "width 240ms ease",
            }}
          />
        </div>
      </div>

      {/* Commuter 3/3 Fast-Track Celebration Strip */}
      {fastTrackNotice && !completedQuest && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: T.successBg,
            border: `1px solid ${T.successBorder}`,
            borderRadius: "10px",
            padding: "0.7rem 0.95rem",
            fontSize: "0.82rem",
            fontWeight: 800,
            color: T.success,
          }}
        >
          {fastTrackNotice}
        </div>
      )}

      {/* 3. Main Interactive Card Stage OR Completion Chest */}
      {completedQuest ? (
        <div
          role="region"
          aria-live="polite"
          style={{
            backgroundColor: T.card,
            border: `1.5px solid ${T.successBorder}`,
            borderRadius: "16px",
            padding: "1.75rem 1.35rem",
            textAlign: "center",
            boxShadow: T.shadowElevated,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.85rem",
          }}
        >
          <img
            src={MASCOT_PATHS.celebrate}
            alt="Chúc mừng hoàn thành bài học"
            width={88}
            height={88}
            style={{ width: 88, height: 88, objectFit: "contain" }}
          />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.25rem 0.75rem",
              borderRadius: "999px",
              backgroundColor: T.successBg,
              border: `1px solid ${T.successBorder}`,
              color: T.success,
              fontSize: "0.78rem",
              fontWeight: 800,
            }}
          >
            <KitIcon name="trophy" size={14} />
            <span>HOÀN THÀNH BÀI HỌC • +25 XP</span>
          </span>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: T.textHeading }}>
            Bạn đã làm chủ "{lesson.title_vi}"!
          </h2>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              flexWrap: "wrap",
              justifyContent: "center",
              fontSize: "0.82rem",
              color: T.textSecondary,
            }}
          >
            <span style={{ padding: "0.35rem 0.75rem", borderRadius: "8px", backgroundColor: T.bgElevated, border: `1px solid ${T.borderSubtle}` }}>
              Độ chính xác:{" "}
              <strong style={{ color: T.success }}>
                {answeredTotal > 0 ? Math.round((answeredCorrect / answeredTotal) * 100) : 100}%
              </strong>
            </span>
            <span style={{ padding: "0.35rem 0.75rem", borderRadius: "8px", backgroundColor: T.bgElevated, border: `1px solid ${T.borderSubtle}` }}>
              Combo cao nhất: <strong style={{ color: T.warning }}>x{Math.max(1, maxCombo)}</strong>
            </span>
            {speedBonusHits > 0 && (
              <span style={{ padding: "0.35rem 0.75rem", borderRadius: "8px", backgroundColor: T.warningBg, border: `1px solid ${T.warningBorder}`, color: T.warning, fontWeight: 700 }}>
                ⚡ Speed Blitz: {speedBonusHits} câu siêu tốc
              </span>
            )}
          </div>

          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.4rem" }}>
            {typeof onNextLesson === "function" && (
              <button
                type="button"
                onClick={onNextLesson}
                className="ds-focusable"
                style={{
                  minHeight: "44px",
                  padding: "0.6rem 1.3rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.88rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Học bài tiếp theo →
              </button>
            )}
            {typeof onSwitchToExercises === "function" && (
              <button
                type="button"
                onClick={onSwitchToExercises}
                className="ds-focusable"
                style={{
                  minHeight: "44px",
                  padding: "0.6rem 1.15rem",
                  borderRadius: "10px",
                  border: `1px solid ${T.accentBorder}`,
                  backgroundColor: T.accentBg,
                  color: T.accent,
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Làm trọn bộ Bài tập
              </button>
            )}
            <ViralMasteryShareButton
              lessonTitle={lesson.title_vi}
              accuracyPct={answeredTotal > 0 ? Math.round((answeredCorrect / answeredTotal) * 100) : 100}
              maxCombo={Math.max(1, maxCombo)}
              trackLabel={track === "commuter" ? "Ôn nhanh 3 phút" : track === "mastery" ? "Săn bẫy Nâng cao" : "Học từ gốc"}
              isLight={isLight}
            />
            <a
              href="/?view=game&game=pvp_buzzer"
              rel="nofollow"
              className="ds-focusable gp-study-keycap"
              style={{
                minHeight: "44px",
                padding: "0.6rem 1.1rem",
                borderRadius: "10px",
                border: `1.5px solid ${T.accentBorder}`,
                backgroundColor: T.accentBg,
                color: T.accent,
                fontSize: "0.82rem",
                fontWeight: 800,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              ⚔️ Vào Đấu Trường áp dụng ngay →
            </a>
            <button
              type="button"
              onClick={handleRestartQuest}
              className="ds-focusable"
              style={{
                minHeight: "44px",
                padding: "0.6rem 1rem",
                borderRadius: "10px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Ôn lại bộ thẻ
            </button>
          </div>
        </div>
      ) : activeCard ? (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{
            backgroundColor: T.card,
            border: `1px solid ${
              activeCard.type === CARD_TYPES.TRAP_ALERT
                ? T.warningBorder
                : activeCard.type === CARD_TYPES.SUMMARY_30S
                ? T.successBorder
                : activeCard.type === CARD_TYPES.BOSS_BLITZ
                ? T.accentBorder
                : T.cardBorder
            }`,
            borderRadius: "16px",
            padding: isMobileViewport ? "1.1rem 1rem" : "1.35rem 1.45rem",
            boxShadow: T.shadow,
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          {/* Card Pill Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.22rem 0.65rem",
                borderRadius: "999px",
                fontSize: "0.72rem",
                fontWeight: 800,
                backgroundColor:
                  activeCard.type === CARD_TYPES.TRAP_ALERT
                    ? T.warningBg
                    : activeCard.type === CARD_TYPES.BOSS_BLITZ || activeCard.type === CARD_TYPES.SUMMARY_30S
                    ? T.successBg
                    : T.accentBg,
                color:
                  activeCard.type === CARD_TYPES.TRAP_ALERT
                    ? T.warning
                    : activeCard.type === CARD_TYPES.BOSS_BLITZ || activeCard.type === CARD_TYPES.SUMMARY_30S
                    ? T.success
                    : T.accent,
                border: `1px solid ${
                  activeCard.type === CARD_TYPES.TRAP_ALERT
                    ? T.warningBorder
                    : activeCard.type === CARD_TYPES.BOSS_BLITZ || activeCard.type === CARD_TYPES.SUMMARY_30S
                    ? T.successBorder
                    : T.accentBorder
                }`,
              }}
            >
              <KitIcon name={badgeIconName} size={13} />
              <span>{activeCard.badge}</span>
            </span>

            {typeof onSwitchToReference === "function" && (
              <button
                type="button"
                onClick={onSwitchToReference}
                style={{
                  background: "none",
                  border: "none",
                  color: T.textMuted,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                  minHeight: "32px",
                }}
              >
                Xem lý thuyết đầy đủ
              </button>
            )}
          </div>

          {/* CARD BODY: M11.3 SUMMARY 30S */}
          {isSummary30s && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: T.textHeading }}>
                {activeCard.title}
              </h2>
              {activeCard.concept && (
                <p style={{ margin: 0, fontSize: "0.9rem", color: T.text, lineHeight: 1.55 }}>
                  {activeCard.concept}
                </p>
              )}
              {Array.isArray(activeCard.formulas) && activeCard.formulas.length > 0 && (
                <div
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.accentBorder}`,
                    borderRadius: "10px",
                    padding: "0.8rem 1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.35rem",
                  }}
                >
                  <div style={{ fontSize: "0.72rem", fontWeight: 800, color: T.accent, textTransform: "uppercase" }}>
                    Công thức cốt lõi
                  </div>
                  {activeCard.formulas.map((f, fIdx) => (
                    <div key={fIdx} style={{ fontSize: "0.88rem", fontWeight: 700, color: T.textHeading }}>
                      • {f}
                    </div>
                  ))}
                </div>
              )}
              {Array.isArray(activeCard.signals) && activeCard.signals.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>Dấu hiệu vàng:</span>
                  {activeCard.signals.map((sig, sIdx) => (
                    <span
                      key={sIdx}
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        padding: "0.18rem 0.55rem",
                        borderRadius: "6px",
                        backgroundColor: T.accentBg,
                        border: `1px solid ${T.accentBorder}`,
                        color: T.accent,
                      }}
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              )}
              {activeCard.examTip && (
                <div
                  style={{
                    backgroundColor: T.warningBg,
                    border: `1px solid ${T.warningBorder}`,
                    borderRadius: "10px",
                    padding: "0.7rem 0.9rem",
                    fontSize: "0.82rem",
                    color: T.warning,
                    lineHeight: 1.5,
                  }}
                >
                  <strong>Lưu ý tránh bẫy:</strong> {activeCard.examTip}
                </div>
              )}
              {!isMobileViewport && (
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="ds-focusable"
                    style={{
                      minHeight: "44px",
                      padding: "0.6rem 1.45rem",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: "var(--ds-btn-success)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Chốt hoàn thành & Nhận +25 XP →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CARD BODY: M11.2 FORMULA BUILDER */}
          {activeCard.type === CARD_TYPES.FORMULA_BUILDER && (
            <FormulaBuilderCard
              card={activeCard}
              isLight={isLight}
              reducedMotion={reducedMotion}
              onPlayAudio={onPlayAudio}
              onSuccess={handleMiniGameSuccess}
              onWrong={handleMiniGameWrong}
              onNext={handleNextCard}
            />
          )}

          {/* CARD BODY: M14.1 ERROR SURGEON */}
          {activeCard.type === (CARD_TYPES.ERROR_SURGEON || 'ERROR_SURGEON') && (
            <ErrorSurgeonCard
              card={activeCard}
              isLight={isLight}
              reducedMotion={reducedMotion}
              onSuccess={handleMiniGameSuccess}
              onWrong={handleMiniGameWrong}
              onNext={handleNextCard}
            />
          )}

          {/* CARD BODY: M14.2 AUDIO CLOZE BLITZ */}
          {activeCard.type === (CARD_TYPES.AUDIO_CLOZE_BLITZ || 'AUDIO_CLOZE_BLITZ') && (
            <AudioClozeBlitzCard
              card={activeCard}
              isLight={isLight}
              reducedMotion={reducedMotion}
              onPlayAudio={onPlayAudio}
              onSuccess={handleMiniGameSuccess}
              onWrong={handleMiniGameWrong}
              onNext={handleNextCard}
            />
          )}

          {/* CARD BODY: M11.2 SIGNAL SPOTTER */}
          {activeCard.type === CARD_TYPES.SIGNAL_SPOTTER && (
            <SignalSpotterCard
              card={activeCard}
              isLight={isLight}
              reducedMotion={reducedMotion}
              onPlayAudio={onPlayAudio}
              onSuccess={handleMiniGameSuccess}
              onWrong={handleMiniGameWrong}
              onNext={handleNextCard}
            />
          )}

          {/* CARD BODY: M11.2 VISUAL EXPLORE */}
          {isVisualCard && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: T.textHeading }}>
                  {activeCard.title}
                </h2>
                {activeCard.subtitle && (
                  <p style={{ margin: "0.2rem 0 0", fontSize: "0.82rem", color: T.textMuted }}>
                    {activeCard.subtitle}
                  </p>
                )}
              </div>
              <GrammarVisualization lesson={lesson} chapter={chapter} isLight={isLight} />
              {!isMobileViewport && (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="ds-focusable"
                    style={{
                      minHeight: "44px",
                      padding: "0.6rem 1.4rem",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: "var(--ds-btn-primary)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Đã hiểu sơ đồ — Tiếp tục →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CARD BODY: CONCEPT BITE OR TRAP ALERT */}
          {!isQuestionCard && !isTactileMiniGame && !isVisualCard && !isSummary30s && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: T.textHeading, lineHeight: 1.35 }}>
                {activeCard.title}
              </h2>
              <p style={{ margin: 0, fontSize: "0.94rem", color: T.text, lineHeight: 1.6 }}>
                {activeCard.body}
              </p>

              {Array.isArray(activeCard.exceptions) && activeCard.exceptions.length > 0 && (
                <div
                  style={{
                    backgroundColor: T.warningBg,
                    border: `1px solid ${T.warningBorder}`,
                    borderRadius: "10px",
                    padding: "0.75rem 0.95rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.35rem",
                  }}
                >
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: T.warning, textTransform: "uppercase" }}>
                    Ngoại lệ & Bẫy dễ mất điểm:
                  </div>
                  {activeCard.exceptions.map((exItem, eIdx) => (
                    <div key={eIdx} style={{ fontSize: "0.82rem", color: T.text, lineHeight: 1.5 }}>
                      • {exItem}
                    </div>
                  ))}
                </div>
              )}

              {activeCard.formula && (
                <div
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.accentBorder}`,
                    borderLeft: `4px solid ${T.accent}`,
                    borderRadius: "10px",
                    padding: "0.75rem 1rem",
                    fontSize: "0.96rem",
                    fontWeight: 800,
                    color: T.textHeading,
                  }}
                >
                  {activeCard.formula}
                </div>
              )}

              {Array.isArray(activeCard.signals) && activeCard.signals.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>Dấu hiệu vàng:</span>
                  {activeCard.signals.map((sig, sIdx) => (
                    <span
                      key={sIdx}
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        padding: "0.18rem 0.55rem",
                        borderRadius: "6px",
                        backgroundColor: T.accentBg,
                        border: `1px solid ${T.accentBorder}`,
                        color: T.accent,
                      }}
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              )}

              {activeCard.exampleEn && (
                <div
                  style={{
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.borderSubtle}`,
                    borderRadius: "10px",
                    padding: "0.8rem 0.95rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.92rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.45 }}>
                      “{activeCard.exampleEn}”
                    </div>
                    {activeCard.exampleVi && (
                      <div style={{ fontSize: "0.8rem", color: T.success, marginTop: "0.2rem" }}>
                        {activeCard.exampleVi}
                      </div>
                    )}
                  </div>
                  {typeof onPlayAudio === "function" && !isMobileViewport && (
                    <button
                      type="button"
                      onClick={() => onPlayAudio(activeCard.exampleEn)}
                      className="ds-focusable"
                      style={{
                        minHeight: "36px",
                        padding: "0.35rem 0.7rem",
                        borderRadius: "8px",
                        border: `1px solid ${T.accentBorder}`,
                        backgroundColor: T.card,
                        color: T.accent,
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        flexShrink: 0,
                      }}
                    >
                      <KitIcon name="tool-audio" size={14} />
                      <span>Nghe</span>
                    </button>
                  )}
                </div>
              )}

              {!isMobileViewport && (
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.35rem" }}>
                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="ds-focusable"
                    style={{
                      minHeight: "44px",
                      padding: "0.6rem 1.4rem",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: "var(--ds-btn-primary)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Đã hiểu — Tiếp tục →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CARD BODY: INTERACTIVE QUESTION (HOOK / MICRO PRACTICE / PRE-CHECK / SPEED BLITZ BOSS) */}
          {isQuestionCard && activeCard.question && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {activeCard.isSpeedBlitz && (
                <SpeedBlitzTimer
                  cardId={activeCard.id}
                  durationSec={activeCard.timeLimitSec || 15}
                  paused={Boolean(cardResult?.checked)}
                  isLight={isLight}
                  reducedMotion={reducedMotion}
                  onTickRemaining={(rem) => {
                    blitzRemainingRef.current = rem;
                  }}
                  onTimeout={() => {
                    setBlitzExpired(true);
                    blitzRemainingRef.current = 0;
                  }}
                />
              )}

              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: T.textMuted }}>
                {activeCard.title || activeCard.question.instruction}
              </div>

              <div
                style={{
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  color: T.textHeading,
                  lineHeight: 1.55,
                  backgroundColor: T.bgElevated,
                  border: `1px solid ${T.borderSubtle}`,
                  borderRadius: "12px",
                  padding: "0.95rem 1.1rem",
                }}
              >
                {activeCard.question.stem}
              </div>

              {activeCard.question.starter_prompt && (
                <div style={{ fontSize: "0.82rem", color: T.warning, fontWeight: 700 }}>
                  Bắt đầu với: “{activeCard.question.starter_prompt}...”
                </div>
              )}

              {Array.isArray(activeCard.question.tapOptions) && activeCard.question.tapOptions.length >= 2 ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(210px, 100%), 1fr))",
                    gap: "0.6rem",
                  }}
                >
                  {activeCard.question.tapOptions.map((opt, oIdx) => {
                    const isPicked = selectedValue === opt;
                    const isRightOpt = isAnswerMatch(
                      opt,
                      activeCard.question.answers || [activeCard.question.primaryAnswer]
                    );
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
                    } else if (isPicked) {
                      borderCol = T.accent;
                      bgCol = T.accentBg;
                      textCol = T.accent;
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={Boolean(cardResult?.checked)}
                        onClick={() => evaluateAnswer(opt)}
                        className="ds-focusable"
                        style={{
                          minHeight: "48px",
                          padding: "0.65rem 0.95rem",
                          borderRadius: "10px",
                          border: `1.5px solid ${borderCol}`,
                          backgroundColor: bgCol,
                          color: textCol,
                          fontSize: "0.9rem",
                          fontWeight: 700,
                          textAlign: "left",
                          cursor: cardResult?.checked ? "default" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.55rem",
                          transition: reducedMotion ? "none" : "all 0.14s ease",
                        }}
                      >
                        <span
                          style={{
                            width: "24px",
                            height: "24px",
                            borderRadius: "6px",
                            backgroundColor: T.card,
                            border: `1px solid ${borderCol}`,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span style={{ flex: 1 }}>{opt}</span>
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
                  style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}
                >
                  <input
                    type="text"
                    disabled={Boolean(cardResult?.checked)}
                    value={selectedValue}
                    onChange={(e) => setSelectedValue(e.target.value)}
                    placeholder={
                      activeCard.question.starter_prompt
                        ? `Tiếp tục: ${activeCard.question.starter_prompt}...`
                        : "Nhập câu trả lời của bạn..."
                    }
                    className="ds-focusable"
                    style={{
                      flex: "1 1 240px",
                      minHeight: "46px",
                      padding: "0.6rem 0.9rem",
                      borderRadius: "10px",
                      border: `1.5px solid ${T.border}`,
                      backgroundColor: T.inputBg,
                      color: T.text,
                      fontSize: "0.92rem",
                    }}
                  />
                  {!cardResult?.checked && (
                    <button
                      type="submit"
                      className="ds-focusable"
                      style={{
                        minHeight: "46px",
                        padding: "0.6rem 1.25rem",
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

              {cardResult?.checked && (
                <div
                  role="status"
                  aria-live="polite"
                  style={{
                    backgroundColor: cardResult.isCorrect ? T.successBg : T.dangerBg,
                    border: `1px solid ${cardResult.isCorrect ? T.successBorder : T.dangerBorder}`,
                    borderRadius: "12px",
                    padding: "0.85rem 1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "0.45rem",
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      color: cardResult.isCorrect ? T.success : T.danger,
                    }}
                  >
                    <span>
                      {cardResult.isCorrect ? "✓ " : "✕ "}
                      {cardResult.message}
                    </span>
                    <QuestionMistakeStreakBadge
                      outcome={cardResult.attemptOutcome}
                      isCorrect={cardResult.isCorrect}
                    />
                  </div>
                  {activeCard.shortFeedback && (
                    <div style={{ fontSize: "0.8rem", color: T.textSecondary, lineHeight: 1.5 }}>
                      {activeCard.shortFeedback}
                    </div>
                  )}
                  {!isMobileViewport && (
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.25rem" }}>
                      <button
                        type="button"
                        onClick={handleNextCard}
                        className="ds-focusable"
                        style={{
                          minHeight: "42px",
                          padding: "0.55rem 1.3rem",
                          borderRadius: "10px",
                          border: "none",
                          backgroundColor: cardResult.isCorrect ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
                          color: "var(--ds-text-on-accent)",
                          fontSize: "0.86rem",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        {currentIdx + 1 >= cards.length ? "Mở rương hoàn thành →" : "Thẻ tiếp theo →"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* 4. M11.5: Sticky Mobile Thumb-Zone Action Bar / Desktop Keyboard Shortcut Hint */}
      {!completedQuest && activeCard && (
        <QuestThumbActionBar
          isMobile={isMobileViewport}
          isLight={isLight}
          canAdvance={canAdvanceNow}
          primaryLabel={stickyPrimaryLabel}
          primaryTone={stickyPrimaryTone}
          onPrimaryAction={handleNextCard}
          audioText={activeAudioText}
          onPlayAudio={onPlayAudio}
          hideAudioButton={
            activeCard?.type === CARD_TYPES.SIGNAL_SPOTTER ||
            activeCard?.type === CARD_TYPES.AUDIO_CLOZE_BLITZ
          }
          showOptionHints={Boolean(
            isQuestionCard &&
              !cardResult?.checked &&
              Array.isArray(activeCard.question?.tapOptions) &&
              activeCard.question.tapOptions.length >= 2
          )}
        />
      )}
    </div>
  );
}
