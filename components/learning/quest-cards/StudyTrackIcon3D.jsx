import React, { useState } from "react";

const TRACK_ICON_MAP = {
  foundation: {
    base: "/assets/study/track-foundation",
    fallback: "🌱",
    alt: "Đường học Từ gốc",
  },
  commuter: {
    base: "/assets/study/track-commuter",
    fallback: "⚡",
    alt: "Đường học Ôn nhanh 3 phút",
  },
  mastery: {
    base: "/assets/study/track-mastery",
    fallback: "🔥",
    alt: "Đường học Săn bẫy Nâng cao",
  },
};

/**
 * Phase 18 (M18.1): WebP-first 3D Clay Icon for 3 Adaptive Study Tracks
 * Fallback chain: .webp -> .png -> emoji (zero broken-image risk)
 */
export default function StudyTrackIcon3D({ trackId = "foundation", size = 34 }) {
  const [step, setStep] = useState(0);
  const meta = TRACK_ICON_MAP[trackId] || TRACK_ICON_MAP.foundation;
  const activeSrc = step === 0 ? `${meta.base}.webp` : step === 1 ? `${meta.base}.png` : "";

  if (!activeSrc) {
    return (
      <span
        aria-hidden="true"
        style={{ fontSize: Math.round(size * 0.62), lineHeight: 1, display: "inline-block" }}
      >
        {meta.fallback}
      </span>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={meta.alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setStep((s) => s + 1)}
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: "10px",
        display: "block",
        flexShrink: 0,
        filter: "drop-shadow(0 3px 8px rgba(15, 23, 42, 0.14))",
      }}
    />
  );
}
