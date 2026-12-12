import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { KitIcon, StatusDot } from '../ui-2026/KitIcon';
import { ToeicBadge, ToeicButton, ToeicChoiceCard } from '../toeic/ui';
import ThptStructuredExplanation from './ThptStructuredExplanation';
import {
  saveThptAttempt,
  recordThptMistakes,
  recordThptDailyActivity,
  getThptDraft,
  saveThptDraft,
  clearThptDraft,
  getThptUserProvince,
  syncThptWithCloud,
  THPT_RADAR_META,
  THPT_SECTION_GROUPS,
} from '../../lib/thpt/thpt-client-store';
import { recordQuestionAttemptOutcome } from '../../lib/learning/question-mistake-tracker';
import { downloadThptScoreCardPng } from '../../lib/thpt/share-card-generator';
import { speakEnglish } from '../../lib/thpt/speech-audio';
import { printThptExamPdf } from '../../lib/thpt/thpt-pdf-printer';
import ThptVipUnlockModal from './ThptVipUnlockModal';
import {
  detectThptPassageSkin,
  parseThptPassageBlocks,
  splitTranslationParagraphs,
} from '../../lib/thpt/passage-formatter';

const READING_PREFS_KEY = 'gp_thpt_reading_prefs_v1';

const SUBTYPE_VI_MAP = {
  VOCAB_IN_CONTEXT: 'Từ vựng ngữ cảnh',
  COLLOCATION: 'Cụm từ cố định',
  PHRASAL_VERB: 'Cụm động từ',
  WORD_FORM: 'Từ loại',
  WORD_ORDER: 'Trật tự từ',
  PREPOSITION: 'Giới từ',
  REDUCED_RELATIVE: 'Rút gọn MĐQH',
  RELATIVE_CLAUSE: 'Mệnh đề quan hệ',
  VERB_FORM: 'Dạng động từ',
  TENSE: 'Thì động từ',
  CONJUNCTION: 'Liên từ',
  QUANTIFIER: 'Lượng từ',
  ARTICLE: 'Mạo từ',
  ARRANGEMENT_DIALOGUE: 'Sắp xếp hội thoại',
  ARRANGEMENT_LETTER: 'Sắp xếp thư',
  ARRANGEMENT_PARAGRAPH: 'Sắp xếp đoạn văn',
  CLAUSE_INSERTION: 'Điền mệnh đề',
  SENTENCE_INSERTION: 'Chèn câu [I–IV]',
  PARAPHRASE: 'Diễn đạt tương đương',
  INFERENCE: 'Suy luận',
  MAIN_IDEA: 'Ý chính bài đọc',
  DETAIL: 'Thông tin chi tiết',
  NOT_TRUE: 'Tìm ý KHÔNG đúng',
  TRUE_INFO: 'Tìm ý ĐÚNG',
  REFERENCE: 'Từ quy chiếu',
  SYNONYM: 'Từ đồng nghĩa',
  ANTONYM: 'Từ trái nghĩa',
  PARAGRAPH_SUMMARY: 'Tóm tắt đoạn văn',
  TONE_ATTITUDE: 'Thái độ tác giả',
};

function formatSubtypeVi(raw) {
  if (!raw) return null;
  const key = String(raw).trim().toUpperCase();
  if (SUBTYPE_VI_MAP[key]) return SUBTYPE_VI_MAP[key];
  if (/^[A-Z0-9_]+$/.test(key)) return null; // hide any unmapped raw code
  return String(raw);
}

/**
 * Renders inline tokens inside a paragraph/bullet/stem:
 * - <u>...</u> underlined paraphrase targets
 * - **...** bold emphasis
 * - (N) ________ active/inactive cloze blanks
 * - [I] [II] [III] [IV] sentence insertion markers
 */
function renderInlineTokens(text, activeBlankNum = null, filledBlanksMap = null) {
  if (!text) return null;
  const tokenRegex = /(<u>[\s\S]*?<\/u>|\*\*[^*]+\*\*|\(\d{1,2}\)\s*_{2,}|\[(?:I|II|III|IV)\])/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('<u>') && part.endsWith('</u>')) {
      return (
        <span
          key={idx}
          style={{
            textDecoration: 'underline',
            textDecorationThickness: '2px',
            textUnderlineOffset: '4px',
            textDecorationColor: 'var(--ds-accent)',
            fontWeight: 700,
            backgroundColor: 'var(--ds-accent-bg)',
            padding: '0 4px',
            borderRadius: '4px',
          }}
        >
          {part.slice(3, -4)}
        </span>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} style={{ fontWeight: 700, color: 'var(--ds-text-heading)' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    const blankMatch = part.match(/^\((\d{1,2})\)\s*_{2,}$/);
    if (blankMatch) {
      const num = Number(blankMatch[1]);
      const isActive = activeBlankNum === num;
      const filled = filledBlanksMap && filledBlanksMap[num];

      if (filled && filled.answerText) {
        return (
          <span
            key={idx}
            title={`Đáp án câu ${num}: ${filled.answerText}`}
            style={{
              display: 'inline',
              padding: '1px 7px',
              margin: '0 3px',
              borderRadius: '6px',
              fontWeight: 800,
              backgroundColor: 'var(--ds-success-bg)',
              color: 'var(--ds-success)',
              border: `1.5px solid ${isActive ? 'var(--ds-success)' : 'var(--ds-success-border)'}`,
              boxShadow: isActive ? '0 0 0 3px color-mix(in srgb, var(--ds-success) 20%, transparent)' : 'none',
            }}
          >
            <span style={{ fontFamily: "'Google Sans Text', system-ui, sans-serif", fontSize: '0.78em', opacity: 0.85, marginRight: '3px' }}>
              ({num})
            </span>
            {filled.answerText}
          </span>
        );
      }

      return (
        <span
          key={idx}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            fontFamily: "'Google Sans Text', system-ui, sans-serif",
            padding: '1px 8px',
            margin: '0 3px',
            borderRadius: '6px',
            fontWeight: 800,
            fontSize: '0.82em',
            verticalAlign: 'baseline',
            backgroundColor: isActive ? 'var(--ds-btn-primary)' : 'var(--ds-accent-bg)',
            color: isActive ? 'var(--ds-text-on-accent)' : 'var(--ds-accent)',
            border: `1.5px solid ${isActive ? 'var(--ds-btn-primary)' : 'var(--ds-accent-border)'}`,
            boxShadow: isActive ? '0 0 0 3px color-mix(in srgb, var(--ds-accent) 22%, transparent)' : 'none',
          }}
        >
          ({num}) ____
        </span>
      );
    }
    if (/^\[(?:I|II|III|IV)\]$/.test(part)) {
      return (
        <span
          key={idx}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            fontFamily: "'Google Sans Text', system-ui, sans-serif",
            padding: '0 6px',
            margin: '0 3px',
            borderRadius: '6px',
            fontWeight: 800,
            fontSize: '0.8em',
            backgroundColor: 'var(--ds-warning-bg)',
            color: 'var(--ds-warning)',
            border: '1px solid var(--ds-warning-border)',
          }}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function formatClock(totalSec) {
  const s = Math.max(0, Number(totalSec) || 0);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function ThptExamStudio({
  examData,
  userId = 'guest',
  authToken = null,
  userName = 'Thí sinh',
  challengeParam = null,
  isVip = false,
  initialFocus = false,
  onFocusChange,
}) {
  const questions = examData?.questions || [];
  const passages = examData?.passages || [];
  const timeLimitSec = Number(examData?.time_limit_sec || 3000); // 50 minutes

  // Mode: null (choose mode) | 'exam' (50m timed focus room) | 'practice' (instant explanation)
  const [sessionMode, setSessionMode] = useState(null);
  const [isFocusMode, setIsFocusMode] = useState(Boolean(initialFocus));
  const [activeIndex, setActiveIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [flaggedNums, setFlaggedNums] = useState([]);
  const [timeLeftSec, setTimeLeftSec] = useState(timeLimitSec);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showBilingual, setShowBilingual] = useState(false);
  const [paletteFilter, setPaletteFilter] = useState('all'); // 'all' | 'unanswered' | 'flagged' | 'wrong'
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  // TOEIC-parity Reading Typography & Mobile View Preferences
  const [fontSize, setFontSize] = useState(16); // 13..20px (default 16px editorial size)
  const [fontStyle, setFontStyle] = useState('serif'); // 'serif' (Merriweather) | 'sans' (Google Sans Text)
  const [mobileTab, setMobileTab] = useState('split'); // 'passage' | 'questions' | 'split'
  const [dictLookup, setDictLookup] = useState(null); // { word, loading, data, error }
  const [savedDraft, setSavedDraft] = useState(null);
  const [percentileInfo, setPercentileInfo] = useState(null);
  const [challengeCopied, setChallengeCopied] = useState(false);
  const [questionTimings, setQuestionTimings] = useState({}); // { [qNum]: seconds }
  const [vipModalState, setVipModalState] = useState({ open: false, title: '' });

  const handlePrintPdf = (includeAnswers = false) => {
    if (!isVip) {
      setVipModalState({
        open: true,
        title: includeAnswers
          ? 'Xuất PDF Đề Thi & Đáp Án Chi Tiết (Khổ A4)'
          : 'In / Tải PDF Đề Thi Chuẩn Khổ A4',
      });
      return;
    }
    printThptExamPdf(examData, { includeAnswers });
  };

  // Parse optional friend challenge query (?challenge=8.50-38m)
  const challengeInfo = useMemo(() => {
    if (!challengeParam) return null;
    const m = String(challengeParam).match(/^(\d+(?:\.\d+)?)-(\d+)m$/);
    if (!m) return null;
    return { targetScore: Number(m[1]), targetMin: Number(m[2]) };
  }, [challengeParam]);

  // Load any unfinished draft for this exam
  useEffect(() => {
    if (examData?.slug) {
      setSavedDraft(getThptDraft(examData.slug, userId));
    }
  }, [examData?.slug, userId]);

  // Load persisted reading font prefs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(READING_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.fontSize >= 13 && parsed.fontSize <= 20) setFontSize(parsed.fontSize);
        if (parsed.fontStyle === 'serif' || parsed.fontStyle === 'sans') setFontStyle(parsed.fontStyle);
      }
    } catch {
      // ignore
    }
  }, []);

  const updateFontSize = (delta) => {
    setFontSize((prev) => {
      const next = Math.max(13, Math.min(20, prev + delta));
      try {
        window.localStorage.setItem(READING_PREFS_KEY, JSON.stringify({ fontSize: next, fontStyle }));
      } catch {}
      return next;
    });
  };

  const toggleFontStyle = () => {
    setFontStyle((prev) => {
      const next = prev === 'serif' ? 'sans' : 'serif';
      try {
        window.localStorage.setItem(READING_PREFS_KEY, JSON.stringify({ fontSize, fontStyle: next }));
      } catch {}
      return next;
    });
  };

  const activeQuestion = questions[activeIndex] || null;
  const activePassage = useMemo(() => {
    if (!activeQuestion?.passage_id) return null;
    return passages.find((p) => p.id === activeQuestion.passage_id) || null;
  }, [activeQuestion, passages]);

  const activeSectionGroupIdx = useMemo(() => {
    if (!activeQuestion) return 0;
    const idx = THPT_SECTION_GROUPS.findIndex(
      (g) => activeQuestion.number >= g.range[0] && activeQuestion.number <= g.range[1]
    );
    return idx >= 0 ? idx : 0;
  }, [activeQuestion]);

  const passageSkin = useMemo(
    () => (activePassage ? detectThptPassageSkin(activePassage) : null),
    [activePassage]
  );

  const passageBlocks = useMemo(() => {
    if (!activePassage?.text) return [];
    const isFlyerOrNotice = passageSkin?.id === 'flyer' || passageSkin?.id === 'notice';
    const blocks = parseThptPassageBlocks(activePassage.text, { isFlyerOrNotice });
    if (
      blocks.length > 0 &&
      blocks[0].kind === 'heading' &&
      activePassage.title &&
      blocks[0].text.trim().toLowerCase() === String(activePassage.title).trim().toLowerCase()
    ) {
      return blocks.slice(1);
    }
    return blocks;
  }, [activePassage, passageSkin]);

  // Build map of revealed answers to fill directly into passage blanks (1)..(22)
  const filledBlanksMap = useMemo(() => {
    const map = {};
    for (const q of questions) {
      const ans = userAnswers[q.number];
      const revealed = submitted || (sessionMode === 'practice' && Boolean(ans));
      if (revealed && q.correct_answer && q.options?.[q.correct_answer]) {
        map[q.number] = {
          answerText: q.options[q.correct_answer],
          isCorrect: ans === q.correct_answer,
        };
      }
    }
    return map;
  }, [questions, userAnswers, submitted, sessionMode]);

  const translationParas = useMemo(
    () => splitTranslationParagraphs(activePassage?.translation_vi),
    [activePassage]
  );

  const passageHasBilingual = translationParas.length > 0;
  const canUseDict = sessionMode === 'practice' || submitted;

  // Double-click dictionary lookup in passage (matching TOEIC SplitPassageReader)
  const handlePassageDoubleClick = async () => {
    if (!canUseDict || typeof window === 'undefined') return;
    const rawSel = window.getSelection ? window.getSelection().toString() : '';
    const cleanWord = String(rawSel || '')
      .trim()
      .replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '')
      .toLowerCase();
    if (!cleanWord || cleanWord.length < 2 || cleanWord.length > 32 || !/^[a-z][a-z-]*$/.test(cleanWord)) {
      return;
    }
    setDictLookup({ word: cleanWord, loading: true, data: null, error: null });
    try {
      const res = await fetch(`/api/dictionary?word=${encodeURIComponent(cleanWord)}`);
      if (!res.ok) throw new Error('not found');
      const data = await res.json();
      setDictLookup({ word: cleanWord, loading: false, data, error: null });
    } catch {
      setDictLookup({ word: cleanWord, loading: false, data: null, error: 'Chưa tìm thấy nghĩa cho từ này.' });
    }
  };

  // Notify parent page when Focus Mode toggles so AppShell chrome can hide cleanly
  useEffect(() => {
    if (onFocusChange) onFocusChange(isFocusMode && sessionMode !== null);
    return () => {
      if (onFocusChange) onFocusChange(false);
    };
  }, [isFocusMode, sessionMode, onFocusChange]);

  // Reset when exam changes
  useEffect(() => {
    setSessionMode(null);
    setActiveIndex(0);
    setUserAnswers({});
    setFlaggedNums([]);
    setTimeLeftSec(Number(examData?.time_limit_sec || 3000));
    setElapsedSec(0);
    setSubmitted(false);
    setShowResultModal(false);
    setShowConfirmSubmit(false);
    setShowBilingual(false);
    setDictLookup(null);
    setPercentileInfo(null);
    setChallengeCopied(false);
    setQuestionTimings({});
  }, [examData?.slug, examData?.time_limit_sec]);

  // Auto-save draft whenever answers change while in session
  useEffect(() => {
    if (!sessionMode || submitted || !examData?.slug) return;
    const answeredCount = Object.keys(userAnswers).length;
    if (answeredCount === 0) return;
    saveThptDraft(
      examData.slug,
      {
        title: examData.title,
        sessionMode,
        userAnswers,
        flaggedNums,
        timeLeftSec,
        elapsedSec,
        activeIndex,
        answeredCount,
      },
      userId
    );
  }, [sessionMode, submitted, examData?.slug, examData?.title, userAnswers, flaggedNums, activeIndex, userId]);

  // Compute live score & 6-axis radar breakdown
  const scoreSummary = useMemo(() => {
    let correct = 0;
    let answered = 0;
    const radarMap = {};
    for (const r of THPT_RADAR_META) {
      radarMap[r.key] = { ...r, total: 0, correct: 0 };
    }

    for (const q of questions) {
      const ans = userAnswers[q.number];
      const isRight = ans && ans === q.correct_answer;
      if (ans) answered += 1;
      if (isRight) correct += 1;
      const rk = q.radar_group || 'T1_CLOZE_GRAMMAR';
      if (radarMap[rk]) {
        radarMap[rk].total += 1;
        if (isRight) radarMap[rk].correct += 1;
      }
    }

    const total = questions.length || 40;
    const score10 = Number(((correct / total) * 10).toFixed(2));
    const accuracyPct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      total,
      answered,
      correct,
      wrong: answered - correct,
      unanswered: total - answered,
      score10,
      accuracyPct,
      radar: Object.values(radarMap),
    };
  }, [questions, userAnswers]);

  const handleFinalizeSubmit = useCallback(() => {
    setSubmitted(true);
    setShowConfirmSubmit(false);
    setShowResultModal(true);
    setIsFocusMode(false);

    if (examData?.slug) {
      saveThptAttempt(
        {
          slug: examData.slug,
          title: examData.title,
          mode: sessionMode || 'exam',
          score10: scoreSummary.score10,
          correct: scoreSummary.correct,
          total: scoreSummary.total,
          accuracyPct: scoreSummary.accuracyPct,
          elapsedSec,
          radar: scoreSummary.radar.map((r) => ({
            key: r.key,
            correct: r.correct,
            total: r.total,
          })),
        },
        userId
      );

      // Auto-collect wrong answers into Sổ Tay Câu Sai & record correct redemptions
      const wrongList = [];
      for (const q of questions) {
        const ans = userAnswers[q.number];
        if (!ans || ans !== q.correct_answer) {
          const p = passages.find((item) => item.id === q.passage_id);
          wrongList.push({
            ...q,
            sourceTitle: examData.title,
            userChoice: ans || '',
            passage_excerpt: p?.text ? String(p.text).slice(0, 750) : '',
          });
        } else if (sessionMode === 'exam' && q.id) {
          recordQuestionAttemptOutcome({
            questionId: q.id,
            isCorrect: true,
            selectedChoice: ans,
            userId,
          });
        }
      }
      if (wrongList.length > 0) {
        recordThptMistakes(wrongList, userId);
      }

      // Clear draft after submit
      clearThptDraft(examData.slug, userId);
      setSavedDraft(null);

      // Non-blocking Cloud Sync (+50 XP) + Fetch live Exam Percentile
      const province = getThptUserProvince(userId);
      const syncPromise = authToken
        ? syncThptWithCloud({
            authToken,
            userId,
            displayName: userName || 'Thí sinh',
            province,
            awardXpDelta: 50,
          })
        : Promise.resolve();

      syncPromise.finally(() => {
        fetch(
          `/api/thpt/leaderboard?slug=${encodeURIComponent(examData.slug)}&score=${encodeURIComponent(
            scoreSummary.score10
          )}&limit=5`
        )
          .then((r) => r.json())
          .then((d) => {
            if (d?.percentile) setPercentileInfo(d.percentile);
          })
          .catch(() => {});
      });
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [examData, sessionMode, scoreSummary, elapsedSec, userId, authToken, userName, questions, passages, userAnswers]);

  // Countdown timer & per-question pacing tracker in Exam Mode (pauses when tab hidden)
  useEffect(() => {
    if (sessionMode !== 'exam' || submitted) return;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setElapsedSec((prev) => prev + 1);
      if (activeQuestion?.number) {
        setQuestionTimings((prev) => ({
          ...prev,
          [activeQuestion.number]: (prev[activeQuestion.number] || 0) + 1,
        }));
      }
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionMode, submitted, activeQuestion?.number]);

  // 6-Section Pacing & Top 3 Time-Sink Analysis (Ideal 50-minute THPT allocation)
  const pacingReport = useMemo(() => {
    const IDEAL_SEC = { 1: 300, 2: 300, 3: 360, 4: 480, 5: 660, 6: 900 };
    const sections = THPT_SECTION_GROUPS.map((grp) => {
      let spentSec = 0;
      for (let n = grp.range[0]; n <= grp.range[1]; n++) {
        spentSec += questionTimings[n] || 0;
      }
      const idealSec = IDEAL_SEC[grp.id] || 300;
      const ratio = idealSec > 0 ? spentSec / idealSec : 0;
      const status =
        spentSec === 0
          ? 'Chưa đo'
          : ratio <= 1.05
          ? 'Đúng nhịp'
          : ratio <= 1.3
          ? 'Hơi chậm'
          : 'Quá giờ';
      return { ...grp, spentSec, idealSec, status };
    });

    const topWrongSlow = questions
      .filter((q) => (questionTimings[q.number] || 0) >= 20 && userAnswers[q.number] !== q.correct_answer)
      .map((q) => ({ number: q.number, sec: questionTimings[q.number] || 0, subtype: formatSubtypeVi(q.question_subtype) || `Câu ${q.number}` }))
      .sort((a, b) => b.sec - a.sec)
      .slice(0, 3);

    const hasTimingData = Object.keys(questionTimings).length > 0;
    return { sections, topWrongSlow, hasTimingData };
  }, [questionTimings, questions, userAnswers]);

  useEffect(() => {
    if (sessionMode === 'exam' && timeLeftSec === 0 && !submitted) {
      handleFinalizeSubmit();
    }
  }, [sessionMode, timeLeftSec, submitted, handleFinalizeSubmit]);

  const handleSelectAnswer = useCallback(
    (qNum, letter) => {
      if (submitted) return;
      if (sessionMode === 'practice' && userAnswers[qNum]) return;
      setUserAnswers((prev) => ({ ...prev, [qNum]: letter }));
      if (sessionMode === 'practice') {
        recordThptDailyActivity(1, userId);
        const qObj = questions.find((item) => item.number === qNum);
        if (qObj) {
          if (letter !== qObj.correct_answer) {
            const p = passages.find((item) => item.id === qObj.passage_id);
            recordThptMistakes(
              [
                {
                  ...qObj,
                  sourceTitle: examData?.title || 'Luyện tập THPT',
                  userChoice: letter,
                  passage_excerpt: p?.text ? String(p.text).slice(0, 750) : '',
                },
              ],
              userId
            );
          } else {
            recordQuestionAttemptOutcome({
              questionId: qObj.id,
              isCorrect: true,
              selectedChoice: letter,
              userId,
            });
          }
        }
      }
    },
    [submitted, sessionMode, userAnswers, questions, passages, examData, userId]
  );

  const toggleFlag = useCallback((qNum) => {
    setFlaggedNums((prev) =>
      prev.includes(qNum) ? prev.filter((n) => n !== qNum) : [...prev, qNum]
    );
  }, []);

  const jumpToSection = (sectionIdx) => {
    const grp = THPT_SECTION_GROUPS[sectionIdx];
    if (!grp) return;
    const targetIdx = questions.findIndex((q) => q.number >= grp.range[0] && q.number <= grp.range[1]);
    if (targetIdx >= 0) {
      setActiveIndex(targetIdx);
      setDictLookup(null);
    }
  };

  // Keyboard shortcuts: A/B/C/D, Left/Right arrows, F to flag
  useEffect(() => {
    if (!sessionMode || !activeQuestion || showConfirmSubmit) return;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        handleSelectAnswer(activeQuestion.number, key);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (key === 'F') {
        toggleFlag(activeQuestion.number);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sessionMode, activeQuestion, questions.length, showConfirmSubmit, handleSelectAnswer, toggleFlag]);

  const handleStart = (mode, enableFocus = false) => {
    setSessionMode(mode);
    setIsFocusMode(enableFocus);
    setActiveIndex(0);
    setUserAnswers({});
    setFlaggedNums([]);
    setTimeLeftSec(timeLimitSec);
    setElapsedSec(0);
    setSubmitted(false);
    setShowResultModal(false);
    setShowBilingual(false);
    setDictLookup(null);
    setPercentileInfo(null);
    setQuestionTimings({});
  };

  const handleResumeDraft = () => {
    if (!savedDraft) return;
    setSessionMode(savedDraft.sessionMode || 'exam');
    setIsFocusMode(savedDraft.sessionMode === 'exam');
    setUserAnswers(savedDraft.userAnswers || {});
    setFlaggedNums(savedDraft.flaggedNums || []);
    setTimeLeftSec(Number(savedDraft.timeLeftSec || timeLimitSec));
    setElapsedSec(Number(savedDraft.elapsedSec || 0));
    setActiveIndex(Number(savedDraft.activeIndex || 0));
    setSubmitted(false);
    setShowResultModal(false);
  };

  const handleCopyChallenge = () => {
    if (typeof window === 'undefined' || !examData?.slug) return;
    const mins = Math.max(1, Math.round(elapsedSec / 60));
    const url = `${window.location.origin}/thpt/tests/${examData.slug}?challenge=${scoreSummary.score10.toFixed(2)}-${mins}m`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 3000);
  };

  const readingFontFamily =
    fontStyle === 'serif'
      ? "'Merriweather', Georgia, 'Times New Roman', serif"
      : "'Google Sans Text', system-ui, -apple-system, sans-serif";

  // =========================================================================
  // 1. PRE-START MODE SELECTOR (Mirroring TOEIC Studio 2026)
  // =========================================================================
  if (!sessionMode) {
    return (
      <div className="toeic-container" style={{ maxWidth: '920px', padding: '1.5rem 1rem 3rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Link
            href="/thpt"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: 'var(--ds-accent)',
              textDecoration: 'none',
            }}
          >
            &larr; Quay lại Trung tâm Thi THPT
          </Link>
        </div>

        <div className="toeic-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <ToeicBadge variant={examData?.source_type === 'ORIGINAL_GENERATED' ? 'primary' : 'warning'}>
              {examData?.source_type === 'ORIGINAL_GENERATED'
                ? 'Đề Độc Quyền 2027 • Chuẩn Cấu Trúc 2026'
                : `Đề Sở / Trường ${examData?.year || 2025}`}
            </ToeicBadge>
            <ToeicBadge variant="success">40 Câu · 50 Phút · Thang 10.0</ToeicBadge>
          </div>

          <h1 style={{ fontSize: '1.42rem', fontWeight: 800, margin: '0 0 0.45rem 0', color: 'var(--ds-text-heading)', lineHeight: 1.3 }}>
            {examData?.title}
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--ds-text-secondary)', margin: '0 0 0.9rem 0', lineHeight: 1.6 }}>
            Giao diện đọc chuẩn sách in dễ nhìn (tùy chỉnh cỡ chữ A-/A+, đánh số đoạn văn, nhấn đúp tra từ tức thì) theo đúng cấu trúc 6 phần Bộ GD&amp;ĐT.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <ToeicButton variant="secondary" size="sm" onClick={() => handlePrintPdf(false)}>
              In / Tải PDF Đề Thi (A4) {!isVip ? '· VIP' : ''}
            </ToeicButton>
          </div>
        </div>
        <ThptVipUnlockModal
          isOpen={vipModalState.open}
          onClose={() => setVipModalState({ open: false, title: '' })}
          title={vipModalState.title || undefined}
        />

        {/* Friend Challenge Banner */}
        {challengeInfo && (
          <div
            className="toeic-card"
            style={{
              padding: '1rem 1.25rem',
              marginBottom: '1rem',
              border: '1.5px solid var(--ds-warning-border)',
              backgroundColor: 'var(--ds-warning-bg)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div>
              <strong style={{ fontSize: '0.94rem', color: 'var(--ds-warning)' }}>
                Lời Thách Đấu Từ Bạn Cùng Lớp!
              </strong>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--ds-text)' }}>
                Bạn của bạn vừa đạt <strong>{challengeInfo.targetScore.toFixed(2)} điểm</strong> đề này trong <strong>{challengeInfo.targetMin} phút</strong>. Bạn vượt được mốc này không?
              </p>
            </div>
            <ToeicButton variant="primary" size="sm" onClick={() => handleStart('exam', true)}>
              Nhận lời thách đấu &rarr;
            </ToeicButton>
          </div>
        )}

        {/* Auto-Saved Resume Draft Banner */}
        {savedDraft && savedDraft.answeredCount > 0 && (
          <div
            className="toeic-card"
            style={{
              padding: '1rem 1.25rem',
              marginBottom: '1rem',
              border: '1.5px solid var(--ds-success-border)',
              backgroundColor: 'var(--ds-success-bg)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div>
              <strong style={{ fontSize: '0.92rem', color: 'var(--ds-success)' }}>
                Bạn đang có bài làm dở ({savedDraft.answeredCount}/40 câu)
              </strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', marginTop: '2px' }}>
                Thời gian còn lại: <strong>{formatClock(savedDraft.timeLeftSec)}</strong> · Tự động lưu khi bạn thoát trang.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <ToeicButton variant="primary" size="sm" onClick={handleResumeDraft}>
                Tiếp tục làm ngay &rarr;
              </ToeicButton>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={() => handlePrintPdf(true)}
              >
                Tải PDF Đề + Đáp Án {!isVip ? '· VIP' : ''}
              </ToeicButton>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  clearThptDraft(examData.slug, userId);
                  setSavedDraft(null);
                }}
              >
                Làm lại từ đầu
              </ToeicButton>
            </div>
          </div>
        )}

        <div className="toeic-grid-2" style={{ gap: '1rem' }}>
          <div
            className="toeic-card toeic-card-interactive"
            style={{
              padding: '1.4rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem',
              border: '1.5px solid var(--ds-accent-border)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ display: 'inline-flex', padding: '8px', borderRadius: '10px', backgroundColor: 'var(--ds-accent-bg)', color: 'var(--ds-accent)' }}>
                  <KitIcon name="target" size={20} />
                </span>
                <ToeicBadge variant="primary">Khuyên dùng · Phòng Thi Tập Trung</ToeicBadge>
              </div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.4rem 0', color: 'var(--ds-text-heading)' }}>
                Phòng Thi Thật (Tập Trung 50 Phút)
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6, margin: '0 0 0.75rem 0' }}>
                Đồng hồ đếm ngược 50 phút chuẩn phòng thi, ẩn thanh điều hướng để tập trung tối đa 100%, tự động chấm thang điểm 10.0 và vẽ biểu đồ 6 kỹ năng chuẩn 2026 sau khi nộp bài.
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: 'var(--ds-text-muted)', lineHeight: 1.7 }}>
                <li>Màn hình chia đôi bài đọc chuẩn giấy in + phiếu 40 câu</li>
                <li>Phím tắt siêu tốc: A–D chọn đáp án, ← / → chuyển câu, F cắm cờ</li>
                <li>Xem giải thích chi tiết &amp; bản dịch bài đọc ngay sau khi nộp bài</li>
              </ul>
            </div>
            <ToeicButton variant="primary" onClick={() => handleStart('exam', true)} style={{ width: '100%' }}>
              Bắt đầu Thi Thật (50 Phút) &rarr;
            </ToeicButton>
          </div>

          <div
            className="toeic-card toeic-card-interactive"
            style={{
              padding: '1.4rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ display: 'inline-flex', padding: '8px', borderRadius: '10px', backgroundColor: 'var(--ds-success-bg)', color: 'var(--ds-success)' }}>
                  <KitIcon name="bolt" size={20} />
                </span>
                <ToeicBadge variant="success">Chấm tức thì · Không áp lực giờ</ToeicBadge>
              </div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.4rem 0', color: 'var(--ds-text-heading)' }}>
                Chế Độ Luyện Tập Chuyên Sâu
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6, margin: '0 0 0.75rem 0' }}>
                Chọn đáp án là hiện ngay đúng/sai, điền thẳng đáp án vào đề để nhớ ngay, nhấn đúp tra từ tức thì và bấm xem giải thích chi tiết khi cần.
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: 'var(--ds-text-muted)', lineHeight: 1.7 }}>
                <li>Bôi vàng câu dẫn chứng trực tiếp trong bài đọc</li>
                <li>Nhấn đúp (double-click) từ tiếng Anh để tra nghĩa + IPA</li>
                <li>Liên kết 1 chạm tới 53 bài học Ngữ pháp nền tảng</li>
              </ul>
            </div>
            <ToeicButton variant="secondary" onClick={() => handleStart('practice', false)} style={{ width: '100%' }}>
              Vào Luyện Tập Chi Tiết &rarr;
            </ToeicButton>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. ACTIVE EXAM / PRACTICE STUDIO
  // =========================================================================
  const qNum = activeQuestion?.number;
  const selectedOpt = userAnswers[qNum];
  const isRevealed = submitted || (sessionMode === 'practice' && Boolean(selectedOpt));
  const isCorrect = selectedOpt && selectedOpt === activeQuestion?.correct_answer;
  const isFlagged = flaggedNums.includes(qNum);

  const aiAnalysis = activeQuestion?.ai_analysis || null;
  const evidenceSentence = isRevealed ? aiAnalysis?.evidence_sentence_en || null : null;
  const isLowTime = sessionMode === 'exam' && !submitted && timeLeftSec <= 300;
  const difficultyLabel =
    activeQuestion?.difficulty_level === 1
      ? 'Nhận biết'
      : activeQuestion?.difficulty_level === 2
      ? 'Thông hiểu'
      : activeQuestion?.difficulty_level === 3
      ? 'Vận dụng'
      : activeQuestion?.difficulty_level === 4
      ? 'Vận dụng cao'
      : activeQuestion?.difficulty_level
      ? String(activeQuestion.difficulty_level)
      : null;

  return (
    <div
      style={
        isFocusMode
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 1200,
              overflowY: 'auto',
              backgroundColor: 'var(--ds-bg)',
              color: 'var(--ds-text)',
              padding: '0.4rem 0.75rem 3rem',
              boxSizing: 'border-box',
            }
          : {
              width: '100%',
              boxSizing: 'border-box',
            }
      }
    >
      <div
        className={`thpt-studio-workspace ${isFocusMode ? 'is-focus-mode' : ''}`}
        style={{
          maxWidth: isFocusMode ? '1460px' : '1380px',
          margin: '0 auto',
          padding: isFocusMode ? '0' : '0.8rem 1rem 3rem',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
      {/* 2A. STICKY STUDIO TOP CONTROL BAR (Single-row solid bar on mobile) */}
      <div
        className="toeic-card thpt-studio-topbar"
        style={{
          position: 'sticky',
          top: isFocusMode ? '0' : '56px',
          zIndex: 40,
          padding: '0.6rem 1rem',
          marginBottom: '0.65rem',
          borderRadius: '0.85rem',
          backgroundColor: 'var(--ds-card)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.6rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
          <Link
            href="/thpt"
            className="ds-focusable"
            aria-label="Thoát phòng thi"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '34px',
              padding: '4px 10px',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-text-secondary)',
              fontSize: '0.76rem',
              fontWeight: 700,
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <span>&larr;</span>
            <span className="thpt-mobile-hide-label" style={{ marginLeft: '4px' }}>Thoát</span>
          </Link>
          <div className="thpt-studio-topbar-title" style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.88rem',
                fontWeight: 800,
                color: 'var(--ds-text-heading)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '360px',
              }}
            >
              {examData?.title}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <StatusDot tone={sessionMode === 'exam' ? 'accent' : 'success'} size={7} />
              <span>
                {submitted
                  ? `Đã nộp · ${scoreSummary.score10.toFixed(2)}/10 (${scoreSummary.correct}/${scoreSummary.total})`
                  : sessionMode === 'exam'
                  ? 'Phòng Thi Thật (50 phút)'
                  : 'Chế độ Luyện Tập'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            className="thpt-studio-topbar-progress"
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.76rem',
              fontWeight: 800,
              backgroundColor: 'var(--ds-bg-elevated)',
              border: '1px solid var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            Đã làm: {scoreSummary.answered}/{scoreSummary.total}
          </span>

          {sessionMode === 'exam' && !submitted && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 11px',
                borderRadius: '999px',
                fontSize: '0.82rem',
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
                backgroundColor: isLowTime ? 'var(--ds-danger-bg)' : 'var(--ds-accent-bg)',
                color: isLowTime ? 'var(--ds-danger)' : 'var(--ds-accent)',
                border: `1px solid ${isLowTime ? 'var(--ds-danger-border)' : 'var(--ds-accent-border)'}`,
              }}
            >
              <KitIcon name="clock" size={14} />
              <span>{formatClock(timeLeftSec)}</span>
            </span>
          )}

          {!submitted && (
            <button
              type="button"
              onClick={() => setIsFocusMode((v) => !v)}
              className="ds-focusable"
              title={isFocusMode ? 'Thu gọn màn hình' : 'Toàn màn hình'}
              aria-label={isFocusMode ? 'Thu gọn màn hình' : 'Toàn màn hình'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                minHeight: '34px',
                padding: '4px 9px',
                borderRadius: '8px',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: `1px solid ${isFocusMode ? 'var(--ds-accent-border)' : 'var(--ds-border)'}`,
                backgroundColor: isFocusMode ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                color: isFocusMode ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
              }}
            >
              <KitIcon name="target" size={14} />
              <span className="thpt-mobile-hide-label">{isFocusMode ? 'Thu gọn màn hình' : 'Toàn màn hình'}</span>
            </button>
          )}

          {!submitted ? (
            <ToeicButton variant="primary" size="sm" onClick={() => setShowConfirmSubmit(true)}>
              <span>Nộp bài</span>
              <span className="thpt-mobile-hide-label">&nbsp;chấm điểm</span>
            </ToeicButton>
          ) : (
            <ToeicButton variant="primary" size="sm" onClick={() => setShowResultModal((v) => !v)}>
              {showResultModal ? 'Ẩn bảng điểm' : `Xem bảng điểm (${scoreSummary.score10.toFixed(2)}đ)`}
            </ToeicButton>
          )}
        </div>
      </div>

      {/* 2B. TOEIC-STYLE 6-SECTION QUICK STEPPER STRIP */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <div className="thpt-hscroll-strip">
          {THPT_SECTION_GROUPS.map((grp, idx) => {
            const grpQs = questions.filter((q) => q.number >= grp.range[0] && q.number <= grp.range[1]);
            const answeredInGrp = grpQs.filter((q) => Boolean(userAnswers[q.number])).length;
            const isAllDone = grpQs.length > 0 && answeredInGrp === grpQs.length;
            const isActive = idx === activeSectionGroupIdx;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => jumpToSection(idx)}
                className="ds-focusable"
                style={{
                  minHeight: '34px',
                  padding: '0.3rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: `1.5px solid ${
                    isActive
                      ? 'var(--ds-accent)'
                      : isAllDone
                      ? 'var(--ds-success-border)'
                      : 'var(--ds-border)'
                  }`,
                  backgroundColor: isActive
                    ? 'var(--ds-accent-bg)'
                    : isAllDone
                    ? 'var(--ds-success-bg)'
                    : 'var(--ds-card)',
                  color: isActive
                    ? 'var(--ds-accent)'
                    : isAllDone
                    ? 'var(--ds-success)'
                    : 'var(--ds-text-secondary)',
                }}
              >
                {isAllDone && !isActive ? '✓ ' : ''}
                P{grp.id}: Q{grp.range[0]}–{grp.range[1]}
                {!isAllDone ? ` (${answeredInGrp}/${grpQs.length})` : ''}
              </button>
            );
          })}
        </div>

        <div className="ge-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <button
            type="button"
            disabled={activeSectionGroupIdx === 0}
            onClick={() => jumpToSection(Math.max(0, activeSectionGroupIdx - 1))}
            className="toeic-btn toeic-btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.75rem',
              opacity: activeSectionGroupIdx === 0 ? 0.4 : 1,
            }}
          >
            &larr; Phần trước
          </button>
          <button
            type="button"
            disabled={activeSectionGroupIdx >= THPT_SECTION_GROUPS.length - 1}
            onClick={() => jumpToSection(Math.min(THPT_SECTION_GROUPS.length - 1, activeSectionGroupIdx + 1))}
            className="toeic-btn toeic-btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.75rem',
              opacity: activeSectionGroupIdx >= THPT_SECTION_GROUPS.length - 1 ? 0.4 : 1,
            }}
          >
            Phần tiếp &rarr;
          </button>
        </div>
      </div>

      {/* 2C. POST-SUBMISSION SCORE & 6-AXIS 2026 RADAR SUMMARY */}
      {submitted && showResultModal && (
        <div
          className="toeic-card"
          style={{
            padding: '1.35rem',
            marginBottom: '1.15rem',
            border: '1.5px solid var(--ds-accent-border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.15rem' }}>
            <div>
              <ToeicBadge variant="primary">Kết Quả Bài Thi THPT Quốc Gia</ToeicBadge>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginTop: '0.4rem' }}>
                <span style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--ds-accent)', lineHeight: 1 }}>
                  {scoreSummary.score10.toFixed(2)}
                </span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>/ 10.00 điểm</span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--ds-text-secondary)', marginTop: '0.25rem' }}>
                Đúng <strong>{scoreSummary.correct}/{scoreSummary.total}</strong> câu ({scoreSummary.accuracyPct}%) · Sai <strong>{scoreSummary.wrong}</strong> · Bỏ trống <strong>{scoreSummary.unanswered}</strong> · Thời gian: <strong>{formatClock(elapsedSec)}</strong>
              </div>
              {percentileInfo && percentileInfo.totalAttempts > 0 && (
                <div style={{ marginTop: '0.45rem', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '999px', backgroundColor: 'var(--ds-success-bg)', border: '1px solid var(--ds-success-border)', fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-success)' }}>
                  <StatusDot tone="success" size={7} />
                  <span>Cao hơn {percentileInfo.higherThanPct}% thí sinh làm đề này ({percentileInfo.totalAttempts} lượt thi)</span>
                </div>
              )}
              {challengeInfo && (
                <div style={{ marginTop: '0.45rem', fontSize: '0.82rem', fontWeight: 800, color: scoreSummary.score10 >= challengeInfo.targetScore ? 'var(--ds-success)' : 'var(--ds-warning)' }}>
                  {scoreSummary.score10 >= challengeInfo.targetScore
                    ? `Chúc mừng! Bạn đã vượt mốc thách đấu ${challengeInfo.targetScore.toFixed(2)}đ (+${(scoreSummary.score10 - challengeInfo.targetScore).toFixed(2)}đ)!`
                    : `Còn thiếu ${(challengeInfo.targetScore - scoreSummary.score10).toFixed(2)}đ để vượt mốc thách đấu ${challengeInfo.targetScore.toFixed(2)}đ.`}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={handleCopyChallenge}
              >
                {challengeCopied ? 'Đã copy link thách đấu!' : 'Thách bạn cùng lớp'}
              </ToeicButton>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadThptScoreCardPng({
                    title: examData?.title,
                    score10: scoreSummary.score10,
                    correct: scoreSummary.correct,
                    total: scoreSummary.total,
                    elapsedSec,
                    percentilePct: percentileInfo?.higherThanPct || null,
                    radar: scoreSummary.radar,
                    userName,
                  })
                }
              >
                Tải ảnh khoe điểm
              </ToeicButton>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={() => handlePrintPdf(true)}
              >
                Tải PDF Đề + Đáp Án {!isVip ? '· VIP' : ''}
              </ToeicButton>
              <ToeicButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setPaletteFilter('wrong');
                  setShowResultModal(false);
                  const firstWrongIdx = questions.findIndex(
                    (q) => userAnswers[q.number] !== q.correct_answer
                  );
                  if (firstWrongIdx >= 0) setActiveIndex(firstWrongIdx);
                }}
              >
                Ôn câu sai ({scoreSummary.total - scoreSummary.correct})
              </ToeicButton>
              <ToeicButton
                variant="primary"
                size="sm"
                onClick={() => handleStart(sessionMode, sessionMode === 'exam')}
              >
                Làm lại đề
              </ToeicButton>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
            {scoreSummary.radar.map((axis) => {
              const pct = axis.total > 0 ? Math.round((axis.correct / axis.total) * 100) : 0;
              return (
                <div
                  key={axis.key}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '10px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px solid var(--ds-border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800, marginBottom: '4px', color: 'var(--ds-text-heading)' }}>
                    <span>{axis.short}</span>
                    <span style={{ color: pct >= 75 ? 'var(--ds-success)' : pct >= 50 ? 'var(--ds-warning)' : 'var(--ds-danger)' }}>
                      {axis.correct}/{axis.total} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: '7px', borderRadius: '999px', backgroundColor: 'var(--ds-border-subtle)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: '999px',
                        backgroundColor: pct >= 75 ? 'var(--ds-success)' : pct >= 50 ? 'var(--ds-warning)' : 'var(--ds-danger)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--ds-text-muted)', marginTop: '4px' }}>
                    {axis.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 6-SECTION PACING & TIME-SINK REPORT (Phase C Pillar #1) */}
          {pacingReport.hasTimingData && (
            <div style={{ marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--ds-border)' }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--ds-text-heading)', marginBottom: '0.65rem' }}>
                Phân Tích Tốc Độ Phòng Thi 50 Phút (So với nhịp chuẩn)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.55rem' }}>
                {pacingReport.sections.map((sec) => {
                  const tone =
                    sec.status === 'Quá giờ'
                      ? 'var(--ds-danger)'
                      : sec.status === 'Hơi chậm'
                      ? 'var(--ds-warning)'
                      : 'var(--ds-success)';
                  return (
                    <div
                      key={sec.id}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '9px',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        border: '1px solid var(--ds-border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                        <span>P{sec.id} (Q{sec.range[0]}–{sec.range[1]})</span>
                        <span style={{ color: tone }}>{sec.status}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)', marginTop: '3px' }}>
                        Thực tế: <strong>{formatClock(sec.spentSec)}</strong> · Chuẩn: {Math.round(sec.idealSec / 60)}p
                      </div>
                    </div>
                  );
                })}
              </div>

              {pacingReport.topWrongSlow.length > 0 && (
                <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--ds-warning)' }}>
                    Câu tốn giờ mà vẫn sai:
                  </span>
                  {pacingReport.topWrongSlow.map((item) => (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => {
                        const targetIdx = questions.findIndex((q) => q.number === item.number);
                        if (targetIdx >= 0) {
                          setActiveIndex(targetIdx);
                          setShowResultModal(false);
                        }
                      }}
                      style={{
                        padding: '3px 9px',
                        borderRadius: '999px',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        border: '1px solid var(--ds-warning-border)',
                        backgroundColor: 'var(--ds-warning-bg)',
                        color: 'var(--ds-warning)',
                      }}
                    >
                      Câu {item.number} ({formatClock(item.sec)}) →
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2D. MOBILE 3-TAB VIEW SWITCHER (Bài Đọc | Câu Hỏi | Chia Đôi) — Exact TOEIC Pattern */}
      {activePassage && (
        <div className="toeic-mobile-tabs-bar" style={{ marginBottom: '0.8rem', width: '100%' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '0.35rem',
              width: '100%',
              padding: '0.25rem',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderRadius: '10px',
              border: '1px solid var(--ds-border)',
            }}
          >
            {[
              { id: 'passage', label: 'Bài Đọc', icon: 'book' },
              { id: 'questions', label: `Câu ${activeQuestion?.number}`, icon: 'target' },
              { id: 'split', label: 'Chia Đôi', icon: 'menu' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`toeic-target-chip ${mobileTab === tab.id ? 'active' : ''}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem',
                  padding: '0.4rem 0.25rem',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                <KitIcon name={tab.icon} size={13} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2E. MAIN WORKSPACE: SPLIT PASSAGE/QUESTION + STICKY RIGHT PALETTE */}
      <div className="gp-toeic-exam-workspace">
        <div className={activePassage ? 'gp-toeic-split-reader-grid' : ''}>
          {/* LEFT PANE: TOEIC-STYLE EDITORIAL PAPER PASSAGE READER */}
          {activePassage && (
            <div
              onDoubleClick={handlePassageDoubleClick}
              className={`toeic-card toeic-passage-pane thpt-passage-card ${mobileTab === 'questions' ? 'toeic-pane-hidden-mobile' : ''} ${mobileTab === 'split' ? 'is-split-mobile' : ''}`}
              style={{
                padding: '1.15rem 1.3rem',
                borderTop: `3.5px solid ${passageSkin?.accent || 'var(--ds-accent)'}`,
              }}
            >
              {/* Passage Toolbar: Compact 1-row on mobile */}
              <div
                className="thpt-passage-toolbar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                  paddingBottom: '0.7rem',
                  marginBottom: '0.85rem',
                  borderBottom: '1px solid var(--ds-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', minWidth: 0 }}>
                  <ToeicBadge variant="primary">{passageSkin?.badge || 'Bài đọc'}</ToeicBadge>
                  <span className="thpt-mobile-hide-label" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                    Câu {activePassage.questions?.[0]}–{activePassage.questions?.[activePassage.questions.length - 1]}
                    {activePassage.word_count ? ` · ${activePassage.word_count} từ` : ''}
                  </span>
                  {evidenceSentence && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        color: 'var(--ds-warning)',
                        backgroundColor: 'var(--ds-warning-bg)',
                        border: '1px solid var(--ds-warning-border)',
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      <StatusDot tone="warning" size={6} />
                      <span>Đang soi dẫn chứng</span>
                    </span>
                  )}
                </div>

                {/* Reading Typography Controls (Matching TOEIC SplitPassageReader) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="thpt-touch-btn"
                    onClick={() => updateFontSize(-1)}
                    title="Giảm cỡ chữ"
                    style={{
                      padding: '3px 8px',
                      borderRadius: '6px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    A-
                  </button>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)', minWidth: '28px', textAlign: 'center' }}>
                    {fontSize}
                  </span>
                  <button
                    type="button"
                    className="thpt-touch-btn"
                    onClick={() => updateFontSize(1)}
                    title="Tăng cỡ chữ"
                    style={{
                      padding: '3px 8px',
                      borderRadius: '6px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    A+
                  </button>

                  <button
                    type="button"
                    className="thpt-touch-btn"
                    onClick={toggleFontStyle}
                    title="Đổi kiểu chữ Sách in / Hiện đại"
                    style={{
                      padding: '3px 9px',
                      borderRadius: '6px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      color: 'var(--ds-text-secondary)',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: fontStyle === 'serif' ? "'Merriweather', Georgia, serif" : "'Google Sans Text', sans-serif",
                    }}
                  >
                    <span className="thpt-mobile-hide-label">{fontStyle === 'serif' ? 'Chữ Sách In' : 'Chữ Hiện Đại'}</span>
                    <span className="toeic-mobile-only-inline">{fontStyle === 'serif' ? 'Aa' : 'Aa'}</span>
                  </button>

                  {passageHasBilingual && (sessionMode === 'practice' || submitted) && (
                    <button
                      type="button"
                      onClick={() => setShowBilingual((v) => !v)}
                      className="ds-focusable"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontSize: '0.73rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        border: `1px solid ${showBilingual ? 'var(--ds-success-border)' : 'var(--ds-border)'}`,
                        backgroundColor: showBilingual ? 'var(--ds-success-bg)' : 'var(--ds-bg-elevated)',
                        color: showBilingual ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                      }}
                    >
                      <KitIcon name="book" size={12} />
                      <span>{showBilingual ? 'Ẩn dịch bài' : 'Dịch bài'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* INSTANT DOUBLE-CLICK DICTIONARY POPOVER (Practice / Review Mode) */}
              {canUseDict && dictLookup && (
                <div
                  role="region"
                  aria-label="Tra từ nhanh trong bài đọc"
                  style={{
                    marginBottom: '0.85rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '1.5px solid var(--ds-accent)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.96rem', color: 'var(--ds-accent)' }}>{dictLookup.word}</strong>
                      {dictLookup.data?.phonetic && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)', fontFamily: 'ui-monospace, monospace' }}>
                          {dictLookup.data.phonetic}
                        </span>
                      )}
                      {dictLookup.data?.partOfSpeech && (
                        <ToeicBadge variant="neutral">{dictLookup.data.partOfSpeech}</ToeicBadge>
                      )}
                      <button
                        type="button"
                        onClick={() => speakEnglish(dictLookup.word, { accent: 'en-US', rate: 0.98 })}
                        title="Nghe phát âm Mỹ (US)"
                        style={{ padding: '2px 7px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)', color: 'var(--ds-accent)', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        US
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(dictLookup.word, { accent: 'en-GB', rate: 0.98 })}
                        title="Nghe phát âm Anh (UK)"
                        style={{ padding: '2px 7px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)', color: 'var(--ds-text-secondary)', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        UK
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(dictLookup.word, { accent: 'en-US', rate: 0.72 })}
                        title="Nghe đọc chậm"
                        style={{ padding: '2px 7px', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)', color: 'var(--ds-text-muted)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        0.75x
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDictLookup(null)}
                      style={{ border: 'none', background: 'transparent', color: 'var(--ds-text-muted)', fontWeight: 800, cursor: 'pointer', fontSize: '0.82rem' }}
                    >
                      ✕
                    </button>
                  </div>
                  {dictLookup.loading ? (
                    <span style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>Đang tra nghĩa...</span>
                  ) : dictLookup.error ? (
                    <span style={{ fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>{dictLookup.error}</span>
                  ) : (
                    <div style={{ fontSize: '0.84rem', color: 'var(--ds-text)', lineHeight: 1.5 }}>
                      <strong>{dictLookup.data?.vietnamese || dictLookup.data?.englishDefinition}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* EDITORIAL DOCUMENT PAPER FRAME */}
              <div
                className="gp-passage-scroll-container"
                style={{
                  padding: '0.35rem 0.45rem 0.5rem 0.15rem',
                }}
              >
                {/* Official Title Header */}
                {activePassage.title && (
                  <div
                    style={{
                      marginBottom: '1rem',
                      paddingBottom: '0.7rem',
                      borderBottom:
                        passageSkin?.id === 'flyer' || passageSkin?.id === 'notice'
                          ? `2px solid ${passageSkin.border}`
                          : '1px solid var(--ds-border-subtle)',
                      textAlign: passageSkin?.id === 'flyer' ? 'center' : 'left',
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: `${Math.min(22, fontSize + 3)}px`,
                        fontWeight: 800,
                        lineHeight: 1.35,
                        color: 'var(--ds-text-heading)',
                        fontFamily:
                          passageSkin?.id === 'flyer' || passageSkin?.id === 'notice'
                            ? "'Google Sans', system-ui, sans-serif"
                            : readingFontFamily,
                        letterSpacing: passageSkin?.id === 'flyer' ? '0.01em' : 'normal',
                      }}
                    >
                      {activePassage.title}
                    </h3>
                  </div>
                )}

                {/* Semantic Body Blocks */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.95rem',
                    fontFamily: readingFontFamily,
                    fontSize: `${fontSize}px`,
                    lineHeight: 1.82,
                    color: 'var(--ds-text)',
                  }}
                >
                  {passageBlocks.map((blk, bIdx) => {
                    const cleanEv =
                      evidenceSentence && evidenceSentence.length > 18 ? evidenceSentence.trim().toLowerCase() : null;
                    const blockTextRaw =
                      blk.kind === 'bullets'
                        ? blk.items.map((it) => `${it.label || ''} ${it.text}`).join(' ')
                        : blk.text || '';
                    const hasEvidence =
                      cleanEv && blockTextRaw.toLowerCase().includes(cleanEv.slice(0, 38));

                    const viMatch =
                      showBilingual && passageHasBilingual ? translationParas[bIdx] || null : null;

                    if (blk.kind === 'heading') {
                      return (
                        <div key={bIdx}>
                          <div
                            style={{
                              fontFamily: "'Google Sans', system-ui, sans-serif",
                              fontSize: `${Math.max(14, fontSize)}px`,
                              fontWeight: 800,
                              color: passageSkin?.accent || 'var(--ds-accent)',
                              letterSpacing: '0.02em',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '8px',
                              backgroundColor: passageSkin?.bg || 'var(--ds-accent-bg)',
                              display: 'inline-block',
                            }}
                          >
                            {renderInlineTokens(blk.text, activeQuestion?.number, filledBlanksMap)}
                          </div>
                          {viMatch && (
                            <p
                              style={{
                                margin: '0.4rem 0 0',
                                fontFamily: "'Google Sans Text', system-ui, sans-serif",
                                fontSize: `${Math.max(13, fontSize - 1.5)}px`,
                                lineHeight: 1.65,
                                color: 'var(--ds-text-secondary)',
                                fontStyle: 'italic',
                              }}
                            >
                              {viMatch}
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (blk.kind === 'bullets') {
                      return (
                        <div
                          key={bIdx}
                          style={{
                            padding: '0.75rem 0.9rem',
                            borderRadius: '10px',
                            backgroundColor: hasEvidence ? 'var(--ds-warning-bg)' : 'var(--ds-bg-elevated)',
                            border: `1px solid ${hasEvidence ? 'var(--ds-warning)' : 'var(--ds-border-subtle)'}`,
                          }}
                        >
                          <ul style={{ margin: 0, paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {blk.items.map((item, ii) => (
                              <li key={ii} style={{ lineHeight: 1.72 }}>
                                {item.label && (
                                  <strong
                                    style={{
                                      fontFamily: "'Google Sans Text', system-ui, sans-serif",
                                      color: 'var(--ds-text-heading)',
                                      marginRight: '4px',
                                    }}
                                  >
                                    {item.label}
                                  </strong>
                                )}
                                {renderInlineTokens(item.text, activeQuestion?.number, filledBlanksMap)}
                              </li>
                            ))}
                          </ul>
                          {viMatch && (
                            <p
                              style={{
                                margin: '0.6rem 0 0',
                                paddingTop: '0.5rem',
                                borderTop: '1px dashed var(--ds-border)',
                                fontFamily: "'Google Sans Text', system-ui, sans-serif",
                                fontSize: `${Math.max(13, fontSize - 1.5)}px`,
                                lineHeight: 1.65,
                                color: 'var(--ds-text-secondary)',
                                fontStyle: 'italic',
                              }}
                            >
                              {viMatch}
                            </p>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={bIdx}
                        style={{
                          padding: hasEvidence ? '0.65rem 0.85rem' : '0',
                          borderRadius: hasEvidence ? '10px' : '0',
                          backgroundColor: hasEvidence ? 'var(--ds-warning-bg)' : 'transparent',
                          borderLeft: hasEvidence ? '3.5px solid var(--ds-warning)' : 'none',
                        }}
                      >
                        <p style={{ margin: 0, textAlign: 'left' }}>
                          {passageSkin?.numberedParagraphs && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: "'Google Sans Text', system-ui, sans-serif",
                                fontSize: '0.72em',
                                fontWeight: 800,
                                color: 'var(--ds-text-muted)',
                                backgroundColor: 'var(--ds-bg-elevated)',
                                border: '1px solid var(--ds-border)',
                                borderRadius: '5px',
                                padding: '0 5px',
                                marginRight: '8px',
                                verticalAlign: 'middle',
                              }}
                            >
                              Đoạn {blk.index}
                            </span>
                          )}
                          {blk.label && (
                            <strong
                              style={{
                                fontFamily: "'Google Sans Text', system-ui, sans-serif",
                                color: 'var(--ds-text-heading)',
                                marginRight: '5px',
                              }}
                            >
                              {blk.label}
                            </strong>
                          )}
                          {renderInlineTokens(blk.text, activeQuestion?.number, filledBlanksMap)}
                        </p>

                        {viMatch && (
                          <p
                            style={{
                              margin: '0.5rem 0 0',
                              padding: '0.6rem 0.8rem',
                              borderRadius: '8px',
                              backgroundColor: 'var(--ds-bg-elevated)',
                              borderLeft: '2.5px solid var(--ds-success)',
                              fontFamily: "'Google Sans Text', system-ui, sans-serif",
                              fontSize: `${Math.max(13, fontSize - 1.5)}px`,
                              lineHeight: 1.68,
                              color: 'var(--ds-text-secondary)',
                            }}
                          >
                            {viMatch}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {canUseDict && (
                  <div style={{ marginTop: '1rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--ds-border-subtle)', fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                    Mẹo: Nhấn đúp (double-click) vào bất kỳ từ tiếng Anh nào trong bài đọc để tra nghĩa nhanh.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CENTER/RIGHT PANE: QUESTION CARD WITH NATIVE ToeicChoiceCard */}
          {activeQuestion && (
            <div
              className={`toeic-card thpt-question-card ${activePassage && mobileTab === 'passage' ? 'toeic-pane-hidden-mobile' : ''}`}
              style={{ padding: '1.25rem 1.35rem' }}
            >
              {/* Question Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.4rem',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '3px 10px',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      backgroundColor: 'var(--ds-accent-bg)',
                      color: 'var(--ds-accent)',
                      border: '1px solid var(--ds-accent-border)',
                    }}
                  >
                    Câu {activeQuestion.number} / {questions.length}
                  </span>
                  {formatSubtypeVi(activeQuestion.question_subtype) && (
                    <ToeicBadge variant="neutral">{formatSubtypeVi(activeQuestion.question_subtype)}</ToeicBadge>
                  )}
                  {difficultyLabel && (
                    <ToeicBadge variant="warning">{difficultyLabel}</ToeicBadge>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(activeQuestion.number)}
                  className="ds-focusable"
                  title="Đánh dấu câu hỏi"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    minHeight: '32px',
                    padding: '3px 9px',
                    borderRadius: '8px',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: `1px solid ${isFlagged ? 'var(--ds-warning-border)' : 'var(--ds-border)'}`,
                    backgroundColor: isFlagged ? 'var(--ds-warning-bg)' : 'var(--ds-bg-elevated)',
                    color: isFlagged ? 'var(--ds-warning)' : 'var(--ds-text-muted)',
                  }}
                >
                  <KitIcon name="star" size={13} />
                  <span>{isFlagged ? 'Đã cờ' : 'Cờ'}</span>
                </button>
              </div>

              {/* Arrangement Utterance Cards (Q13–Q17) — Clean Discourse Paper Layout */}
              {Array.isArray(activeQuestion.utterances) && activeQuestion.utterances.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                    marginBottom: '1.05rem',
                    padding: '1rem',
                    borderRadius: '12px',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px solid var(--ds-border)',
                    fontFamily: readingFontFamily,
                    fontSize: `${Math.max(14, fontSize - 0.5)}px`,
                    lineHeight: 1.72,
                  }}
                >
                  {activeQuestion.utterances.map((u, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.65rem',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '9px',
                        backgroundColor: 'var(--ds-card)',
                        border: '1px solid var(--ds-border-subtle)',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          fontFamily: "'Google Sans Text', system-ui, sans-serif",
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          backgroundColor: 'var(--ds-accent-bg)',
                          color: 'var(--ds-accent)',
                          flexShrink: 0,
                          marginTop: '2px',
                        }}
                      >
                        {u.label}
                      </span>
                      <div style={{ color: 'var(--ds-text)' }}>
                        {u.speaker && (
                          <strong
                            style={{
                              fontFamily: "'Google Sans Text', system-ui, sans-serif",
                              color: 'var(--ds-text-heading)',
                              marginRight: '4px',
                            }}
                          >
                            {u.speaker}:
                          </strong>
                        )}
                        <span>{u.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Question Stem */}
              {activeQuestion.stem && (
                <div
                  style={{
                    marginBottom: '1rem',
                    fontWeight: 700,
                    fontSize: `${Math.max(15, fontSize)}px`,
                    lineHeight: 1.62,
                    color: 'var(--ds-text-heading)',
                  }}
                >
                  {renderInlineTokens(activeQuestion.stem, activeQuestion.number)}
                </div>
              )}

              {/* 4 NATIVE ToeicChoiceCard OPTIONS (A, B, C, D) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.15rem' }}>
                {['A', 'B', 'C', 'D'].map((letter) => {
                  const optText = activeQuestion.options?.[letter];
                  if (!optText) return null;
                  const isSelected = selectedOpt === letter;
                  const isCorrectOpt = letter === activeQuestion.correct_answer;

                  return (
                    <ToeicChoiceCard
                      key={letter}
                      choiceKey={letter}
                      text={optText}
                      shortcut={letter}
                      selected={!isRevealed && isSelected}
                      correct={isRevealed && isCorrectOpt}
                      wrong={isRevealed && isSelected && !isCorrectOpt}
                      disabled={isRevealed}
                      onSelect={(k) => handleSelectAnswer(activeQuestion.number, k)}
                    />
                  );
                })}
              </div>

              {/* Prev / Next Navigation Bar (Desktop only — mobile uses fixed bottom thumb bar) */}
              <div
                className="ge-hide-tablet"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--ds-border-subtle)',
                }}
              >
                <ToeicButton
                  variant="secondary"
                  size="sm"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                >
                  &larr; Câu trước
                </ToeicButton>

                <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)' }}>
                  Phím tắt: A–D · ← / →
                </span>

                <ToeicButton
                  variant="primary"
                  size="sm"
                  disabled={activeIndex >= questions.length - 1}
                  onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Câu tiếp &rarr;
                </ToeicButton>
              </div>

              {/* SCANNABLE 5-FIELD STRUCTURED EXPLANATION CARD */}
              {isRevealed && (
                <ThptStructuredExplanation
                  question={activeQuestion}
                  selectedOption={selectedOpt}
                />
              )}
            </div>
          )}
        </div>

        {/* RIGHT STICKY 40-QUESTION PALETTE SIDEBAR (Desktop >= 1024px) */}
        <aside className="gp-toeic-right-sidebar" style={{ position: 'sticky', top: isFocusMode ? '4.8rem' : '125px' }}>
          <div className="toeic-card" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
                Phiếu Câu Hỏi (40 Câu)
              </span>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-accent)' }}>
                {scoreSummary.answered}/40
              </span>
            </div>

            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'unanswered', label: 'Chưa làm' },
                { id: 'flagged', label: `Cờ (${flaggedNums.length})` },
                ...(submitted ? [{ id: 'wrong', label: 'Sai' }] : []),
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPaletteFilter(f.id)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '999px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: `1px solid ${paletteFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                    backgroundColor: paletteFilter === f.id ? 'var(--ds-accent-bg)' : 'transparent',
                    color: paletteFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-text-muted)',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="gp-right-palette-scroll" style={{ maxHeight: 'calc(100vh - 280px)', overflowY: 'auto', paddingRight: '2px' }}>
              {THPT_SECTION_GROUPS.map((grp) => {
                const grpQs = questions.filter(
                  (q) => q.number >= grp.range[0] && q.number <= grp.range[1]
                );
                const visibleQs = grpQs.filter((q) => {
                  if (paletteFilter === 'unanswered') return !userAnswers[q.number];
                  if (paletteFilter === 'flagged') return flaggedNums.includes(q.number);
                  if (paletteFilter === 'wrong') return userAnswers[q.number] !== q.correct_answer;
                  return true;
                });
                if (visibleQs.length === 0) return null;

                return (
                  <div key={grp.id} style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--ds-text-muted)', marginBottom: '0.35rem' }}>
                      {grp.title}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '5px' }}>
                      {visibleQs.map((q) => {
                        const qIdx = questions.findIndex((item) => item.number === q.number);
                        const ans = userAnswers[q.number];
                        const isCur = qIdx === activeIndex;
                        const flag = flaggedNums.includes(q.number);
                        const revealed = submitted || (sessionMode === 'practice' && Boolean(ans));
                        const right = ans && ans === q.correct_answer;

                        let bg = 'var(--ds-bg-elevated)';
                        let color = 'var(--ds-text-secondary)';
                        let border = 'var(--ds-border)';

                        if (revealed) {
                          if (right) {
                            bg = 'var(--ds-success-bg)';
                            color = 'var(--ds-success)';
                            border = 'var(--ds-success-border)';
                          } else if (ans) {
                            bg = 'var(--ds-danger-bg)';
                            color = 'var(--ds-danger)';
                            border = 'var(--ds-danger-border)';
                          }
                        } else if (ans) {
                          bg = 'var(--ds-accent-bg)';
                          color = 'var(--ds-accent)';
                          border = 'var(--ds-accent-border)';
                        }

                        if (isCur) border = 'var(--ds-btn-primary)';

                        return (
                          <button
                            key={q.number}
                            type="button"
                            onClick={() => setActiveIndex(qIdx)}
                            style={{
                              position: 'relative',
                              height: '32px',
                              borderRadius: '7px',
                              fontSize: '0.76rem',
                              fontWeight: 800,
                              cursor: 'pointer',
                              backgroundColor: bg,
                              color,
                              border: `${isCur ? '2px' : '1px'} solid ${border}`,
                            }}
                          >
                            {q.number}
                            {flag && (
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '2px',
                                  right: '2px',
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '999px',
                                  backgroundColor: 'var(--ds-warning)',
                                }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM THUMB BAR (< 1024px) — Zero overlap with AppShell bottom nav */}
      <div className={`thpt-mobile-thumb-bar ${isFocusMode ? 'is-focus-mode' : ''}`}>
        <ToeicButton
          variant="secondary"
          size="sm"
          disabled={activeIndex === 0}
          onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
        >
          &larr; Trước
        </ToeicButton>
        <button
          type="button"
          onClick={() => setMobilePaletteOpen((v) => !v)}
          style={{
            minHeight: '38px',
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid var(--ds-accent-border)',
            backgroundColor: 'var(--ds-accent-bg)',
            color: 'var(--ds-accent)',
            fontSize: '0.78rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          Câu {activeQuestion?.number}/40 ({scoreSummary.answered})
        </button>
        <ToeicButton
          variant="primary"
          size="sm"
          disabled={activeIndex >= questions.length - 1}
          onClick={() => setActiveIndex((i) => Math.min(questions.length - 1, i + 1))}
        >
          Tiếp &rarr;
        </ToeicButton>
      </div>

      {/* MOBILE PALETTE DRAWER (Roomy 5-column 44px touch targets grouped by 6 sections) */}
      {mobilePaletteOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1250,
            backgroundColor: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'flex-end',
          }}
          onClick={() => setMobilePaletteOpen(false)}
        >
          <div
            className="toeic-card"
            style={{
              width: '100%',
              maxHeight: '78vh',
              overflowY: 'auto',
              borderRadius: '18px 18px 0 0',
              padding: '1.1rem 1rem calc(1.25rem + env(safe-area-inset-bottom, 0px))',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <strong style={{ fontSize: '0.94rem', color: 'var(--ds-text-heading)' }}>
                Phiếu Câu Hỏi ({scoreSummary.answered}/40 đã chọn)
              </strong>
              <button
                type="button"
                onClick={() => setMobilePaletteOpen(false)}
                style={{ minHeight: '36px', minWidth: '64px', border: '1px solid var(--ds-border)', borderRadius: '8px', background: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontWeight: 800, cursor: 'pointer' }}
              >
                Đóng ✕
              </button>
            </div>
            {THPT_SECTION_GROUPS.map((grp) => {
              const grpQs = questions.filter((q) => q.number >= grp.range[0] && q.number <= grp.range[1]);
              return (
                <div key={grp.id} style={{ marginBottom: '0.85rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--ds-text-muted)', marginBottom: '0.4rem' }}>
                    {grp.title}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '7px' }}>
                    {grpQs.map((q) => {
                      const idx = questions.findIndex((item) => item.number === q.number);
                      const ans = userAnswers[q.number];
                      const isCur = idx === activeIndex;
                      const flag = flaggedNums.includes(q.number);
                      return (
                        <button
                          key={q.number}
                          type="button"
                          onClick={() => {
                            setActiveIndex(idx);
                            setMobilePaletteOpen(false);
                          }}
                          style={{
                            position: 'relative',
                            height: '44px',
                            borderRadius: '9px',
                            fontSize: '0.84rem',
                            fontWeight: 800,
                            border: `${isCur ? '2px' : '1.5px'} solid ${isCur ? 'var(--ds-btn-primary)' : ans ? 'var(--ds-accent-border)' : 'var(--ds-border)'}`,
                            backgroundColor: ans ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                            color: ans ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                          }}
                        >
                          {q.number}
                          {flag && (
                            <span style={{ position: 'absolute', top: '4px', right: '4px', width: '6px', height: '6px', borderRadius: '999px', backgroundColor: 'var(--ds-warning)' }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CONFIRM SUBMIT MODAL */}
      {showConfirmSubmit && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            backgroundColor: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div className="toeic-card" style={{ maxWidth: '420px', width: '100%', padding: '1.35rem' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', fontWeight: 800, color: 'var(--ds-text-heading)' }}>
              Xác nhận nộp bài thi THPT?
            </h3>
            <p style={{ margin: '0 0 1rem 0', fontSize: '0.86rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55 }}>
              Bạn đã trả lời <strong>{scoreSummary.answered}/{scoreSummary.total}</strong> câu.
              {scoreSummary.unanswered > 0
                ? ` Còn ${scoreSummary.unanswered} câu chưa chọn đáp án.`
                : ' Bạn đã hoàn thành toàn bộ 40 câu!'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <ToeicButton variant="secondary" size="sm" onClick={() => setShowConfirmSubmit(false)}>
                Làm tiếp
              </ToeicButton>
              <ToeicButton variant="primary" size="sm" onClick={handleFinalizeSubmit}>
                Nộp bài &amp; Chấm điểm
              </ToeicButton>
            </div>
          </div>
        </div>
      )}
      <ThptVipUnlockModal
        isOpen={vipModalState.open}
        onClose={() => setVipModalState({ open: false, title: '' })}
        title={vipModalState.title || undefined}
      />
      </div>
    </div>
  );
}
