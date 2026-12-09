import React, { useState, useEffect, useRef } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";
import { resolveToeicToGrammarQuest } from "../../lib/toeic/toeic-grammar-bridge";
import { createItemTelemetryTracker } from "../../lib/ds/telemetry-tracker";
import DsStaminaDecayCard from "../ds/DsStaminaDecayCard";

const TOPIC_OPTIONS = [
  { id: "all", label: "✨ Trộn toàn bộ chuyên đề (Khuyên dùng)" },
  { id: "GRM_POS_NOUN", label: "Danh từ & Vị trí Noun" },
  { id: "GRM_POS_ADJ", label: "Tính từ & Phân từ (-ing/-ed)" },
  { id: "GRM_POS_ADV", label: "Trạng từ bổ nghĩa (-ly)" },
  { id: "GRM_VERB_TENSE", label: "Hệ thống 12 Thì & Tương lai" },
  { id: "GRM_VERB_SVA", label: "Hòa hợp Chủ ngữ – Động từ (SVA)" },
  { id: "GRM_VERB_PASSIVE", label: "Câu bị động 3 giây" },
  { id: "GRM_PRON_RELATIVE", label: "Mệnh đề quan hệ (Who/Which/Whose)" },
  { id: "GRM_CONN_PREP_VS_CONJ", label: "Liên từ vs. Giới từ (Despite/Although)" },
];

/**
 * Phase 20 — Milestone M20.2: Custom Drill Builder & Pacing Analytics
 * - 3-step quick configurator (Count: 5/10/20, Topic selector, Mode: Free / Timed 15s)
 * - Per-question reaction timing (`ms`) tracking for Pacing Analytics
 * - Post-drill performance breakdown: Fast & Correct vs. Slow vs. Incorrect with 1-tap re-drill
 */
export default function CustomDrillBuilderPanel({
  isLight = false,
  onAwardXp,
  onRecordMistake,
}) {
  const T = getThemeTokens(isLight);

  const [count, setCount] = useState(10);
  const [topicId, setTopicId] = useState("all");
  const [timedMode, setTimedMode] = useState(false); // false = free, true = 15s/q

  const [loading, setLoading] = useState(false);
  const [sessionState, setSessionState] = useState("config"); // 'config' | 'runner' | 'summary'
  const [questions, setQuestions] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const [pickedKey, setPickedKey] = useState("");
  const [answersLog, setAnswersLog] = useState([]); // Array<{ question, userKey, isCorrect, timeMs }>

  const qStartTimeRef = useRef(Date.now());
  const timerRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const telemetryRef = useRef(null);
  const [telemetrySummary, setTelemetrySummary] = useState(null);

  useEffect(() => {
    return () => {
      if (telemetryRef.current) telemetryRef.current.destroy();
    };
  }, []);

  useEffect(() => {
    if (sessionState !== "runner") return;
    const activeQ = questions[curIdx];
    if (!activeQ?.id) return;
    if (!telemetryRef.current) {
      telemetryRef.current = createItemTelemetryTracker({ sourceMode: "custom_drill" });
    }
    telemetryRef.current.enterQuestion(activeQ.id, { part: 5, questionIndex: curIdx + 1 });
  }, [sessionState, curIdx, questions]);

  // Timed 15s countdown per question
  useEffect(() => {
    if (sessionState !== "runner" || !timedMode || pickedKey) {
      if (timerRef.current) clearInterval(timerRef.current);
      return undefined;
    }
    setTimeLeft(15);
    qStartTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleTimeOut();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionState, curIdx, timedMode, pickedKey]);

  const handleTimeOut = () => {
    if (pickedKey) return;
    const curQ = questions[curIdx];
    if (!curQ) return;
    const timeMs = Date.now() - qStartTimeRef.current;
    setPickedKey("TIMEOUT");
    questSfx.playWrong();
    telemetryRef.current?.recordAnswer(curQ.id, {
      selectedOption: "TIMEOUT",
      isCorrect: false,
      correctOption: curQ.correctAnswer,
      part: 5,
      questionIndex: curIdx + 1,
    });
    if (typeof onRecordMistake === "function") {
      onRecordMistake({
        id: curQ.id,
        stem: curQ.stem,
        answers: [curQ.options?.[curQ.correctAnswer] || curQ.correctAnswer],
        explanation: curQ.explanationVi,
        topic_name: curQ.topicNameVi,
      });
    }
    setAnswersLog((prev) => [
      ...prev,
      { question: curQ, userKey: "TIMEOUT", isCorrect: false, timeMs },
    ]);
  };

  const handleStartDrill = async () => {
    questSfx.playTap();
    setLoading(true);
    try {
      const url = `/api/toeic/practice/custom-drill?count=${count}&topicId=${encodeURIComponent(topicId)}&difficulty=all`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (data?.success && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurIdx(0);
        setPickedKey("");
        setAnswersLog([]);
        setTelemetrySummary(null);
        if (telemetryRef.current) telemetryRef.current.destroy();
        telemetryRef.current = createItemTelemetryTracker({ sourceMode: "custom_drill" });
        setSessionState("runner");
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  const curQ = questions[curIdx] || null;

  const handleSelectOption = (optKey) => {
    if (!curQ || pickedKey) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const timeMs = Date.now() - qStartTimeRef.current;
    setPickedKey(optKey);

    const isCorrect = optKey === curQ.correctAnswer;
    telemetryRef.current?.recordAnswer(curQ.id, {
      selectedOption: optKey,
      isCorrect,
      correctOption: curQ.correctAnswer,
      part: 5,
      questionIndex: curIdx + 1,
    });
    if (isCorrect) {
      questSfx.playCorrect(answersLog.filter((x) => x.isCorrect).length + 1);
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

    setAnswersLog((prev) => [
      ...prev,
      { question: curQ, userKey: optKey, isCorrect, timeMs },
    ]);
  };

  const handleNext = () => {
    questSfx.playTap();
    if (curIdx + 1 >= questions.length) {
      setSessionState("summary");
      questSfx.playComplete();
      if (telemetryRef.current) {
        setTelemetrySummary(telemetryRef.current.getSummary());
        telemetryRef.current
          .flush()
          .then((res) => {
            if (res?.summary) setTelemetrySummary(res.summary);
          })
          .catch(() => {});
      }
      const correctCount = answersLog.filter((x) => x.isCorrect).length;
      const xpEarned = Math.min(60, correctCount * 6 + 10);
      if (typeof onAwardXp === "function") {
        onAwardXp(xpEarned);
      }
      return;
    }
    setCurIdx((i) => i + 1);
    setPickedKey("");
  };

  // --- VIEW 1: CONFIGURATOR ---
  if (sessionState === "config") {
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
          gap: "1.1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <span
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              backgroundColor: T.accentBg,
              color: T.accent,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.2rem",
            }}
          >
            ⚙️
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, color: T.textHeading }}>
              Bộ Tạo Đề Luyện Tập Tùy Biến (Custom Drill Builder)
            </h2>
            <div style={{ fontSize: "0.8rem", color: T.textSecondary, marginTop: "0.15rem" }}>
              Tự cấu hình số lượng, chuyên đề trọng tâm và áp lực thời gian phản xạ theo đúng nhu cầu của bạn.
            </div>
          </div>
        </div>

        {/* Step 1: Count */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <label style={{ fontSize: "0.82rem", fontWeight: 800, color: T.textHeading }}>
            1. Chọn số lượng câu hỏi:
          </label>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {[5, 10, 20].map((num) => {
              const active = count === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    questSfx.playTap();
                    setCount(num);
                  }}
                  className="ds-focusable"
                  style={{
                    padding: "0.5rem 1.15rem",
                    borderRadius: "10px",
                    border: `1.5px solid ${active ? T.accent : T.border}`,
                    backgroundColor: active ? T.accentBg : T.bgElevated,
                    color: active ? T.accent : T.textHeading,
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {num} câu (~{Math.round(num * 0.75)} phút)
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Topic */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <label style={{ fontSize: "0.82rem", fontWeight: 800, color: T.textHeading }}>
            2. Chọn chuyên đề ngữ pháp:
          </label>
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="ds-focusable"
            style={{
              minHeight: "44px",
              padding: "0.55rem 0.85rem",
              borderRadius: "10px",
              border: `1.5px solid ${T.border}`,
              backgroundColor: T.inputBg,
              color: T.text,
              fontSize: "0.88rem",
              fontWeight: 700,
            }}
          >
            {TOPIC_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Step 3: Pacing Mode */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          <label style={{ fontSize: "0.82rem", fontWeight: 800, color: T.textHeading }}>
            3. Chế độ áp lực phản xạ:
          </label>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {[
              { id: false, label: "🧘 Tự do (Không bấm giờ)" },
              { id: true, label: "⚡ Bấm giờ 15s/câu (Speed Reflex)" },
            ].map((m) => {
              const active = timedMode === m.id;
              return (
                <button
                  key={String(m.id)}
                  type="button"
                  onClick={() => {
                    questSfx.playTap();
                    setTimedMode(m.id);
                  }}
                  className="ds-focusable"
                  style={{
                    padding: "0.5rem 1.1rem",
                    borderRadius: "10px",
                    border: `1.5px solid ${active ? T.warning : T.border}`,
                    backgroundColor: active ? T.warningBg : T.bgElevated,
                    color: active ? T.warning : T.textHeading,
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartDrill}
          disabled={loading}
          className="ds-focusable gp-study-keycap"
          style={{
            minHeight: "46px",
            borderRadius: "12px",
            border: "none",
            backgroundColor: "var(--ds-btn-primary)",
            color: "var(--ds-text-on-accent)",
            fontSize: "0.92rem",
            fontWeight: 800,
            cursor: loading ? "wait" : "pointer",
            marginTop: "0.5rem",
          }}
        >
          {loading ? "Đang khởi tạo bộ đề..." : "🚀 Bắt đầu phiên luyện tập tùy biến →"}
        </button>
      </div>
    );
  }

  // --- VIEW 3: POST-DRILL PACING ANALYTICS SUMMARY ---
  if (sessionState === "summary") {
    const correctCount = answersLog.filter((x) => x.isCorrect).length;
    const total = questions.length;
    const accuracy = Math.round((correctCount / total) * 100);
    const avgMs = Math.round(answersLog.reduce((s, x) => s + x.timeMs, 0) / Math.max(1, total));

    const fastCorrect = answersLog.filter((x) => x.isCorrect && x.timeMs <= 8000).length;
    const slowCorrect = answersLog.filter((x) => x.isCorrect && x.timeMs > 8000).length;
    const incorrectItems = answersLog.filter((x) => !x.isCorrect);

    return (
      <div
        style={{
          backgroundColor: T.card,
          border: `1.5px solid ${T.successBorder}`,
          borderRadius: "18px",
          padding: "1.5rem 1.6rem",
          boxShadow: T.shadowElevated,
          display: "flex",
          flexDirection: "column",
          gap: "1.1rem",
          textAlign: "center",
        }}
      >
        <img src={MASCOT_PATHS.celebrate} alt="Hoàn thành" width={76} height={76} style={{ width: 76, height: 76, objectFit: "contain", margin: "0 auto" }} />
        <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 900, color: T.textHeading }}>
          Hoàn Thành Phiên Luyện Tập Tùy Biến!
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.65rem" }}>
          <div style={{ padding: "0.85rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>Độ chính xác</div>
            <div style={{ fontSize: "1.35rem", fontWeight: 900, color: accuracy >= 80 ? T.success : T.warning }}>{accuracy}%</div>
          </div>
          <div style={{ padding: "0.85rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>Tốc độ trung bình</div>
            <div style={{ fontSize: "1.35rem", fontWeight: 900, color: T.accent }}>{(avgMs / 1000).toFixed(1)}s / câu</div>
          </div>
          <div style={{ padding: "0.85rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textMuted }}>Phản xạ chớp nhoáng (&lt;8s)</div>
            <div style={{ fontSize: "1.35rem", fontWeight: 900, color: T.success }}>{fastCorrect} câu</div>
          </div>
        </div>

        {/* Pacing Breakdown */}
        <div style={{ textAlign: "left", padding: "0.95rem 1.1rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}` }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 800, color: T.textHeading, marginBottom: "0.45rem" }}>
            📊 Phân tích nhịp độ phản xạ (Pacing Analytics):
          </div>
          <ul style={{ margin: 0, paddingLeft: "1.15rem", fontSize: "0.82rem", color: T.textSecondary, lineHeight: 1.55 }}>
            <li>⚡ <strong>Thành thạo (Nhanh &amp; Đúng):</strong> {fastCorrect} câu. Phản xạ tự động rất tốt.</li>
            <li>🐢 <strong>Chậm nhưng Đúng:</strong> {slowCorrect} câu. Cần luyện thêm để rút ngắn thời gian nhận diện cấu trúc.</li>
            <li>⚠️ <strong>Cần vá (Lỗi sai):</strong> {incorrectItems.length} câu. Đã được tự động đưa vào Sổ tay câu sai.</li>
          </ul>
        </div>

        {/* Phase DS-2: Behavioral Telemetry & Stamina Decay Card */}
        {telemetrySummary && (
          <div style={{ textAlign: "left" }}>
            <DsStaminaDecayCard summary={telemetrySummary} isLight={isLight} />
          </div>
        )}

        <div style={{ display: "flex", gap: "0.65rem", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setSessionState("config")}
            className="ds-focusable gp-study-keycap"
            style={{
              minHeight: "44px",
              padding: "0.6rem 1.35rem",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "var(--ds-btn-primary)",
              color: "var(--ds-text-on-accent)",
              fontSize: "0.86rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Tạo bộ đề mới ↻
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW 2: ACTIVE DRILL RUNNER ---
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
      {/* HUD */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: 900, padding: "0.2rem 0.6rem", borderRadius: "999px", backgroundColor: T.accentBg, color: T.accent }}>
            TÙY BIẾN · Câu {curIdx + 1}/{questions.length}
          </span>
          <span style={{ fontSize: "0.74rem", fontWeight: 700, color: T.textMuted }}>
            {curQ?.sourceBadge}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          {timedMode && (
            <span style={{ fontSize: "0.8rem", fontWeight: 800, color: timeLeft <= 5 ? T.danger : T.warning }}>
              ⏱ {timeLeft}s
            </span>
          )}
          <button
            type="button"
            onClick={() => setSessionState("config")}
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

      {/* Progress Strip */}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(questions.length, 20)}, 1fr)`, gap: "0.3rem" }}>
        {questions.map((q, idx) => {
          const answered = idx < answersLog.length;
          const ok = answersLog[idx]?.isCorrect;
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

      {/* Stem */}
      {curQ && (
        <>
          <div style={{ padding: "1rem 1.15rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}`, fontSize: "1.02rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.55 }}>
            {curQ.stem}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(185px, 100%), 1fr))", gap: "0.55rem" }}>
            {["A", "B", "C", "D"].map((k) => {
              const showRight = pickedKey && k === curQ.correctAnswer;
              const showWrong = (pickedKey === k || pickedKey === "TIMEOUT") && k !== curQ.correctAnswer;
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
                  {pickedKey === "TIMEOUT"
                    ? "⏱ Hết giờ! Đáp án đúng là (" + curQ.correctAnswer + ") " + curQ.options?.[curQ.correctAnswer]
                    : isPickedCorrect
                    ? "✓ Chính xác!"
                    : "✕ Đáp án đúng là (" + curQ.correctAnswer + ") " + curQ.options?.[curQ.correctAnswer]}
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
                {curIdx + 1 >= questions.length ? "Xem tổng kết phiên →" : "Câu tiếp theo →"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
