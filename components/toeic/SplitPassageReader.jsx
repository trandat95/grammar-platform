import React, { useState, useEffect, useMemo, useRef } from "react";
import { getThemeTokens } from "../../lib/tokens/design-tokens";

const DOC_TYPE_LABELS = {
  email: "EMAIL THƯƠNG MẠI",
  memo: "THÔNG BÁO NỘI BỘ (MEMO)",
  letter: "THƯ TÍN DOANH NGHIỆP",
  text_message: "CHUỖI TIN NHẮN",
  chat: "HỘI THOẠI TRỰC TUYẾN",
  article: "BÀI BÁO / TIN TỨC",
  notice: "THÔNG BÁO CHÍNH THỨC",
  advertisement: "QUẢNG CÁO / TUYỂN DỤNG",
  schedule: "LỊCH TRÌNH / BIỂU BẢNG",
  invoice: "HÓA ĐƠN / CHỨNG TỪ",
  form: "BIỂU MẪU",
};

function detectDocumentSkin(passage = {}) {
  const rawType = String(passage.type || passage.doc_type || "").toLowerCase();
  const text = String(passage.content || passage.text || "");
  if (rawType.includes("chat") || rawType.includes("text_message") || rawType.includes("message")) return "chat";
  if (rawType.includes("email") || rawType.includes("memo") || rawType.includes("letter")) return "email";
  if (rawType.includes("invoice") || rawType.includes("schedule") || rawType.includes("form")) return "table_doc";
  if (/^(To|From|Date|Subject)\s*:/im.test(text)) return "email";
  if (/\b\d{1,2}:\d{2}\s*(AM|PM|am|pm)\b/.test(text) && text.split("\n").length >= 3) return "chat";
  return rawType || "article";
}

function parseEmailHeaders(text = "") {
  const lines = String(text || "").split("\n");
  const headers = [];
  let bodyStartIdx = 0;
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i].trim();
    const m = line.match(/^(To|From|Date|Sent|Subject|Cc)\s*:\s*(.+)$/i);
    if (m) {
      headers.push({ key: m[1], value: m[2] });
      bodyStartIdx = i + 1;
    } else if (line === "" && headers.length > 0) {
      bodyStartIdx = i + 1;
      break;
    } else if (headers.length > 0) {
      break;
    }
  }
  return {
    headers,
    bodyText: headers.length > 0 ? lines.slice(bodyStartIdx).join("\n").trim() : text,
  };
}

function parseChatMessages(text = "") {
  const lines = String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const messages = [];
  const speakers = [];

  for (const line of lines) {
    // Match patterns like "Minh Tran [10:15 AM]: Hello..." or "Sarah (9:30): Hi..."
    const m = line.match(/^([A-Za-zÀ-ỹ\s.'-]+?)\s*[\[(]?\s*(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)\s*[\])]?\s*[:\-]\s*(.+)$/);
    if (m) {
      const sender = m[1].trim();
      if (!speakers.includes(sender)) speakers.push(sender);
      messages.push({
        sender,
        time: m[2].trim(),
        body: m[3].trim(),
        side: speakers.indexOf(sender) % 2 === 1 ? "right" : "left",
      });
    } else if (messages.length > 0) {
      messages[messages.length - 1].body += " " + line;
    } else {
      return null; // Fallback to standard article rendering if not structured chat
    }
  }
  return messages.length >= 2 ? messages : null;
}

/**
 * Phase 21 (Milestone M21.2): Enhanced SplitPassageReader 2.0 (Part 6 & Part 7)
 * - 5 Smart Document Skins: Email/Memo Header Box, Chat Bubbles, Article/Notice, Schedule/Invoice Tables
 * - Part 6 Two-Way Interactive Inline Blanks: highlights active blank, previews selected option live, grades post-submit
 * - E-Reader Comfort Bar: 3 font sizes (15/17/19px), warm paper reading mode, single-tab vs stacked view toggle
 * - 1-Tap Vocab Chips linked to 1,919 Flashcards FSRS
 * - Evidence X-Ray Auto-Highlight with explicit [Dẫn chứng Qxxx] badges
 */
export default function SplitPassageReader({
  passages = [],
  questions = [],
  answers = {},
  activeQuestionId = null,
  isSubmitted = false,
  onSelectQuestion,
  onSaveFlashcard,
  isLight = false,
}) {
  const T = getThemeTokens(isLight);
  const [activeDocTab, setActiveDocTab] = useState(0);
  const [viewLayout, setViewLayout] = useState("tabs"); // 'tabs' | 'stacked'
  const [fontStep, setFontStep] = useState(1); // 0: 15px, 1: 16.5px, 2: 18.5px
  const [warmPaper, setWarmPaper] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState(null);
  const [savedVocabIds, setSavedVocabIds] = useState(() => new Set());
  const blankRefs = useRef({});

  const sortedPassages = useMemo(() => {
    return [...(passages || [])].sort((a, b) => Number(a.order || a.index || 0) - Number(b.order || b.index || 0));
  }, [passages]);

  useEffect(() => {
    setActiveDocTab(0);
  }, [sortedPassages.length, sortedPassages[0]?.id]);

  // Auto-scroll active Part 6 inline blank into view
  useEffect(() => {
    if (!activeQuestionId) return;
    const el = blankRefs.current[activeQuestionId];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeQuestionId]);

  // Aggregate matched flashcards across group questions (from 1,919 FSRS bank)
  const groupVocabChips = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const q of questions || []) {
      for (const fc of q.matched_flashcards || []) {
        const key = String(fc.word || fc.id || "").toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        list.push(fc);
        if (list.length >= 8) return list;
      }
    }
    return list;
  }, [questions]);

  // Collect evidence sentences mapped to question numbers for post-submit X-Ray
  const evidenceItems = useMemo(() => {
    if (!isSubmitted) return [];
    const items = [];
    for (const q of questions || []) {
      const ev = String(q.evidence_sentence_en || q.evidenceSentence || q.ai_analysis?.evidence_sentence_en || "").trim();
      if (ev && ev.length >= 12) {
        items.push({
          qNum: q.question_number || q.questionNumber || "",
          sentence: ev,
        });
      }
    }
    return items;
  }, [questions, isSubmitted]);

  const fontSizePx = fontStep === 0 ? "15px" : fontStep === 2 ? "18.5px" : "16.5px";
  const paperBg = warmPaper && isLight ? T.warningBg : T.card;

  // Render paragraph text with Part 6 inline blanks + Part 7 Evidence X-Ray highlight
  const renderRichText = (rawText) => {
    const text = String(rawText || "");
    if (!text) return null;

    // Split by Part 6 blank markers like [131] or (131) or ---131--- or [131] -------
    const tokenRegex = /(\[\d{3}\]\s*[-–—_]{0,12}|\(\d{3}\)\s*[-–—_]{0,12})/g;
    const parts = text.split(tokenRegex);

    return parts.map((segment, idx) => {
      const blankMatch = segment.match(/^[\[(](\d{3})[\])]/);
      if (blankMatch) {
        const qNum = Number(blankMatch[1]);
        const targetQ = (questions || []).find(
          (q) => Number(q.question_number || q.questionNumber) === qNum
        );
        const qId = targetQ?.id || qNum;
        const isCurrent = activeQuestionId === qId || activeQuestionId === qNum;
        const chosenLetter = targetQ ? answers[targetQ.id] || answers[String(qNum)] : null;
        const chosenText =
          chosenLetter && targetQ?.options?.[chosenLetter]
            ? String(targetQ.options[chosenLetter]).trim()
            : null;
        const correctLetter = String(targetQ?.correct_answer || "").trim().toUpperCase();
        const isCorrect = isSubmitted && chosenLetter && String(chosenLetter).toUpperCase() === correctLetter;
        const isWrong = isSubmitted && chosenLetter && String(chosenLetter).toUpperCase() !== correctLetter;

        let pillBg = isCurrent ? T.accentBg : T.bgElevated;
        let pillBorder = isCurrent ? T.accent : T.border;
        let pillColor = isCurrent ? T.accent : T.textHeading;

        if (isCorrect) {
          pillBg = T.successBg;
          pillBorder = T.successBorder;
          pillColor = T.success;
        } else if (isWrong) {
          pillBg = T.dangerBg;
          pillBorder = T.dangerBorder;
          pillColor = T.danger;
        } else if (chosenText) {
          pillBg = T.accentBg;
          pillBorder = T.accentBorder;
          pillColor = T.accent;
        }

        return (
          <button
            key={`blank-${qNum}-${idx}`}
            ref={(el) => {
              if (el) blankRefs.current[qId] = el;
            }}
            type="button"
            onClick={() => targetQ && typeof onSelectQuestion === "function" && onSelectQuestion(targetQ)}
            className="ds-focusable"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.12rem 0.55rem",
              margin: "0 0.2rem",
              borderRadius: "8px",
              border: `1.5px solid ${pillBorder}`,
              backgroundColor: pillBg,
              color: pillColor,
              fontSize: "0.88em",
              fontWeight: 800,
              cursor: "pointer",
              verticalAlign: "baseline",
              boxShadow: isCurrent ? `0 0 0 3px ${T.accentBg}` : "none",
              transition: "all 0.16s ease",
            }}
          >
            <span>[{qNum}]</span>
            {chosenText ? (
              <span style={{ textDecoration: isWrong ? "line-through" : "none" }}>
                {chosenLetter}. {chosenText}
              </span>
            ) : (
              <span style={{ opacity: 0.65 }}>••••••</span>
            )}
            {isWrong && correctLetter && targetQ?.options?.[correctLetter] && (
              <span style={{ color: T.success, marginLeft: "0.25rem" }}>
                → {correctLetter}. {targetQ.options[correctLetter]}
              </span>
            )}
          </button>
        );
      }

      // Highlight evidence sentences in Part 7 after submission
      if (isSubmitted && evidenceItems.length > 0) {
        for (const ev of evidenceItems) {
          const pos = segment.toLowerCase().indexOf(ev.sentence.toLowerCase());
          if (pos !== -1) {
            const before = segment.slice(0, pos);
            const matched = segment.slice(pos, pos + ev.sentence.length);
            const after = segment.slice(pos + ev.sentence.length);
            return (
              <React.Fragment key={`ev-${idx}`}>
                {before}
                <mark
                  style={{
                    backgroundColor: T.warningBg,
                    color: T.textHeading,
                    borderBottom: `2px solid ${T.warning}`,
                    padding: "0.08rem 0.25rem",
                    borderRadius: "5px",
                  }}
                >
                  {ev.qNum && (
                    <span
                      style={{
                        fontSize: "0.72em",
                        fontWeight: 900,
                        color: T.warning,
                        marginRight: "0.3rem",
                        textTransform: "uppercase",
                      }}
                    >
                      [Dẫn chứng Q{ev.qNum}]
                    </span>
                  )}
                  {matched}
                </mark>
                {after}
              </React.Fragment>
            );
          }
        }
      }

      return <React.Fragment key={`txt-${idx}`}>{segment}</React.Fragment>;
    });
  };

  const renderSingleDocument = (doc, docIdx) => {
    const skin = detectDocumentSkin(doc);
    const label = doc.title || doc.header || DOC_TYPE_LABELS[skin] || `Tài liệu ${docIdx + 1}`;
    const rawContent = String(doc.content || doc.text || "");
    const tables = Array.isArray(doc.tables) ? doc.tables : [];

    return (
      <article
        key={doc.id || docIdx}
        style={{
          borderRadius: "14px",
          border: `1px solid ${T.border}`,
          backgroundColor: paperBg,
          padding: "1.1rem 1.2rem",
          boxShadow: T.shadowXs,
        }}
      >
        {/* Document Type Badge & Title */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            marginBottom: "0.75rem",
            paddingBottom: "0.55rem",
            borderBottom: `1px solid ${T.borderSubtle}`,
          }}
        >
          <span
            style={{
              fontSize: "0.7rem",
              fontWeight: 900,
              letterSpacing: "0.05em",
              padding: "0.2rem 0.55rem",
              borderRadius: "999px",
              backgroundColor: T.accentBg,
              color: T.accent,
              border: `1px solid ${T.accentBorder}`,
            }}
          >
            {DOC_TYPE_LABELS[skin] || `TÀI LIỆU ${docIdx + 1}`}
          </span>
          {doc.subtitle && (
            <span style={{ fontSize: "0.76rem", fontWeight: 700, color: T.textMuted }}>{doc.subtitle}</span>
          )}
        </div>

        {doc.title && (
          <h3
            style={{
              fontSize: "1.05rem",
              fontWeight: 900,
              color: T.textHeading,
              margin: "0 0 0.75rem",
              lineHeight: 1.35,
            }}
          >
            {doc.title}
          </h3>
        )}

        {/* Skin 1: Email / Memo Header Box */}
        {skin === "email" ? (() => {
          const { headers, bodyText } = parseEmailHeaders(rawContent);
          return (
            <div>
              {headers.length > 0 && (
                <div
                  style={{
                    padding: "0.75rem 0.9rem",
                    borderRadius: "11px",
                    backgroundColor: T.bgElevated,
                    border: `1px solid ${T.border}`,
                    marginBottom: "0.9rem",
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: "0.35rem 0.75rem",
                    fontSize: "0.84rem",
                  }}
                >
                  {headers.map((h, i) => (
                    <React.Fragment key={i}>
                      <span style={{ fontWeight: 800, color: T.textMuted }}>{h.key}:</span>
                      <span style={{ fontWeight: h.key.toLowerCase() === "subject" ? 800 : 600, color: T.textHeading }}>
                        {h.value}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              )}
              <div style={{ fontSize: fontSizePx, lineHeight: 1.78, color: T.text, whiteSpace: "pre-line" }}>
                {bodyText.split("\n\n").map((para, pIdx) => (
                  <p key={pIdx} style={{ margin: "0 0 0.85rem" }}>
                    {renderRichText(para)}
                  </p>
                ))}
              </div>
            </div>
          );
        })() : skin === "chat" ? (() => {
          const chatMsgs = parseChatMessages(rawContent);
          if (chatMsgs) {
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {chatMsgs.map((msg, mIdx) => {
                  const isRight = msg.side === "right";
                  return (
                    <div
                      key={mIdx}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: isRight ? "flex-end" : "flex-start",
                      }}
                    >
                      <div style={{ fontSize: "0.72rem", fontWeight: 800, color: T.textMuted, marginBottom: "0.2rem" }}>
                        {msg.sender} · {msg.time}
                      </div>
                      <div
                        style={{
                          maxWidth: "86%",
                          padding: "0.65rem 0.85rem",
                          borderRadius: isRight ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                          backgroundColor: isRight ? T.accentBg : T.bgElevated,
                          border: `1px solid ${isRight ? T.accentBorder : T.border}`,
                          fontSize: fontSizePx,
                          lineHeight: 1.6,
                          color: T.textHeading,
                        }}
                      >
                        {renderRichText(msg.body)}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }
          return (
            <div style={{ fontSize: fontSizePx, lineHeight: 1.78, color: T.text, whiteSpace: "pre-line" }}>
              {renderRichText(rawContent)}
            </div>
          );
        })() : (
          /* Skin 3: Article / Notice / Standard Passage */
          <div style={{ fontSize: fontSizePx, lineHeight: 1.8, color: T.text }}>
            {rawContent.split("\n\n").map((para, pIdx) => (
              <p key={pIdx} style={{ margin: "0 0 0.9rem", whiteSpace: "pre-line" }}>
                {renderRichText(para)}
              </p>
            ))}
          </div>
        )}

        {/* Structured Tables (Schedules / Invoices / Forms) */}
        {tables.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginTop: "0.9rem" }}>
            {tables.map((tbl, tIdx) => {
              const rows = Array.isArray(tbl.rows) ? tbl.rows : Array.isArray(tbl) ? tbl : [];
              if (rows.length === 0) return null;
              return (
                <div
                  key={tIdx}
                  style={{
                    overflowX: "auto",
                    borderRadius: "11px",
                    border: `1px solid ${T.border}`,
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
                    <tbody>
                      {rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          style={{
                            backgroundColor: rIdx === 0 ? T.bgElevated : rIdx % 2 === 0 ? T.bgSubtle : "transparent",
                            borderBottom: rIdx < rows.length - 1 ? `1px solid ${T.borderSubtle}` : "none",
                          }}
                        >
                          {(Array.isArray(row) ? row : Object.values(row)).map((cell, cIdx) => {
                            const Tag = rIdx === 0 ? "th" : "td";
                            return (
                              <Tag
                                key={cIdx}
                                style={{
                                  padding: "0.55rem 0.7rem",
                                  textAlign: "left",
                                  fontWeight: rIdx === 0 ? 800 : 500,
                                  color: rIdx === 0 ? T.textHeading : T.text,
                                  borderRight: `1px solid ${T.borderSubtle}`,
                                }}
                              >
                                {renderRichText(String(cell ?? ""))}
                              </Tag>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        )}
      </article>
    );
  };

  if (sortedPassages.length === 0) return null;

  const isMultiDoc = sortedPassages.length > 1;

  return (
    <section
      aria-label="Khung đọc hiểu bài thi TOEIC"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
    >
      {/* E-Reader Comfort Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.5rem",
          padding: "0.55rem 0.8rem",
          borderRadius: "13px",
          backgroundColor: T.card,
          border: `1px solid ${T.border}`,
        }}
      >
        {/* Multi-Passage Tabs / Stacked Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
          {isMultiDoc ? (
            <>
              {viewLayout === "tabs" &&
                sortedPassages.map((p, idx) => {
                  const active = activeDocTab === idx;
                  return (
                    <button
                      key={p.id || idx}
                      type="button"
                      onClick={() => setActiveDocTab(idx)}
                      className="ds-focusable"
                      style={{
                        padding: "0.35rem 0.7rem",
                        borderRadius: "9px",
                        border: `1px solid ${active ? T.accent : T.border}`,
                        backgroundColor: active ? T.accentBg : T.bgElevated,
                        color: active ? T.accent : T.textSecondary,
                        fontSize: "0.76rem",
                        fontWeight: 800,
                        cursor: "pointer",
                      }}
                    >
                      Tài liệu {idx + 1}
                    </button>
                  );
                })}
              <button
                type="button"
                onClick={() => setViewLayout((v) => (v === "tabs" ? "stacked" : "tabs"))}
                className="ds-focusable"
                style={{
                  padding: "0.35rem 0.65rem",
                  borderRadius: "9px",
                  border: `1px solid ${T.border}`,
                  backgroundColor: T.bgElevated,
                  color: T.textHeading,
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {viewLayout === "tabs" ? "📑 Xem tất cả" : "🗂️ Xem theo Tab"}
              </button>
            </>
          ) : (
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: T.textSecondary }}>
              📖 Đoạn văn đọc hiểu
            </span>
          )}
        </div>

        {/* Font Size & Warm Paper Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <button
            type="button"
            onClick={() => setFontStep((s) => Math.max(0, s - 1))}
            disabled={fontStep === 0}
            className="ds-focusable"
            title="Giảm cỡ chữ"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bgElevated,
              color: T.textHeading,
              fontSize: "0.75rem",
              fontWeight: 800,
              cursor: fontStep === 0 ? "not-allowed" : "pointer",
              opacity: fontStep === 0 ? 0.45 : 1,
            }}
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => setFontStep((s) => Math.min(2, s + 1))}
            disabled={fontStep === 2}
            className="ds-focusable"
            title="Tăng cỡ chữ"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              border: `1px solid ${T.border}`,
              backgroundColor: T.bgElevated,
              color: T.textHeading,
              fontSize: "0.82rem",
              fontWeight: 800,
              cursor: fontStep === 2 ? "not-allowed" : "pointer",
              opacity: fontStep === 2 ? 0.45 : 1,
            }}
          >
            A+
          </button>
          {isLight && (
            <button
              type="button"
              onClick={() => setWarmPaper((w) => !w)}
              className="ds-focusable"
              title="Nền giấy dịu mắt"
              style={{
                padding: "0 0.55rem",
                height: "30px",
                borderRadius: "8px",
                border: `1px solid ${warmPaper ? T.warningBorder : T.border}`,
                backgroundColor: warmPaper ? T.warningBg : T.bgElevated,
                color: warmPaper ? T.warning : T.textSecondary,
                fontSize: "0.72rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              📜 Dịu mắt
            </button>
          )}
        </div>
      </div>

      {/* 1-Tap Flashcard Vocab Strip (Linked to 1,919 FSRS Bank) */}
      {groupVocabChips.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            flexWrap: "wrap",
            padding: "0.5rem 0.75rem",
            borderRadius: "12px",
            backgroundColor: T.bgElevated,
            border: `1px solid ${T.borderSubtle}`,
          }}
        >
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: T.textMuted }}>
            💡 Từ khóa bài đọc:
          </span>
          {groupVocabChips.map((fc) => {
            const isSelected = selectedVocab?.word === fc.word;
            return (
              <button
                key={fc.id || fc.word}
                type="button"
                onClick={() => setSelectedVocab(isSelected ? null : fc)}
                className="ds-focusable"
                style={{
                  padding: "0.2rem 0.55rem",
                  borderRadius: "999px",
                  border: `1px solid ${isSelected ? T.accent : T.border}`,
                  backgroundColor: isSelected ? T.accentBg : T.card,
                  color: isSelected ? T.accent : T.textHeading,
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {fc.word}
              </button>
            );
          })}
        </div>
      )}

      {/* Instant Vocab Definition Popover Card */}
      {selectedVocab && (
        <div
          style={{
            padding: "0.75rem 0.9rem",
            borderRadius: "12px",
            backgroundColor: T.accentBg,
            border: `1px solid ${T.accentBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: "0.92rem", fontWeight: 900, color: T.textHeading }}>
              {selectedVocab.word}{" "}
              {selectedVocab.ipa_us && (
                <span style={{ fontSize: "0.78rem", fontWeight: 600, color: T.textMuted }}>
                  {selectedVocab.ipa_us}
                </span>
              )}{" "}
              {selectedVocab.part_of_speech && (
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: T.accent }}>
                  ({selectedVocab.part_of_speech})
                </span>
              )}
            </div>
            <div style={{ fontSize: "0.82rem", fontWeight: 600, color: T.text, marginTop: "0.15rem" }}>
              {selectedVocab.meaning_vi || selectedVocab.definition_vi || "Từ vựng trọng tâm TOEIC"}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <button
              type="button"
              onClick={() => {
                setSavedVocabIds((prev) => new Set([...prev, selectedVocab.id || selectedVocab.word]));
                if (typeof onSaveFlashcard === "function") onSaveFlashcard(selectedVocab);
              }}
              className="ds-focusable"
              style={{
                padding: "0.35rem 0.7rem",
                borderRadius: "9px",
                border: "none",
                backgroundColor: savedVocabIds.has(selectedVocab.id || selectedVocab.word) ? T.success : T.accent,
                color: "#ffffff",
                fontSize: "0.74rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {savedVocabIds.has(selectedVocab.id || selectedVocab.word) ? "✓ Đã lưu FSRS" : "+ Lưu FSRS"}
            </button>
            <button
              type="button"
              onClick={() => setSelectedVocab(null)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                border: `1px solid ${T.border}`,
                backgroundColor: T.card,
                color: T.textHeading,
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Rendered Document(s) */}
      <div className="gp-passage-scroll-container" style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
        {isMultiDoc && viewLayout === "tabs"
          ? renderSingleDocument(sortedPassages[activeDocTab] || sortedPassages[0], activeDocTab)
          : sortedPassages.map((doc, idx) => renderSingleDocument(doc, idx))}
      </div>
    </section>
  );
}
