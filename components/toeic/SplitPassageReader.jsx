import React, { useState, useRef, useEffect, useMemo } from 'react';
import { KitIcon } from '../ui-2026/KitIcon';
import { ToeicBadge } from './ui';
import QuestionMistakeStreakBadge from '../learning/QuestionMistakeStreakBadge';
import { getQuestionAttemptOutcome } from '../../lib/learning/question-mistake-tracker';
import { formatPassageSetToSemanticDocs } from '../../lib/toeic/passage-formatter';
import { queueLinkedFlashcards } from '../../lib/toeic/flashcard-client-store';
import { addCustomSavedVocab } from '../../lib/toeic/daily-goal-store';

/**
 * SplitPassageReader Component (Milestone U5 & Post-Launch UI/UX Optimization)
 * Set-based Split-Screen Reading Workspace for Part 6 & Part 7:
 * - Every passage set links the reading passage(s) directly to its matching 2-5 questions
 * - Independent smooth scrolling for Passage and Questions with Sticky left pane
 * - Multi-document support (Double/Triple texts with doc_order)
 * - Clean Table Rendering (invoices, schedules, price lists)
 * - Synchronized Evidence Auto-Highlighting with center scroll
 * - Set Switcher Stepper ensuring 100% alignment (zero empty white space)
 * - Mobile responsive mode switcher (Tabs / Stacked / Mobile Split Toggle)
 * Strict Design Token Discipline: var(--ds-*).
 */
export default function SplitPassageReader({
  passages = [],
  questions = [],
  activeQuestionId = null,
  examMode = 'practice',
  isReviewMode = false,
  isVip = false,
  crowdStats = null,
  onRequireVip = null,
  userAnswers = {},
  onSelectOption,
  onQuestionClick
}) {
  const [activeSetIndex, setActiveSetIndex] = useState(0);
  const [activeDocTab, setActiveDocTab] = useState(0);
  const [viewMode, setViewMode] = useState('tabs'); // 'tabs' | 'stacked'
  const [mobileTab, setMobileTab] = useState('passage'); // 'passage' | 'questions' | 'split'
  const [fontSize, setFontSize] = useState(15); // px
  const [expandedExplanations, setExpandedExplanations] = useState({}); // { [questionId]: boolean }
  const [dictLookup, setDictLookup] = useState(null); // { word, loading, data, saved, error }
  const passageContainerRef = useRef(null);
  const setStripRef = useRef(null);

  const canUseReadingDict = examMode === 'practice' || isReviewMode;

  const handlePassageDoubleClick = async () => {
    if (!canUseReadingDict || typeof window === 'undefined') return;
    const rawSel = window.getSelection ? window.getSelection().toString() : '';
    const cleanWord = String(rawSel || '').trim().replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '').toLowerCase();
    if (!cleanWord || cleanWord.length < 2 || cleanWord.length > 32 || !/^[a-z][a-z-]*$/.test(cleanWord)) return;

    setDictLookup({ word: cleanWord, loading: true, data: null, saved: false, error: null });
    try {
      const res = await fetch(`/api/dictionary?word=${encodeURIComponent(cleanWord)}`);
      if (!res.ok) throw new Error('Không tra được từ này');
      const data = await res.json();
      setDictLookup({ word: cleanWord, loading: false, data, saved: false, error: null });
    } catch {
      setDictLookup({ word: cleanWord, loading: false, data: null, saved: false, error: 'Chưa tìm thấy nghĩa cho từ này.' });
    }
  };

  const handleSaveDictFlashcard = () => {
    if (!dictLookup?.word || !dictLookup?.data) return;
    try {
      const savedEntry = {
        id: `dict_${dictLookup.word}`,
        word: dictLookup.word,
        meaning_vi: dictLookup.data.vietnamese || dictLookup.data.englishDefinition || '',
        phonetic: dictLookup.data.phonetic || '',
        part_of_speech: dictLookup.data.partOfSpeech || '',
        example_en: dictLookup.data.examples?.[0] || '',
        source: 'reading_double_click',
      };
      queueLinkedFlashcards([savedEntry]);
      addCustomSavedVocab([savedEntry]);
      setDictLookup((prev) => (prev ? { ...prev, saved: true } : prev));
    } catch {
      // ignore storage errors
    }
  };

  // Group passages & questions into unified Passage Sets
  const passageSets = useMemo(() => {
    if (!passages || passages.length === 0) {
      // Fallback: If only questions provided without passages
      return [{
        setId: 'set_all',
        label: `Tất cả (${questions.length} câu)`,
        type: 'General',
        passages: [],
        questions
      }];
    }

    const setsMap = new Map();

    // 1. Group passage documents by set ID (e.g. P131-134, P147-148)
    for (const p of passages) {
      let setId = p.passage_group_id;
      if (!setId && p.id) {
        const parts = p.id.split('_D')[0].split('_');
        setId = parts[parts.length - 1]; // e.g. P131-134
      }
      if (!setId) setId = p.id || 'P_UNKNOWN';

      if (!setsMap.has(setId)) {
        setsMap.set(setId, {
          setId,
          passages: [],
          questions: [],
          type: p.type || 'Reading Document',
          questionNumbers: new Set(p.questions || [])
        });
      }

      setsMap.get(setId).passages.push(p);
      if (Array.isArray(p.questions)) {
        p.questions.forEach(n => setsMap.get(setId).questionNumbers.add(n));
      }
    }

    // Sort documents within each set by doc_order
    for (const set of setsMap.values()) {
      set.passages.sort((a, b) => (a.doc_order || 1) - (b.doc_order || 1));
    }

    // 2. Associate questions with their corresponding set
    for (const q of questions) {
      let matched = false;
      const qGroup = q.passage_group_id || q.passage_id;

      if (qGroup && setsMap.has(qGroup)) {
        setsMap.get(qGroup).questions.push(q);
        matched = true;
      } else {
        // Match by question number
        for (const set of setsMap.values()) {
          if (set.questionNumbers.has(q.number)) {
            set.questions.push(q);
            matched = true;
            break;
          }
        }
      }

      // If unmatched, add to first set as fallback
      if (!matched && setsMap.size > 0) {
        setsMap.values().next().value.questions.push(q);
      }
    }

    // 3. Format sets array with clean labels (e.g., Q131-134)
    const result = Array.from(setsMap.values()).filter(s => s.questions.length > 0 || s.passages.length > 0);

    return result.map(s => {
      const qNums = s.questions.map(q => q.number).sort((a, b) => a - b);
      const label = qNums.length > 0
        ? qNums.length === 1
          ? `Câu #${qNums[0]}`
          : `Q${qNums[0]}-${qNums[qNums.length - 1]}`
        : s.setId;

      return {
        ...s,
        label
      };
    });
  }, [passages, questions]);

  // Sync activeSetIndex if activeQuestionId changes from outside
  useEffect(() => {
    if (!activeQuestionId) return;
    const foundIdx = passageSets.findIndex(s =>
      s.questions.some(q => q.id === activeQuestionId)
    );
    if (foundIdx !== -1 && foundIdx !== activeSetIndex) {
      setActiveSetIndex(foundIdx);
      setActiveDocTab(0);
    }
  }, [activeQuestionId, passageSets, activeSetIndex]);

  const currentSet = passageSets[activeSetIndex] || passageSets[0] || { passages: [], questions: [] };
  const currentPassages = currentSet.passages || [];
  const setQuestions = currentSet.questions || [];

  // Phase 22 (M22.1–M22.4 + Set-Level Precision): Unwrap OCR line breaks, split glued Double/Triple passages, and parse semantic structure
  const formattedDocs = useMemo(() => {
    const subDocs = formatPassageSetToSemanticDocs(currentPassages);
    return subDocs.map((sd, idx) => ({
      ...sd,
      id: `${currentSet.setId || 'doc'}_${idx}`,
    }));
  }, [currentPassages, currentSet.setId]);

  const safeDocTab = Math.min(activeDocTab, Math.max(0, formattedDocs.length - 1));

  // Phase 22D: Official TOEIC direction line (e.g. "Questions 196–200 refer to the following e-mail, schedule, and form.")
  const officialDirectionLine = useMemo(() => {
    if (!formattedDocs || formattedDocs.length === 0) return '';
    const SKIN_EN_LABELS = {
      chat: 'online chat discussion',
      email: 'e-mail',
      memo: 'memo',
      letter: 'letter',
      webpage: 'Web page',
      review: 'customer review',
      notice: 'notice',
      schedule: 'schedule',
      form: 'form',
      invoice: 'invoice',
      table_doc: 'chart',
      article: 'article',
    };
    const qRange = currentSet.label
      ? currentSet.label.replace(/^Q/, '').replace('-', '–')
      : '';
    const docNames = formattedDocs.map((d) => SKIN_EN_LABELS[d.skin] || 'document');
    let joined = docNames[0];
    if (docNames.length === 2) joined = `${docNames[0]} and ${docNames[1]}`;
    else if (docNames.length >= 3) joined = `${docNames.slice(0, -1).join(', ')}, and ${docNames[docNames.length - 1]}`;
    return qRange
      ? `Questions ${qRange} refer to the following ${joined}.`
      : `Refer to the following ${joined}.`;
  }, [formattedDocs, currentSet.label]);

  // Phase 22D & 22E: Keyboard shortcuts 1/2/3 (switch doc tabs) & Alt+ArrowRight (advance to next passage set)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;

      if (e.altKey && e.key === 'ArrowRight' && activeSetIndex < passageSets.length - 1) {
        e.preventDefault();
        const nextIdx = activeSetIndex + 1;
        setActiveSetIndex(nextIdx);
        setActiveDocTab(0);
        if (passageSets[nextIdx]?.questions?.length > 0 && onQuestionClick) {
          onQuestionClick(passageSets[nextIdx].questions[0].id);
        }
        window.scrollTo({ top: 100, behavior: 'smooth' });
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey || formattedDocs.length <= 1) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const targetIdx = Number(e.key) - 1;
        if (targetIdx < formattedDocs.length) {
          setActiveDocTab(targetIdx);
          if (viewMode !== 'tabs') setViewMode('tabs');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formattedDocs.length, viewMode, activeSetIndex, passageSets, onQuestionClick]);

  // Quick lookup of Part 6 / Part 7 question by number for interactive inline blank chips
  const questionByNumber = useMemo(() => {
    const map = new Map();
    for (const q of setQuestions) {
      if (q.number != null) map.set(Number(q.number), q);
    }
    return map;
  }, [setQuestions]);

  const activeQuestion = setQuestions.find(q => q.id === activeQuestionId) || setQuestions[0] || null;
  const isActiveExplanationOpen = Boolean(activeQuestion && (isReviewMode || expandedExplanations[activeQuestion.id]));
  const canShowEvidence = isReviewMode || (examMode === 'practice' && Boolean(userAnswers[activeQuestion?.id]) && isActiveExplanationOpen);
  const evidenceSentence = canShowEvidence ? (activeQuestion?.ai_analysis?.evidence_sentence_en || null) : null;

  // Auto-switch document tab & scroll to evidence sentence when viewing explanation/review
  useEffect(() => {
    if (!evidenceSentence) return;
    const ev = evidenceSentence.trim();
    if (formattedDocs.length > 1 && viewMode === 'tabs') {
      const curText = formattedDocs[safeDocTab]?.text || '';
      if (!curText.includes(ev)) {
        const snippet = ev.slice(0, Math.min(48, ev.length));
        const matchIdx = formattedDocs.findIndex((d) => (d.text || '').includes(ev) || (snippet.length >= 18 && (d.text || '').includes(snippet)));
        if (matchIdx !== -1 && matchIdx !== safeDocTab) {
          setActiveDocTab(matchIdx);
        }
      }
    }
    const timer = setTimeout(() => {
      const markEl = passageContainerRef.current?.querySelector('mark.toeic-evidence-highlight');
      if (markEl) {
        markEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [evidenceSentence, activeQuestionId, activeDocTab, safeDocTab, formattedDocs, viewMode, activeSetIndex, mobileTab]);

  // Auto-center active passage set chip inside horizontal scroll strip
  useEffect(() => {
    const activeChip = setStripRef.current?.querySelector('[data-active-set="true"]');
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeSetIndex]);

  const handleJumpToEvidence = (questionId) => {
    if (onQuestionClick) onQuestionClick(questionId);
    if (mobileTab === 'questions') {
      setMobileTab('passage');
    }
    setTimeout(() => {
      const markEl = passageContainerRef.current?.querySelector('mark.toeic-evidence-highlight');
      if (markEl) {
        markEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  // Helper: render inline text with Part 6/7 blank chips AND synchronized Evidence Auto-Highlighting
  const renderInlineSegment = (segmentText, keyPrefix = 'seg') => {
    if (!segmentText) return null;

    // Match Part 6 blanks like [131], [131] -------, (131), ___131___ or Part 7 insertion slots like [1]..[4]
    const BLANK_RE = /(\[(?:1[3-4]\d)\](?:\s*[-_—]{3,})?|\((?:1[3-4]\d)\)(?:\s*[-_—]{3,})?|_{2,}\s*(?:1[3-4]\d)\s*_{2,}|\[[1-4]\])/g;
    const tokens = segmentText.split(BLANK_RE);
    if (tokens.length === 1) return segmentText;

    return tokens.map((tok, i) => {
      const numMatch = tok.match(/(\d{1,3})/);
      if (i % 2 === 1 && numMatch) {
        const qNum = Number(numMatch[1]);
        const matchedQ = questionByNumber.get(qNum);
        const userAns = matchedQ ? userAnswers[matchedQ.id] : null;
        const isFocusedBlank = matchedQ && (matchedQ.id === activeQuestionId || matchedQ.id === activeQuestion?.id);

        if (matchedQ) {
          const isBlankRevealed = isReviewMode || (examMode === 'practice' && Boolean(userAns));
          const correctText = matchedQ.correct_answer ? matchedQ.options?.[matchedQ.correct_answer] : null;

          if (isBlankRevealed && correctText) {
            return (
              <button
                key={`${keyPrefix}-b-${i}`}
                type="button"
                onClick={() => onQuestionClick && onQuestionClick(matchedQ.id)}
                title={`Đáp án câu #${qNum}: (${matchedQ.correct_answer}) ${correctText}`}
                style={{
                  display: 'inline',
                  padding: '0.06rem 0.48rem',
                  margin: '0 0.18rem',
                  borderRadius: '6px',
                  border: `1.5px solid ${isFocusedBlank ? 'var(--ds-success)' : 'var(--ds-success-border)'}`,
                  backgroundColor: 'var(--ds-success-bg)',
                  color: 'var(--ds-success)',
                  fontSize: '0.94em',
                  fontWeight: 800,
                  cursor: 'pointer',
                  lineHeight: 1.45,
                  textAlign: 'left',
                }}
              >
                <span style={{ fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)', fontSize: '0.78em', opacity: 0.85, marginRight: '4px' }}>
                  ({qNum})
                </span>
                <span>{correctText}</span>
              </button>
            );
          }

          return (
            <button
              key={`${keyPrefix}-b-${i}`}
              type="button"
              onClick={() => onQuestionClick && onQuestionClick(matchedQ.id)}
              title={`Chuyển tới câu #${qNum}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                padding: '0.05rem 0.45rem',
                margin: '0 0.15rem',
                borderRadius: '6px',
                border: `1.5px solid ${isFocusedBlank ? 'var(--ds-accent)' : userAns ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                backgroundColor: isFocusedBlank ? 'var(--ds-accent-bg)' : userAns ? 'var(--ds-success-bg)' : 'var(--ds-bg-elevated)',
                color: isFocusedBlank ? 'var(--ds-accent)' : userAns ? 'var(--ds-success)' : 'var(--ds-text)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontSize: '0.82em',
                fontWeight: 800,
                cursor: 'pointer',
                verticalAlign: 'baseline',
                lineHeight: 1.4,
              }}
            >
              <span>{qNum}</span>
              {userAns ? <span>: {userAns}</span> : <span style={{ opacity: 0.6 }}>•••</span>}
            </button>
          );
        }

        // Part 7 sentence-insertion slot [1]..[4]
        return (
          <span
            key={`${keyPrefix}-s-${i}`}
            style={{
              display: 'inline-block',
              padding: '0 0.35rem',
              margin: '0 0.15rem',
              borderRadius: '4px',
              border: '1px solid var(--ds-accent)',
              backgroundColor: 'var(--ds-accent-bg)',
              color: 'var(--ds-accent)',
              fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
              fontSize: '0.8em',
              fontWeight: 800,
              lineHeight: 1.4,
            }}
          >
            {tok}
          </span>
        );
      }
      return <React.Fragment key={`${keyPrefix}-t-${i}`}>{tok}</React.Fragment>;
    });
  };

  const renderInlineText = (text, keyPrefix = 'txt') => {
    if (!text) return null;
    const ev = evidenceSentence ? evidenceSentence.trim() : '';
    if (ev && text.includes(ev)) {
      const parts = text.split(ev);
      return (
        <>
          {renderInlineSegment(parts[0], `${keyPrefix}-pre`)}
          <mark
            className="toeic-evidence-highlight is-focused"
            title={`Dẫn chứng câu #${activeQuestion?.number || ''}`}
          >
            {renderInlineSegment(ev, `${keyPrefix}-ev`)}
          </mark>
          {renderInlineSegment(parts.slice(1).join(ev), `${keyPrefix}-post`)}
        </>
      );
    }
    return renderInlineSegment(text, keyPrefix);
  };

  // Render structured body blocks (clean paragraphs with bold lead-in labels, bullets, subheadings, notes, navbars, schedules, courses, forms, tables)
  const renderBodyBlocks = (blocks = [], baseFontFamily = "'Merriweather', Georgia, serif") => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontFamily: baseFontFamily, fontSize: `${fontSize}px`, lineHeight: 1.75, color: 'var(--ds-text)' }}>
        {blocks.map((blk, idx) => {
        if (blk.kind === 'inline_table') {
          return (
            <div
              key={idx}
              style={{
                overflowX: 'auto',
                borderRadius: 'var(--ds-radius-md)',
                border: '1px solid var(--ds-border)',
                margin: '0.2rem 0',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
              }}
            >
              <table style={{ width: '100%', fontSize: '0.82rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                {Array.isArray(blk.headers) && blk.headers.length > 0 && (
                  <thead style={{ backgroundColor: 'var(--ds-bg-elevated)' }}>
                    <tr>
                      {blk.headers.map((h, hi) => (
                        <th
                          key={hi}
                          style={{
                            padding: '0.55rem 0.7rem',
                            fontWeight: 800,
                            borderBottom: '1px solid var(--ds-border)',
                            color: 'var(--ds-text)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {(blk.rows || []).map((row, ri) => (
                    <tr
                      key={ri}
                      style={{
                        borderBottom: '1px solid var(--ds-border-subtle)',
                        backgroundColor: ri % 2 === 1 ? 'var(--ds-bg-elevated)' : 'transparent',
                      }}
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          style={{
                            padding: '0.55rem 0.7rem',
                            color: ci === row.length - 1 && /^\$/.test(String(cell)) ? 'var(--ds-accent)' : 'var(--ds-text)',
                            fontWeight: ci === 0 || (ci === row.length - 1 && /^\$/.test(String(cell))) ? 700 : 400,
                            lineHeight: 1.45,
                          }}
                        >
                          {renderInlineText(String(cell), `it-${idx}-${ri}-${ci}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (blk.kind === 'navbar') {
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.35rem',
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              {(blk.items || []).map((item, ni) => (
                <span
                  key={ni}
                  style={{
                    padding: '0.18rem 0.55rem',
                    borderRadius: '999px',
                    backgroundColor: ni === 0 ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                    color: ni === 0 ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                    border: '1px solid var(--ds-border-subtle)',
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          );
        }
        if (blk.kind === 'review_meta') {
          return (
            <div
              key={idx}
              style={{
                padding: '0.5rem 0.8rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-accent-bg)',
                border: '1px solid var(--ds-border)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontSize: `${Math.max(13, fontSize - 1)}px`,
                fontWeight: 700,
                color: 'var(--ds-accent)',
                lineHeight: 1.5,
              }}
            >
              {renderInlineText(blk.text, `rev-${idx}`)}
            </div>
          );
        }
        if (blk.kind === 'schedule_row') {
          return (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(76px, auto) 1fr',
                gap: '0.75rem',
                alignItems: 'baseline',
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: idx % 2 === 0 ? 'var(--ds-bg-elevated)' : 'transparent',
                border: '1px solid var(--ds-border-subtle)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: 'var(--ds-accent)',
                  whiteSpace: 'nowrap',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {blk.time}
              </span>
              <div style={{ lineHeight: 1.6 }}>
                {blk.label && (
                  <strong style={{ fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)', marginRight: '0.35rem', color: 'var(--ds-text)' }}>
                    {blk.label}:
                  </strong>
                )}
                {renderInlineText(blk.text, `sch-${idx}`)}
              </div>
            </div>
          );
        }
        if (blk.kind === 'course_row') {
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ fontWeight: 800, fontSize: `${fontSize}px`, color: 'var(--ds-text)' }}>
                  {renderInlineText(blk.title, `ct-${idx}`)}
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--ds-text-secondary)' }}>
                  <strong>Instructor:</strong> {renderInlineText(blk.instructor, `ci-${idx}`)}
                </span>
              </div>
              <span
                style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '999px',
                  backgroundColor: 'var(--ds-accent-bg)',
                  color: 'var(--ds-accent)',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  whiteSpace: 'nowrap',
                }}
              >
                {blk.cost}
              </span>
            </div>
          );
        }
        if (blk.kind === 'form_field') {
          return (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(115px, auto) 1fr',
                gap: '0.65rem',
                padding: '0.42rem 0.75rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border-subtle)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontSize: `${Math.max(13, fontSize - 0.5)}px`,
                lineHeight: 1.5,
              }}
            >
              <span style={{ fontWeight: 800, color: 'var(--ds-text-secondary)' }}>
                {blk.label}:
              </span>
              <span style={{ fontWeight: 600, color: 'var(--ds-text)', wordBreak: 'break-word' }}>
                {renderInlineText(blk.value, `ff-${idx}`)}
              </span>
            </div>
          );
        }
        if (blk.kind === 'form_checkbox') {
          return (
            <div
              key={idx}
              style={{
                padding: '0.55rem 0.8rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border)',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontSize: `${Math.max(13, fontSize - 0.5)}px`,
                fontWeight: 600,
                color: 'var(--ds-text)',
                lineHeight: 1.55,
              }}
            >
              {renderInlineText(blk.text, `fc-${idx}`)}
            </div>
          );
        }
        if (blk.kind === 'subheading') {
          return (
            <div
              key={idx}
              style={{
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontWeight: 800,
                fontSize: `${fontSize + 0.5}px`,
                color: 'var(--ds-text)',
                marginTop: idx > 0 ? '0.35rem' : 0,
                lineHeight: 1.4,
              }}
            >
              {renderInlineText(blk.text, `sub-${idx}`)}
            </div>
          );
        }
        if (blk.kind === 'bullet') {
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', paddingLeft: '0.35rem' }}>
              <span style={{ fontWeight: 800, color: 'var(--ds-accent)', flexShrink: 0, lineHeight: 1.75 }}>
                {blk.marker === '-' || blk.marker === '*' ? '•' : blk.marker}
              </span>
              <div style={{ flex: 1 }}>{renderInlineText(blk.text, `bul-${idx}`)}</div>
            </div>
          );
        }
        if (blk.kind === 'note') {
          return (
            <div
              key={idx}
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--ds-radius-sm)',
                borderLeft: '3px solid var(--ds-warning)',
                backgroundColor: 'var(--ds-bg-elevated)',
                fontSize: `${Math.max(13, fontSize - 1)}px`,
                lineHeight: 1.65,
                color: 'var(--ds-text-secondary)',
              }}
            >
              {renderInlineText(blk.text, `note-${idx}`)}
            </div>
          );
        }
        // Auto-bold clean lead-in labels like "Energy Assessment:", "Tree removal:", "Water analysis:"
        const leadInMatch = String(blk.text || '').match(/^([A-Z][A-Za-z0-9\s/&,'’-]{2,38}:)\s+(.+)$/);
        if (leadInMatch && !/[.?!]/.test(leadInMatch[1])) {
          return (
            <p key={idx} style={{ margin: 0 }}>
              <strong style={{ fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)', color: 'var(--ds-text)' }}>
                {renderInlineText(leadInMatch[1], `pl-${idx}`)}
              </strong>{' '}
              {renderInlineText(leadInMatch[2], `pb-${idx}`)}
            </p>
          );
        }

        return (
          <p key={idx} style={{ margin: 0 }}>
            {renderInlineText(blk.text, `p-${idx}`)}
          </p>
        );
      })}
    </div>
    );
  };

  // Phase 22 (M22.3 & M22.4): Semantic Document Renderer for all 8 TOEIC passage skins
  const renderSemanticDocument = (doc) => {
    if (!doc || !doc.parsed) return null;
    const { parsed } = doc;
    const speakerAccents = ['var(--ds-accent)', 'var(--ds-success)', 'var(--ds-warning)'];

    // 1. ONLINE CHAT / TEXT-MESSAGE CHAIN (Authentic Chat Window Frame)
    if (parsed.kind === 'chat') {
      return (
        <div
          style={{
            borderRadius: 'var(--ds-radius-lg)',
            border: '1px solid var(--ds-border)',
            overflow: 'hidden',
            backgroundColor: 'var(--ds-card)',
          }}
        >
          {/* Authentic Chat Window Header Bar */}
          <div
            style={{
              padding: '0.55rem 0.9rem',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderBottom: '1px solid var(--ds-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              flexWrap: 'wrap',
              fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--ds-success)', flexShrink: 0 }} />
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {(parsed.speakers || []).join(', ') || 'Online Chat'}
              </span>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--ds-text-muted)', whiteSpace: 'nowrap' }}>
              {parsed.turns.length} messages
            </span>
          </div>

          <div style={{ padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {parsed.intro && (
              <div
                style={{
                  padding: '0.55rem 0.85rem',
                  borderRadius: 'var(--ds-radius-sm)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  border: '1px solid var(--ds-border)',
                  fontSize: `${Math.max(13, fontSize - 1)}px`,
                  fontWeight: 600,
                  color: 'var(--ds-text-secondary)',
                }}
              >
                {renderInlineText(parsed.intro, 'chat-intro')}
              </div>
            )}
            {parsed.turns.map((turn, idx) => {
              const accent = speakerAccents[turn.speakerIndex % speakerAccents.length];
              const isPrimary = turn.speakerIndex === 0;
              return (
                <div
                  key={idx}
                  style={{
                    padding: '0.7rem 0.9rem',
                    borderRadius: 'var(--ds-radius-md)',
                    border: '1px solid var(--ds-border)',
                    borderLeft: `3.5px solid ${accent}`,
                    backgroundColor: isPrimary ? 'var(--ds-card)' : 'var(--ds-bg-elevated)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                      marginBottom: '0.32rem',
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--ds-text)' }}>
                      {turn.sender}
                    </span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: 'var(--ds-text-muted)',
                        backgroundColor: 'var(--ds-bg-subtle)',
                        padding: '0.12rem 0.48rem',
                        borderRadius: '999px',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {turn.time}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                      fontSize: `${fontSize}px`,
                      lineHeight: 1.68,
                      color: 'var(--ds-text)',
                    }}
                  >
                    {renderInlineText(turn.body, `chat-${idx}`)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 2. EMAIL / MEMO (Authentic Envelope / Memorandum Frame)
    if (parsed.kind === 'email') {
      const isMemoDoc = doc.skin === 'memo';
      return (
        <div
          style={{
            borderRadius: 'var(--ds-radius-md)',
            border: '1px solid var(--ds-border)',
            borderTop: `3.5px solid ${isMemoDoc ? 'var(--ds-warning)' : 'var(--ds-accent)'}`,
            backgroundColor: 'var(--ds-card)',
            padding: '1rem 1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          {isMemoDoc && (
            <div
              style={{
                textAlign: 'center',
                fontFamily: 'var(--ds-font-sans, system-ui, sans-serif)',
                fontWeight: 900,
                fontSize: '0.92rem',
                letterSpacing: '0.18em',
                color: 'var(--ds-text)',
                paddingBottom: '0.45rem',
                borderBottom: '2px solid var(--ds-border)',
              }}
            >
              MEMORANDUM
            </div>
          )}
          {parsed.headers && parsed.headers.length > 0 && (
            <div
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border)',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                columnGap: '0.75rem',
                rowGap: '0.35rem',
                fontSize: `${Math.max(13, fontSize - 1)}px`,
                lineHeight: 1.5,
              }}
            >
              {parsed.headers.map((h, hi) => {
                const isSubject = /^(subject|re)$/i.test(h.key);
                return (
                  <React.Fragment key={hi}>
                    <span style={{ fontWeight: 800, color: 'var(--ds-text-secondary)', whiteSpace: 'nowrap' }}>
                      {h.key}:
                    </span>
                    <span style={{ fontWeight: isSubject ? 800 : 500, color: 'var(--ds-text)', wordBreak: 'break-word' }}>
                      {renderInlineText(h.value, `hdr-${hi}`)}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {parsed.salutation && (
            <div
              style={{
                fontFamily: "'Merriweather', Georgia, serif",
                fontSize: `${fontSize}px`,
                fontWeight: 700,
                color: 'var(--ds-text)',
              }}
            >
              {renderInlineText(parsed.salutation, 'email-sal')}
            </div>
          )}

          {renderBodyBlocks(parsed.blocks)}

          {parsed.signOffLines && parsed.signOffLines.length > 0 && (
            <div
              style={{
                marginTop: '0.25rem',
                paddingTop: '0.65rem',
                borderTop: '1px dashed var(--ds-border-subtle)',
                fontFamily: "'Merriweather', Georgia, serif",
                fontSize: `${fontSize}px`,
                lineHeight: 1.5,
                color: 'var(--ds-text)',
              }}
            >
              {parsed.signOffLines.map((line, si) => (
                <div key={si} style={{ fontWeight: si === 1 ? 700 : 400, fontStyle: si === 0 ? 'italic' : 'normal' }}>
                  {renderInlineText(line, `esign-${si}`)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 3. BUSINESS LETTER (Authentic Stationery Frame)
    if (parsed.kind === 'letter') {
      return (
        <div
          style={{
            borderRadius: 'var(--ds-radius-md)',
            border: '1px solid var(--ds-border)',
            borderTop: '3px solid var(--ds-text-secondary)',
            backgroundColor: 'var(--ds-card)',
            padding: '1.05rem 1.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem',
          }}
        >
          {parsed.letterheadLines && parsed.letterheadLines.length > 0 && (
            <div
              style={{
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--ds-border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.18rem',
              }}
            >
              {parsed.letterheadLines.map((line, li) => (
                <div
                  key={li}
                  style={{
                    fontFamily: li === 0 ? 'var(--ds-font-sans, system-ui, sans-serif)' : "'Merriweather', Georgia, serif",
                    fontWeight: li === 0 ? 800 : 400,
                    fontSize: li === 0 ? `${fontSize + 2}px` : `${Math.max(13, fontSize - 1)}px`,
                    color: li === 0 ? 'var(--ds-text)' : 'var(--ds-text-secondary)',
                    lineHeight: 1.45,
                  }}
                >
                  {renderInlineText(line, `lh-${li}`)}
                </div>
              ))}
            </div>
          )}

          {parsed.salutation && (
            <div
              style={{
                fontFamily: "'Merriweather', Georgia, serif",
                fontSize: `${fontSize}px`,
                fontWeight: 700,
                color: 'var(--ds-text)',
              }}
            >
              {renderInlineText(parsed.salutation, 'let-sal')}
            </div>
          )}

          {renderBodyBlocks(parsed.blocks)}

          {parsed.signOffLines && parsed.signOffLines.length > 0 && (
            <div
              style={{
                marginTop: '0.25rem',
                paddingTop: '0.65rem',
                borderTop: '1px dashed var(--ds-border-subtle)',
                fontFamily: "'Merriweather', Georgia, serif",
                fontSize: `${fontSize}px`,
                lineHeight: 1.5,
                color: 'var(--ds-text)',
              }}
            >
              {parsed.signOffLines.map((line, si) => (
                <div key={si} style={{ fontWeight: si === 1 ? 700 : 400, fontStyle: si === 0 ? 'italic' : 'normal' }}>
                  {renderInlineText(line, `lsign-${si}`)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 4. GENERAL DOCUMENT (Authentic Frames for Web Page, Article, Notice/Ad, Schedule/Form/Invoice)
    const isWebPage = doc.skin === 'webpage';
    const isArticle = doc.skin === 'article';
    const isNotice = doc.skin === 'notice';
    const isStructuredFormOrTable = ['form', 'schedule', 'invoice', 'table_doc'].includes(doc.skin);

    return (
      <div
        style={{
          borderRadius: 'var(--ds-radius-md)',
          border: isNotice ? '1.5px solid var(--ds-border)' : '1px solid var(--ds-border)',
          borderTop: isArticle ? '3.5px double var(--ds-border)' : undefined,
          backgroundColor: 'var(--ds-card)',
          overflow: 'hidden',
        }}
      >
        {/* Authentic Browser Window Bar for Web Pages */}
        {isWebPage && (
          <div
            style={{
              padding: '0.45rem 0.75rem',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderBottom: '1px solid var(--ds-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.28rem', flexShrink: 0 }} aria-hidden="true">
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--ds-border)' }} />
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--ds-border)' }} />
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--ds-border)' }} />
            </div>
            <div
              style={{
                flex: 1,
                minWidth: 0,
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                backgroundColor: 'var(--ds-card)',
                border: '1px solid var(--ds-border-subtle)',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.74rem',
                color: 'var(--ds-accent)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {parsed.url || 'https://www.web-portal.info'}
            </div>
          </div>
        )}

        <div style={{ padding: '0.95rem 1.05rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {!isWebPage && parsed.url && (
            <div
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--ds-radius-sm)',
                backgroundColor: 'var(--ds-bg-elevated)',
                border: '1px solid var(--ds-border)',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.78rem',
                color: 'var(--ds-accent)',
                wordBreak: 'break-all',
              }}
            >
              {parsed.url}
            </div>
          )}

          {parsed.headline && (
            <h4
              style={{
                margin: 0,
                fontFamily: isArticle ? "'Merriweather', Georgia, serif" : 'var(--ds-font-sans, system-ui, sans-serif)',
                fontWeight: 800,
                fontSize: `${fontSize + (isArticle ? 3 : 2.2)}px`,
                lineHeight: 1.35,
                color: 'var(--ds-text)',
                textAlign: isNotice && parsed.headline.length <= 58 ? 'center' : 'left',
                paddingBottom: isNotice || isStructuredFormOrTable ? '0.5rem' : 0,
                borderBottom: isNotice || isStructuredFormOrTable ? '1px solid var(--ds-border-subtle)' : 'none',
              }}
            >
              {renderInlineText(parsed.headline, 'doc-hl')}
            </h4>
          )}

          {parsed.byline && (
            <div style={{ fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--ds-text-muted)', marginTop: '-0.3rem' }}>
              {renderInlineText(parsed.byline, 'doc-by')}
            </div>
          )}

          {renderBodyBlocks(parsed.blocks)}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: '100%' }}>
      {/* 1. SET SWITCHER STEPPER (Milestone U5 / Synchronized Sets) */}
      <div
        className="toeic-card"
        style={{
          padding: '0.75rem 1rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 240px', minWidth: 0 }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-text-secondary)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            Bộ Đoạn:
          </span>
          <div
            ref={setStripRef}
            className="toeic-h-scroll-strip"
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexWrap: 'nowrap',
              alignItems: 'center',
              gap: '0.45rem',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'none',
              paddingBottom: '2px',
            }}
          >
            {passageSets.map((s, idx) => {
              const isActive = idx === activeSetIndex;
              const setAnsweredCount = s.questions.filter(q => Boolean(userAnswers[q.id])).length;
              const hasAllAnswered = s.questions.length > 0 && setAnsweredCount === s.questions.length;

              return (
                <button
                  key={s.setId || idx}
                  type="button"
                  data-active-set={isActive ? 'true' : undefined}
                  onClick={() => {
                    setActiveSetIndex(idx);
                    setActiveDocTab(0);
                    if (s.questions.length > 0 && onQuestionClick) {
                      onQuestionClick(s.questions[0].id);
                    }
                  }}
                  className={`toeic-target-chip ${isActive ? 'active' : ''}`}
                  style={{
                    flexShrink: 0,
                    minHeight: '36px',
                    fontSize: '0.75rem',
                    padding: '0.35rem 0.7rem',
                    whiteSpace: 'nowrap',
                    borderColor: hasAllAnswered && !isActive ? 'var(--ds-success)' : undefined
                  }}
                >
                  {hasAllAnswered && !isActive ? '✓ ' : ''}{s.label}
                  {!hasAllAnswered && s.questions.length > 0 ? ` (${setAnsweredCount}/${s.questions.length})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Set Prev/Next Steppers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: 'auto' }}>
          <button
            type="button"
            disabled={activeSetIndex === 0}
            onClick={() => {
              const prevIdx = Math.max(0, activeSetIndex - 1);
              setActiveSetIndex(prevIdx);
              setActiveDocTab(0);
              if (passageSets[prevIdx]?.questions?.length > 0 && onQuestionClick) {
                onQuestionClick(passageSets[prevIdx].questions[0].id);
              }
            }}
            className="toeic-btn toeic-btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.75rem',
              opacity: activeSetIndex === 0 ? 0.4 : 1,
              cursor: activeSetIndex === 0 ? 'default' : 'pointer'
            }}
          >
            &larr; Đoạn trước
          </button>

          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
            {activeSetIndex + 1}/{passageSets.length}
          </span>

          <button
            type="button"
            disabled={activeSetIndex >= passageSets.length - 1}
            onClick={() => {
              const nextIdx = Math.min(passageSets.length - 1, activeSetIndex + 1);
              setActiveSetIndex(nextIdx);
              setActiveDocTab(0);
              if (passageSets[nextIdx]?.questions?.length > 0 && onQuestionClick) {
                onQuestionClick(passageSets[nextIdx].questions[0].id);
              }
            }}
            className="toeic-btn toeic-btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.75rem',
              opacity: activeSetIndex >= passageSets.length - 1 ? 0.4 : 1,
              cursor: activeSetIndex >= passageSets.length - 1 ? 'default' : 'pointer'
            }}
          >
            Đoạn tiếp &rarr;
          </button>
        </div>
      </div>

      {/* MOBILE VIEW MODE TOGGLE (< 1024px) */}
      <div className="toeic-mobile-tabs-bar" style={{ marginBottom: '0.85rem', width: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.35rem', width: '100%', padding: '0.25rem', backgroundColor: 'var(--ds-bg-elevated)', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)' }}>
          <button
            type="button"
            onClick={() => setMobileTab('passage')}
            className={`toeic-target-chip ${mobileTab === 'passage' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', padding: '0.38rem 0.25rem', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
          >
            <KitIcon name="book" size={12} />
            <span>Bài Đọc ({formattedDocs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('questions')}
            className={`toeic-target-chip ${mobileTab === 'questions' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', padding: '0.38rem 0.25rem', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
          >
            <KitIcon name="question" size={12} />
            <span>Câu Hỏi ({setQuestions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('split')}
            className={`toeic-target-chip ${mobileTab === 'split' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', padding: '0.38rem 0.25rem', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
          >
            <KitIcon name="layout" size={12} />
            <span>Chia Đôi</span>
          </button>
        </div>
      </div>

      {/* 2. SPLIT-SCREEN WORKSPACE */}
      <div className="toeic-split-reader">
        {/* LEFT COLUMN: PASSAGES PANE (Sticky only on Desktop >= 1024px via CSS) */}
        <div
          ref={passageContainerRef}
          onDoubleClick={handlePassageDoubleClick}
          className={`toeic-card toeic-passage-pane ${mobileTab === 'questions' ? 'toeic-pane-hidden-mobile' : ''} ${mobileTab === 'split' ? 'is-split-mobile' : ''}`}
          style={{
            padding: '1.15rem 1.25rem'
          }}
        >
          {/* Passage Toolbar */}
          <div className="toeic-flex-between" style={{ paddingBottom: '0.85rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <ToeicBadge variant="primary">
                {formattedDocs.length === 2
                  ? 'Bài đọc đôi (2 văn bản)'
                  : formattedDocs.length === 3
                    ? 'Bài đọc ba (3 văn bản)'
                    : formattedDocs.length > 3
                      ? `Bài đọc ${formattedDocs.length} văn bản`
                      : 'Bài đọc đơn'}
              </ToeicBadge>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
                {currentSet.label}
              </span>
              {evidenceSentence && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-warning)', backgroundColor: 'var(--ds-warning-bg)', padding: '0.2rem 0.5rem', borderRadius: 'var(--ds-radius-sm)' }}>
                  <KitIcon name="pin" size={12} />
                  <span>Đang soi dẫn chứng</span>
                </span>
              )}
            </div>

            {/* Controls: Multi-text switcher + Font Size */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {/* Font Size Adjuster */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setFontSize(prev => Math.max(13, prev - 1))}
                  title="Giảm cỡ chữ"
                  style={{
                    padding: '0.2rem 0.5rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-text)',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize(prev => Math.min(19, prev + 1))}
                  title="Tăng cỡ chữ"
                  style={{
                    padding: '0.2rem 0.5rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-text)',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  A+
                </button>
              </div>

              {formattedDocs.length > 1 && (
                <div style={{ display: 'flex', gap: '0.25rem', padding: '0.2rem', backgroundColor: 'var(--ds-bg-elevated)', borderRadius: 'var(--ds-radius-sm)', border: '1px solid var(--ds-border)' }}>
                  <button
                    type="button"
                    onClick={() => setViewMode('tabs')}
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: 'var(--ds-radius-sm)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: 'none',
                      backgroundColor: viewMode === 'tabs' ? 'var(--ds-card)' : 'transparent',
                      color: viewMode === 'tabs' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    Tabs
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('stacked')}
                    style={{
                      padding: '0.2rem 0.5rem',
                      borderRadius: 'var(--ds-radius-sm)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: 'none',
                      backgroundColor: viewMode === 'stacked' ? 'var(--ds-card)' : 'transparent',
                      color: viewMode === 'stacked' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    Xếp Chồng
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* INSTANT DOUBLE-CLICK DICTIONARY POPOVER (Practice / Review Mode only) */}
          {canUseReadingDict && dictLookup && (
            <div
              role="region"
              aria-label="Tra từ nhanh trong bài đọc"
              style={{
                marginBottom: '0.9rem',
                padding: '0.75rem 0.95rem',
                borderRadius: 'var(--ds-radius-md)',
                border: '1.5px solid var(--ds-accent)',
                backgroundColor: 'var(--ds-bg-elevated)',
                boxShadow: 'var(--ds-shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--ds-accent)' }}>
                    {dictLookup.word}
                  </span>
                  {dictLookup.data?.phonetic && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)', fontFamily: 'ui-monospace, monospace' }}>
                      {dictLookup.data.phonetic}
                    </span>
                  )}
                  {dictLookup.data?.partOfSpeech && (
                    <ToeicBadge variant="muted">{dictLookup.data.partOfSpeech}</ToeicBadge>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {dictLookup.data?.audioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        try { new Audio(dictLookup.data.audioUrl).play(); } catch {}
                      }}
                      title="Nghe phát âm"
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: 'var(--ds-radius-sm)',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-card)',
                        color: 'var(--ds-text)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Nghe
                    </button>
                  )}
                  {dictLookup.data && (
                    <button
                      type="button"
                      disabled={dictLookup.saved}
                      onClick={handleSaveDictFlashcard}
                      style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--ds-radius-sm)',
                        border: `1px solid ${dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)'}`,
                        backgroundColor: dictLookup.saved ? 'var(--ds-success-bg)' : 'var(--ds-accent-bg)',
                        color: dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        cursor: dictLookup.saved ? 'default' : 'pointer',
                      }}
                    >
                      {dictLookup.saved ? '✓ Đã lưu Flashcard' : '+ Lưu Flashcard'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDictLookup(null)}
                    aria-label="Đóng tra từ"
                    style={{
                      padding: '0.18rem 0.48rem',
                      borderRadius: 'var(--ds-radius-sm)',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-card)',
                      color: 'var(--ds-text-muted)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
              {dictLookup.loading ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>Đang tra nghĩa tiếng Việt...</div>
              ) : dictLookup.error ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--ds-danger)' }}>{dictLookup.error}</div>
              ) : (
                <div style={{ fontSize: '0.84rem', color: 'var(--ds-text)', lineHeight: 1.5 }}>
                  <strong>Nghĩa:</strong> {dictLookup.data?.vietnamese || dictLookup.data?.englishDefinition || 'Chưa có dữ liệu nghĩa.'}
                </div>
              )}
            </div>
          )}

          {/* OFFICIAL TOEIC DIRECTION BANNER */}
          {officialDirectionLine && (
            <div
              style={{
                fontFamily: "'Merriweather', Georgia, serif",
                fontStyle: 'italic',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--ds-text-secondary)',
                marginBottom: '0.8rem',
                paddingBottom: '0.55rem',
                borderBottom: '1px dashed var(--ds-border-subtle)',
              }}
            >
              {officialDirectionLine}
            </div>
          )}

          {/* DOCUMENT TABS (When Multi-Passages — supports 1/2/3 keyboard shortcuts!) */}
          {formattedDocs.length > 1 && viewMode === 'tabs' && (
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {formattedDocs.map((doc, idx) => (
                <button
                  key={doc.id || idx}
                  type="button"
                  onClick={() => setActiveDocTab(idx)}
                  title={`Phím tắt [${idx + 1}] để chuyển nhanh sang Văn bản ${idx + 1}`}
                  className={`toeic-target-chip ${safeDocTab === idx ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                >
                  <kbd
                    className="ge-hide-mobile"
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '0.05rem 0.32rem',
                      borderRadius: '4px',
                      border: '1px solid currentColor',
                      opacity: 0.72,
                      lineHeight: 1.2,
                    }}
                  >
                    {idx + 1}
                  </kbd>
                  <span>Document {idx + 1}</span>
                </button>
              ))}
            </div>
          )}

          {/* PASSAGE TEXT CONTENT */}
          {formattedDocs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--ds-text-muted)' }}>
              Đoạn văn đọc hiểu đang được nạp...
            </div>
          ) : viewMode === 'tabs' ? (
            formattedDocs[safeDocTab] && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {/* Render Structured Table if present */}
                {formattedDocs[safeDocTab].tables?.map((table, tIdx) => (
                  <div key={tIdx} style={{ overflowX: 'auto', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)', margin: '0.25rem 0' }}>
                    <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                      {table.headers && (
                        <thead style={{ backgroundColor: 'var(--ds-bg-elevated)' }}>
                          <tr>
                            {table.headers.map((h, hi) => (
                              <th key={hi} style={{ padding: '0.65rem 0.85rem', fontWeight: 800, borderBottom: '1px solid var(--ds-border)', color: 'var(--ds-text)' }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      <tbody>
                        {table.rows?.map((row, ri) => (
                          <tr key={ri} style={{ borderBottom: '1px solid var(--ds-border-subtle)', backgroundColor: ri % 2 === 1 ? 'var(--ds-bg-elevated)' : 'transparent' }}>
                            {row.map((cell, ci) => (
                              <td key={ci} style={{ padding: '0.65rem 0.85rem', color: 'var(--ds-text)' }}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}

                {renderSemanticDocument(formattedDocs[safeDocTab])}
              </div>
            )
          ) : (
            // Stacked Cards Mode
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {formattedDocs.map((doc, idx) => (
                <div key={doc.id || idx} style={{ padding: '1rem 1.1rem', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--ds-accent)', marginBottom: '0.75rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--ds-border-subtle)' }}>
                    Document {idx + 1}
                  </div>
                  {doc.tables?.map((table, tIdx) => (
                    <div key={tIdx} style={{ overflowX: 'auto', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)', margin: '0.5rem 0 0.85rem' }}>
                      <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                        {table.headers && (
                          <thead style={{ backgroundColor: 'var(--ds-bg-elevated)' }}>
                            <tr>
                              {table.headers.map((h, hi) => (
                                <th key={hi} style={{ padding: '0.6rem 0.8rem', fontWeight: 800, borderBottom: '1px solid var(--ds-border)', color: 'var(--ds-text)' }}>
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                        )}
                        <tbody>
                          {table.rows?.map((row, ri) => (
                            <tr key={ri} style={{ borderBottom: '1px solid var(--ds-border-subtle)', backgroundColor: ri % 2 === 1 ? 'var(--ds-bg-elevated)' : 'transparent' }}>
                              {row.map((cell, ci) => (
                                <td key={ci} style={{ padding: '0.6rem 0.8rem', color: 'var(--ds-text)' }}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                  {renderSemanticDocument(doc)}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: QUESTIONS PANE (Only matching questions for current set!) */}
        <div
          className={`${mobileTab === 'passage' ? 'toeic-pane-hidden-mobile' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div className="toeic-flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--ds-border)' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
              Câu Hỏi Cho Bài Đọc Này ({setQuestions.length} câu)
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)' }}>
              {isReviewMode ? 'Bấm câu hỏi để dò dẫn chứng' : 'Chọn đáp án trực tiếp'}
            </span>
          </div>

          {setQuestions.map((q, qIdx) => {
            const isActive = q.id === activeQuestionId || q.id === activeQuestion?.id;
            const userAns = userAnswers[q.id];
            const hasAnswered = Boolean(userAns);
            const showFeedback = isReviewMode || (examMode === 'practice' && hasAnswered);
            const isCorrectAnswer = userAns === q.correct_answer;
            const ai = q.ai_analysis || {};
            const selectedAnalysis = userAns ? ai.option_deep_analysis?.[userAns] : null;
            const correctAnalysis = q.correct_answer ? ai.option_deep_analysis?.[q.correct_answer] : null;

            return (
              <div
                key={q.id || qIdx}
                onClick={() => onQuestionClick && onQuestionClick(q.id)}
                className="toeic-card"
                style={{
                  padding: '1.15rem',
                  border: `1.5px solid ${isActive ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                  boxShadow: isActive ? 'var(--ds-shadow-sm)' : 'none',
                  cursor: 'pointer'
                }}
              >
                {/* Question Header */}
                <div className="toeic-flex-between" style={{ marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <ToeicBadge variant={isActive ? 'primary' : 'muted'}>
                      Câu #{q.number || qIdx + 1}
                    </ToeicBadge>
                  </div>

                  {showFeedback && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.5rem',
                          borderRadius: 'var(--ds-radius-sm)',
                          backgroundColor: isCorrectAnswer ? 'var(--ds-success-bg)' : 'var(--ds-danger-bg)',
                          color: isCorrectAnswer ? 'var(--ds-success)' : 'var(--ds-danger)',
                          flexShrink: 0
                        }}
                      >
                        {isCorrectAnswer ? '✓ Đúng' : `✗ Sai (Đáp án: ${q.correct_answer})`}
                      </span>
                      <QuestionMistakeStreakBadge
                        outcome={getQuestionAttemptOutcome(q.id)}
                        isCorrect={isCorrectAnswer}
                        compact
                      />
                    </div>
                  )}
                </div>

                {/* Question Stem */}
                <p style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--ds-text)', lineHeight: 1.5, margin: '0 0 0.85rem 0' }}>
                  {q.stem || q.context_sentence}
                </p>

                {/* 4 Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {(['A', 'B', 'C', 'D']).map(optKey => {
                    const optText = q.options?.[optKey];
                    if (!optText) return null;

                    const isOptSelected = userAns === optKey;
                    const isRight = optKey === q.correct_answer;

                    let optBg = 'var(--ds-card)';
                    let optBorder = 'var(--ds-border)';
                    let badgeBg = 'var(--ds-bg-elevated)';
                    let badgeColor = 'var(--ds-text)';
                    if (showFeedback) {
                      if (isRight) {
                        optBg = 'var(--ds-success-bg)';
                        optBorder = 'var(--ds-success)';
                        badgeBg = 'var(--ds-success)';
                        badgeColor = 'var(--ds-text-on-accent)';
                      } else if (isOptSelected && !isRight) {
                        optBg = 'var(--ds-danger-bg)';
                        optBorder = 'var(--ds-danger)';
                        badgeBg = 'var(--ds-danger)';
                        badgeColor = 'var(--ds-text-on-accent)';
                      }
                    } else if (isOptSelected) {
                      optBg = 'var(--ds-accent-bg)';
                      optBorder = 'var(--ds-accent)';
                      badgeBg = 'var(--ds-accent)';
                      badgeColor = 'var(--ds-text-on-accent)';
                    }

                    return (
                      <button
                        key={optKey}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectOption) onSelectOption(q.id, optKey);
                          if (onQuestionClick) onQuestionClick(q.id);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.65rem',
                          padding: '0.65rem 0.85rem',
                          borderRadius: 'var(--ds-radius-md)',
                          border: `1.5px solid ${optBorder}`,
                          backgroundColor: optBg,
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.75rem',
                              backgroundColor: badgeBg,
                              color: badgeColor,
                              flexShrink: 0
                            }}
                          >
                            {optKey}
                          </span>
                          <span style={{ fontSize: '0.88rem', color: 'var(--ds-text)', lineHeight: 1.4 }}>
                            {optText}
                          </span>
                        </div>
                        {showFeedback && isRight && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-success)', flexShrink: 0 }}>
                            ✓ Đáp án đúng
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation & Evidence Box — Practice Mode shows Answer ONLY by default; Explanation expands on demand */}
                {showFeedback && (() => {
                  const isExplanationExpanded = isReviewMode ? (expandedExplanations[q.id] ?? true) : Boolean(expandedExplanations[q.id]);
                  const canSeeDeepAi = isVip || examMode === 'practice';
                  const qCrowd = crowdStats?.[q.id];
                  const showCrowd = Boolean(qCrowd && qCrowd.visible && qCrowd.attemptCount >= 20);
                  const crowdWrongPct = showCrowd && userAns && qCrowd?.optionSelectionCounts?.[userAns]
                    ? Math.round((qCrowd.optionSelectionCounts[userAns] / qCrowd.attemptCount) * 100)
                    : null;
                  return (
                    <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedExplanations((prev) => ({ ...prev, [q.id]: !isExplanationExpanded }));
                            if (!isExplanationExpanded && onQuestionClick) {
                              onQuestionClick(q.id);
                            }
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.38rem 0.78rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            border: `1px solid ${isExplanationExpanded ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                            backgroundColor: isExplanationExpanded ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                            color: isExplanationExpanded ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <KitIcon name="bulb" size={13} />
                          <span>{isExplanationExpanded ? 'Thu gọn giải thích' : 'Xem giải thích & dẫn chứng'}</span>
                        </button>
                      </div>

                      {isExplanationExpanded && (
                        <div
                          style={{
                            padding: '0.85rem 1rem',
                            borderRadius: 'var(--ds-radius-md)',
                            backgroundColor: 'var(--ds-bg-elevated)',
                            border: '1px solid var(--ds-border)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.45rem',
                            fontSize: '0.82rem',
                            lineHeight: 1.55,
                            color: 'var(--ds-text-secondary)'
                          }}
                        >
                      <div className="toeic-flex-between" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 800, color: 'var(--ds-accent)', fontSize: '0.8rem' }}>
                          <KitIcon name="bulb" size={13} />
                          <span>{canSeeDeepAi ? 'Giải thích AI & Dẫn chứng' : 'Đáp án & Giải thích cơ bản'} (Câu #{q.number})</span>
                        </span>
                        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          {showCrowd && qCrowd.correctRate !== null && (
                            <ToeicBadge variant="muted" icon="chart">
                              {qCrowd.correctRate}% làm đúng ({qCrowd.attemptCount} lượt{qCrowd.sampleTier === 'preliminary' ? ' • Sơ bộ' : ''})
                            </ToeicBadge>
                          )}
                          {!canSeeDeepAi && (
                            <ToeicBadge variant="warning">VIP AI Locked</ToeicBadge>
                          )}
                        </div>
                      </div>

                      {!isCorrectAnswer && crowdWrongPct !== null && crowdWrongPct > 0 && (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.35rem', fontSize: '0.76rem', color: 'var(--ds-warning)', fontWeight: 700 }}>
                          <KitIcon name="warning" size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>Bẫy phổ biến: {crowdWrongPct}% học viên cũng chọn nhầm đáp án ({userAns}) ở câu này{qCrowd.sampleTier === 'preliminary' ? ' (dữ liệu sơ bộ)' : ''}.</span>
                        </div>
                      )}

                      {(q.explanation_vi || correctAnalysis?.ai_feedback_vi) && (
                        <div style={{ color: 'var(--ds-text)' }}>
                          • Đáp án đúng <strong>({q.correct_answer})</strong>: {q.explanation_vi || correctAnalysis?.ai_feedback_vi}
                        </div>
                      )}

                      {(ai.evidence_sentence_en || q.key_clue) && (
                        <div
                          style={{
                            padding: '0.45rem 0.65rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            backgroundColor: 'var(--ds-warning-bg)',
                            borderLeft: '3px solid var(--ds-warning)',
                            color: 'var(--ds-text)',
                            fontSize: '0.8rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.4rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.3rem' }}>
                            <KitIcon name="pin" size={13} color="var(--ds-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span><strong>Dẫn chứng:</strong> &ldquo;{ai.evidence_sentence_en || q.key_clue}&rdquo;</span>
                          </div>
                          {ai.evidence_sentence_en && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJumpToEvidence(q.id);
                              }}
                              className="toeic-mobile-only-inline"
                              style={{
                                alignSelf: 'flex-start',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.25rem 0.6rem',
                                borderRadius: '6px',
                                border: '1px solid var(--ds-warning-border)',
                                backgroundColor: 'var(--ds-card)',
                                color: 'var(--ds-warning)',
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              <KitIcon name="search" size={12} />
                              <span>Xem vị trí tô sáng trong bài đọc &rarr;</span>
                            </button>
                          )}
                        </div>
                      )}

                      {canSeeDeepAi ? (
                        <>
                          {selectedAnalysis && !isCorrectAnswer && selectedAnalysis.ai_feedback_vi && (
                            <div style={{ color: 'var(--ds-danger)', fontWeight: 600 }}>
                              • Bẫy lỗi ở ({userAns}): {selectedAnalysis.ai_feedback_vi}
                            </div>
                          )}

                          {Array.isArray(ai.solving_steps_vi) && ai.solving_steps_vi.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginTop: '0.15rem' }}>
                              {ai.solving_steps_vi.map((step, sIdx) => (
                                <div key={sIdx} style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)' }}>
                                  {step}
                                </div>
                              ))}
                            </div>
                          )}

                          {ai.micro_rule_formula_vi && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--ds-text-muted)', borderTop: '1px dashed var(--ds-border)', paddingTop: '0.4rem', marginTop: '0.15rem' }}>
                              <KitIcon name="ruler" size={13} color="var(--ds-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                              <span><strong>Mẹo / Công thức:</strong> {ai.micro_rule_formula_vi}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div
                          style={{
                            marginTop: '0.25rem',
                            padding: '0.65rem 0.85rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            border: '1px dashed var(--ds-warning)',
                            backgroundColor: 'var(--ds-card)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '0.5rem'
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--ds-text-secondary)' }}>
                            <KitIcon name="lock" size={13} color="var(--ds-warning)" />
                            <span><strong>Phân tích bẫy lỗi AI &amp; Công thức xử lý nhanh</strong> cho dạng câu <em>{ai.primary_topic_name_vi || 'Đọc hiểu'}</em></span>
                          </span>
                          {onRequireVip && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRequireVip();
                              }}
                              className="toeic-btn toeic-btn-primary"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.74rem', padding: '0.3rem 0.7rem', fontWeight: 700 }}
                            >
                              <span>Mở Khóa VIP</span>
                              <KitIcon name="sparkles" size={12} />
                            </button>
                          )}
                        </div>
                      )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })}

          {/* Set Bottom Navigation: Smart Auto-Completed Banner + Advance to Next Set */}
          {activeSetIndex < passageSets.length - 1 && (() => {
            const doneCount = setQuestions.filter((q) => Boolean(userAnswers[q.id])).length;
            const isSetComplete = setQuestions.length > 0 && doneCount === setQuestions.length;
            const nextSet = passageSets[activeSetIndex + 1];
            const goNextSet = () => {
              const nextIdx = activeSetIndex + 1;
              setActiveSetIndex(nextIdx);
              setActiveDocTab(0);
              if (passageSets[nextIdx]?.questions.length > 0 && onQuestionClick) {
                onQuestionClick(passageSets[nextIdx].questions[0].id);
              }
              window.scrollTo({ top: 100, behavior: 'smooth' });
            };

            if (isSetComplete) {
              return (
                <div
                  role="status"
                  style={{
                    marginTop: '0.5rem',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--ds-radius-md)',
                    backgroundColor: 'var(--ds-success-bg)',
                    border: '1.5px solid var(--ds-success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--ds-success)', fontWeight: 800, fontSize: '0.84rem' }}>
                    <KitIcon name="check-circle" size={16} color="var(--ds-success)" />
                    <span>Hoàn thành cụm {currentSet.label} ({doneCount}/{setQuestions.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={goNextSet}
                    className="toeic-btn toeic-btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.5rem 1rem', fontWeight: 800, fontSize: '0.82rem' }}
                  >
                    <span>Sang cụm {nextSet?.label} &rarr;</span>
                    <kbd className="ge-hide-mobile" style={{ fontSize: '0.66rem', padding: '0.06rem 0.28rem', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                      Alt+&rarr;
                    </kbd>
                  </button>
                </div>
              );
            }

            return (
              <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
                <button
                  type="button"
                  onClick={goNextSet}
                  className="toeic-btn toeic-btn-secondary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.5rem 1rem',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                  }}
                >
                  <span>Sang Đoạn Tiếp Theo ({nextSet?.label})</span>
                  <span>&rarr;</span>
                </button>
              </div>
            );
          })()}
        </div>
      </div>

      {/* FLOATING QUICK-SWITCH PILL ON MOBILE/TABLET (< 1024px) */}
      {mobileTab !== 'split' && (
        <button
          type="button"
          onClick={() => setMobileTab(prev => (prev === 'passage' ? 'questions' : 'passage'))}
          className="toeic-floating-mobile-switch"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          aria-label={mobileTab === 'passage' ? 'Chuyển sang làm câu hỏi' : 'Quay lại đọc bài đọc'}
        >
          {mobileTab === 'passage' ? (
            <>
              <KitIcon name="question" size={14} />
              <span>Câu Hỏi ({setQuestions.filter(q => Boolean(userAnswers[q.id])).length}/{setQuestions.length})</span>
            </>
          ) : (
            <>
              <KitIcon name="book" size={14} />
              <span>Xem Bài Đọc</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
