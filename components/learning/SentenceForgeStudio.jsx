import React, { useState, useMemo } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";
import KitIcon from "../ui-2026/KitIcon";
import { questSfx } from "../../lib/audio/quest-sfx";

const WORKPLACE_PROMPTS = [
  // Category 1: Email & Client Communication
  {
    id: "sf_1",
    group: "Email Đối Tác",
    category: "Email Công Sở • Câu Điều Kiện Loại 1",
    scenarioVi: "Viết 1 câu lịch sự báo với khách hàng rằng: Nếu họ gửi bản hợp đồng đã ký trước thứ Sáu, chúng ta sẽ bắt đầu dự án vào thứ Hai.",
    requiredKeywords: ["if", "sign", "will"],
    forbiddenRegex: /\bif\b[^,]*\bwill\b/i,
    forbiddenHint: "Lỗi bẫy phổ biến: Không dùng 'will' bên trong mệnh đề 'If' (dùng Hiện tại đơn ở vế If).",
    minWords: 8,
    sampleEn: "If you send the signed contract by Friday, we will start the project on Monday.",
    grammarTip: "Cấu trúc Điều kiện loại 1: If + S + V(hiện tại đơn), S + will + V-bare.",
  },
  {
    id: "sf_2",
    group: "Email Đối Tác",
    category: "Đề Xuất Lịch Họp • Lời Mời Lịch Sự (Would like / Could)",
    scenarioVi: "Viết 1 câu mời đối tác tham gia cuộc họp trực tuyến vào sáng mai để thảo luận về ngân sách.",
    requiredKeywords: ["meeting", "discuss"],
    minWords: 7,
    sampleEn: "We would like to invite you to an online meeting tomorrow morning to discuss the budget.",
    grammarTip: "Dùng 'would like to V' hoặc 'could we schedule...' để giữ văn phong email thương mại trang trọng.",
  },
  {
    id: "sf_3",
    group: "Email Đối Tác",
    category: "Xin Lỗi & Xử Lý Sự Cố • Mệnh Đề Lý Do",
    scenarioVi: "Viết 1 câu xin lỗi khách hàng về sự chậm trễ giao hàng do thời tiết xấu.",
    requiredKeywords: ["apologize", "delay"],
    minWords: 7,
    sampleEn: "We sincerely apologize for the delivery delay caused by severe weather conditions.",
    grammarTip: "Cấu trúc chuẩn: apologize to [someone] for [noun / V-ing].",
  },
  // Category 2: Progress Reports & Updates
  {
    id: "sf_4",
    group: "Báo Cáo Tiến Độ",
    category: "Báo Cáo Tiến Độ • Thì Hiện Tại Hoàn Thành",
    scenarioVi: "Viết 1 câu báo cáo sếp rằng: Đội ngũ kỹ thuật đã hoàn thành việc kiểm tra hệ thống kể từ sáng nay.",
    requiredKeywords: ["have", "since"],
    minWords: 7,
    sampleEn: "The technical team has completed the system check since this morning.",
    grammarTip: "Dùng Hiện tại hoàn thành (have/has + V3/ed) khi có mốc thời gian 'since + mốc quá khứ'.",
  },
  {
    id: "sf_5",
    group: "Báo Cáo Tiến Độ",
    category: "Cam Kết Mốc Thời Gian • Thì Tương Lai Hoàn Thành",
    scenarioVi: "Viết 1 câu cam kết: Trước cuối tuần này, chúng tôi sẽ hoàn tất toàn bộ báo cáo tài chính.",
    requiredKeywords: ["by", "will"],
    minWords: 7,
    sampleEn: "By the end of this week, we will have completed the entire financial report.",
    grammarTip: "Cụm 'By + mốc tương lai' thường đi kèm Tương lai hoàn thành (will have + V3/ed).",
  },
  {
    id: "sf_6",
    group: "Báo Cáo Tiến Độ",
    category: "Phối Hợp Thời Gian • As soon as / When",
    scenarioVi: "Viết 1 câu thông báo: Ngay khi ban giám đốc phê duyệt kế hoạch, chúng ta sẽ triển khai chiến dịch.",
    requiredKeywords: ["as soon as", "will"],
    forbiddenRegex: /\bas soon as\b[^,]*\bwill\b/i,
    forbiddenHint: "Lỗi bẫy thời gian: Sau 'as soon as' dùng Hiện tại đơn, không dùng 'will'.",
    minWords: 8,
    sampleEn: "As soon as the board approves the plan, we will launch the campaign.",
    grammarTip: "Mệnh đề trạng ngữ chỉ thời gian (as soon as / once / when) luôn chia Hiện tại đơn.",
  },
  // Category 3: Negotiation & Strategy
  {
    id: "sf_7",
    group: "Đàm Phán & Chiến Lược",
    category: "Thương Lượng Đối Tác • Nhượng Bộ (Despite / Although)",
    scenarioVi: "Viết 1 câu chuyên nghiệp: Mặc dù ngân sách bị cắt giảm, bộ phận marketing vẫn đạt được mục tiêu doanh số.",
    requiredKeywords: ["despite", "although"],
    matchAnyKeyword: true,
    minWords: 8,
    sampleEn: "Despite the budget cut, the marketing department still achieved its sales target.",
    grammarTip: "Dùng 'Despite + Cụm danh từ' hoặc 'Although + Mệnh đề (S + V)' để diễn đạt sự nhượng bộ.",
  },
  {
    id: "sf_8",
    group: "Đàm Phán & Chiến Lược",
    category: "Mệnh Đề Quan Hệ Sở Hữu • Whose + Noun",
    scenarioVi: "Viết 1 câu giới thiệu: Chúng tôi hợp tác với một công ty logistics có mạng lưới kho bãi phủ sóng toàn quốc.",
    requiredKeywords: ["whose"],
    minWords: 7,
    sampleEn: "We partnered with a logistics company whose warehouse network covers the entire country.",
    grammarTip: "Dùng đại từ quan hệ 'whose + Danh từ không mạo từ' để chỉ quyền sở hữu.",
  },
  {
    id: "sf_9",
    group: "Đàm Phán & Chiến Lược",
    category: "So Sánh Hiệu Suất • Much / Significantly + So sánh hơn",
    scenarioVi: "Viết 1 câu nhận định: Phần mềm mới giúp quy trình xử lý đơn hàng nhanh hơn đáng kể so với hệ thống cũ.",
    requiredKeywords: ["than"],
    minWords: 7,
    sampleEn: "The new software makes order processing significantly faster than the old system.",
    grammarTip: "Nhấn mạnh so sánh hơn bằng trạng từ: much / far / significantly + Adj-er / more Adj + than.",
  },
  // Category 4: Operations & Announcements
  {
    id: "sf_10",
    group: "Vận Hành & Thông Báo",
    category: "Thông Báo Vận Hành • Câu Bị Động",
    scenarioVi: "Viết 1 câu thông báo: Tất cả đơn hàng quốc tế sẽ được giao trong vòng 3 ngày làm việc.",
    requiredKeywords: ["will", "be"],
    minWords: 7,
    sampleEn: "All international orders will be delivered within three business days.",
    grammarTip: "Câu Bị động tương lai: S + will + be + V3/ed (+ within + khoảng thời gian).",
  },
  {
    id: "sf_11",
    group: "Vận Hành & Thông Báo",
    category: "Quy Định Nội Bộ • Bắt Buộc (Must / Required to)",
    scenarioVi: "Viết 1 câu quy định: Tất cả nhân viên tham dự hội thảo an toàn phải ký tên vào danh sách.",
    requiredKeywords: ["employees", "must"],
    minWords: 7,
    sampleEn: "All employees attending the safety workshop must sign the attendance sheet.",
    grammarTip: "Có thể dùng rút gọn mệnh đề quan hệ chủ động (V-ing) ngay sau danh từ 'employees'.",
  },
  {
    id: "sf_12",
    group: "Vận Hành & Thông Báo",
    category: "Tối Ưu Quy Trình • Keep / Make + Object + Adjective",
    scenarioVi: "Viết 1 câu mô tả: Hệ thống tự động hóa giữ cho dữ liệu khách hàng luôn chính xác và bảo mật.",
    requiredKeywords: ["keep", "customer"],
    minWords: 7,
    sampleEn: "The automated system keeps customer data accurate and secure.",
    grammarTip: "Cấu trúc 'keep + Object + Adjective' dùng tính từ (không dùng trạng từ -ly) sau tân ngữ.",
  },
];

const GROUPS = ["Tất cả", "Email Đối Tác", "Báo Cáo Tiến Độ", "Đàm Phán & Chiến Lược", "Vận Hành & Thông Báo"];

/**
 * Milestone M14.4 + Polish: Sentence Forge Studio (12 Workplace Scenarios + Anti-Trap Grammar Rubric)
 */
export default function SentenceForgeStudio({
  isLight = false,
  hasVipAccess = false,
  onRequireVip,
  onAwardXp,
}) {
  const T = getThemeTokens(isLight);
  const [selectedGroup, setSelectedGroup] = useState("Tất cả");
  const [promptIdx, setPromptIdx] = useState(0);
  const [userSentence, setUserSentence] = useState("");
  const [evaluation, setEvaluation] = useState(null);

  const visiblePrompts = useMemo(() => {
    if (selectedGroup === "Tất cả") return WORKPLACE_PROMPTS;
    return WORKPLACE_PROMPTS.filter((p) => p.group === selectedGroup);
  }, [selectedGroup]);

  const current = visiblePrompts[promptIdx % Math.max(1, visiblePrompts.length)] || WORKPLACE_PROMPTS[0];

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

    const hitForbiddenTrap = current.forbiddenRegex ? current.forbiddenRegex.test(raw) : false;
    const lengthOk = words.length >= current.minWords;

    let score = 40;
    if (matchedKeywords) score += 35;
    if (lengthOk) score += 15;
    if (startsCapital && endsPunct) score += 10;
    if (hitForbiddenTrap) score = Math.max(45, score - 30);

    const passed = score >= 80 && !hitForbiddenTrap;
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
      hitForbiddenTrap,
      lengthOk,
      mechanicsOk: startsCapital && endsPunct,
    });
  };

  const handleNextPrompt = () => {
    if (!hasVipAccess && promptIdx >= 2) {
      if (typeof onRequireVip === "function") {
        onRequireVip({
          title: "Mở khóa trọn bộ 12 Tình huống Sentence Forge (VIP)",
          description: "Luyện đặt câu thương mại, viết email đối tác, báo cáo tiến độ và nhận chấm bẫy ngữ pháp tự động.",
        });
      }
      return;
    }
    questSfx.playTap();
    setPromptIdx((i) => (i + 1) % visiblePrompts.length);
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
          <span>SENTENCE FORGE · 12 TÌNH HUỐNG VIẾT CÔNG SỞ</span>
        </span>
        <span style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textSecondary }}>
          Tình huống {(promptIdx % visiblePrompts.length) + 1} / {visiblePrompts.length} • {current.category}
        </span>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
        {GROUPS.map((grp) => {
          const active = selectedGroup === grp;
          return (
            <button
              key={grp}
              type="button"
              onClick={() => {
                setSelectedGroup(grp);
                setPromptIdx(0);
                setUserSentence("");
                setEvaluation(null);
              }}
              className="ds-focusable"
              style={{
                padding: "0.28rem 0.7rem",
                borderRadius: "999px",
                border: `1px solid ${active ? T.accentBorder : T.border}`,
                backgroundColor: active ? T.accentBg : T.bgElevated,
                color: active ? T.accent : T.textSecondary,
                fontSize: "0.74rem",
                fontWeight: active ? 800 : 600,
                cursor: "pointer",
              }}
            >
              {grp}
            </button>
          );
        })}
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
            Điểm cấu trúc: {evaluation.score}/100 — {evaluation.passed ? "Đạt chuẩn giao tiếp công sở! (+20 XP)" : "Cần chỉnh sửa lại cấu trúc câu"}
          </div>
          {evaluation.hitForbiddenTrap && current.forbiddenHint && (
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: T.danger }}>
              ⚠️ {current.forbiddenHint}
            </div>
          )}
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
