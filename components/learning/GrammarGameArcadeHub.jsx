import React, { useState, useEffect, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { BANNER_PATHS, MASCOT_PATHS, OBJECT_3D_PATHS } from "../ui-2026/assetMap";
import { HeroBannerVisual } from "../ui-2026/EditorialArtwork";
import { questSfx } from "../../lib/audio/quest-sfx";
import { resolveToeicToGrammarQuest } from "../../lib/toeic/toeic-grammar-bridge";

const ARENA_QUESTIONS = [
  {
    id: "g_1",
    topic: "Liên từ vs Giới từ",
    stem: "_______ the heavy rain, the outdoor product launch proceeded on schedule.",
    options: ["Although", "Despite", "Because", "Even though"],
    answer: "Despite",
    tip: "Sau chỗ trống là cụm danh từ 'the heavy rain' → dùng giới từ Despite.",
  },
  {
    id: "g_2",
    topic: "Hòa hợp Chủ ngữ – Động từ",
    stem: "The collection of vintage marketing posters _______ displayed in the main lobby.",
    options: ["are", "were", "is", "have"],
    answer: "is",
    tip: "Chủ ngữ chính là danh từ số ít 'The collection' → chia động từ số ít 'is'.",
  },
  {
    id: "g_3",
    topic: "Câu Điều Kiện Loại 1",
    stem: "If the supplier _______ the shipment today, we will receive it by Thursday.",
    options: ["dispatches", "will dispatch", "dispatched", "dispatching"],
    answer: "dispatches",
    tip: "Trong mệnh đề 'If' của điều kiện loại 1 dùng Hiện tại đơn, không dùng 'will'.",
  },
  {
    id: "g_4",
    topic: "Đại từ Quan hệ Sở hữu",
    stem: "We partnered with an agency _______ creative campaigns won three international awards.",
    options: ["who", "which", "whose", "whom"],
    answer: "whose",
    tip: "Ngay sau chỗ trống là danh từ không mạo từ 'creative campaigns' → dùng 'whose'.",
  },
  {
    id: "g_5",
    topic: "Cấu trúc Keep / Make + O + Adj",
    stem: "Automated alerts keep project managers _______ of any critical deadline changes.",
    options: ["inform", "informed", "informing", "information"],
    answer: "informed",
    tip: "Cấu trúc 'keep + Object + V3/Adj' (keep managers informed).",
  },
  {
    id: "g_6",
    topic: "Thì Tương Lai Hoàn Thành",
    stem: "By the end of next month, the engineering team _______ the platform migration.",
    options: ["will complete", "will have completed", "completes", "completed"],
    answer: "will have completed",
    tip: "Dấu hiệu 'By + mốc tương lai' đi kèm Tương lai hoàn thành (will have + V3/ed).",
  },
  {
    id: "g_7",
    topic: "Rút gọn Mệnh đề Quan hệ",
    stem: "All employees _______ to attend the annual summit must register before Friday.",
    options: ["plan", "planning", "planned", "to planning"],
    answer: "planning",
    tip: "Rút gọn mệnh đề quan hệ mang nghĩa chủ động dùng V-ing ('planning').",
  },
  {
    id: "g_8",
    topic: "Câu Bị Động",
    stem: "Confidential client contracts _______ strictly inside the encrypted vault.",
    options: ["store", "are stored", "storing", "have stored"],
    answer: "are stored",
    tip: "Chủ ngữ vật 'contracts' chịu tác động lưu trữ và phía sau không có tân ngữ → Bị động.",
  },
];

const SYNTAX_RUSH_PUZZLES = [
  {
    id: "sr_1",
    vi: "Nếu bạn gửi bản hợp đồng trước thứ Sáu, chúng tôi sẽ bắt đầu dự án vào thứ Hai.",
    chunks: ["If you send", "the contract by Friday,", "we will start", "the project on Monday."],
    tip: "Mệnh đề điều kiện If đứng đầu câu ngăn cách bằng dấu phẩy.",
  },
  {
    id: "sr_2",
    vi: "Mặc dù ngân sách bị cắt giảm, đội ngũ marketing vẫn đạt mục tiêu doanh số.",
    chunks: ["Despite the budget cut,", "the marketing team", "still achieved", "its sales target."],
    tip: "Despite + Cụm danh từ đứng đầu câu, theo sau là mệnh đề chính S + V.",
  },
  {
    id: "sr_3",
    vi: "Tất cả đơn hàng quốc tế sẽ được giao trong vòng ba ngày làm việc.",
    chunks: ["All international orders", "will be delivered", "within three", "business days."],
    tip: "Câu bị động tương lai: S + will be + V3/ed + cụm thời gian.",
  },
  {
    id: "sr_4",
    vi: "Ngay khi ban giám đốc phê duyệt kế hoạch, chúng ta sẽ triển khai chiến dịch.",
    chunks: ["As soon as", "the board approves the plan,", "we will launch", "the campaign."],
    tip: "As soon as + S + V(hiện tại đơn), S + will + V-bare.",
  },
  {
    id: "sr_5",
    vi: "Hệ thống tự động hóa giúp dữ liệu khách hàng luôn chính xác và bảo mật.",
    chunks: ["The automated system", "keeps customer data", "accurate", "and secure."],
    tip: "Cấu trúc: Subject + keeps + Object + Adjective.",
  },
];

const TRAP_SPOTTER_5S = [
  {
    id: "ts5_1",
    sentence: "Although the severe storm warning, all flights departed on time.",
    trapPhrase: "Although",
    isGrammaticallyCorrect: false,
    correction: "Sai! Sau 'Although' phải là mệnh đề (S + V). Cụm danh từ phải dùng 'Despite'.",
  },
  {
    id: "ts5_2",
    sentence: "The list of approved vendors has been sent to the accounting department.",
    trapPhrase: "has been sent",
    isGrammaticallyCorrect: true,
    correction: "Đúng! Chủ ngữ chính là 'The list' (số ít) nên chia 'has been sent' hoàn toàn chuẩn.",
  },
  {
    id: "ts5_3",
    sentence: "We will notify all clients as soon as the shipment will arrive at the port.",
    trapPhrase: "will arrive",
    isGrammaticallyCorrect: false,
    correction: "Sai! Mệnh đề thời gian 'as soon as' dùng Hiện tại đơn ('arrives'), cấm dùng 'will'.",
  },
  {
    id: "ts5_4",
    sentence: "We hired a consultant whose expertise in logistics saved us twenty percent.",
    trapPhrase: "whose expertise",
    isGrammaticallyCorrect: true,
    correction: "Đúng! Đại từ quan hệ sở hữu 'whose + danh từ expertise' chính xác.",
  },
  {
    id: "ts5_5",
    sentence: "Investors were deeply impressing by the company's rapid revenue growth.",
    trapPhrase: "impressing",
    isGrammaticallyCorrect: false,
    correction: "Sai! Diễn tả cảm xúc bị tác động của con người phải dùng tính từ đuôi -ed ('impressed').",
  },
  {
    id: "ts5_6",
    sentence: "By the end of next week, our team will have finalized the Q4 budget.",
    trapPhrase: "will have finalized",
    isGrammaticallyCorrect: true,
    correction: "Đúng! Dấu hiệu 'By + mốc tương lai' đi với Tương lai hoàn thành 'will have finalized'.",
  },
];

const COLLOCATION_WHEEL_BANK = [
  {
    id: "cw_1",
    baseWord: "meet",
    meaningVi: "Đáp ứng / Kịp thời hạn",
    options: ["the deadline", "an apology", "a suggestion", "a permission"],
    answer: "the deadline",
    exampleEn: "Our engineering team worked overtime to meet the deadline.",
  },
  {
    id: "cw_2",
    baseWord: "reach",
    meaningVi: "Đạt được thỏa thuận",
    options: ["an agreement", "a mistake", "a delay", "a complaint"],
    answer: "an agreement",
    exampleEn: "Both companies finally reached an agreement after two days of negotiation.",
  },
  {
    id: "cw_3",
    baseWord: "abide by",
    meaningVi: "Tuân thủ quy định / điều khoản",
    options: ["the regulations", "the profit", "the discount", "the departure"],
    answer: "the regulations",
    exampleEn: "All contractors must strictly abide by the safety regulations.",
  },
  {
    id: "cw_4",
    baseWord: "conduct",
    meaningVi: "Tiến hành khảo sát / nghiên cứu",
    options: ["a market survey", "a flight delay", "a salary raise", "a refund check"],
    answer: "a market survey",
    exampleEn: "We plan to conduct a market survey before launching the new app.",
  },
  {
    id: "cw_5",
    baseWord: "resolve",
    meaningVi: "Giải quyết khiếu nại / sự cố",
    options: ["a customer complaint", "an annual bonus", "a grand opening", "a promotion"],
    answer: "a customer complaint",
    exampleEn: "Support agents are trained to resolve a customer complaint within 24 hours.",
  },
];

export const ARCADE_GAMES_META = [
  {
    id: "pvp_buzzer",
    icon: "⚔️",
    icon3d: "/assets/arcade/arcade-pvp-buzzer.png",
    title: "PK Cướp Ghế 1v1",
    badge: "ĐỐI KHÁNG HOT",
    accentTone: "amber",
    rewardLabel: "+35 XP / Trận thắng",
    desc: "Tranh bấm chuông cướp ghế trả lời nhanh áp chế đối thủ trong 10 giây.",
  },
  {
    id: "streak_tower",
    icon: "🔥",
    icon3d: "/assets/arcade/arcade-streak-tower.png",
    title: "Leo Tháp Chuỗi Thắng",
    badge: "KỶ LỤC BXH",
    accentTone: "rose",
    rewardLabel: "Tối đa +50 XP",
    desc: "Trả lời đúng liên tiếp không sai 1 câu nào để ghi danh top đầu bảng xếp hạng.",
  },
  {
    id: "syntax_rush",
    icon: "🧩",
    icon3d: "/assets/arcade/arcade-syntax-rush.png",
    title: "Xếp Hình Cú Pháp",
    badge: "GHÉP CÂU",
    accentTone: "sky",
    rewardLabel: "+15 XP / Câu",
    desc: "Lắp ráp nhanh các khối từ bị xáo trộn thành câu tiếng Anh chuẩn xác.",
  },
  {
    id: "trap_spotter_5s",
    icon: "🕵️",
    icon3d: "/assets/arcade/arcade-trap-spotter.png",
    title: "Săn Bẫy 5 Giây",
    badge: "PHẢN XẠ 5S",
    accentTone: "lavender",
    rewardLabel: "+10 XP / Pha bắt bẫy",
    desc: "Soi nhanh câu tiếng Anh và phán đoán Đúng hay Có Bẫy Sai trong 5 giây.",
  },
  {
    id: "collocation_wheel",
    icon: "🎡",
    icon3d: "/assets/arcade/arcade-collocation-wheel.png",
    title: "Vòng Quay Collocation",
    badge: "TỪ VỰNG TOEIC",
    accentTone: "mint",
    rewardLabel: "+15 XP / Cụm",
    desc: "Bắt cặp nhanh động từ cốt lõi với cụm từ thương mại ăn điểm Part 5–6.",
  },
];

const STREAK_RECORD_KEY = "gp_game_endless_streak_v1";
const ARCADE_WINS_KEY = "gp_game_pvp_wins_v1";

function ArcadeIcon3D({ src, fallback, alt, size = 44 }) {
  const [srcStep, setSrcStep] = useState(0);
  const webpSrc = src ? src.replace(/\.png$/i, ".webp") : "";
  const activeSrc = srcStep === 0 ? webpSrc : srcStep === 1 ? src : "";
  if (!activeSrc) {
    return <span style={{ fontSize: Math.round(size * 0.56), lineHeight: 1 }}>{fallback}</span>;
  }
  return (
    <img
      src={activeSrc}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setSrcStep((s) => s + 1)}
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: "12px",
        display: "block",
        filter: "drop-shadow(0 4px 10px rgba(15, 23, 42, 0.14))",
      }}
    />
  );
}

function speakEnglish(text) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  } catch {}
}

/**
 * Phase 17 (M17.1 + M17.2): Arcade 2.0 — 3D Icons + Game Juice Interactive Hub
 */
export default function GrammarGameArcadeHub({
  isLight = false,
  currentUser = null,
  initialGameId = null,
  onAwardXp,
  onRecordMistake,
}) {
  const T = getThemeTokens(isLight);
  const [activeGame, setActiveGame] = useState(initialGameId || "pvp_buzzer");

  useEffect(() => {
    if (initialGameId && ARCADE_GAMES_META.some((g) => g.id === initialGameId)) {
      setActiveGame(initialGameId);
    }
  }, [initialGameId]);

  const [bestStreak, setBestStreak] = useState(0);
  const [pvpWins, setPvpWins] = useState(0);
  const [liveQuestions, setLiveQuestions] = useState(ARENA_QUESTIONS);
  const [liveCollocations, setLiveCollocations] = useState(COLLOCATION_WHEEL_BANK);
  const [feedBatch, setFeedBatch] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/toeic/arcade/questions?limit=18")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.success) return;
        if (Array.isArray(data.questions) && data.questions.length >= 6) {
          setLiveQuestions(data.questions);
        }
        if (Array.isArray(data.collocations) && data.collocations.length >= 5) {
          setLiveCollocations([...COLLOCATION_WHEEL_BANK, ...data.collocations]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [feedBatch]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedStreak = parseInt(window.localStorage.getItem(STREAK_RECORD_KEY) || "0", 10);
      if (Number.isFinite(savedStreak)) setBestStreak(savedStreak);
      const savedWins = parseInt(window.localStorage.getItem(ARCADE_WINS_KEY) || "0", 10);
      if (Number.isFinite(savedWins)) setPvpWins(savedWins);
    } catch {}
  }, []);

  const updateBestStreak = (val) => {
    if (val > bestStreak) {
      setBestStreak(val);
      try {
        window.localStorage.setItem(STREAK_RECORD_KEY, String(val));
      } catch {}
    }
  };

  const recordPvpWin = () => {
    setPvpWins((w) => {
      const next = w + 1;
      try {
        window.localStorage.setItem(ARCADE_WINS_KEY, String(next));
      } catch {}
      return next;
    });
  };

  // --- GAME 1: PvP Buzzer Seat-Stealing 1v1 ---
  const [pvpRoomCode, setPvpRoomCode] = useState(() =>
    "GP-" + Math.random().toString(36).substring(2, 6).toUpperCase()
  );
  const [pvpStatus, setPvpStatus] = useState("lobby");
  const [pvpRound, setPvpRound] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [seatTimer, setSeatTimer] = useState(10);
  const [pvpFeedback, setPvpFeedback] = useState("");
  const [rivalCanSteal, setRivalCanSteal] = useState(true);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const pvpQuestions = useMemo(() => liveQuestions.slice(0, 6), [liveQuestions]);
  const curPvpQ = pvpQuestions[pvpRound] || pvpQuestions[0];

  useEffect(() => {
    if (activeGame !== "pvp_buzzer" || pvpStatus !== "open_buzzer") return undefined;
    const rivalDelay = 2000 + (pvpRound % 3) * 650;
    const timer = setTimeout(() => {
      setPvpStatus("rival_seat");
      setSeatTimer(5);
      questSfx.playWrong();
      setPvpFeedback("⚡ Đối thủ đã bấm chuông cướp ghế trước! Đang chờ đối thủ trả lời...");
    }, rivalDelay);
    return () => clearTimeout(timer);
  }, [activeGame, pvpStatus, pvpRound]);

  useEffect(() => {
    if (activeGame !== "pvp_buzzer" || pvpStatus !== "rival_seat") return undefined;
    const timer = setTimeout(() => {
      const rivalCorrect = pvpRound % 2 === 1;
      if (rivalCorrect) {
        setRivalScore((s) => s + 15);
        setPvpFeedback(`🤖 Đối thủ trả lời đúng "${curPvpQ.answer}" (+15đ)!`);
        setPvpStatus("round_result");
      } else {
        setRivalScore((s) => Math.max(0, s - 5));
        setPvpFeedback("🔥 Đối thủ trả lời SAI (-5đ)! Ghế đã mở — Bạn có quyền CƯỚP GHẾ phản công ngay!");
        setRivalCanSteal(false);
        setPvpStatus("player_seat");
        setSeatTimer(10);
      }
    }, 2100);
    return () => clearTimeout(timer);
  }, [activeGame, pvpStatus, pvpRound, curPvpQ]);

  useEffect(() => {
    if (activeGame !== "pvp_buzzer" || pvpStatus !== "player_seat") return undefined;
    const iv = setInterval(() => {
      setSeatTimer((t) => {
        if (t <= 1) {
          clearInterval(iv);
          setPlayerScore((s) => Math.max(0, s - 5));
          setPvpFeedback("⏱ Hết 10 giây giữ ghế! Bạn bị trừ 5đ.");
          setPvpStatus("round_result");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [activeGame, pvpStatus]);

  const handlePlayerBuzz = () => {
    if (pvpStatus !== "open_buzzer") return;
    questSfx.playTap();
    setPvpStatus("player_seat");
    setSeatTimer(10);
    setPvpFeedback("🎯 BẠN ĐÃ CƯỚP ĐƯỢC GHẾ! Ghế đối thủ đã bị khóa — Chọn đáp án ngay!");
  };

  const handlePlayerPvpAnswer = (opt) => {
    if (pvpStatus !== "player_seat") return;
    const isRight = opt === curPvpQ.answer;
    if (isRight) {
      const bonus = seatTimer >= 6 ? 20 : 15;
      setPlayerScore((s) => s + bonus);
      questSfx.playCorrect(2);
      setPvpFeedback(`✓ ÁP CHẾ THÀNH CÔNG! Đáp án "${curPvpQ.answer}" (+${bonus}đ tốc độ)!`);
      setPvpStatus("round_result");
    } else {
      setPlayerScore((s) => Math.max(0, s - 5));
      questSfx.playWrong();
      if (typeof onRecordMistake === "function") {
        onRecordMistake({
          id: curPvpQ.id,
          stem: curPvpQ.stem,
          answers: [curPvpQ.answer],
          explanation: curPvpQ.tip,
          topic_name: curPvpQ.topic,
        });
      }
      if (rivalCanSteal) {
        setRivalScore((s) => s + 10);
        setPvpFeedback(`✕ Sai rồi (-5đ)! Đối thủ cướp ghế phản công đúng "${curPvpQ.answer}" (+10đ).`);
      } else {
        setPvpFeedback(`✕ Chưa chính xác (-5đ). Đáp án đúng là "${curPvpQ.answer}".`);
      }
      setPvpStatus("round_result");
    }
  };

  const nextPvpRound = () => {
    questSfx.playTap();
    if (pvpRound + 1 >= pvpQuestions.length) {
      setPvpStatus("finished");
      questSfx.playComplete();
      const won = playerScore > rivalScore;
      if (won) recordPvpWin();
      if (typeof onAwardXp === "function") {
        onAwardXp(won ? 35 : 15);
      }
      return;
    }
    setPvpRound((r) => r + 1);
    setRivalCanSteal(true);
    setPvpFeedback("");
    setPvpStatus("open_buzzer");
  };

  // Tug-of-War percentage
  const totalPvpPts = Math.max(1, playerScore + rivalScore);
  const playerBarPct = playerScore === rivalScore ? 50 : Math.min(88, Math.max(12, Math.round((playerScore / totalPvpPts) * 100)));

  // --- GAME 2: Streak Endless Leaderboard ---
  const [streakIdx, setStreakIdx] = useState(0);
  const [curStreak, setCurStreak] = useState(0);
  const [streakOver, setStreakOver] = useState(false);
  const [streakLastTip, setStreakLastTip] = useState("");

  const endlessPool = useMemo(() => liveQuestions, [liveQuestions]);
  const curStreakQ = endlessPool[streakIdx % endlessPool.length];
  const flameColor = curStreak >= 10 ? "#06B6D4" : curStreak >= 5 ? "#A855F7" : "#F59E0B";

  const handleStreakPick = (opt) => {
    if (streakOver) return;
    if (opt === curStreakQ.answer) {
      const next = curStreak + 1;
      setCurStreak(next);
      updateBestStreak(next);
      questSfx.playCorrect(next);
      setStreakIdx((i) => i + 1);
    } else {
      questSfx.playWrong();
      setStreakOver(true);
      setStreakLastTip(`Sai ở câu "${curStreakQ.topic}". Đáp án chuẩn: "${curStreakQ.answer}". ${curStreakQ.tip}`);
      if (curStreak > 0 && typeof onAwardXp === "function") {
        onAwardXp(Math.min(50, curStreak * 8));
      }
    }
  };

  // --- GAME 3: Syntax Rush (Sentence Block Builder) ---
  const [srIdx, setSrIdx] = useState(0);
  const [srChosen, setSrChosen] = useState([]);
  const [srChecked, setSrChecked] = useState(null);
  const curSr = SYNTAX_RUSH_PUZZLES[srIdx % SYNTAX_RUSH_PUZZLES.length];
  const srShuffled = useMemo(() => {
    return [...curSr.chunks].sort((a, b) => a.length - b.length);
  }, [curSr]);

  const handleSrToggle = (chunk) => {
    if (srChecked === "correct") return;
    questSfx.playTap();
    setSrChecked(null);
    setSrChosen((prev) =>
      prev.includes(chunk) ? prev.filter((c) => c !== chunk) : [...prev, chunk]
    );
  };

  const verifySyntaxRush = () => {
    const ok = srChosen.join(" ") === curSr.chunks.join(" ");
    setSrChecked(ok ? "correct" : "wrong");
    if (ok) {
      questSfx.playComplete();
      if (typeof onAwardXp === "function") onAwardXp(15);
    } else {
      questSfx.playWrong();
    }
  };

  // --- GAME 4: Trap Spotter 5-Second Speed Run ---
  const [tsIdx, setTsIdx] = useState(0);
  const [tsTime, setTsTime] = useState(5);
  const [tsScore, setTsScore] = useState(0);
  const [tsResult, setTsResult] = useState(null);
  const curTs = TRAP_SPOTTER_5S[tsIdx % TRAP_SPOTTER_5S.length];

  useEffect(() => {
    if (activeGame !== "trap_spotter_5s" || tsResult) return undefined;
    const iv = setInterval(() => {
      setTsTime((t) => {
        if (t <= 1) {
          clearInterval(iv);
          questSfx.playWrong();
          setTsResult({ ok: false, msg: `⏱ Hết 5 giây! ${curTs.correction}` });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [activeGame, tsIdx, tsResult, curTs]);

  const handleTsJudge = (userSaysCorrect) => {
    if (tsResult) return;
    const hit = userSaysCorrect === curTs.isGrammaticallyCorrect;
    if (hit) {
      questSfx.playCorrect(2);
      setTsScore((s) => s + 15);
      setTsResult({ ok: true, msg: `✓ Phán đoán chuẩn xác! ${curTs.correction}` });
      if (typeof onAwardXp === "function") onAwardXp(10);
    } else {
      questSfx.playWrong();
      setTsResult({ ok: false, msg: `✕ Chưa chính xác! ${curTs.correction}` });
    }
  };

  // Highlight trap phrase in sentence after answering
  const renderTrapSentence = () => {
    if (!tsResult || !curTs.trapPhrase || !curTs.sentence.includes(curTs.trapPhrase)) {
      return `“${curTs.sentence}”`;
    }
    const parts = curTs.sentence.split(curTs.trapPhrase);
    return (
      <>
        “{parts[0]}
        <mark
          style={{
            padding: "0.1rem 0.35rem",
            borderRadius: "6px",
            backgroundColor: curTs.isGrammaticallyCorrect ? T.successBg : T.dangerBg,
            color: curTs.isGrammaticallyCorrect ? T.success : T.danger,
            fontWeight: 900,
          }}
        >
          {curTs.trapPhrase}
        </mark>
        {parts.slice(1).join(curTs.trapPhrase)}”
      </>
    );
  };

  // --- GAME 5: Collocation Wheel ---
  const [cwIdx, setCwIdx] = useState(0);
  const [cwPicked, setCwPicked] = useState("");
  const [cwSpinning, setCwSpinning] = useState(false);
  const curCw = liveCollocations[cwIdx % liveCollocations.length];

  const handleCwPick = (opt) => {
    if (cwPicked || cwSpinning) return;
    setCwPicked(opt);
    if (opt === curCw.answer) {
      questSfx.playCorrect(2);
      if (typeof onAwardXp === "function") onAwardXp(15);
    } else {
      questSfx.playWrong();
    }
  };

  const spinNextCollocation = () => {
    questSfx.playTap();
    setCwPicked("");
    setCwSpinning(true);
    setTimeout(() => {
      setCwIdx((i) => i + 1);
      setCwSpinning(false);
    }, 650);
  };

  // Desktop keyboard shortcuts: Space to buzz, 1-4 to pick option, Enter for next round
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onKey = (e) => {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (activeGame === "pvp_buzzer") {
        if (e.code === "Space" && pvpStatus === "open_buzzer") {
          e.preventDefault();
          handlePlayerBuzz();
        } else if (pvpStatus === "player_seat" && ["1", "2", "3", "4"].includes(e.key)) {
          const opt = curPvpQ?.options?.[Number(e.key) - 1];
          if (opt) handlePlayerPvpAnswer(opt);
        } else if (e.key === "Enter" && pvpStatus === "round_result") {
          nextPvpRound();
        }
      } else if (activeGame === "trap_spotter_5s" && !tsResult) {
        if (e.key === "1") handleTsJudge(true);
        else if (e.key === "2") handleTsJudge(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeGame, pvpStatus, curPvpQ, tsResult]);

  const userDisplayName =
    currentUser && !currentUser.isGuest ? currentUser.name : "Bạn (Challenger)";
  const activeMeta = ARCADE_GAMES_META.find((g) => g.id === activeGame) || ARCADE_GAMES_META[0];
  const arenaRankTitle =
    pvpWins >= 10 || bestStreak >= 15
      ? "Cao Thủ Đấu Trường"
      : pvpWins >= 3 || bestStreak >= 6
      ? "Chiến Binh Tốc Độ"
      : "Tân Binh Đấu Trường";

  return (
    <div style={{ width: "100%", maxWidth: "1020px", minWidth: 0, boxSizing: "border-box", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.35rem" }}>
      <style>{`
        @keyframes gpBuzzerPulse {
          0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.55); transform: scale(1); }
          70% { box-shadow: 0 0 0 14px rgba(245, 158, 11, 0); transform: scale(1.015); }
          100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); transform: scale(1); }
        }
        @keyframes gpWheelSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(720deg); }
        }
        .gp-buzzer-3d {
          animation: gpBuzzerPulse 1.35s infinite;
          border-bottom: 4px solid #b45309 !important;
          transition: transform 0.1s ease;
        }
        .gp-buzzer-3d:active {
          transform: translateY(3px) !important;
          border-bottom-width: 1px !important;
        }
        .gp-keycap-3d {
          border-bottom-width: 3px !important;
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .gp-keycap-3d:active {
          transform: translateY(2px);
        }
        .gp-arcade-deck-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(182px, 100%), 1fr));
          gap: 0.75rem;
        }
        @media (max-width: 768px) {
          /* Zero-Horizontal-Scroll 2-Column Bento Grid: all 5 games visible without swiping */
          .gp-arcade-deck-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            width: 100%;
            max-width: 100%;
            box-sizing: border-box;
            overflow: visible;
            gap: 0.55rem;
          }
          .gp-arcade-deck-grid > button {
            width: 100%;
            min-width: 0;
            padding: 0.75rem 0.7rem !important;
          }
          .gp-arcade-deck-grid > button:last-child:nth-child(odd) {
            grid-column: 1 / -1;
          }
        }
      `}</style>

      {/* 1. VIBRANT ESPORTS-MEETS-PASTEL-GLASS HERO BANNER */}
      <div className="ge-hero-banner-card pg-hero--violet" style={{ padding: "1.4rem 1.55rem", position: "relative", overflow: "hidden" }}>
        <HeroBannerVisual kind="diagnostic" webpSrc={BANNER_PATHS.diagnostic} object3dSrc={OBJECT_3D_PATHS.trophyGold} />
        <div className="ge-hero-banner-content ge-hero-banner-content--safe">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
            <span className="pg-fc-pill pg-fc-pill--gold">
              <KitIcon name="trophy" size={12} />
              <span>GRAMMARPRO ARCADE 2.0 · 5 ĐẤU TRƯỜNG</span>
            </span>
            <span className="pg-fc-pill pg-fc-pill--mint">
              <span>{arenaRankTitle}</span>
            </span>
          </div>

          <h1 style={{ fontSize: "clamp(1.3rem, 2.5vw, 1.7rem)", fontWeight: 900, color: T.textHeading, letterSpacing: "-0.02em", margin: "0 0 0.35rem 0" }}>
            Đấu Trường Game Ngữ Pháp &amp; Phản Xạ TOEIC
          </h1>
          <p style={{ fontSize: "0.86rem", color: T.textSecondary, margin: "0 0 1rem 0", maxWidth: "600px", lineHeight: 1.5 }}>
            Vừa giải trí đối kháng 1v1 cướp ghế, leo tháp chuỗi thắng bất bại, vừa rèn phản xạ 5 giây bắt bẫy đề thi và nhận XP trực tiếp.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
            <div style={{ padding: "0.45rem 0.85rem", borderRadius: "12px", backgroundColor: T.card, border: `1px solid ${T.border}`, display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
              <span style={{ fontSize: "1rem" }}>🔥</span>
              <div>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: T.textMuted }}>Chuỗi bất bại</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 900, color: T.warning }}>{bestStreak} câu</div>
              </div>
            </div>

            <div style={{ padding: "0.45rem 0.85rem", borderRadius: "12px", backgroundColor: T.card, border: `1px solid ${T.border}`, display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
              <span style={{ fontSize: "1rem" }}>⚔️</span>
              <div>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: T.textMuted }}>Trận thắng PK</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 900, color: T.accent }}>{pvpWins} trận</div>
              </div>
            </div>

            <div style={{ padding: "0.45rem 0.85rem", borderRadius: "12px", backgroundColor: T.card, border: `1px solid ${T.border}`, display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
              <span style={{ fontSize: "1rem" }}>🏆</span>
              <div>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: T.textMuted }}>Top BXH Tuần</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 900, color: T.success }}>18 chuỗi</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 5-GAME BENTO DECK SELECTOR (Desktop Grid + Mobile Horizontal Strip) */}
      <div className="gp-arcade-deck-grid">
        {ARCADE_GAMES_META.map((g, idx) => {
          const isAct = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                questSfx.playTap();
                setActiveGame(g.id);
              }}
              className="ds-focusable"
              style={{
                textAlign: "left",
                padding: "0.95rem 1rem",
                borderRadius: "16px",
                border: isAct ? "2px solid var(--ds-accent)" : `1px solid ${T.border}`,
                backgroundColor: isAct ? "var(--ds-accent-bg)" : T.card,
                boxShadow: isAct ? "0 10px 26px rgba(37, 99, 235, 0.18)" : T.shadowSm,
                transform: isAct ? "translateY(-3px)" : "none",
                transition: "all 0.18s ease",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.55rem",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem", marginBottom: "0.55rem" }}>
                  <ArcadeIcon3D src={g.icon3d} fallback={g.icon} alt={g.title} size={46} />
                  <span
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      padding: "0.18rem 0.5rem",
                      borderRadius: "999px",
                      backgroundColor: isAct ? "var(--ds-accent)" : T.bgElevated,
                      color: isAct ? "#ffffff" : T.textMuted,
                    }}
                  >
                    {g.badge}
                  </span>
                </div>
                <div style={{ fontSize: "0.92rem", fontWeight: 800, color: isAct ? "var(--ds-accent)" : T.textHeading, lineHeight: 1.3 }}>
                  {idx + 1}. {g.title}
                </div>
                <div style={{ fontSize: "0.75rem", color: T.textSecondary, lineHeight: 1.4, marginTop: "0.25rem" }}>
                  {g.desc}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.45rem", borderTop: `1px solid ${T.borderSubtle}`, fontSize: "0.72rem", fontWeight: 800 }}>
                <span style={{ color: T.success }}>{g.rewardLabel}</span>
                <span style={{ color: isAct ? "var(--ds-accent)" : T.textMuted }}>{isAct ? "Đang chơi ●" : "Chơi →"}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. ACTIVE GAME STAGE CONTAINER */}
      <div
        style={{
          backgroundColor: T.card,
          border: `1.5px solid ${T.accentBorder}`,
          borderRadius: "20px",
          padding: "1.4rem 1.55rem",
          boxShadow: T.shadow,
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.6rem", paddingBottom: "0.8rem", borderBottom: `1px solid ${T.borderSubtle}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <ArcadeIcon3D src={activeMeta.icon3d} fallback={activeMeta.icon} alt={activeMeta.title} size={48} />
            <div>
              <h2 style={{ margin: 0, fontSize: "1.14rem", fontWeight: 800, color: T.textHeading }}>
                {activeMeta.title}
              </h2>
              <div style={{ fontSize: "0.78rem", color: T.textSecondary }}>{activeMeta.desc}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <span className="pg-fc-pill pg-fc-pill--sky">{activeMeta.rewardLabel}</span>
            <button
              type="button"
              onClick={() => {
                questSfx.playTap();
                setFeedBatch((b) => b + 1);
              }}
              style={{
                padding: "0.28rem 0.65rem",
                borderRadius: "999px",
                border: `1px solid ${T.border}`,
                backgroundColor: T.bgElevated,
                color: T.textSecondary,
                fontSize: "0.72rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Đổi bộ đề mới ↻
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* GAME 1: PVP BUZZER SEAT-STEALING ARENA (1v1)                      */}
        {/* ================================================================= */}
        {activeGame === "pvp_buzzer" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "0.75rem", alignItems: "center" }}>
              <div
                style={{
                  padding: "0.9rem",
                  borderRadius: "14px",
                  backgroundColor: pvpStatus === "player_seat" ? T.successBg : T.bgElevated,
                  border: `2px solid ${pvpStatus === "player_seat" ? T.success : T.border}`,
                  textAlign: "center",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textMuted }}>{userDisplayName}</div>
                <div style={{ fontSize: "1.75rem", fontWeight: 900, color: T.accent, lineHeight: 1.2, margin: "0.15rem 0" }}>{playerScore}đ</div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: pvpStatus === "player_seat" ? T.success : T.textMuted }}>
                  {pvpStatus === "player_seat" ? `🟢 ĐANG GIỮ GHẾ (${seatTimer}s)` : "Sẵn sàng bấm chuông"}
                </div>
              </div>

              <div style={{ textAlign: "center", padding: "0 0.35rem" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 800, color: T.textMuted }}>PHÒNG {pvpRoomCode}</div>
                <div style={{ fontSize: "1.35rem", fontWeight: 900, color: T.warning, margin: "0.1rem 0" }}>VS</div>
                <div style={{ fontSize: "0.74rem", fontWeight: 800, color: T.textSecondary }}>
                  Vòng {pvpRound + 1}/{pvpQuestions.length}
                </div>
              </div>

              <div
                style={{
                  padding: "0.9rem",
                  borderRadius: "14px",
                  backgroundColor: pvpStatus === "rival_seat" ? T.dangerBg : T.bgElevated,
                  border: `2px solid ${pvpStatus === "rival_seat" ? T.danger : T.border}`,
                  textAlign: "center",
                  transition: "all 0.2s ease",
                  opacity: pvpStatus === "player_seat" ? 0.65 : 1,
                }}
              >
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textMuted }}>Đối thủ (Rank B2)</div>
                <div style={{ fontSize: "1.75rem", fontWeight: 900, color: T.danger, lineHeight: 1.2, margin: "0.15rem 0" }}>{rivalScore}đ</div>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: pvpStatus === "rival_seat" ? T.danger : T.textMuted }}>
                  {pvpStatus === "rival_seat" ? "🔴 ĐANG CƯỚP GHẾ..." : pvpStatus === "player_seat" ? "🔒 BỊ KHÓA GHẾ" : "Đang canh chuông"}
                </div>
              </div>
            </div>

            {/* Tug-of-War Progress Bar */}
            {pvpStatus !== "lobby" && (
              <div style={{ height: "10px", borderRadius: "999px", overflow: "hidden", display: "flex", backgroundColor: T.dangerBg, border: `1px solid ${T.border}` }}>
                <div style={{ width: `${playerBarPct}%`, backgroundColor: T.accent, transition: "width 0.35s ease" }} />
                <div style={{ flex: 1, backgroundColor: T.danger, opacity: 0.8 }} />
              </div>
            )}

            {pvpStatus === "lobby" ? (
              <div style={{ textAlign: "center", padding: "1.1rem 0.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.85rem" }}>
                <img src={MASCOT_PATHS.welcome} alt="Sẵn sàng PK" width={76} height={76} style={{ width: 76, height: 76, objectFit: "contain" }} />
                <p style={{ margin: 0, fontSize: "0.9rem", color: T.textSecondary, maxWidth: "560px", lineHeight: 1.55 }}>
                  Luật chơi giằng co 6 vòng: Cả 2 cùng thấy câu hỏi. Ai bấm <strong>“🔔 CƯỚP GHẾ TRẢ LỜI”</strong> nhanh hơn sẽ khóa ghế đối thủ trong 10 giây. Nếu trả lời sai, đối thủ được quyền phản công cướp điểm!
                </p>
                <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "center" }}>
                  <button
                    type="button"
                    onClick={() => {
                      questSfx.playTap();
                      setPvpRound(0);
                      setPlayerScore(0);
                      setRivalScore(0);
                      setRivalCanSteal(true);
                      setPvpFeedback("");
                      setPvpStatus("open_buzzer");
                    }}
                    className="ds-focusable"
                    style={{
                      minHeight: "46px",
                      padding: "0.6rem 1.55rem",
                      borderRadius: "12px",
                      border: "none",
                      backgroundColor: "var(--ds-btn-primary)",
                      color: "var(--ds-text-on-accent)",
                      fontSize: "0.92rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      boxShadow: "0 6px 18px rgba(37, 99, 235, 0.28)",
                    }}
                  >
                    ⚔️ Bắt Đầu Trận PK Ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextCode = "GP-" + Math.random().toString(36).substring(2, 6).toUpperCase();
                      setPvpRoomCode(nextCode);
                      setCopiedInvite(true);
                      setTimeout(() => setCopiedInvite(false), 2500);
                      if (typeof navigator !== "undefined" && navigator.clipboard) {
                        navigator.clipboard.writeText(`${window.location.origin}/?view=game&game=pvp_buzzer&room=${nextCode}`).catch(() => {});
                      }
                    }}
                    className="ds-focusable"
                    style={{
                      minHeight: "46px",
                      padding: "0.6rem 1.1rem",
                      borderRadius: "12px",
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.bgElevated,
                      color: T.textHeading,
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {copiedInvite ? "✓ Đã copy link phòng!" : `📋 Mời bạn vào phòng (${pvpRoomCode})`}
                  </button>
                </div>
              </div>
            ) : pvpStatus === "finished" ? (
              <div style={{ textAlign: "center", padding: "1rem 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
                <img src={MASCOT_PATHS.celebrate} alt="Kết quả PK" width={80} height={80} style={{ width: 80, height: 80, objectFit: "contain" }} />
                <h3 style={{ margin: 0, fontSize: "1.28rem", fontWeight: 900, color: playerScore >= rivalScore ? T.success : T.warning }}>
                  {playerScore > rivalScore
                    ? "🏆 CHIẾN THẮNG ÁP ĐẢO! BẠN ĐÃ ĐÁNH BẠI ĐỐI THỦ!"
                    : playerScore === rivalScore
                    ? "🤝 HÒA NHAU KỊCH TÍNH!"
                    : "🔥 ĐỐI THỦ NHỈNH HƠN MỘT CHÚT — PHỤC THÙ NGAY!"}
                </h3>
                <p style={{ margin: 0, fontSize: "0.92rem", color: T.textSecondary }}>
                  Tỷ số chung cuộc: <strong>{playerScore}đ</strong> – <strong>{rivalScore}đ</strong> • Thưởng +{playerScore > rivalScore ? 35 : 15} XP
                </p>
                <button
                  type="button"
                  onClick={() => setPvpStatus("lobby")}
                  className="ds-focusable"
                  style={{
                    minHeight: "44px",
                    padding: "0.55rem 1.35rem",
                    borderRadius: "11px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.88rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Đấu trận mới ↻
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <div
                  style={{
                    padding: "1.1rem 1.2rem",
                    borderRadius: "14px",
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.border}`,
                    fontSize: "1.06rem",
                    fontWeight: 700,
                    color: T.textHeading,
                    lineHeight: 1.55,
                  }}
                >
                  {curPvpQ.stem}
                </div>

                {pvpStatus === "open_buzzer" && (
                  <button
                    type="button"
                    onClick={handlePlayerBuzz}
                    className="ds-focusable gp-buzzer-3d"
                    style={{
                      minHeight: "60px",
                      padding: "0.85rem 1.5rem",
                      borderRadius: "16px",
                      border: "none",
                      background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                      color: "#ffffff",
                      fontSize: "1.08rem",
                      fontWeight: 900,
                      cursor: "pointer",
                    }}
                  >
                    🔔 BẤM NHANH CƯỚP GHẾ TRẢ LỜI!
                  </button>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(190px, 100%), 1fr))", gap: "0.6rem" }}>
                  {curPvpQ.options.map((opt, idx) => {
                    const disabled = pvpStatus !== "player_seat";
                    const showRight = pvpStatus === "round_result" && opt === curPvpQ.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={disabled}
                        onClick={() => handlePlayerPvpAnswer(opt)}
                        className="ds-focusable gp-keycap-3d"
                        style={{
                          minHeight: "48px",
                          padding: "0.6rem 0.9rem",
                          borderRadius: "11px",
                          border: `1.5px solid ${showRight ? T.success : T.border}`,
                          backgroundColor: showRight ? T.successBg : T.bgElevated,
                          color: showRight ? T.success : disabled ? T.textMuted : T.textHeading,
                          fontSize: "0.92rem",
                          fontWeight: 700,
                          textAlign: "left",
                          cursor: disabled ? "not-allowed" : "pointer",
                          opacity: pvpStatus === "rival_seat" ? 0.55 : 1,
                        }}
                      >
                        <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                      </button>
                    );
                  })}
                </div>

                {pvpFeedback && (
                  <div
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "12px",
                      backgroundColor: T.bgElevated,
                      border: `1px solid ${T.accentBorder}`,
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      color: T.textHeading,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "0.6rem",
                    }}
                  >
                    <span>{pvpFeedback}</span>
                    {pvpStatus === "round_result" && (
                      <button
                        type="button"
                        onClick={nextPvpRound}
                        className="ds-focusable"
                        style={{
                          minHeight: "40px",
                          padding: "0.45rem 1.15rem",
                          borderRadius: "9px",
                          border: "none",
                          backgroundColor: "var(--ds-btn-primary)",
                          color: "var(--ds-text-on-accent)",
                          fontSize: "0.84rem",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        {pvpRound + 1 >= pvpQuestions.length ? "Xem kết quả PK →" : "Vòng tiếp theo →"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* GAME 2: ENDLESS STREAK LEADERBOARD TOWER                          */}
        {/* ================================================================= */}
        {activeGame === "streak_tower" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.9rem", fontWeight: 900, color: flameColor }}>
                🔥 Tầng hiện tại: {curStreak} {curStreak >= 10 ? "· SIÊU PHẢN XẠ x3" : curStreak >= 5 ? "· COMBO x2" : ""}
              </span>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: T.accent }}>
                Top 1 BXH Tuần: 18 tầng • Kỷ lục của bạn: {bestStreak} tầng
              </span>
            </div>

            {/* Tower Milestone Bar */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.4rem" }}>
              {[3, 6, 10, 18].map((milestone) => {
                const reached = curStreak >= milestone;
                return (
                  <div
                    key={milestone}
                    style={{
                      padding: "0.38rem 0.5rem",
                      borderRadius: "9px",
                      textAlign: "center",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      border: `1.5px solid ${reached ? flameColor : T.border}`,
                      backgroundColor: reached ? `${flameColor}1f` : T.bgElevated,
                      color: reached ? flameColor : T.textMuted,
                      transition: "all 0.2s ease",
                    }}
                  >
                    {reached ? "✓ " : ""}Mốc {milestone}
                  </div>
                );
              })}
            </div>

            {streakOver ? (
              <div style={{ padding: "1.15rem", borderRadius: "14px", backgroundColor: T.dangerBg, border: `1px solid ${T.dangerBorder}`, textAlign: "center" }}>
                <div style={{ fontSize: "1.08rem", fontWeight: 800, color: T.danger, marginBottom: "0.4rem" }}>
                  Chuỗi bất bại dừng lại ở tầng {curStreak}!
                </div>
                <div style={{ fontSize: "0.86rem", color: T.text, marginBottom: "0.7rem" }}>{streakLastTip}</div>
                {curStreakQ?.topicId && (
                  <div style={{ marginBottom: "0.85rem" }}>
                    <a
                      href={`/ngu-phap/${resolveToeicToGrammarQuest({ topicId: curStreakQ.topicId }).fallbackSlug}`}
                      style={{
                        display: "inline-block",
                        padding: "0.35rem 0.8rem",
                        borderRadius: "9px",
                        backgroundColor: T.card,
                        border: `1px solid ${T.accentBorder}`,
                        color: T.accent,
                        fontSize: "0.8rem",
                        fontWeight: 800,
                        textDecoration: "none",
                      }}
                    >
                      📖 Xem công thức bài này →
                    </a>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCurStreak(0);
                    setStreakOver(false);
                    setStreakIdx((i) => i + 1);
                  }}
                  className="ds-focusable"
                  style={{
                    minHeight: "42px",
                    padding: "0.5rem 1.25rem",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.85rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Leo tháp lại từ đầu ↻
                </button>
              </div>
            ) : (
              <>
                <div style={{ padding: "1.05rem 1.15rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}`, fontSize: "1.04rem", fontWeight: 700, color: T.textHeading }}>
                  {curStreakQ.stem}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(185px, 100%), 1fr))", gap: "0.6rem" }}>
                  {curStreakQ.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleStreakPick(opt)}
                      className="ds-focusable gp-keycap-3d"
                      style={{
                        minHeight: "48px",
                        padding: "0.6rem 0.9rem",
                        borderRadius: "11px",
                        border: `1.5px solid ${T.border}`,
                        backgroundColor: T.bgElevated,
                        color: T.textHeading,
                        fontSize: "0.92rem",
                        fontWeight: 700,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* GAME 3: SYNTAX RUSH (3D KEYCAP BLOCK BUILDER + UNDO/RESET)        */}
        {/* ================================================================= */}
        {activeGame === "syntax_rush" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            <div style={{ fontSize: "0.98rem", fontWeight: 700, color: T.textHeading }}>
              Dịch sang câu tiếng Anh chuẩn: “{curSr.vi}”
            </div>

            <div
              style={{
                minHeight: "62px",
                padding: "0.85rem",
                borderRadius: "14px",
                backgroundColor: T.bgElevated,
                border: `2px dashed ${srChecked === "correct" ? T.success : srChecked === "wrong" ? T.danger : T.accentBorder}`,
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                alignItems: "center",
              }}
            >
              {srChosen.length === 0 ? (
                <span style={{ fontSize: "0.82rem", color: T.textMuted }}>Chạm các khối phím 3D bên dưới để ghép câu...</span>
              ) : (
                srChosen.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleSrToggle(c)}
                    className="gp-keycap-3d"
                    style={{
                      padding: "0.42rem 0.8rem",
                      borderRadius: "10px",
                      border: `1.5px solid ${T.accent}`,
                      backgroundColor: T.accentBg,
                      color: T.accent,
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {c}
                  </button>
                ))
              )}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
              {srShuffled.map((chunk) => {
                const used = srChosen.includes(chunk);
                return (
                  <button
                    key={chunk}
                    type="button"
                    disabled={used}
                    onClick={() => handleSrToggle(chunk)}
                    className="gp-keycap-3d"
                    style={{
                      padding: "0.5rem 0.9rem",
                      borderRadius: "10px",
                      border: `1.5px solid ${T.border}`,
                      backgroundColor: used ? T.bgElevated : T.card,
                      color: used ? T.textMuted : T.textHeading,
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: used ? "default" : "pointer",
                      opacity: used ? 0.4 : 1,
                    }}
                  >
                    {chunk}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                onClick={verifySyntaxRush}
                disabled={srChosen.length !== curSr.chunks.length}
                style={{
                  minHeight: "42px",
                  padding: "0.5rem 1.2rem",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "var(--ds-btn-primary)",
                  color: "var(--ds-text-on-accent)",
                  fontSize: "0.85rem",
                  fontWeight: 800,
                  cursor: srChosen.length === curSr.chunks.length ? "pointer" : "not-allowed",
                }}
              >
                Kiểm tra cú pháp (+15 XP)
              </button>
              {srChosen.length > 0 && srChecked !== "correct" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      questSfx.playTap();
                      setSrChecked(null);
                      setSrChosen((prev) => prev.slice(0, -1));
                    }}
                    style={{
                      minHeight: "42px",
                      padding: "0.5rem 0.9rem",
                      borderRadius: "10px",
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.bgElevated,
                      color: T.textHeading,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ↶ Hoàn tác
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      questSfx.playTap();
                      setSrChecked(null);
                      setSrChosen([]);
                    }}
                    style={{
                      minHeight: "42px",
                      padding: "0.5rem 0.9rem",
                      borderRadius: "10px",
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.bgElevated,
                      color: T.textMuted,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Xóa hết
                  </button>
                </>
              )}
              {srChecked === "correct" && (
                <button
                  type="button"
                  onClick={() => {
                    setSrIdx((i) => i + 1);
                    setSrChosen([]);
                    setSrChecked(null);
                  }}
                  style={{
                    minHeight: "42px",
                    padding: "0.5rem 1.15rem",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-success)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.85rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Câu tiếp theo →
                </button>
              )}
            </div>
            {srChecked && (
              <div style={{ fontSize: "0.86rem", fontWeight: 700, color: srChecked === "correct" ? T.success : T.danger }}>
                {srChecked === "correct"
                  ? `✓ Tuyệt vời! ${curSr.tip}`
                  : `✕ Chưa đúng trật tự cú pháp. Gợi ý: ${curSr.tip}`}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* GAME 4: TRAP SPOTTER 5-SECOND SPEED RUN (ENERGY BAR + HIGHLIGHT)  */}
        {/* ================================================================= */}
        {activeGame === "trap_spotter_5s" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.86rem", fontWeight: 800, color: T.warning }}>
                Phán đoán nhanh trong 5 giây: Câu này ĐÚNG hay SAI?
              </span>
              <span
                style={{
                  padding: "0.24rem 0.65rem",
                  borderRadius: "8px",
                  backgroundColor: tsTime <= 2 ? T.dangerBg : T.warningBg,
                  color: tsTime <= 2 ? T.danger : T.warning,
                  fontSize: "0.84rem",
                  fontWeight: 900,
                }}
              >
                ⏱ {tsTime}s • Điểm: {tsScore}
              </span>
            </div>

            {/* Smooth 5s Countdown Energy Bar */}
            <div style={{ height: "8px", borderRadius: "999px", backgroundColor: T.bgElevated, overflow: "hidden", border: `1px solid ${T.border}` }}>
              <div
                style={{
                  height: "100%",
                  width: `${(tsTime / 5) * 100}%`,
                  backgroundColor: tsTime <= 2 ? T.danger : tsTime === 3 ? T.warning : T.success,
                  transition: "width 0.9s linear, background-color 0.25s ease",
                }}
              />
            </div>

            <div style={{ padding: "1.1rem", borderRadius: "12px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}`, fontSize: "1.05rem", fontWeight: 700, color: T.textHeading, lineHeight: 1.55 }}>
              {renderTrapSentence()}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
              <button
                type="button"
                disabled={Boolean(tsResult)}
                onClick={() => handleTsJudge(true)}
                className="gp-keycap-3d"
                style={{
                  minHeight: "48px",
                  borderRadius: "11px",
                  border: `1.5px solid ${T.successBorder}`,
                  backgroundColor: T.successBg,
                  color: T.success,
                  fontSize: "0.94rem",
                  fontWeight: 800,
                  cursor: tsResult ? "default" : "pointer",
                }}
              >
                ✓ CÂU CHUẨN ĐÚNG
              </button>
              <button
                type="button"
                disabled={Boolean(tsResult)}
                onClick={() => handleTsJudge(false)}
                className="gp-keycap-3d"
                style={{
                  minHeight: "48px",
                  borderRadius: "11px",
                  border: `1.5px solid ${T.dangerBorder}`,
                  backgroundColor: T.dangerBg,
                  color: T.danger,
                  fontSize: "0.94rem",
                  fontWeight: 800,
                  cursor: tsResult ? "default" : "pointer",
                }}
              >
                ✕ CÓ BẪY SAI
              </button>
            </div>

            {tsResult && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.86rem", fontWeight: 700, color: tsResult.ok ? T.success : T.danger }}>
                  {tsResult.msg}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTsIdx((i) => i + 1);
                    setTsTime(5);
                    setTsResult(null);
                  }}
                  style={{
                    minHeight: "40px",
                    padding: "0.45rem 1.05rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Câu 5s tiếp theo →
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* GAME 5: COLLOCATION WHEEL (SVG SPINNING WHEEL + TTS AUDIO)        */}
        {/* ================================================================= */}
        {activeGame === "collocation_wheel" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
            <div style={{ padding: "1.15rem", borderRadius: "16px", backgroundColor: T.bgElevated, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", gap: "1.25rem", flexWrap: "wrap" }}>
              {/* Interactive Mini SVG Wheel */}
              <div style={{ position: "relative", width: 74, height: 74, flexShrink: 0 }}>
                <div style={{ position: "absolute", top: -6, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "10px solid #f59e0b", zIndex: 2 }} />
                <svg
                  viewBox="0 0 100 100"
                  width="74"
                  height="74"
                  style={{
                    animation: cwSpinning ? "gpWheelSpin 0.65s cubic-bezier(0.2, 0.8, 0.2, 1)" : "none",
                    filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.12))",
                  }}
                >
                  <circle cx="50" cy="50" r="46" fill="#fff" stroke="#cbd5e1" strokeWidth="4" />
                  <path d="M50,50 L50,4 A46,46 0 0,1 96,50 Z" fill="#34d399" />
                  <path d="M50,50 L96,50 A46,46 0 0,1 50,96 Z" fill="#60a5fa" />
                  <path d="M50,50 L50,96 A46,46 0 0,1 4,50 Z" fill="#fbbf24" />
                  <path d="M50,50 L4,50 A46,46 0 0,1 50,4 Z" fill="#a78bfa" />
                  <circle cx="50" cy="50" r="12" fill="#f59e0b" stroke="#fff" strokeWidth="3" />
                </svg>
              </div>

              <div style={{ textAlign: "left" }}>
                <div>
                  <span style={{ fontSize: "1.45rem", fontWeight: 900, color: T.accent }}>
                    {cwSpinning ? "..." : curCw.baseWord}
                  </span>
                  <span style={{ fontSize: "1.25rem", fontWeight: 700, color: cwPicked === curCw.answer ? T.success : T.textMuted }}>
                    {cwPicked === curCw.answer ? ` ${curCw.answer}` : " + [ ? ]"}
                  </span>
                </div>
                <div style={{ fontSize: "0.84rem", color: T.textSecondary, marginTop: "0.25rem" }}>
                  Nghĩa mục tiêu: <strong>{curCw.meaningVi}</strong>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: "0.6rem" }}>
              {curCw.options.map((opt) => {
                const isRight = cwPicked && opt === curCw.answer;
                const isWrong = cwPicked === opt && opt !== curCw.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(cwPicked) || cwSpinning}
                    onClick={() => handleCwPick(opt)}
                    className="gp-keycap-3d"
                    style={{
                      minHeight: "46px",
                      padding: "0.55rem 0.9rem",
                      borderRadius: "11px",
                      border: `1.5px solid ${isRight ? T.success : isWrong ? T.danger : T.border}`,
                      backgroundColor: isRight ? T.successBg : isWrong ? T.dangerBg : T.bgElevated,
                      color: isRight ? T.success : isWrong ? T.danger : T.textHeading,
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      cursor: cwPicked ? "default" : "pointer",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {cwPicked && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => speakEnglish(curCw.exampleEn)}
                    style={{
                      padding: "0.3rem 0.65rem",
                      borderRadius: "8px",
                      border: `1px solid ${T.accentBorder}`,
                      backgroundColor: T.accentBg,
                      color: T.accent,
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    🔊 Nghe câu mẫu
                  </button>
                  <span style={{ fontSize: "0.86rem", color: T.text }}>
                    “{curCw.exampleEn}”
                  </span>
                </div>
                <button
                  type="button"
                  onClick={spinNextCollocation}
                  style={{
                    minHeight: "40px",
                    padding: "0.45rem 1.05rem",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "var(--ds-btn-primary)",
                    color: "var(--ds-text-on-accent)",
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  🎡 Quay cụm tiếp theo →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
