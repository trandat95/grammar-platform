import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import AppShell2026 from '../../../../components/ui-2026/AppShell2026';
import { KitIcon, StatusDot } from '../../../../components/ui-2026/KitIcon';
import SplitPassageReader from '../../../../components/toeic/SplitPassageReader';
import RightSidebarQuestionPalette from '../../../../components/toeic/RightSidebarQuestionPalette';
import SentenceXRayCard from '../../../../components/toeic/SentenceXRayCard';
import { ToeicBadge, ToeicButton } from '../../../../components/toeic/ui';
import ToeicGrammarBridgeCard from '../../../../components/toeic/ToeicGrammarBridgeCard';
import useGlobalAuth from '../../../../hooks/useGlobalAuth';
import usePersistentTheme from '../../../../hooks/usePersistentTheme';
import useToeicEntitlement from '../../../../hooks/useToeicEntitlement';
import ToeicSmartPaywallModal from '../../../../components/toeic/premium/ToeicSmartPaywallModal';
import { queueLinkedFlashcards } from '../../../../lib/toeic/flashcard-client-store';
import { getSeriesMeta, toPublicSeriesSlug } from '../../../../lib/toeic/series-slugs';
import { createItemTelemetryTracker } from '../../../../lib/ds/telemetry-tracker';
import DsStaminaDecayCard from '../../../../components/ds/DsStaminaDecayCard';
import {
  recordQuestionAttemptOutcome,
  recordBatchQuestionAttemptOutcomes,
} from '../../../../lib/learning/question-mistake-tracker';

export default function TestSimulationPage() {
  const router = useRouter();
  const { series = 'bo-de-2026-01', testNum = '1', mode = 'full' } = router.query;
  const seriesMeta = getSeriesMeta(series);
  const publicSeriesSlug = seriesMeta.publicSlug;
  const isNew2027Series = seriesMeta.isNew2027;
  const seriesLabel = seriesMeta.label;

  // Auto-canonicalize legacy URLs so the browser address bar never shows third-party names
  useEffect(() => {
    if (!router.isReady || !series) return;
    const canonical = toPublicSeriesSlug(series);
    if (String(series) !== canonical) {
      const q = mode && mode !== 'full' ? `?mode=${encodeURIComponent(mode)}` : '';
      router.replace(`/toeic/tests/${canonical}/${testNum}${q}`, undefined, { shallow: true });
    }
  }, [router, series, testNum, mode]);
  const { isLight, toggleTheme } = usePersistentTheme(true);
  const [testData, setTestData] = useState(null);
  const [activePart, setActivePart] = useState(5); // 5 | 6 | 7 | 'all'
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isVipLocked, setIsVipLocked] = useState(false);

  // Mode Selection: null (choose mode) | 'practice' (instant feedback) | 'exam' (timed mock exam)
  const [examSessionMode, setExamSessionMode] = useState(null);
  const [examTimeLeftSec, setExamTimeLeftSec] = useState(75 * 60);
  const [examElapsedSec, setExamElapsedSec] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [showUnansweredDrawer, setShowUnansweredDrawer] = useState(false);
  const [showQuestionGrid, setShowQuestionGrid] = useState(true);
  const [flaggedIds, setFlaggedIds] = useState([]);
  const handleToggleFlag = (id) => setFlaggedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const [gridFilter, setGridFilter] = useState('all'); // 'all' | 'unanswered' | 'wrong'
  const [questionTimings, setQuestionTimings] = useState({});
  const [clientAttemptId, setClientAttemptId] = useState(null);
  const [serverDsResult, setServerDsResult] = useState(null);
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const [confirmModalState, setConfirmModalState] = useState(null);
  const telemetryRef = useRef(null);
  const [telemetrySummary, setTelemetrySummary] = useState(null);

  useEffect(() => {
    return () => {
      if (telemetryRef.current) telemetryRef.current.destroy();
    };
  }, []);

  const normalizedMode = String(mode || 'full').toLowerCase();
  const defaultPartForMode =
    normalizedMode === 'part6' ? 6 : normalizedMode === 'part7' ? 7 : 5;
  const examDurationMinutes =
    normalizedMode === 'part5' ? 15 : normalizedMode === 'part6' ? 10 : normalizedMode === 'part7' ? 50 : 75;
  const questionRangeLabel =
    normalizedMode === 'part5'
      ? 'Bảng Câu Hỏi Part 5 (101–130)'
      : normalizedMode === 'part6'
      ? 'Bảng Câu Hỏi Part 6 (131–146)'
      : normalizedMode === 'part7'
      ? 'Bảng Câu Hỏi Part 7 (147–200)'
      : 'Bảng Theo Dõi Toàn Đề (101–200)';

  const globalAuth = useGlobalAuth();
  const entitlement = useToeicEntitlement(globalAuth.currentUser?.id, globalAuth.currentUser?.role);
  const isVip = entitlement.isVip;

  const testSessionStorageKey = useMemo(
    () =>
      publicSeriesSlug && testNum
        ? `gp_toeic_test_session_v1_${publicSeriesSlug}_${testNum}_${normalizedMode}`
        : '',
    [publicSeriesSlug, testNum, normalizedMode]
  );

  const clearCachedTestSession = () => {
    if (typeof window === 'undefined' || !testSessionStorageKey) return;
    try {
      window.sessionStorage.removeItem(testSessionStorageKey);
    } catch {}
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setShowQuestionGrid(false);
    }
  }, []);

  useEffect(() => {
    if (!series || !testNum) return;
    let isMounted = true;
    setIsLoading(true);
    setIsVipLocked(false);

    const headers = {};
    if (globalAuth.activeAuthToken) {
      headers.Authorization = `Bearer ${globalAuth.activeAuthToken}`;
    }

    fetch(`/api/toeic/tests/${publicSeriesSlug}/${testNum}?mode=${mode}`, { headers })
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return;
        if (data.success) {
          setTestData(data);
          let restoredActiveId = null;
          if (typeof window !== 'undefined' && testSessionStorageKey) {
            try {
              const raw = window.sessionStorage.getItem(testSessionStorageKey);
              if (raw) {
                const cached = JSON.parse(raw);
                const ageMs = Date.now() - Number(cached?.savedAt || 0);
                if (
                  cached &&
                  (cached.examSessionMode === 'practice' || cached.examSessionMode === 'exam') &&
                  ageMs >= 0 &&
                  ageMs < 6 * 60 * 60 * 1000
                ) {
                  setExamSessionMode(cached.examSessionMode);
                  if (cached.activePart) setActivePart(cached.activePart);
                  if (cached.userAnswers && typeof cached.userAnswers === 'object') {
                    setUserAnswers(cached.userAnswers);
                  }
                  if (Array.isArray(cached.flaggedIds)) setFlaggedIds(cached.flaggedIds);
                  setIsReviewMode(Boolean(cached.isReviewMode));
                  setExamSubmitted(Boolean(cached.examSubmitted));
                  if (typeof cached.examTimeLeftSec === 'number' && cached.examTimeLeftSec > 0) {
                    setExamTimeLeftSec(cached.examTimeLeftSec);
                  }
                  if (typeof cached.examElapsedSec === 'number') {
                    setExamElapsedSec(cached.examElapsedSec);
                  }
                  if (cached.questionTimings && typeof cached.questionTimings === 'object') {
                    setQuestionTimings(cached.questionTimings);
                  }
                  if (cached.clientAttemptId) setClientAttemptId(cached.clientAttemptId);
                  if (
                    cached.activeQuestionId &&
                    Array.isArray(data.questions) &&
                    data.questions.some((q) => q.id === cached.activeQuestionId)
                  ) {
                    restoredActiveId = cached.activeQuestionId;
                  }
                }
              }
            } catch {}
          }
          if (restoredActiveId) {
            setActiveQuestionId(restoredActiveId);
          } else if (data.questions?.length > 0) {
            setActiveQuestionId(data.questions[0].id);
            const firstAvailablePart =
              data.questions.some((q) => q.part === defaultPartForMode)
                ? defaultPartForMode
                : data.questions[0].part || 5;
            setActivePart(firstAvailablePart);
          }
        } else if (data.isVipRequired || data.error === 'VIP_UPGRADE_REQUIRED') {
          setIsVipLocked(true);
          setErrorMsg(data.message || 'Đề thi này thuộc gói VIP Premium.');
        } else {
          setErrorMsg(data.error || 'Không thể tải đề thi');
        }
      })
      .catch(() => {
        if (isMounted) setErrorMsg('Lỗi mạng khi tải đề thi');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => { isMounted = false; };
  }, [series, testNum, mode, publicSeriesSlug, testSessionStorageKey, globalAuth.activeAuthToken, globalAuth.currentUser?.role]);

  // Persist active practice/exam session so Browser Back returns to the exact mode, part & question
  useEffect(() => {
    if (typeof window === 'undefined' || !testSessionStorageKey || !examSessionMode || isLoading) {
      return;
    }
    try {
      window.sessionStorage.setItem(
        testSessionStorageKey,
        JSON.stringify({
          examSessionMode,
          activePart,
          activeQuestionId,
          userAnswers,
          flaggedIds,
          isReviewMode,
          examSubmitted,
          examTimeLeftSec,
          examElapsedSec,
          questionTimings,
          clientAttemptId,
          savedAt: Date.now(),
        })
      );
    } catch {}
  }, [
    testSessionStorageKey,
    examSessionMode,
    isLoading,
    activePart,
    activeQuestionId,
    userAnswers,
    flaggedIds,
    isReviewMode,
    examSubmitted,
    examTimeLeftSec,
    examElapsedSec,
    questionTimings,
    clientAttemptId,
  ]);

  const questions = testData?.questions || [];
  const passages = testData?.passages || [];

  const part5Questions = useMemo(() => questions.filter(q => q.part === 5), [questions]);
  const part6Questions = useMemo(() => questions.filter(q => q.part === 6), [questions]);
  const part7Questions = useMemo(() => questions.filter(q => q.part === 7), [questions]);
  const readingQuestions = useMemo(
    () => [...part5Questions, ...part6Questions, ...part7Questions],
    [part5Questions, part6Questions, part7Questions]
  );

  // Guard: never stay stuck on an empty part (e.g. Part 5 (0) when practicing Part 6 or Part 7)
  useEffect(() => {
    if (readingQuestions.length === 0) return;
    const partHasQuestions =
      (activePart === 5 && part5Questions.length > 0) ||
      (activePart === 6 && part6Questions.length > 0) ||
      (activePart === 7 && part7Questions.length > 0) ||
      activePart === 'all';
    if (!partHasQuestions) {
      const nextPart =
        part5Questions.length > 0
          ? 5
          : part6Questions.length > 0
          ? 6
          : part7Questions.length > 0
          ? 7
          : 'all';
      setActivePart(nextPart);
      const firstQ =
        nextPart === 5
          ? part5Questions[0]
          : nextPart === 6
          ? part6Questions[0]
          : nextPart === 7
          ? part7Questions[0]
          : readingQuestions[0];
      if (firstQ) setActiveQuestionId(firstQ.id);
    }
  }, [activePart, part5Questions, part6Questions, part7Questions, readingQuestions]);

  // Countdown Timer & Per-Question Telemetry Timing for Mock Exam Mode (75 mins = 4500s)
  useEffect(() => {
    if (examSessionMode !== 'exam' || examSubmitted || isLoading || isVipLocked || errorMsg) return;
    const interval = setInterval(() => {
      setExamElapsedSec(prev => prev + 1);
      if (activeQuestionId) {
        setQuestionTimings(prev => ({ ...prev, [activeQuestionId]: (prev[activeQuestionId] || 0) + 1 }));
      }
      setExamTimeLeftSec(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [examSessionMode, examSubmitted, isLoading, isVipLocked, errorMsg, activeQuestionId]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (examSessionMode === 'exam' && examTimeLeftSec === 0 && !examSubmitted) {
      finalizeExamSubmission();
    }
  }, [examTimeLeftSec, examSessionMode, examSubmitted]);

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const generateClientUuid = () => {
    if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const handleStartMode = (selectedMode) => {
    setExamSessionMode(selectedMode);
    setShowQuestionGrid(selectedMode === 'exam' && typeof window !== 'undefined' && window.innerWidth >= 768);
    const nextAttemptId = generateClientUuid();
    setClientAttemptId(nextAttemptId);
    if (telemetryRef.current) telemetryRef.current.destroy();
    telemetryRef.current = createItemTelemetryTracker({ sessionId: nextAttemptId, sourceMode: 'toeic_exam' });
    setTelemetrySummary(null);
    setUserAnswers({});
    setQuestionTimings({});
    setServerDsResult(null);
    setExamSubmitted(false);
    setIsReviewMode(false);
    setExamTimeLeftSec(examDurationMinutes * 60);
    setExamElapsedSec(0);
    setShowUnansweredDrawer(false);
    const initialPart =
      defaultPartForMode === 6 && part6Questions.length > 0
        ? 6
        : defaultPartForMode === 7 && part7Questions.length > 0
        ? 7
        : part5Questions.length > 0
        ? 5
        : part6Questions.length > 0
        ? 6
        : part7Questions.length > 0
        ? 7
        : 'all';
    setActivePart(initialPart);
    const firstInitialQ =
      initialPart === 5
        ? part5Questions[0]
        : initialPart === 6
        ? part6Questions[0]
        : initialPart === 7
        ? part7Questions[0]
        : readingQuestions[0];
    if (firstInitialQ) setActiveQuestionId(firstInitialQ.id);
  };

  const finalizeExamSubmission = async () => {
    if (examSessionMode === 'exam') {
      const answeredBatch = readingQuestions
        .filter((q) => Boolean(q?.id && userAnswers[q.id]))
        .map((q) => ({
          questionId: q.id,
          isCorrect: userAnswers[q.id] === q.correct_answer,
          selectedChoice: userAnswers[q.id],
        }));
      if (answeredBatch.length > 0) {
        recordBatchQuestionAttemptOutcomes(answeredBatch, {
          userId: globalAuth.currentUser?.id,
          batchToken: clientAttemptId || `exam_${publicSeriesSlug}_${testNum}`,
        });
      }
    }
    setExamSubmitted(true);
    setIsReviewMode(true);
    setShowUnansweredDrawer(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsSubmittingExam(true);
    // Phase DS-2: Non-blocking behavioral telemetry flush + instant Stamina Decay summary
    if (telemetryRef.current) {
      const gradingMap = {};
      const correctOptionMap = {};
      for (const q of readingQuestions) {
        if (!q?.id) continue;
        const ans = userAnswers[q.id];
        if (q.correct_answer) correctOptionMap[q.id] = q.correct_answer;
        if (ans) gradingMap[q.id] = ans === q.correct_answer;
      }
      setTelemetrySummary(telemetryRef.current.getSummary(gradingMap, correctOptionMap));
      telemetryRef.current
        .flush({ authToken: globalAuth.activeAuthToken, gradingMap, correctOptionMap })
        .then((res) => {
          if (res?.summary) setTelemetrySummary(res.summary);
        })
        .catch(() => {});
    }
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (globalAuth.activeAuthToken) {
        headers.Authorization = `Bearer ${globalAuth.activeAuthToken}`;
      }
      const res = await fetch('/api/toeic/exams/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          clientAttemptId: clientAttemptId || generateClientUuid(),
          series,
          testNum,
          sessionMode: examSessionMode || 'exam',
          status: examTimeLeftSec === 0 ? 'expired' : 'submitted',
          elapsedSec: examElapsedSec,
          userAnswers,
          questionTimings,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setServerDsResult(data);
        if (Array.isArray(data.recommendedFlashcards) && data.recommendedFlashcards.length > 0) {
          queueLinkedFlashcards({
            userId: globalAuth.currentUser?.id || 'guest',
            authToken: globalAuth.activeAuthToken,
            role: globalAuth.currentUser?.role || 'FREE',
            flashcardIds: data.recommendedFlashcards.map((fc) => fc.id),
            questionId: data.recommendedFlashcards[0]?.source_question_id || null,
            sourceContext: 'EXAM_REMEDIATION',
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('Exam DS submit notice:', err?.message || err);
    } finally {
      setIsSubmittingExam(false);
    }
  };

  const handleSubmitExam = () => {
    const unanswered = readingQuestions.filter(q => !userAnswers[q.id]).length;
    if (unanswered > 0) {
      setConfirmModalState({
        type: 'submit',
        title: `Còn ${unanswered} câu chưa làm`,
        message: `Bạn vẫn còn ${unanswered} câu bỏ trống. Bạn muốn quay lại làm tiếp hay nộp bài chấm điểm ngay?`,
        confirmLabel: 'Nộp bài & Xem kết quả',
        cancelLabel: 'Làm tiếp các câu trống',
      });
      return;
    }
    finalizeExamSubmission();
  };

  const unansweredQuestions = useMemo(
    () => readingQuestions.filter(q => !userAnswers[q.id]),
    [readingQuestions, userAnswers]
  );

  const jumpToQuestion = (q) => {
    if (!q) return;
    if (q.part === 5 || q.part === 6 || q.part === 7) {
      setActivePart(q.part);
    }
    setActiveQuestionId(q.id);
    setShowUnansweredDrawer(false);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setShowQuestionGrid(false);
    }
  };

  const handleJumpNextUnanswered = () => {
    if (unansweredQuestions.length === 0) return;
    const curIdx = readingQuestions.findIndex(q => q.id === activeQuestionId);
    const afterCurrent = readingQuestions.slice(curIdx + 1).find(q => !userAnswers[q.id]);
    const target = afterCurrent || unansweredQuestions[0];
    jumpToQuestion(target);
  };

  const examSummary = useMemo(() => {
    if (!examSubmitted) return null;
    const scorePart = (list) => {
      let correct = 0;
      let answered = 0;
      for (const q of list) {
        const ans = userAnswers[q.id];
        if (ans) {
          answered += 1;
          if (ans === q.correct_answer) correct += 1;
        }
      }
      return { total: list.length, answered, correct };
    };
    const p5 = scorePart(part5Questions);
    const p6 = scorePart(part6Questions);
    const p7 = scorePart(part7Questions);
    const total = p5.total + p6.total + p7.total;
    const correct = p5.correct + p6.correct + p7.correct;
    const answered = p5.answered + p6.answered + p7.answered;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const estReadingScore = total > 0 ? Math.min(495, Math.max(5, Math.round(5 + (correct / total) * 490 / 5) * 5)) : 5;
    const skippedCount = total - answered;
    const wrongCount = answered - correct;

    // Aggregate real topic weaknesses & error traps from readingQuestions
    const topicStatsMap = new Map();
    const trapStatsMap = new Map();

    for (const q of readingQuestions) {
      const ans = userAnswers[q.id];
      const isRight = ans === q.correct_answer;
      const topicId = q.primary_grammar_topic_id || q.ai_analysis?.primary_topic_id || `PART_${q.part}`;
      const topicName = q.ai_analysis?.primary_topic_name_vi || `Chủ điểm Part ${q.part}`;

      if (!topicStatsMap.has(topicId)) {
        topicStatsMap.set(topicId, {
          topicId,
          topicName,
          part: q.part,
          total: 0,
          wrongOrSkipped: 0,
          wrongNumbers: [],
        });
      }
      const tStat = topicStatsMap.get(topicId);
      tStat.total += 1;
      if (!isRight) {
        tStat.wrongOrSkipped += 1;
        tStat.wrongNumbers.push(q.number);
      }

      if (ans && !isRight) {
        const optAna = q.ai_analysis?.option_deep_analysis?.[ans];
        const trapName = optAna?.error_pattern_name_vi || q.ai_analysis?.common_trap_warning_vi;
        if (trapName) {
          if (!trapStatsMap.has(trapName)) {
            trapStatsMap.set(trapName, { name: trapName, count: 0, numbers: [] });
          }
          const tr = trapStatsMap.get(trapName);
          tr.count += 1;
          tr.numbers.push(q.number);
        }
      }
    }

    const weakTopics = Array.from(topicStatsMap.values())
      .filter(t => t.wrongOrSkipped > 0)
      .sort((a, b) => b.wrongOrSkipped - a.wrongOrSkipped)
      .slice(0, 4)
      .map(t => ({
        ...t,
        estPointsLost: Math.max(5, Math.round((t.wrongOrSkipped / Math.max(1, total)) * 495 / 5) * 5),
      }));

    const errorTraps = Array.from(trapStatsMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    const potentialScoreGain = Math.min(495 - estReadingScore, Math.max(15, (wrongCount + skippedCount) * 4));

    return {
      total,
      correct,
      answered,
      wrongCount,
      skippedCount,
      accuracy,
      estReadingScore,
      potentialScoreGain,
      weakTopics,
      errorTraps,
      p5,
      p6,
      p7,
    };
  }, [examSubmitted, userAnswers, part5Questions, part6Questions, part7Questions, readingQuestions]);

  // Current active Part 5 question
  const currentPart5Index = useMemo(() => {
    if (!part5Questions.length) return 0;
    const idx = part5Questions.findIndex(q => q.id === activeQuestionId);
    return idx !== -1 ? idx : 0;
  }, [part5Questions, activeQuestionId]);

  const activePart5Question = part5Questions[currentPart5Index] || part5Questions[0] || null;

  // Passages filtering for Part 6 & 7
  const part6Passages = useMemo(() => {
    const qNums = new Set(part6Questions.map(q => q.number));
    return passages.filter(p => p.part === 6 || (p.questions && p.questions.some(n => qNums.has(n))));
  }, [passages, part6Questions]);

  const part7Passages = useMemo(() => {
    const qNums = new Set(part7Questions.map(q => q.number));
    return passages.filter(p => p.part === 7 || (p.questions && p.questions.some(n => qNums.has(n))));
  }, [passages, part7Questions]);

  useEffect(() => {
    if (!examSessionMode || examSubmitted || !activeQuestionId) return;
    if (!telemetryRef.current) {
      telemetryRef.current = createItemTelemetryTracker({ sourceMode: 'toeic_exam' });
    }
    const q = readingQuestions.find((item) => item.id === activeQuestionId);
    telemetryRef.current.enterQuestion(activeQuestionId, {
      part: q?.part ?? activePart,
      questionIndex: q?.number ?? null,
    });
  }, [activeQuestionId, examSessionMode, examSubmitted, readingQuestions, activePart]);

  const handleSelectOption = (qId, optKey) => {
    if (!telemetryRef.current) {
      telemetryRef.current = createItemTelemetryTracker({ sourceMode: 'toeic_exam' });
    }
    const q = readingQuestions.find((item) => item.id === qId);
    if (examSessionMode === 'practice' && !userAnswers[qId] && q && q.part !== 5) {
      recordQuestionAttemptOutcome({
        questionId: qId,
        isCorrect: q.correct_answer ? optKey === q.correct_answer : false,
        selectedChoice: optKey,
        userId: globalAuth.currentUser?.id,
      });
    }
    telemetryRef.current.recordAnswer(qId, {
      selectedOption: optKey,
      isCorrect: q?.correct_answer ? optKey === q.correct_answer : false,
      correctOption: q?.correct_answer || null,
      part: q?.part ?? activePart,
      questionIndex: q?.number ?? null,
    });
    setUserAnswers(prev => ({
      ...prev,
      [qId]: optKey
    }));
  };

  const answeredCount = readingQuestions.filter(q => Boolean(userAnswers[q.id])).length;

  return (
    <>
      <Head>
        <title>{seriesLabel} Test {String(testNum).padStart(2, '0')} | GrammarPro.io.vn</title>
        <meta name="description" content="Thi thử và làm bài thi TOEIC New Format 2026 trực tuyến trên grammarpro.io.vn." />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <AppShell2026
        activeView="toeic"
        toeicSubView={isNew2027Series ? 'new2027' : 'tests'}
        onSelectView={(v) => {
          if (v === 'toeic') {
            if (typeof window !== 'undefined' && window.location.pathname !== '/toeic') {
              window.location.href = '/toeic';
            }
            return;
          }
          if (typeof window !== 'undefined') {
            window.location.href = v === 'dashboard' ? '/' : `/?view=${v}`;
          }
        }}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        currentChapterTitle={`${seriesLabel} Test ${testNum}`}
      >
        <div className="toeic-page-wrap">
          <div className="toeic-container">
            {/* TOP BREADCRUMB ROW */}
            <div className="toeic-flex-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <a
                href={isNew2027Series ? '/toeic/new-2027' : '/toeic/tests'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: 'var(--ds-accent)',
                  textDecoration: 'none'
                }}
              >
                <span>&larr; Danh sách 20 đề thi</span>
              </a>

              {examSessionMode && !isLoading && !isVipLocked && !errorMsg && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ToeicBadge variant={examSessionMode === 'exam' ? 'warning' : 'primary'} icon={examSessionMode === 'exam' ? 'timer' : 'target'}>
                    {examSessionMode === 'exam' ? 'Thi Thử' : 'Luyện Tập'}
                  </ToeicBadge>
                  <button
                    type="button"
                    onClick={() => {
                      if (answeredCount > 0 && !examSubmitted) {
                        setConfirmModalState({
                          type: 'switch_mode',
                          title: 'Đổi chế độ làm bài?',
                          message: 'Chuyển chế độ sẽ làm mới toàn bộ đáp án bạn vừa chọn ở phiên này. Bạn có muốn tiếp tục không?',
                          confirmLabel: 'Xác nhận đổi chế độ',
                          cancelLabel: 'Ở lại làm tiếp',
                        });
                        return;
                      }
                      clearCachedTestSession();
                      setExamSessionMode(null);
                      setUserAnswers({});
                      setExamSubmitted(false);
                      setIsReviewMode(false);
                    }}
                    style={{
                      padding: '0.32rem 0.65rem',
                      borderRadius: 'var(--ds-radius-md)',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'transparent',
                      color: 'var(--ds-text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    Đổi chế độ
                  </button>
                </div>
              )}
            </div>

            {/* STICKY EXAM CONTROL BAR */}
            {examSessionMode && !isLoading && !isVipLocked && !errorMsg && (
              <div className="toeic-exam-sticky-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-text-secondary)' }}>
                    <span className="ge-hide-mobile">Tiến độ: </span>
                    <strong style={{ color: 'var(--ds-accent)' }}>{answeredCount}</strong>/{readingQuestions.length}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                    {(() => {
                      const availablePartTabs = [
                        { key: 5, count: part5Questions.length, label: `Part 5 (${part5Questions.length})`, first: part5Questions[0] },
                        { key: 6, count: part6Questions.length, label: `Part 6 (${part6Questions.length})`, first: part6Questions[0] },
                        { key: 7, count: part7Questions.length, label: `Part 7 (${part7Questions.length})`, first: part7Questions[0] },
                      ].filter((pt) => pt.count > 0);
                      if (availablePartTabs.length > 1) {
                        availablePartTabs.push({ key: 'all', count: readingQuestions.length, label: 'Toàn Đề', first: readingQuestions[0] });
                      }
                      return availablePartTabs.map((pt) => (
                        <button
                          key={String(pt.key)}
                          type="button"
                          onClick={() => {
                            setActivePart(pt.key);
                            if (pt.first) setActiveQuestionId(pt.first.id);
                          }}
                          className={`toeic-target-chip ${activePart === pt.key ? 'active' : ''}`}
                          style={{ fontSize: '0.74rem', padding: '0.26rem 0.6rem', minHeight: '30px', whiteSpace: 'nowrap' }}
                        >
                          {pt.label}
                        </button>
                      ));
                    })()}
                  </div>

                  {examSessionMode === 'exam' && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.28rem',
                        padding: '0.28rem 0.6rem',
                        borderRadius: 'var(--ds-radius-md)',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        fontVariantNumeric: 'tabular-nums',
                        border: `1px solid ${examTimeLeftSec <= 300 ? 'var(--ds-danger)' : 'var(--ds-border)'}`,
                        backgroundColor: examTimeLeftSec <= 300 ? 'var(--ds-danger-bg)' : 'var(--ds-card)',
                        color: examTimeLeftSec <= 300 ? 'var(--ds-danger)' : 'var(--ds-text)'
                      }}
                    >
                      <KitIcon name="timer" size={13} />
                      <span>{formatTimer(examTimeLeftSec)}</span>
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {examSessionMode === 'exam' && !examSubmitted && unansweredQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleJumpNextUnanswered}
                      className="toeic-btn toeic-btn-secondary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem', fontSize: '0.76rem', padding: '0.35rem 0.65rem', minHeight: '36px', fontWeight: 700 }}
                      title="Chuyển nhanh tới câu chưa làm tiếp theo"
                    >
                      <KitIcon name="bolt" size={13} />
                      <span><span className="ge-hide-mobile">Câu chưa làm </span>({unansweredQuestions.length})</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowQuestionGrid(prev => !prev)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.35rem 0.65rem',
                      minHeight: '36px',
                      borderRadius: 'var(--ds-radius-md)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      border: '1px solid var(--ds-border)',
                      backgroundColor: showQuestionGrid ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                      color: showQuestionGrid ? 'var(--ds-accent)' : 'var(--ds-text)',
                      cursor: 'pointer'
                    }}
                  >
                    <KitIcon name="hash" size={13} />
                    <span>{showQuestionGrid ? 'Mở rộng khung đọc' : 'Hiện bảng câu hỏi'}</span>
                  </button>

                  {examSessionMode === 'practice' && (
                    <button
                      type="button"
                      onClick={() => setIsReviewMode(prev => !prev)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        minHeight: '36px',
                        borderRadius: 'var(--ds-radius-md)',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        border: '1px solid var(--ds-border)',
                        backgroundColor: isReviewMode ? 'var(--ds-warning-bg)' : 'var(--ds-card)',
                        color: isReviewMode ? 'var(--ds-warning)' : 'var(--ds-text)',
                        cursor: 'pointer'
                      }}
                    >
                      {isReviewMode ? '✓ Hiện Đáp Án' : 'Xem Tất Cả'}
                    </button>
                  )}

                  {examSessionMode === 'exam' && !examSubmitted && (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="toeic-btn toeic-btn-primary"
                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', minHeight: '36px', fontWeight: 800 }}
                    >
                      ✓ Nộp Bài<span className="ge-hide-mobile"> &amp; Chấm Điểm</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* EXAM SCORE SUMMARY & AI CONVERSION FUNNEL (AFTER SUBMISSION) */}
            {examSessionMode === 'exam' && examSubmitted && examSummary && (
              <div
                className="toeic-card"
                style={{
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                  border: '1.5px solid var(--ds-accent)',
                  backgroundColor: 'var(--ds-card)'
                }}
              >
                {/* 1. BASIC SCORING (FREE & VIP) */}
                <div className="toeic-flex-between" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div>
                    <ToeicBadge variant="success">✓ Đã Nộp Bài • Bảng Chấm Điểm &amp; Phân Tích</ToeicBadge>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0', color: 'var(--ds-text)' }}>
                      Kết Quả Thi Thử {seriesLabel} • Test {String(testNum).padStart(2, '0')}
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ds-text-secondary)' }}>
                      Thời gian: <strong>{formatTimer(examElapsedSec)}</strong> • Đúng <strong>{examSummary.correct}</strong> • Sai <strong>{examSummary.wrongCount}</strong> • Bỏ trống <strong>{examSummary.skippedCount}</strong>
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', width: '100%', maxWidth: '460px' }}>
                    <div style={{ flex: '1 1 140px', textAlign: 'center', padding: '0.75rem 1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-accent-bg)', border: '1px solid var(--ds-accent)' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-accent)', textTransform: 'uppercase' }}>Điểm Reading Ước Tính</div>
                      <div style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--ds-accent)' }}>{examSummary.estReadingScore}/495</div>
                    </div>

                    <div style={{ flex: '1 1 140px', textAlign: 'center', padding: '0.75rem 1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-success-bg)', border: '1px solid var(--ds-success)' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-success)', textTransform: 'uppercase' }}>Độ Chính Xác</div>
                      <div style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--ds-success)' }}>{examSummary.correct}/{examSummary.total} ({examSummary.accuracy}%)</div>
                    </div>
                  </div>
                </div>

                {/* Part Breakdown */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {[
                    { label: 'Part 5 (Điền câu)', stat: examSummary.p5, part: 5 },
                    { label: 'Part 6 (Điền đoạn văn)', stat: examSummary.p6, part: 6 },
                    { label: 'Part 7 (Đọc hiểu)', stat: examSummary.p7, part: 7 },
                  ].filter(item => item.stat.total > 0).map(item => (
                    <button
                      key={item.part}
                      type="button"
                      onClick={() => setActivePart(item.part)}
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--ds-radius-md)',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-bg-elevated)',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>{item.label}</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--ds-text)', marginTop: '0.2rem' }}>
                        {item.stat.correct} / {item.stat.total} đúng
                      </div>
                    </button>
                  ))}
                </div>

                {/* Phase DS-2: Behavioral Telemetry & Stamina Decay Card */}
                {telemetrySummary && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <DsStaminaDecayCard summary={telemetrySummary} isLight={isLight} />
                  </div>
                )}

                {/* 2. AI WEAKNESS DIAGNOSIS & PERSONALIZED REMEDIATION ROADMAP (TEASER FOR FREE, FULL FOR VIP) */}
                {examSummary.weakTopics.length > 0 && (
                  <div
                    style={{
                      padding: '1.15rem',
                      borderRadius: 'var(--ds-radius-md)',
                      border: '1px solid var(--ds-warning)',
                      backgroundColor: 'var(--ds-bg-elevated)',
                      marginBottom: '1.25rem'
                    }}
                  >
                    <div className="toeic-flex-between" style={{ flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                      <div>
                        <ToeicBadge variant="warning" icon="bot">Chẩn Đoán Điểm Yếu AI &amp; Lộ Trình Nâng Điểm</ToeicBadge>
                        <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: '0.4rem 0 0 0', color: 'var(--ds-text)' }}>
                          Phát hiện {examSummary.weakTopics.length} lỗ hổng kiến thức chính — Khắc phục ngay có thể tăng thêm +{examSummary.potentialScoreGain} điểm!
                        </h3>
                      </div>
                      {!isVip && (
                        <button
                          type="button"
                          onClick={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: testNum, series })}
                          className="toeic-btn toeic-btn-primary"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.5rem 1rem', fontWeight: 800 }}
                        >
                          <KitIcon name="unlock" size={14} />
                          <span>Mở Khóa AI Lộ Trình VIP</span>
                        </button>
                      )}
                    </div>

                    {/* Topic #1 Free Preview */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {examSummary.weakTopics.slice(0, isVip ? 4 : 1).map((wt, idx) => (
                        <div
                          key={wt.topicId}
                          style={{
                            padding: '0.75rem 0.9rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            backgroundColor: 'var(--ds-card)',
                            border: '1px solid var(--ds-border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.6rem'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text)' }}>
                              {idx + 1}. {wt.topicName} <span style={{ color: 'var(--ds-danger)' }}>(Sai/Bỏ {wt.wrongOrSkipped}/{wt.total} câu • Mất ~{wt.estPointsLost}đ)</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)', marginTop: '0.15rem' }}>
                              Các câu cần ôn: {wt.wrongNumbers.slice(0, 6).map(n => `#${n}`).join(', ')}{wt.wrongNumbers.length > 6 ? '...' : ''}
                            </div>
                          </div>
                          {isVip ? (
                            <a
                              href={`/toeic/practice/${wt.topicId}`}
                              className="toeic-btn toeic-btn-primary"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.76rem', padding: '0.38rem 0.8rem', fontWeight: 700, textDecoration: 'none' }}
                            >
                              <KitIcon name="bolt" size={13} />
                              <span>Luyện vá lỗ hổng này &rarr;</span>
                            </a>
                          ) : (
                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-success)' }}>
                              ✓ Xem trước miễn phí
                            </span>
                          )}
                        </div>
                      ))}

                      {/* VIP-only items: blurred/locked teaser for Free users, full process for VIP */}
                      {!isVip ? (
                        <div
                          style={{
                            padding: '1rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            border: '1px dashed var(--ds-warning)',
                            backgroundColor: 'var(--ds-card)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.55rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-text)' }}>
                            <KitIcon name="lock" size={14} color="var(--ds-warning)" />
                            <span>Còn {Math.max(0, examSummary.weakTopics.length - 1)} chủ điểm yếu khác &amp; Bẫy lỗi sai lặp lại đang bị ẩn:</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>
                            • <strong>Chẩn đoán bẫy nhận thức (Error Trap DNA)</strong>: chỉ rõ bạn hay sập bẫy từ loại, bẫy ngữ nghĩa hay bẫy lặp từ.<br />
                            • <strong>Lộ trình 3 bước nâng cấp điểm sai qua từng đề</strong>: tự động tạo bài luyện tập đúng vào các câu sai + Câu Sinh Đôi (Twin Questions) giúp tăng <strong>+{examSummary.potentialScoreGain} điểm</strong> ở đề tiếp theo.<br />
                            • <strong>Giải thích AI chi tiết từng phương án A/B/C/D</strong> cho toàn bộ 100 câu trong đề.
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: testNum, series })}
                              className="toeic-btn toeic-btn-primary"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', padding: '0.55rem 1.15rem', fontWeight: 800 }}
                            >
                              <KitIcon name="sparkles" size={14} />
                              <span>Mở Khóa VIP Để Xem Lộ Trình Tăng +{examSummary.potentialScoreGain} Điểm</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            padding: '0.9rem 1rem',
                            borderRadius: 'var(--ds-radius-sm)',
                            backgroundColor: 'var(--ds-card)',
                            border: '1px solid var(--ds-accent)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.45rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                            <KitIcon name="map" size={14} />
                            <span>Quy Trình Nâng Cấp Điểm Sai Cá Nhân Hóa (VIP Process):</span>
                          </div>
                          {examSummary.errorTraps.length > 0 && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--ds-text-secondary)' }}>
                              <strong>Bẫy hay mắc nhất:</strong> {examSummary.errorTraps.map(tr => `${tr.name} (${tr.count} lần)`).join(' • ')}
                            </div>
                          )}
                          <div style={{ fontSize: '0.78rem', color: 'var(--ds-text-secondary)', lineHeight: 1.5 }}>
                            <strong>Bước 1:</strong> Bấm vào nút &ldquo;Luyện vá lỗ hổng&rdquo; ở trên để xử lý triệt để {examSummary.weakTopics.length} chủ điểm yếu.<br />
                            <strong>Bước 2:</strong> Bấm lọc <strong>&ldquo;Câu sai ({examSummary.wrongCount})&rdquo;</strong> trên Bảng Câu Hỏi để xem giải thích AI + làm Câu Sinh Đôi.<br />
                            <strong>Bước 3:</strong> Chuyển sang đề tiếp theo để kiểm chứng mục tiêu tăng <strong>+{examSummary.potentialScoreGain} điểm</strong>!
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2.5 PHASE 13 (C.2): UNIFIED ADAPTIVE BRAIN — TOEIC WEAK TOPICS -> 3-MINUTE GRAMMAR QUEST */}
            {examSummary.weakTopics.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <ToeicGrammarBridgeCard
                  weakTopics={examSummary.weakTopics}
                  title="Vá Ngay Lỗ Hổng Ngữ Pháp Từ Đề Thi Này (Quest 3 Phút)"
                  subtitle="Chạm 1 lần để mở đúng bài Quest tương tác 3 phút (chế độ Ôn nhanh + Pre-Check) cho các chủ điểm bạn vừa mất điểm."
                />
              </div>
            )}

            {/* 3. DATA SCIENCE TELEMETRY: IRT THETA, FATIGUE DROP & REMEDIATION PLAN LINK */}
                {serverDsResult?.analysis && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem', padding: '0.85rem 1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-bg-elevated)', border: '1px solid var(--ds-border)' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.8rem', color: 'var(--ds-text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><KitIcon name="ruler" size={13} color="var(--ds-accent)" /> <strong>IRT 3PL Ability (θ):</strong> {serverDsResult.analysis.thetaEstimate}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><KitIcon name="bolt" size={13} color="var(--ds-warning)" /> <strong>Suy giảm thể lực Part 7:</strong> {serverDsResult.analysis.fatigue?.fatigueDropRate || 0}%</span>
                      {typeof serverDsResult.verifiedDelta === 'number' && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: serverDsResult.verifiedDelta >= 0 ? 'var(--ds-success)' : 'var(--ds-danger)', fontWeight: 800 }}>
                          <KitIcon name="trend-up" size={13} />
                          <span>Chênh lệch từ Lộ trình trước: {serverDsResult.verifiedDelta >= 0 ? `+${serverDsResult.verifiedDelta}` : serverDsResult.verifiedDelta} điểm</span>
                        </span>
                      )}
                    </div>
                    {serverDsResult.analysis.fatigue?.hasFatigueWarning && serverDsResult.analysis.fatigue?.coachingTip && (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--ds-warning)', fontWeight: 600 }}>
                        <KitIcon name="warning" size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{serverDsResult.analysis.fatigue.coachingTip}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 3.5 RECOMMENDED TOEIC FLASHCARDS FROM MISTAKES (STEP 4 CROSS-LINK) */}
                {Array.isArray(serverDsResult?.recommendedFlashcards) && serverDsResult.recommendedFlashcards.length > 0 && (
                  <div
                    style={{
                      marginBottom: '1rem',
                      padding: '0.95rem 1.05rem',
                      borderRadius: 'var(--ds-radius-md)',
                      backgroundColor: 'var(--ds-accent-bg)',
                      border: '1px solid var(--ds-accent-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                    }}
                  >
                    <div className="toeic-flex-between" style={{ flexWrap: 'wrap', gap: '0.4rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                        <KitIcon name="books" size={15} />
                        <span>Từ vựng &amp; Collocations cần ôn từ lỗi sai bài thi ({serverDsResult.recommendedFlashcards.length} thẻ FSRS-4.5)</span>
                      </div>
                      <a
                        href="/toeic/mistakes-srs?tab=due"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-accent)', textDecoration: 'underline' }}
                      >
                        Ôn ngay trong Sổ từ vựng ↗
                      </a>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {serverDsResult.recommendedFlashcards.map((fc) => (
                        <a
                          key={fc.id}
                          href={`/toeic/mistakes-srs?card=${encodeURIComponent(fc.code)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.32rem 0.65rem',
                            borderRadius: '0.5rem',
                            backgroundColor: 'var(--ds-card)',
                            border: '1px solid var(--ds-border)',
                            color: 'var(--ds-text)',
                            fontSize: '0.78rem',
                            textDecoration: 'none',
                          }}
                        >
                          <strong>{fc.word}</strong>
                          <span style={{ color: 'var(--ds-text-muted)' }}>({fc.part_of_speech})</span>
                          <span style={{ color: 'var(--ds-text-secondary)' }}>— {fc.meaning_vi}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {serverDsResult?.remediationPlanId && (
                    <a
                      href={`/toeic/remediation/${serverDsResult.remediationPlanId}`}
                      className="toeic-btn toeic-btn-primary toeic-cta-wrap"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 800, textDecoration: 'none' }}
                    >
                      <KitIcon name="rocket" size={14} />
                      <span>Bắt Đầu Lộ Trình Vá Lỗ Hổng ({(serverDsResult.analysis?.prescribedDrillQuestionIds?.length || 0) + (serverDsResult.analysis?.prescribedTwinQuestionIds?.length || 0)} câu đặc trị) &rarr;</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStartMode('exam')}
                    className="toeic-btn toeic-btn-secondary"
                    style={{ fontSize: '0.82rem', fontWeight: 700, flex: '1 1 160px' }}
                  >
                    ↻ Làm Lại Bài Thi Thử
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartMode('practice')}
                    className="toeic-btn toeic-btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700, flex: '1 1 160px' }}
                  >
                    <KitIcon name="target" size={14} />
                    <span>Chuyển Sang Luyện Tập Tự Do</span>
                  </button>
                </div>
              </div>
            )}

            {/* PART NAVIGATION SWITCHER */}
            {isLoading ? (
              <div style={{ minHeight: '350px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', textAlign: 'center' }}>
                <div style={{ width: '32px', height: '32px', border: '3px solid var(--ds-accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ds-text-muted)' }}>
                  Đang tải nội dung đề {seriesLabel} • Test {testNum}...
                </p>
              </div>
            ) : isVipLocked ? (
              <div
                className="toeic-card"
                style={{
                  textAlign: 'center',
                  padding: '3rem 1.5rem',
                  maxWidth: '680px',
                  margin: '2rem auto',
                  border: '1px dashed var(--ds-warning)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  borderRadius: 'var(--ds-radius-lg)'
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--ds-warning-bg, rgba(234, 179, 8, 0.12))',
                    color: 'var(--ds-warning)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.25rem auto'
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>

                <div style={{ display: 'inline-flex', marginBottom: '0.75rem' }}>
                  <ToeicBadge variant="warning" icon="lock">Phân Hệ VIP Premium</ToeicBadge>
                </div>

                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 0.75rem 0', color: 'var(--ds-text)' }}>
                  Mở Khóa Đề Thi {seriesLabel} • Test {String(testNum).padStart(2, '0')}
                </h2>

                <p style={{ fontSize: '0.9rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6, maxWidth: '520px', margin: '0 auto 1.5rem auto' }}>
                  Toàn bộ 20 đề thi chuẩn hóa TOEIC New Format 2026 kèm tính năng tra cứu dẫn chứng tự động <strong>Auto-Highlight</strong> và bóc tách quang phổ <strong>Sentence X-Ray</strong> thuộc gói VIP.
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <ToeicButton
                    variant="primary"
                    icon="sparkles"
                    onClick={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: testNum, series })}
                    style={{ padding: '0.75rem 1.75rem', fontWeight: 800 }}
                  >
                    Nâng Cấp Gói VIP Ngay
                  </ToeicButton>

                  <a
                    href={isNew2027Series ? '/toeic/new-2027' : '/toeic/tests'}
                    className="toeic-btn toeic-btn-secondary"
                    style={{ padding: '0.75rem 1.25rem', fontWeight: 700 }}
                  >
                    &larr; Về Đề Thi Miễn Phí (Test 01 &amp; 02)
                  </a>
                </div>
              </div>
            ) : errorMsg ? (
              <div className="toeic-card" style={{ textAlign: 'center', padding: '2rem', border: '1px solid var(--ds-danger-border)', backgroundColor: 'var(--ds-danger-bg)' }}>
                <p style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--ds-danger)', marginBottom: '1rem' }}>{errorMsg}</p>
                <a
                  href={isNew2027Series ? '/toeic/new-2027' : '/toeic/tests'}
                  className="toeic-btn toeic-btn-primary"
                >
                  Quay Lại
                </a>
              </div>
            ) : !examSessionMode ? (
              <div style={{ maxWidth: '820px', margin: '1.5rem auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="toeic-card" style={{ padding: '1.75rem', textAlign: 'center' }}>
                  <ToeicBadge variant="primary">{seriesLabel} • Test {String(testNum).padStart(2, '0')}</ToeicBadge>
                  <h1 style={{ fontSize: '1.55rem', fontWeight: 900, margin: '0.65rem 0 0.4rem 0', color: 'var(--ds-text)' }}>
                    Chọn Chế Độ Làm Bài Thi TOEIC Reading ({readingQuestions.length} câu)
                  </h1>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ds-text-secondary)', margin: 0 }}>
                    Part 5 ({part5Questions.length} câu) • Part 6 ({part6Questions.length} câu) • Part 7 ({part7Questions.length} câu)
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.15rem' }}>
                  {/* OPTION 1: PRACTICE MODE */}
                  <div
                    className="toeic-card"
                    style={{
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      border: '1.5px solid var(--ds-accent)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '0.75rem', backgroundColor: 'var(--ds-accent-bg)', color: 'var(--ds-accent)', marginBottom: '0.65rem' }}>
                        <KitIcon name="target" size={22} />
                      </div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--ds-text)' }}>
                        1. Chế Độ Luyện Tập (Practice)
                      </h2>
                      <p style={{ fontSize: '0.84rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        Không giới hạn thời gian. Ngay khi chọn đáp án ở Part 5, 6, 7 sẽ <strong>hiển thị Đúng / Sai, Giải thích chi tiết &amp; Dẫn chứng tức thì</strong> để học sâu từng câu.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartMode('practice')}
                      className="toeic-btn toeic-btn-primary"
                      style={{ width: '100%', padding: '0.7rem 1rem', fontWeight: 800 }}
                    >
                      Bắt Đầu Luyện Tập Ngay &rarr;
                    </button>
                  </div>

                  {/* OPTION 2: MOCK EXAM MODE */}
                  <div
                    className="toeic-card"
                    style={{
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      border: '1.5px solid var(--ds-warning)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '0.75rem', backgroundColor: 'var(--ds-warning-bg)', color: 'var(--ds-warning)', marginBottom: '0.65rem' }}>
                        <KitIcon name="timer" size={22} />
                      </div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--ds-text)' }}>
                        2. Chế Độ Thi Thử (Real Exam)
                      </h2>
                      <p style={{ fontSize: '0.84rem', color: 'var(--ds-text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        Đồng hồ đếm ngược <strong>{examDurationMinutes} phút</strong> chuẩn phòng thi, ẩn đáp án khi đang làm, có <strong>chọn nhanh các câu chưa làm</strong>, tự do đổi đáp án và <strong>Nộp bài chấm điểm tổng kết</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartMode('exam')}
                      className="toeic-btn"
                      style={{
                        width: '100%',
                        padding: '0.7rem 1rem',
                        fontWeight: 800,
                        backgroundColor: 'var(--ds-warning)',
                        color: '#ffffff',
                        border: 'none'
                      }}
                    >
                      Bắt Đầu Thi Thử ({examDurationMinutes} Phút) &rarr;
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="gp-toeic-exam-workspace" style={!showQuestionGrid ? { gridTemplateColumns: 'minmax(0, 1fr)' } : undefined}>
                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                {/* 1. PART 5 SECTION */}
                {(activePart === 5 || activePart === 'all') && part5Questions.length > 0 && (
                  <div>
                    <div className="toeic-flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <ToeicBadge variant="primary">Part 5</ToeicBadge>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
                          Incomplete Sentences (Câu 101 – 130)
                        </h2>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--ds-text-muted)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {part5Questions.filter(q => userAnswers[q.id]).length} / {part5Questions.length} câu đã chọn
                      </span>
                    </div>

                    {/* Part 5 Question Palette (desktop inline; mobile uses sticky Bottom Sheet Drawer) */}
                    <div
                      className="toeic-card ge-hide-mobile"
                      style={{
                        padding: '0.75rem 1rem',
                        marginBottom: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        flexWrap: 'wrap'
                      }}
                    >
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ds-text-muted)', marginRight: '0.25rem' }}>
                        Câu:
                      </span>
                      {part5Questions.map((q, i) => {
                        const isAns = !!userAnswers[q.id];
                        const isCur = i === currentPart5Index;

                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setActiveQuestionId(q.id)}
                            className="toeic-part5-palette-btn"
                            style={{
                              width: '38px',
                              height: '32px',
                              padding: 0,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textAlign: 'center',
                              boxSizing: 'border-box',
                              flexShrink: 0,
                              lineHeight: 1,
                              fontVariantNumeric: 'tabular-nums',
                              borderRadius: '8px',
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              border: isCur ? '2px solid var(--ds-accent)' : '1px solid var(--ds-border)',
                              backgroundColor: isCur
                                ? 'var(--ds-accent-bg)'
                                : isAns
                                ? 'var(--ds-success-bg)'
                                : 'var(--ds-card)',
                              color: isCur
                                ? 'var(--ds-accent)'
                                : isAns
                                ? 'var(--ds-success)'
                                : 'var(--ds-text)',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {q.number || 101 + i}
                          </button>
                        );
                      })}
                    </div>

                    {/* Part 5 Question Workspace */}
                    {activePart5Question && (
                      <div>
                        <SentenceXRayCard
                          key={activePart5Question.id}
                          question={activePart5Question}
                          examMode={examSessionMode || 'practice'}
                          initialSelectedOption={userAnswers[activePart5Question.id] || null}
                          forceReview={isReviewMode || examSubmitted}
                          onAnswerSubmit={({ selectedOption, isCorrect }) => {
                            handleSelectOption(activePart5Question.id, selectedOption);
                            if (examSessionMode === 'practice' && !isCorrect) {
                              const fcIds = (activePart5Question.matched_flashcards || []).map((f) => f.id);
                              const linkedWords = (activePart5Question.ai_analysis?.linked_vocabulary || [])
                                .map((v) => (typeof v === 'string' ? v : v?.word))
                                .filter(Boolean);
                              if (fcIds.length > 0 || linkedWords.length > 0) {
                                queueLinkedFlashcards({
                                  userId: globalAuth.currentUser?.id || 'guest',
                                  authToken: globalAuth.activeAuthToken,
                                  role: globalAuth.currentUser?.role || 'FREE',
                                  flashcardIds: fcIds,
                                  words: linkedWords,
                                  questionId: activePart5Question.id,
                                  sourceContext: 'MISTAKE_AUTO_QUEUE',
                                }).catch(() => {});
                              }
                            }
                          }}
                          onSaveToSrs={async ({ word, data }) => {
                            const res = await queueLinkedFlashcards({
                              userId: globalAuth.currentUser?.id || 'guest',
                              authToken: globalAuth.activeAuthToken,
                              role: globalAuth.currentUser?.role || 'FREE',
                              flashcardIds: data?.flashcardId ? [data.flashcardId] : [],
                              words: word ? [word] : [],
                              questionId: activePart5Question.id,
                              sourceContext: 'XRAY_SAVE',
                            });
                            if (res?.requiresUpgrade) {
                              entitlement.openPaywall('TRG_09_TOEIC_FLASHCARD_1000', { word });
                            }
                          }}
                          onNextQuestion={() => {
                            if (currentPart5Index < part5Questions.length - 1) {
                              setActiveQuestionId(part5Questions[currentPart5Index + 1].id);
                            } else {
                              setActivePart(6);
                              if (part6Questions[0]) setActiveQuestionId(part6Questions[0].id);
                            }
                          }}
                        />

                        {/* Part 5 Stepper Controls */}
                        <div className="toeic-flex-between" style={{ marginTop: '1rem', padding: '0.75rem 1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)', flexWrap: 'wrap', gap: '0.6rem' }}>
                          <button
                            type="button"
                            disabled={currentPart5Index === 0}
                            onClick={() => setActiveQuestionId(part5Questions[currentPart5Index - 1].id)}
                            className="toeic-btn toeic-btn-secondary"
                            style={{ opacity: currentPart5Index === 0 ? 0.4 : 1, cursor: currentPart5Index === 0 ? 'default' : 'pointer', flex: '1 1 130px' }}
                          >
                            &larr; Câu trước ({part5Questions[currentPart5Index - 1]?.number || 101})
                          </button>

                          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ds-text)', textAlign: 'center', flex: '0 1 auto' }}>
                            Câu #{activePart5Question.number} ({currentPart5Index + 1}/{part5Questions.length})
                          </span>

                          {currentPart5Index < part5Questions.length - 1 ? (
                            <button
                              type="button"
                              onClick={() => setActiveQuestionId(part5Questions[currentPart5Index + 1].id)}
                              className="toeic-btn toeic-btn-primary"
                              style={{ flex: '1 1 130px' }}
                            >
                              <span>Câu tiếp theo ({part5Questions[currentPart5Index + 1]?.number}) &rarr;</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePart(6);
                                if (part6Questions[0]) setActiveQuestionId(part6Questions[0].id);
                              }}
                              className="toeic-btn toeic-btn-success"
                              style={{ flex: '1 1 150px' }}
                            >
                              <span>Xong Part 5 ➔ Part 6 &rarr;</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. PART 6 SECTION */}
                {(activePart === 6 || activePart === 'all') && part6Questions.length > 0 && (
                  <div>
                    <div className="toeic-flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ToeicBadge variant="primary">Part 6</ToeicBadge>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
                          Text Completion (Câu 131 – 146)
                        </h2>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)' }}>
                        Split-Screen Reader Mode • 4 Đoạn Văn
                      </span>
                    </div>

                    <SplitPassageReader
                      passages={part6Passages}
                      questions={part6Questions}
                      activeQuestionId={activeQuestionId}
                      examMode={examSessionMode || 'practice'}
                      isReviewMode={isReviewMode || examSubmitted}
                      isVip={isVip}
                      crowdStats={serverDsResult?.crowdStats || null}
                      onRequireVip={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: testNum, series })}
                      userAnswers={userAnswers}
                      onSelectOption={handleSelectOption}
                      onQuestionClick={(qId) => setActiveQuestionId(qId)}
                    />
                  </div>
                )}

                {/* 3. PART 7 SECTION */}
                {(activePart === 7 || activePart === 'all') && part7Questions.length > 0 && (
                  <div>
                    <div className="toeic-flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ToeicBadge variant="warning">Part 7</ToeicBadge>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
                          Reading Comprehension (Câu 147 – 200)
                        </h2>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)' }}>
                        Single, Double &amp; Triple Passages (54 câu)
                      </span>
                    </div>

                    <SplitPassageReader
                      passages={part7Passages}
                      questions={part7Questions}
                      activeQuestionId={activeQuestionId}
                      examMode={examSessionMode || 'practice'}
                      isReviewMode={isReviewMode || examSubmitted}
                      isVip={isVip}
                      crowdStats={serverDsResult?.crowdStats || null}
                      onRequireVip={() => entitlement.openPaywall('TRG_04_FULL_MOCK_TEST', { testNumber: testNum, series })}
                      userAnswers={userAnswers}
                      onSelectOption={handleSelectOption}
                      onQuestionClick={(qId) => setActiveQuestionId(qId)}
                    />
                  </div>
                )}

                </div>

                {showQuestionGrid && <RightSidebarQuestionPalette
                  questions={readingQuestions}
                  answers={userAnswers}
                  flaggedIds={flaggedIds}
                  activeQuestionId={activeQuestionId}
                  isSubmitted={examSubmitted || examSessionMode === 'practice'}
                  formattedTime={examSessionMode === 'exam' ? formatTimer(examTimeLeftSec) : formatTimer(examElapsedSec)}
                  isTimeLow={examSessionMode === 'exam' && examTimeLeftSec <= 300}
                  onJumpToQuestion={(q) => jumpToQuestion(q)}
                  onToggleFlag={handleToggleFlag}
                  onSubmitExam={handleSubmitExam}
                  isLight={isLight}
                />}
              </div>
            )}
          </div>
        </div>

        {/* Custom Confirm Modal (replaces browser window.confirm for Zalo/FB WebView compatibility) */}
        {confirmModalState && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={confirmModalState.title}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1350,
              backgroundColor: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem'
            }}
            onClick={() => setConfirmModalState(null)}
          >
            <div
              className="toeic-card"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '420px',
                padding: '1.35rem',
                borderRadius: '1rem',
                backgroundColor: 'var(--ds-card)',
                border: '1px solid var(--ds-border)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.6rem' }}>
                <KitIcon name="warning" size={20} color="var(--ds-warning)" />
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--ds-text)' }}>
                  {confirmModalState.title}
                </h3>
              </div>
              <p style={{ margin: '0 0 1.2rem 0', fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--ds-text-secondary)' }}>
                {confirmModalState.message}
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <ToeicButton
                  variant="secondary"
                  onClick={() => setConfirmModalState(null)}
                  style={{ minHeight: '44px' }}
                >
                  {confirmModalState.cancelLabel}
                </ToeicButton>
                <ToeicButton
                  variant="primary"
                  onClick={() => {
                    const actionType = confirmModalState.type;
                    setConfirmModalState(null);
                    if (actionType === 'submit') {
                      finalizeExamSubmission();
                    } else if (actionType === 'switch_mode') {
                      clearCachedTestSession();
                      setExamSessionMode(null);
                      setUserAnswers({});
                      setExamSubmitted(false);
                      setIsReviewMode(false);
                    }
                  }}
                  style={{ minHeight: '44px' }}
                >
                  {confirmModalState.confirmLabel}
                </ToeicButton>
              </div>
            </div>
          </div>
        )}

        {/* TOEIC Smart Paywall Modal */}
        <ToeicSmartPaywallModal
          isOpen={entitlement.paywallState.isOpen}
          onClose={entitlement.closePaywall}
          triggerId={entitlement.paywallState.triggerId}
          context={entitlement.paywallState.context}
        />
      </AppShell2026>
    </>
  );
}
