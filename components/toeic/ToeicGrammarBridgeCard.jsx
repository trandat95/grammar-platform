import React from "react";
import { KitIcon } from "../ui-2026/KitIcon";
import { ToeicBadge } from "./ui";
import { resolveToeicToGrammarQuest } from "../../lib/toeic/toeic-grammar-bridge";
import { rerouteWeakTopicsByRootCause } from "../../lib/ds/knowledge-dependency-graph";

/**
 * Phase 13 (Milestone C.2): Automated Remedial Bridge Card
 * Converts TOEIC weak grammar topics / cognitive error patterns into a 1-tap
 * 3-Minute Commuter Quest (`/?view=study&track=commuter&...`) inside the Grammar Quest Engine.
 */
export default function ToeicGrammarBridgeCard({
  weakTopics = [],
  errorPatterns = [],
  masteryMap = {},
  title = "Cầu Nối Vá Lỗ Hổng Ngữ Pháp Bằng Quest 3 Phút",
  subtitle = "Hệ thống tự động liên kết các câu sai TOEIC sang đúng bài Quest tương tác 3 phút để sửa dứt điểm tận gốc.",
}) {
  const bridgeItems = [];
  const seenLessons = new Set();
  const routedWeakTopics = rerouteWeakTopicsByRootCause(weakTopics, masteryMap);

  for (const wt of routedWeakTopics) {
    const resolved = resolveToeicToGrammarQuest({
      topicId: wt.topicId || wt.grammar_topic_id,
      topicNameVi: wt.isRootCauseRerouted ? "" : (wt.topicName || wt.topic_name_vi),
    });
    if (!seenLessons.has(resolved.lessonCode)) {
      seenLessons.add(resolved.lessonCode);
      bridgeItems.push({
        key: `wt_${resolved.lessonCode}`,
        badge: wt.isRootCauseRerouted
          ? "Ưu tiên vá gốc rễ trước"
          : wt.wrongOrSkipped
          ? `Sai ${wt.wrongOrSkipped} câu`
          : "Ưu tiên vá ngay",
        sourceLabel: wt.topicName || wt.topic_name_vi || resolved.grammarTitleVi,
        isRootCauseRerouted: Boolean(wt.isRootCauseRerouted),
        rootCauseReasonVi: wt.rootCauseReasonVi || "",
        ...resolved,
      });
    }
  }

  for (const err of errorPatterns || []) {
    const resolved = resolveToeicToGrammarQuest({
      errorCode: err.code,
      topicNameVi: err.name_vi,
    });
    if (!seenLessons.has(resolved.lessonCode)) {
      seenLessons.add(resolved.lessonCode);
      bridgeItems.push({
        key: `err_${resolved.lessonCode}`,
        badge: err.occurrence_count ? `Dính bẫy ${err.occurrence_count} lần` : "Bẫy nhận thức",
        sourceLabel: err.name_vi || resolved.grammarTitleVi,
        ...resolved,
      });
    }
  }

  if (bridgeItems.length === 0) return null;

  return (
    <div
      className="toeic-card"
      style={{
        padding: "1.2rem 1.35rem",
        border: "1.5px solid var(--ds-accent-border)",
        background: "linear-gradient(135deg, var(--ds-card) 0%, var(--ds-accent-bg) 100%)",
        display: "flex",
        flexDirection: "column",
        gap: "0.85rem",
      }}
    >
      <div className="toeic-flex-between" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
        <div>
          <ToeicBadge variant="primary" icon="bolt">
            Phase 13 · Unified Adaptive Brain (TOEIC ↔ Quest 3 Phút)
          </ToeicBadge>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 800, margin: "0.4rem 0 0.2rem 0", color: "var(--ds-text-heading)" }}>
            {title}
          </h3>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ds-text-secondary)", lineHeight: 1.5 }}>
            {subtitle}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(270px, 100%), 1fr))", gap: "0.75rem" }}>
        {bridgeItems.slice(0, 4).map((item) => (
          <div
            key={item.key}
            style={{
              padding: "0.9rem 1rem",
              borderRadius: "0.85rem",
              backgroundColor: "var(--ds-card)",
              border: "1px solid var(--ds-border)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "0.65rem",
            }}
          >
            <div>
              <div className="toeic-flex-between" style={{ gap: "0.4rem", marginBottom: "0.35rem" }}>
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 800,
                    padding: "0.16rem 0.5rem",
                    borderRadius: "999px",
                    backgroundColor: "var(--ds-danger-bg)",
                    color: "var(--ds-danger)",
                    border: "1px solid var(--ds-danger-border)",
                  }}
                >
                  {item.badge}
                </span>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--ds-text-muted)" }}>
                  Chương {item.chapterNumber}
                </span>
              </div>

              <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "var(--ds-text-heading)", lineHeight: 1.35 }}>
                {item.grammarTitleVi}
              </div>

              <div style={{ fontSize: "0.78rem", color: "var(--ds-text-secondary)", marginTop: "0.3rem", lineHeight: 1.45 }}>
                <strong>Quy tắc cốt lõi:</strong> {item.quickRuleVi}
              </div>

              {item.isRootCauseRerouted && item.rootCauseReasonVi && (
                <div
                  style={{
                    marginTop: "0.45rem",
                    padding: "0.4rem 0.55rem",
                    borderRadius: "8px",
                    backgroundColor: "var(--ds-warning-bg, var(--ds-bg-elevated))",
                    border: "1px solid var(--ds-warning-border, var(--ds-border))",
                    fontSize: "0.73rem",
                    fontWeight: 700,
                    color: "var(--ds-warning)",
                    lineHeight: 1.4,
                  }}
                >
                  Ưu tiên vá gốc rễ trước: {item.rootCauseReasonVi}
                </div>
              )}
            </div>

            <a
              href={item.questHref}
              target="_blank"
              rel="noopener noreferrer"
              className="toeic-btn toeic-btn-primary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.35rem",
                fontSize: "0.8rem",
                fontWeight: 800,
                padding: "0.5rem 0.9rem",
                textDecoration: "none",
              }}
              title="Mở bài Quest 3 phút ở tab mới để giữ nguyên tiến độ trang hiện tại"
            >
              <KitIcon name="bolt" size={14} />
              <span>Vá lỗ hổng bằng Quest 3 phút ↗</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
