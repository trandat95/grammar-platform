import React from "react";
import { getThemeTokens } from "../../../lib/tokens/design-tokens";
import KitIcon from "../../ui-2026/KitIcon";
import StudyTrackIcon3D from "./StudyTrackIcon3D";
import { QUEST_TRACKS } from "../../../lib/learning/lesson-quest-builder";

/**
 * Milestone M11.3: 3-Track Smart Entry Selector Header
 * Allows learners to switch seamlessly between Foundation (Người mới),
 * Commuter 3-min (Người đi làm), and Mastery Speed Blitz (650+ / VIP).
 */
export default function TrackSelectorHeader({
  track = "foundation",
  onSelectTrack,
  hasVipAccess = false,
  isLight = false,
  reducedMotion = false,
}) {
  const T = getThemeTokens(isLight);

  return (
    <div
      role="tablist"
      aria-label="Chọn lộ trình học tương tác"
      className="gp-track-selector-grid"
    >
      {QUEST_TRACKS.map((t) => {
        const isActive = track === t.id;
        const isLocked = t.id === "mastery" && !hasVipAccess;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTrack && onSelectTrack(t.id)}
            className="ds-focusable gp-track-selector-btn"
            style={{
              textAlign: "left",
              minHeight: "64px",
              padding: "0.65rem 0.85rem",
              borderRadius: "10px",
              border: `1.5px solid ${
                isActive
                  ? t.id === "mastery"
                    ? T.warning
                    : T.accent
                  : T.border
              }`,
              backgroundColor: isActive
                ? t.id === "mastery"
                  ? T.warningBg
                  : T.accentBg
                : T.card,
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "0.22rem",
              transition: reducedMotion ? "none" : "all 0.15s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  color: isActive
                    ? t.id === "mastery"
                      ? T.warning
                      : T.accent
                    : T.textHeading,
                }}
              >
                <StudyTrackIcon3D trackId={t.id} size={28} />
                {isLocked && <KitIcon name="lock" size={12} />}
                <span>{t.label}</span>
              </span>
              <span
                className="gp-track-selector-meta"
                style={{
                  fontSize: "0.66rem",
                  fontWeight: 700,
                  padding: "0.1rem 0.42rem",
                  borderRadius: "999px",
                  backgroundColor: isLocked || t.id === "mastery" ? T.warningBg : T.bgElevated,
                  color: isLocked || t.id === "mastery" ? T.warning : T.textMuted,
                  border: `1px solid ${isLocked || t.id === "mastery" ? T.warningBorder : T.borderSubtle}`,
                }}
              >
                {isLocked ? "VIP" : t.badge}
              </span>
            </div>
            <span className="gp-track-selector-desc" style={{ fontSize: "0.72rem", color: T.textMuted, lineHeight: 1.35 }}>
              {t.subtitle}
            </span>
          </button>
        );
      })}
    </div>
  );
}
