import React, { useState } from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import { questSfx } from "../../../lib/audio/quest-sfx";

/**
 * Milestone M12.4: Viral Mastery Share Card
 * Generates a crisp 1200x630 PNG achievement card client-side via HTML5 Canvas
 * (zero server load, instant download or Web Share API share on mobile/desktop).
 */
export default function ViralMasteryShareButton({
  lessonTitle = "Ngữ pháp Tiếng Anh",
  accuracyPct = 100,
  maxCombo = 3,
  trackLabel = "Học Tương Tác",
  isLight = false,
  onShared,
}) {
  const T = getThemeTokens(isLight);
  const [sharing, setSharing] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState("");

  const renderAchievementPngBlob = () =>
    new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 1200, 630);
      grad.addColorStop(0, "#090d16");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 630);

      // Decorative accent border
      ctx.strokeStyle = "#06b6d4";
      ctx.lineWidth = 6;
      ctx.strokeRect(28, 28, 1144, 574);

      // Brand header
      ctx.fillStyle = "#22d3ee";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("GRAMMARPRO.IO.VN  •  CHỨNG NHẬN HOÀN THÀNH QUEST", 72, 96);

      // Lesson Title
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 48px sans-serif";
      const safeTitle = String(lessonTitle || "Chuyên đề Ngữ pháp").slice(0, 42);
      ctx.fillText(safeTitle, 72, 185);

      // Subtitle track
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 26px sans-serif";
      ctx.fillText(`Chế độ: ${trackLabel}  •  +25 XP`, 72, 238);

      // Metric Boxes
      const drawStat = (x, label, value, color) => {
        ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
        ctx.fillRect(x, 290, 320, 180);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, 290, 320, 180);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(label, x + 28, 342);

        ctx.fillStyle = color;
        ctx.font = "bold 56px sans-serif";
        ctx.fillText(value, x + 28, 422);
      };

      drawStat(72, "ĐỘ CHÍNH XÁC", `${accuracyPct}%`, "#22c55e");
      drawStat(432, "MAX COMBO", `x${Math.max(1, maxCombo)}`, "#f59e0b");
      drawStat(792, "ĐIỂM THƯỞNG", "+25 XP", "#38bdf8");

      // Footer CTA
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 22px sans-serif";
      ctx.fillText("Thử thách phản xạ ngữ pháp 60 giây miễn phí tại https://grammarpro.io.vn/ngu-phap", 72, 552);

      canvas.toBlob((blob) => resolve(blob), "image/png");
    });

  const handleShareCard = async () => {
    questSfx.playTap();
    setSharing(true);
    setCopiedMsg("");
    try {
      const blob = await renderAchievementPngBlob();
      const shareUrl = "https://grammarpro.io.vn/ngu-phap";
      const shareText = `Mình vừa làm chủ "${lessonTitle}" trên GrammarPro với độ chính xác ${accuracyPct}% (Combo x${Math.max(1, maxCombo)})! Thử thách 60s tại: ${shareUrl}`;

      if (blob && typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
        const file = new File([blob], "grammarpro-mastery.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Thành tích GrammarPro: ${lessonTitle}`,
            text: shareText,
            files: [file],
          });
          if (typeof onShared === "function") onShared("native_share");
          return;
        }
      }

      // Desktop fallback: download PNG card + copy share link
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "grammarpro-mastery-card.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText).catch(() => {});
      }
      setCopiedMsg("Đã tải thẻ ảnh thành tích & sao chép link chia sẻ!");
      if (typeof onShared === "function") onShared("download_png");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "0.35rem" }}>
      <button
        type="button"
        disabled={sharing}
        onClick={handleShareCard}
        className="ds-focusable"
        style={{
          minHeight: "44px",
          padding: "0.6rem 1.1rem",
          borderRadius: "10px",
          border: `1px solid ${T.warningBorder}`,
          backgroundColor: T.warningBg,
          color: T.warning,
          fontSize: "0.82rem",
          fontWeight: 800,
          cursor: sharing ? "wait" : "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.38rem",
        }}
      >
        <KitIcon name="trophy" size={14} />
        <span>{sharing ? "Đang tạo thẻ..." : "Chia sẻ thẻ thành tích"}</span>
      </button>
      {copiedMsg && (
        <span style={{ fontSize: "0.72rem", fontWeight: 700, color: T.success }}>
          {copiedMsg}
        </span>
      )}
    </div>
  );
}
