import React, { useState, useEffect, useRef } from "react";
import { createItemTelemetryTracker } from "../../lib/ds/telemetry-tracker";
import DsStaminaDecayCard from "../ds/DsStaminaDecayCard";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import { MASCOT_PATHS } from "../ui-2026/assetMap";
import { questSfx } from "../../lib/audio/quest-sfx";

const TRAP_BUSTER_BANK = [
  {
    id: "tb_1",
    trap: "Bẫy Giới từ vs Liên từ",
    stem: "_______ the severe storm warning, all flights departed on time.",
    options: ["Although", "Despite", "Because", "Even though"],
    answer: "Despite",
    tip: "Sau chỗ trống là cụm danh từ 'the severe storm warning' → dùng giới từ Despite.",
  },
  {
    id: "tb_2",
    trap: "Bẫy Hòa hợp Chủ ngữ – Động từ (SVA)",
    stem: "The list of approved marketing vendors _______ been sent to accounting.",
    options: ["have", "has", "are", "were"],
    answer: "has",
    tip: "Chủ ngữ chính là danh từ số ít 'The list' → chia động từ số ít 'has'.",
  },
  {
    id: "tb_3",
    trap: "Bẫy Thiếu Động từ chia thì chính",
    stem: "Candidates _______ for the senior analyst role must submit a portfolio.",
    options: ["apply", "applying", "applied", "to apply"],
    answer: "applying",
    tip: "Câu đã có động từ chính 'must submit' → rút gọn mệnh đề quan hệ chủ động dùng V-ing.",
  },
  {
    id: "tb_4",
    trap: "Bẫy Tính từ sau Keep/Make/Find + O",
    stem: "The new dashboard keeps project deadlines clearly _______ to all teams.",
    options: ["visible", "visibly", "visibility", "vision"],
    answer: "visible",
    tip: "Cấu trúc 'keep + Object + Adjective' → dùng tính từ 'visible'.",
  },
  {
    id: "tb_5",
    trap: "Bẫy Đại từ quan hệ sở hữu Whose + Noun",
    stem: "We hired a consultant _______ expertise in supply chain saved us 20%.",
    options: ["who", "which", "whose", "whom"],
    answer: "whose",
    tip: "Ngay sau chỗ trống là danh từ không mạo từ 'expertise' → dùng 'whose'.",
  },
  {
    id: "tb_6",
    trap: "Bẫy Mệnh đề thời gian tương lai (When/As soon as)",
    stem: "We will notify all clients as soon as the shipment _______ at the port.",
    options: ["will arrive", "arrives", "arrived", "is arriving"],
    answer: "arrives",
    tip: "Mệnh đề trạng ngữ chỉ thời gian (as soon as / when / before) dùng Hiện tại đơn thay Tương lai đơn.",
  },
  {
    id: "tb_7",
    trap: "Bẫy Thể Bị động thiếu Tân ngữ",
    stem: "The quarterly financial audit _______ by an independent firm next week.",
    options: ["will conduct", "will be conducted", "conducted", "conducts"],
    answer: "will be conducted",
    tip: "Sau ngoại động từ 'conduct' không có tân ngữ trực tiếp (gặp ngay 'by') → chia Bị động.",
  },
  {
    id: "tb_8",
    trap: "Bẫy Phân từ V-ing (Gây ra) vs V-ed (Cảm nhận)",
    stem: "Investors were deeply _______ by the company's rapid Q3 revenue growth.",
    options: ["impressing", "impressed", "impressive", "impression"],
    answer: "impressed",
    tip: "Diễn tả cảm xúc/trạng thái bị tác động của con người ('Investors were...') → dùng V-ed 'impressed'.",
  },
  {
    id: "tb_9",
    trap: "Bẫy Từ loại sau Mạo từ + Tính từ",
    stem: "We expect a significant _______ in customer retention this quarter.",
    options: ["improve", "improvement", "improving", "improved"],
    answer: "improvement",
    tip: "Sau cụm 'a + Tính từ (significant)' cần một Danh từ chính → dùng 'improvement'.",
  },
  {
    id: "tb_10",
    trap: "Bẫy Thì Quá khứ đơn vs Hiện tại hoàn thành",
    stem: "Our regional branch _______ three new distribution centers last year.",
    options: ["has opened", "opened", "opens", "will open"],
    answer: "opened",
    tip: "Có mốc thời gian xác định trong quá khứ 'last year' → dùng Quá khứ đơn 'opened'.",
  },
];

const ARENA_RECORDS_KEY = "gp_arena_personal_best_v1";

/**
 * Milestone M14.3 + Polish: Practice Arena (Survival 3-Hearts + Vietnamese Trap Buster Blitz)
 * - Persists Personal Best high score & max combo per mode in localStorage.
 * - Syncs missed questions straight into the Mistake Notebook (`onRecordMistake`).
 */
export default function PracticeArenaRunner({
  mode = "survival", // 'survival' | 'trap_buster'
  questionsPool = [],
  isLight = false,
  onAwardXp,
  onRecordMistake,
  onClose,
}) {
  const T = getThemeTokens(isLight);
  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxRunCombo, setMaxRunCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState("");
  const [checked, setChecked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(12);
  const [finished, setFinished] = useState(false);
  const [telemetrySummary, setTelemetrySummary] = useState(null);
  const telemetryRef = useRef(null);

  useEffect(() => {
    return () => {
      if (telemetryRef.current) telemetryRef.current.destroy();
    };
  }, []);
  const [personalBest, setPersonalBest] = useState({ bestScore: 0, bestCombo: 0 });
  const [isNewRecord, setIsNewRecord] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = JSON.parse(window.localStorage.getItem(ARENA_RECORDS_KEY) || "{}");
      if (raw && raw[mode]) {
        setPersonalBest(raw[mode]);
      } else {
        setPersonalBest({ bestScore: 0, bestCombo: 0 });
      }
    } catch {}
  }, [mode]);

  useEffect(() => {
    if (mode === "trap_buster") {
      setDeck([...TRAP_BUSTER_BANK].sort(() => 0.5 - Math.random()));
    } else {
      const valid = (questionsPool || [])
        .filter((q) => q?.stem && Array.isArray(q.answers) && q.answers.length > 0)
        .slice(0, 45)
        .map((q, i) => {
          const ans = q.answers[0];
          const distractors = (questionsPool || [])
            .map((x) => x.answers?.[0])
            .filter((a) => a && a.toLowerCase() !== ans.toLowerCase() && a.split(/\s+/).length <= 4)
            .slice(i, i + 3);
          const opts =
            Array.isArray(q.options) && q.options.length >= 2
              ? q.options.map((o) => (typeof o === "string" ? o : o.text || o.label))
              : distractors.length >= 2
              ? [ans, ...distractors].sort(() => 0.5 - Math.random())
              : null;
          return {
            id: q.id || `surv_${i}`,
            trap: q.topic_name || "Thử thách Sinh tồn",
            stem: String(q.stem).replace(/\\_/g, "_"),
            options: opts,
            answer: ans,
            tip: q.pedagogy?.rule || `Đáp án chuẩn: ${ans}`,
          };
        })
        .filter((item) => Array.isArray(item.options) && item.options.length >= 2);
      setDeck(valid.length >= 3 ? valid.slice(0, 15) : [...TRAP_BUSTER_BANK]);
    }
    setIdx(0);
    setHearts(3);
    setCombo(0);
    setMaxRunCombo(0);
    setScore(0);
    setPicked("");
    setChecked(false);
    setTimeLeft(12);
    setFinished(false);
    setIsNewRecord(false);
    setTelemetrySummary(null);
    if (telemetryRef.current) telemetryRef.current.destroy();
    telemetryRef.current = createItemTelemetryTracker({ sourceMode: "practice_arena" });
  }, [mode, questionsPool]);

  const current = deck[idx] || null;

  useEffect(() => {
    if (finished || !current?.id) return;
    if (!telemetryRef.current) {
      telemetryRef.current = createItemTelemetryTracker({ sourceMode: "practice_arena" });
    }
    telemetryRef.current.enterQuestion(current.id, { part: 5, questionIndex: idx + 1 });
  }, [current?.id, idx, finished]);

  const pushMistakeToNotebook = (item) => {
    if (!item || typeof onRecordMistake !== "function") return;
    onRecordMistake({
      id: item.id,
      stem: item.stem,
      starter_prompt: "",
      instruction: item.trap || "Luyện lại câu sai từ Đấu trường",
      answers: [item.answer],
      explanation: item.tip,
      topic_name: item.trap || "Đấu trường Luyện tập",
    });
  };

  useEffect(() => {
    if (mode !== "trap_buster" || checked || finished || !current) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setChecked(true);
          setPicked("__TIMEOUT__");
          setCombo(0);
          questSfx.playWrong();
          pushMistakeToNotebook(current);
          telemetryRef.current?.recordAnswer(current.id, {
            selectedOption: "__TIMEOUT__",
            isCorrect: false,
            correctOption: current.answer,
            part: 5,
            questionIndex: idx + 1,
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, idx, checked, finished, current]);

  if (!current && !finished) return null;

  const isCorrect =
    current && picked && picked.toLowerCase() === String(current.answer || "").toLowerCase();

  const handleSelect = (opt) => {
    if (checked || finished) return;
    questSfx.playTap();
    setPicked(opt);
    setChecked(true);
    const right = opt.toLowerCase() === String(current.answer || "").toLowerCase();
    telemetryRef.current?.recordAnswer(current.id, {
      selectedOption: opt,
      isCorrect: right,
      correctOption: current.answer,
      part: 5,
      questionIndex: idx + 1,
    });
    if (right) {
      const nextCombo = combo + 1;
      const mult = nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
      setCombo(nextCombo);
      setMaxRunCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + 10 * mult);
      questSfx.playCorrect(nextCombo);
    } else {
      setCombo(0);
      questSfx.playWrong();
      pushMistakeToNotebook(current);
      if (mode === "survival") {
        setHearts((h) => Math.max(0, h - 1));
      }
    }
  };

  const handleNext = () => {
    questSfx.playTap();
    if ((mode === "survival" && hearts <= 0) || idx + 1 >= deck.length) {
      setFinished(true);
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

      // Update Personal Best in localStorage
      try {
        const raw = JSON.parse(window.localStorage.getItem(ARENA_RECORDS_KEY) || "{}");
        const prevBest = raw[mode] || { bestScore: 0, bestCombo: 0 };
        if (score > (prevBest.bestScore || 0)) {
          setIsNewRecord(true);
        }
        const nextBest = {
          bestScore: Math.max(prevBest.bestScore || 0, score),
          bestCombo: Math.max(prevBest.bestCombo || 0, maxRunCombo),
        };
        raw[mode] = nextBest;
        window.localStorage.setItem(ARENA_RECORDS_KEY, JSON.stringify(raw));
        setPersonalBest(nextBest);
      } catch {}

      const earnedXp = Math.max(10, Math.min(60, Math.round(score / 3)));
      if (typeof onAwardXp === "function") {
        onAwardXp(earnedXp, mode);
      }
      return;
    }
    setIdx((i) => i + 1);
    setPicked("");
    setChecked(false);
    setTimeLeft(12);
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
        gap: "1rem",
      }}
    >
      {/* Top Arena HUD */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <span
            style={{
              padding: "0.22rem 0.65rem",
              borderRadius: "999px",
              backgroundColor: T.accentBg,
              border: `1px solid ${T.accentBorder}`,
              color: T.accent,
              fontSize: "0.75rem",
              fontWeight: 800,
            }}
          >
            {mode === "survival" ? "🛡️ CHẾ ĐỘ SINH TỒN (3 MẠNG)" : "⚡ ĐẤU TRƯỜNG TRỊ BẪY 12S"}
          </span>
          {personalBest.bestScore > 0 && (
            <span
              style={{
                padding: "0.2rem 0.55rem",
                borderRadius: "999px",
                backgroundColor: T.warningBg,
                border: `1px solid ${T.warningBorder}`,
                color: T.warning,
                fontSize: "0.72rem",
                fontWeight: 800,
              }}
            >
              🏆 Kỷ lục: {personalBest.bestScore}đ
            </span>
          )}
          {mode === "survival" && (
            <span style={{ fontSize: "0.9rem", fontWeight: 800, color: T.danger }}>
              {"❤️".repeat(hearts)}{"🖤".repeat(Math.max(0, 3 - hearts))}
            </span>
          )}
          {mode === "trap_buster" && !finished && (
            <span
              style={{
                padding: "0.2rem 0.55rem",
                borderRadius: "8px",
                backgroundColor: timeLeft <= 4 ? T.dangerBg : T.warningBg,
                color: timeLeft <= 4 ? T.danger : T.warning,
                fontSize: "0.78rem",
                fontWeight: 800,
              }}
            >
              ⏱ {timeLeft}s
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 800, color: T.warning }}>
            Điểm: {score} {combo >= 2 ? `(Combo x${combo >= 5 ? 3 : combo >= 3 ? 2 : 1})` : ""}
          </span>
          {typeof onClose === "function" && (
            <button
              type="button"
              onClick={onClose}
              className="ds-focusable"
              style={{
                padding: "0.28rem 0.6rem",
                borderRadius: "8px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Thoát Arena
            </button>
          )}
        </div>
      </div>

      {finished ? (
        <div style={{ textAlign: "center", padding: "0.75rem 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
          <img src={MASCOT_PATHS.celebrate} alt="Hoàn thành Arena" width={72} height={72} style={{ width: 72, height: 72, objectFit: "contain" }} />
          {isNewRecord && (
            <span
              style={{
                padding: "0.24rem 0.75rem",
                borderRadius: "999px",
                backgroundColor: T.warningBg,
                border: `1px solid ${T.warningBorder}`,
                color: T.warning,
                fontSize: "0.76rem",
                fontWeight: 800,
              }}
            >
              🎉 PHÁ KỶ LỤC CÁ NHÂN MỚI!
            </span>
          )}
          <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: T.textHeading }}>
            {mode === "survival" && hearts <= 0 ? "Hết 3 mạng sinh tồn!" : "Chinh phục Đấu trường xuất sắc!"}
          </h3>
          <p style={{ margin: 0, fontSize: "0.9rem", color: T.textSecondary }}>
            Điểm ván này: <strong style={{ color: T.accent }}>{score} điểm</strong> (Kỷ lục: <strong>{personalBest.bestScore}đ</strong> • Max Combo: <strong>x{Math.max(1, maxRunCombo)}</strong>) • Đã cộng <strong style={{ color: T.success }}>+{Math.max(10, Math.min(60, Math.round(score / 3)))} XP</strong>!
          </p>
          {telemetrySummary && (
            <div style={{ width: "100%", textAlign: "left" }}>
              <DsStaminaDecayCard summary={telemetrySummary} isLight={isLight} />
            </div>
          )}
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => {
                setIdx(0);
                setHearts(3);
                setCombo(0);
                setMaxRunCombo(0);
                setScore(0);
                setPicked("");
                setChecked(false);
                setTimeLeft(12);
                setFinished(false);
                setIsNewRecord(false);
                setTelemetrySummary(null);
                if (telemetryRef.current) telemetryRef.current.destroy();
                telemetryRef.current = createItemTelemetryTracker({ sourceMode: "practice_arena" });
              }}
              className="ds-focusable"
              style={{
                minHeight: "42px",
                padding: "0.5rem 1.2rem",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "var(--ds-btn-primary)",
                color: "var(--ds-text-on-accent)",
                fontSize: "0.85rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Chơi ván mới ↻
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <div style={{ fontSize: "0.76rem", fontWeight: 800, color: T.accent }}>
            Câu {idx + 1}/{deck.length} • {current.trap}
          </div>
          <div
            style={
              {
                padding: "0.95rem 1.1rem",
                borderRadius: "12px",
                backgroundColor: T.bgElevated,
                border: `1px solid ${T.border}`,
                fontSize: "1.02rem",
                fontWeight: 700,
                color: T.textHeading,
                lineHeight: 1.55,
              }
            }
          >
            {current.stem}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "0.55rem" }}>
            {current.options.map((opt, oIdx) => {
              const isRightOpt = opt.toLowerCase() === String(current.answer || "").toLowerCase();
              const isPickedOpt = picked === opt;
              let borderCol = T.border;
              let bgCol = T.bgElevated;
              let textCol = T.textHeading;
              if (checked) {
                if (isRightOpt) {
                  borderCol = T.success;
                  bgCol = T.successBg;
                  textCol = T.success;
                } else if (isPickedOpt) {
                  borderCol = T.danger;
                  bgCol = T.dangerBg;
                  textCol = T.danger;
                }
              }
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={checked}
                  onClick={() => handleSelect(opt)}
                  className="ds-focusable"
                  style={{
                    minHeight: "46px",
                    padding: "0.55rem 0.85rem",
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
                  <strong style={{ marginRight: "0.4rem" }}>{String.fromCharCode(65 + oIdx)}.</strong>
                  {opt}
                </button>
              );
            })}
          </div>

          {checked && (
            <div
              style={{
                padding: "0.8rem 0.95rem",
                borderRadius: "10px",
                backgroundColor: isCorrect ? T.successBg : T.dangerBg,
                border: `1px solid ${isCorrect ? T.successBorder : T.dangerBorder}`,
                display: "flex",
                flexDirection: "column",
                gap: "0.45rem",
              }}
            >
              <div style={{ fontSize: "0.86rem", fontWeight: 800, color: isCorrect ? T.success : T.danger }}>
                {picked === "__TIMEOUT__"
                  ? `⏱ Hết 12 giây! Đáp án chuẩn: “${current.answer}” (Đã lưu vào Sổ tay câu sai)`
                  : isCorrect
                  ? "✓ Chuẩn xác! Giữ vững phong độ!"
                  : `✕ Dính bẫy! Đáp án chuẩn: “${current.answer}” (Đã lưu vào Sổ tay câu sai)`}
              </div>
              <div style={{ fontSize: "0.82rem", color: T.textSecondary }}>{current.tip}</div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleNext}
                  className="ds-focusable"
                  style={{
                    minHeight: "40px",
                    padding: "0.45rem 1.2rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {(mode === "survival" && hearts <= 0) || idx + 1 >= deck.length ? "Xem tổng kết Arena →" : "Câu tiếp theo →"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
