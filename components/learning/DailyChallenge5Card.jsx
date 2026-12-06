import React, { useState, useEffect, useRef } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";
import { resolveToeicToGrammarQuest } from "../../lib/toeic/toeic-grammar-bridge";

function getTodayVnKey() {
  const vnMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

function formatDateVi(isoDate) {
  const [y, m, d] = String(isoDate || "").split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

/**
 * Phase 20 — Milestone M20.1: Daily 5-Question Global Challenge (Wordle-Style Share Grid)
 * - Same 5 curated questions worldwide each day (3 Core Grammar + 2 New TOEIC 2027)
 * - Live timer, 3D Keycap buttons, floating +30 XP reward & Streak retention
 * - 1-tap Shareable Result Grid (`🟩🟩🟥🟩🟩 4/5 · ⏱ 38s`)
 */
export default function DailyChallenge5Card({
  isLight = false,
  onAwardXp,
  onRecordMistake,
}) {
  const T = getThemeTokens(isLight);
  const todayKey = getTodayVnKey();
  const storageKey = `gp_daily_challenge_5_v1_${todayKey}`;

  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [dateKey, setDateKey] = useState(todayKey);
  const [challengeNumber, setChallengeNumber] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const [pickedKey, setPickedKey] = useState("");
  const [results, setResults] = useState([]); // Array<boolean>
  const [elapsedSec, setElapsedSec] = useState(0);
  const [savedSummary, setSavedSummary] = useState(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const timerRef = useRef(null);

  // Restore completed daily summary if learner already played today
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.results)) {
          setSavedSummary(parsed);
          if (parsed.challengeNumber) setChallengeNumber(parsed.challengeNumber);
        }
      }
    } catch {}
  }, [storageKey]);

  // Live stopwatch while actively answering
  const isFinished = started && questions.length > 0 && results.length >= questions.length && !pickedKey;
  useEffect(() => {
    if (!started || isFinished) {
      if (timerRef.current) clearInterval(timerRef.current);
      return undefined;
    }
    timerRef.current = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, isFinished]);

  const handleStart = async () => {
    questSfx.playTap();
    setLoading(true);
    try {
      const resp = await fetch("/api/toeic/practice/daily-challenge");
      const data = await resp.json();
      if (data?.success && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setDateKey(data.dateKey || todayKey);
        setChallengeNumber(data.challengeNumber || 1);
        setCurIdx(0);
        setPickedKey("");
        setResults([]);
        setElapsedSec(0);
        setStarted(true);
      }
    } catch {
      // silent fallback
    } finally {
      setLoading(false);
    }
  };

  const curQ = questions[curIdx] || null;

  const handleSelectOption = (optKey) => {
    if (!curQ || pickedKey) return;
    setPickedKey(optKey);
    const isCorrect = optKey === curQ.correctAnswer;
    if (isCorrect) {
      questSfx.playCorrect(results.filter(Boolean).length + 1);
    } else {
      questSfx.playWrong();
      if (typeof onRecordMistake === "function") {
        onRecordMistake({
          id: curQ.id,
          stem: curQ.stem,
          answers: [curQ.options?.[curQ.correctAnswer] || curQ.correctAnswer],
          explanation: curQ.explanationVi,
          topic_name: curQ.topicNameVi,
        });
      }
    }
    setResults((prev) => [...prev, isCorrect]);
  };

  const handleNext = () => {
    questSfx.playTap();
    if (curIdx + 1 >= questions.length) {
      const correctCount = results.filter(Boolean).length;
      const summary = {
        dateKey,
        challengeNumber,
        results,
        correctCount,
        total: questions.length,
        elapsedSec,
        completedAt: Date.now(),
      };
      const alreadyClaimedToday = Boolean(savedSummary);
      setSavedSummary(summary);
      setPickedKey("");
      questSfx.playComplete();
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(summary));
      } catch {}
      if (!alreadyClaimedToday && typeof onAwardXp === "function") {
        onAwardXp(30);
      }
      return;
    }
    setCurIdx((i) => i + 1);
    setPickedKey("");
  };

  const buildShareText = (sum) => {
    const grid = (sum.results || []).map((ok) => (ok ? "🟩" : "🟥")).join("");
    return [
      `🏆 GrammarPro Daily 5 #${sum.challengeNumber || 1} (${formatDateVi(sum.dateKey || todayKey)})`,
      `${grid} ${sum.correctCount}/${sum.total} · ⏱ ${sum.elapsedSec}s`,
      `Thử sức chung đề hôm nay: https://grammarpro.io.vn/?view=quiz`,
    ].join("\n");
  };

  const handleCopyShare = (sum) => {
    questSfx.playTap();
    const text = buildShareText(sum);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  // --- VIEW A: SUMMARY / ALREADY COMPLETED TODAY ---
  if ((savedSummary && !started) || isFinished) {
    const sum = isFinished
      ? {
          dateKey,
          challengeNumber,
          results,
          correctCount: results.filter(Boolean).length,
          total: questions.length,
          elapsedSec,
        }
      : savedSummary;
    const grid = (sum.results || []).map((ok) => (ok ? "🟩" : "🟥")).join(" ");

    return (
      <div
        style={{
          backgroundColor: T.card,
          border: `1.5px solid ${T.successBorder}`,
          borderRadius: "18px",
          padding: "1.25rem 1.4rem",
          boxShadow: T.shadowSm,
          display: "flex",
          flexDirection: "column",
          gap: "0.85rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.6rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <img src={MASCOT_PATHS.celebrate} alt="Daily Challenge" width={48} height={48} style={{ width: 48, height: 48, objectFit: "contain" }} />
            <div>
              <span style={{ fontSize: "0.7rem", fontWeight: 900, color: T.success, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                ✓ ĐÃ CHINH PHỤC DAILY 5 #{sum.challengeNumber || 1} ({formatDateVi(sum.dateKey || todayKey)})
              </span>
              <div style={{ fontSize: "1.06rem", fontWeight: 900, color: T.textHeading, marginTop: "0.1rem" }}>
                Kết quả hôm nay: {sum.correctCount}/{sum.total} câu · ⏱ {sum.elapsedSec}s (+30 XP)
              </div>
            </div>
          </div>

          <div style={{ fontSize: "1.35rem", letterSpacing: "0.18rem", padding: "0.35rem 0.75rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }}>
            {grid}
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => handleCopyShare(sum)}
            className="ds-focusable gp-study-keycap"
            style={{
              minHeight: "42px",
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
            {copiedShare ? "✓ Đã copy lưới kết quả!" : "📋 Copy lưới khoe bạn bè"}
          </button>

          <button
            type="button"
            onClick={handleStart}
            disabled={loading}
            className="ds-focusable"
            style={{
              minHeight: "42px",
              padding: "0.5rem 0.95rem",
              borderRadius: "10px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bgElevated,
              color: T.textSecondary,
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {loading ? "Đang tải..." : "Làm lại để xem giải thích ↻"}
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW B: INVITE BANNER (NOT STARTED YET) ---
  if (!started) {
    return (
      <div
        className="pg-glass-panel"
        style={{
          border: `1.5px solid ${T.accentBorder}`,
          borderRadius: "18px",
          padding: "1.15rem 1.35rem",
          boxShadow: T.shadowSm,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.9rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flex: "1 1 280px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #2563eb 0%, #10b981 100%)",
              color: "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.35rem",
              fontWeight: 900,
              flexShrink: 0,
              boxShadow: "0 6px 16px rgba(37, 99, 235, 0.25)",
            }}
          >
            5
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.2rem" }}>
              <span style={{ fontSize: "0.7rem", fontWeight: 900, padding: "0.14rem 0.52rem", borderRadius: "999px", backgroundColor: T.accentBg, color: T.accent, border: `1px solid ${T.accentBorder}` }}>
                DAILY CHALLENGE · {formatDateVi(todayKey)}
              </span>
              <span style={{ fontSize: "0.72rem", fontWeight: 800, color: T.success }}>
                +30 XP &amp; Giữ Streak
              </span>
            </div>
            <div style={{ fontSize: "1.02rem", fontWeight: 900, color: T.textHeading }}>
              Thử Thách 5 Câu Hằng Ngày (Cùng Đề Toàn Hệ Thống)
            </div>
            <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.15rem" }}>
              3 câu Ngữ pháp trọng tâm + 2 câu New TOEIC 2027. Hoàn thành nhận lưới chia sẻ 🟩🟩🟩🟩🟩.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          disabled={loading}
          className="ds-focusable gp-study-keycap"
          style={{
            minHeight: "44px",
            padding: "0.58rem 1.3rem",
            borderRadius: "11px",
            border: "none",
            backgroundColor: "var(--ds-btn-primary)",
            color: "var(--ds-text-on-accent)",
            fontSize: "0.86rem",
            fontWeight: 800,
            cursor: loading ? "wait" : "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {loading ? "Đang mở đề hôm nay..." : "⚡ Chinh phục 5 câu ngay →"}
        </button>
      </div>
    );
  }

  // --- VIEW C: ACTIVE 5-QUESTION RUNNER ---
  const isPickedCorrect = pickedKey && curQ && pickedKey === curQ.correctAnswer;
  const bridgeInfo = curQ?.topicId ? resolveToeicToGrammarQuest({ topicId: curQ.topicId }) : null;

  return (
    <div
      style={{
        backgroundColor: T.card,
        border: `1.5px solid ${T.accentBorder}`,
        borderRadius: "18px",
        padding: "1.25rem 1.4rem",
        boxShadow: T.shadow,
        display: "flex",
        flexDirection: "column",
        gap: "0.95rem",
      }}
    >
      {/* Top Runner HUD */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: 900, padding: "0.2rem 0.6rem", borderRadius: "999px", backgroundColor: T.accentBg, color: T.accent }}>
            DAILY 5 #{challengeNumber} · Câu {curIdx + 1}/{questions.length}
          </span>
          <span style={{ fontSize: "0.74rem", fontWeight: 700, color: T.textMuted }}>
            {curQ?.sourceBadge}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 800, color: T.warning }}>⏱ {elapsedSec}s</span>
          <button
            type="button"
            onClick={() => setStarted(false)}
            style={{
              padding: "0.2rem 0.55rem",
              borderRadius: "7px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bgElevated,
              color: T.textMuted,
              fontSize: "0.72rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Thoát ✕
          </button>
        </div>
      </div>

      {/* 5-Block Wordle Progress Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.4rem" }}>
        {questions.map((q, idx) => {
          const answered = idx < results.length;
          const ok = results[idx];
          const isCur = idx === curIdx;
          return (
            <div
              key={q.id}
              style={{
                height: "8px",
                borderRadius: "999px",
                backgroundColor: answered ? (ok ? T.success : T.danger) : isCur ? T.accent : T.bgElevated,
                transition: "background-color 0.2s ease",
              }}
            />
          );
        })}
      </div>

      {/* Question Stem */}
      {curQ && (
        <>
          <div style={{ padding: "1rem 1.15rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}`, fontSize: "1.02rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.55 }}>
            {curQ.stem}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(185px, 100%), 1fr))", gap: "0.55rem" }}>
            {["A", "B", "C", "D"].map((k) => {
              const showRight = pickedKey && k === curQ.correctAnswer;
              const showWrong = pickedKey === k && k !== curQ.correctAnswer;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={Boolean(pickedKey)}
                  onClick={() => handleSelectOption(k)}
                  className={`ds-focusable gp-study-keycap ${showWrong ? "gp-study-shake" : ""}`}
                  style={{
                    minHeight: "48px",
                    padding: "0.55rem 0.9rem",
                    borderRadius: "11px",
                    border: `1.5px solid ${showRight ? T.success : showWrong ? T.danger : T.border}`,
                    backgroundColor: showRight ? T.successBg : showWrong ? T.dangerBg : T.bgElevated,
                    color: showRight ? T.success : showWrong ? T.danger : T.textHeading,
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    textAlign: "left",
                    cursor: pickedKey ? "default" : "pointer",
                  }}
                >
                  <strong>({k})</strong> {curQ.options?.[k]}
                </button>
              );
            })}
          </div>

          {pickedKey && (
            <div
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "12px",
                backgroundColor: isPickedCorrect ? T.successBg : T.dangerBg,
                border: `1px solid ${isPickedCorrect ? T.successBorder : T.dangerBorder}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.65rem",
              }}
            >
              <div style={{ flex: "1 1 260px" }}>
                <div style={{ fontSize: "0.86rem", fontWeight: 800, color: isPickedCorrect ? T.success : T.danger }}>
                  {isPickedCorrect ? "✓ Chính xác!" : `✕ Đáp án đúng là (${curQ.correctAnswer}) ${curQ.options?.[curQ.correctAnswer]}`}
                </div>
                {curQ.explanationVi && (
                  <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.2rem", lineHeight: 1.5 }}>
                    {curQ.explanationVi}
                  </div>
                )}
                {!isPickedCorrect && bridgeInfo?.fallbackSlug && (
                  <a
                    href={`/ngu-phap/${bridgeInfo.fallbackSlug}`}
                    style={{ display: "inline-block", marginTop: "0.35rem", fontSize: "0.76rem", fontWeight: 800, color: T.accent, textDecoration: "none" }}
                  >
                    📖 Xem công thức bài này ({bridgeInfo.grammarTitleVi}) →
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="ds-focusable gp-study-keycap"
                style={{
                  minHeight: "42px",
                  padding: "0.5rem 1.15rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: isPickedCorrect ? "var(--ds-btn-success)" : "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.84rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {curIdx + 1 >= questions.length ? "Xem lưới kết quả (+30 XP) →" : "Câu tiếp theo →"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
