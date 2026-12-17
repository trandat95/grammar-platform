import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import KitIcon from '../ui-2026/KitIcon';
import AiContentBadge from '../ui-2026/AiContentBadge';
import { ToeicBadge } from './ui';
import DictationPostTrackCard from './DictationPostTrackCard';
import { getSeriesMeta } from '../../lib/toeic/series-slugs';
import { queueLinkedFlashcards } from '../../lib/toeic/flashcard-client-store';
import { addCustomSavedVocab, incrementDailyGoal } from '../../lib/toeic/daily-goal-store';
import { playHybridSegment, stopHybridAudio } from '../../lib/toeic/audio-driver';
import {
  isMultiWordAnswer,
  isBlankAnswerMatch,
  getProgressiveHint,
  computeWordDiffScore,
  computeCharDiff,
  diagnoseAcousticBlindSpot,
  estimateShadowingPauseMs,
  splitTrackIntoSegments,
  getRankedVoicesForAccent,
  loadDictationProgress,
  saveTrackProgress,
  buildAdaptiveCloze,
  buildSentenceClozeUnits,
  buildStructuredClozeBlocks,
  detectConnectedSpeechTraps,
  playDictationSfx,
} from '../../lib/toeic/dictation-engine';

const SAMPLE_FALLBACK_TRACKS = [
  {
    part: 1,
    track: 1,
    question_range: '1',
    cloze_text: '(A) The woman is _____ a _____ of food. (B) The woman is _____ a _____ . (C) The woman is _____ up her _____ . (D) The woman is _____ her _____ .',
    full_text: '(A) The woman is carrying a tray of food. (B) The woman is throwing away a plastic item. (C) The woman is zipping up her jacket. (D) The woman is checking her phone.',
    blank_answers: ['carrying', 'tray', 'throwing away', 'plastic item', 'zipping', 'jacket', 'checking', 'phone'],
    blank_count: 8,
  },
  {
    part: 2,
    track: 7,
    question_range: '7',
    cloze_text: "Where should I _____ the extra _____ ? (A) In the _____ cabinet. (B) No, I haven't seen it. (C) By the end of _____ .",
    full_text: "Where should I store the extra supplies? (A) In the storage cabinet. (B) No, I haven't seen it. (C) By the end of tomorrow.",
    blank_answers: ['store', 'supplies', 'storage', 'tomorrow'],
    blank_count: 4,
  },
];

export const formatTrackLabel = (t) => {
  if (!t) return '';
  if (t.id && String(t.id).startsWith('GP-')) return t.id;
  const q = String(t.question_range || '');
  if (q.includes('-')) {
    const start = q.split('-')[0];
    const cleanQ = q.startsWith('Q') ? q : `Q${q}`;
    return `T${start} (${cleanQ})`;
  }
  const num = parseInt(q, 10);
  if (!isNaN(num)) {
    return `T${num} (Q${String(num).padStart(2, '0')})`;
  }
  return `T${t.track || 1}`;
};

function getTrackKey(t, fallbackIdx = 0) {
  if (!t) return `idx_${fallbackIdx}`;
  if (t.id) return String(t.id);
  return `p${t.part || 0}_t${t.track || fallbackIdx}_${t.question_range || fallbackIdx}`;
}

function trackSeoFunnelEvent(eventName, meta = {}) {
  if (typeof window === 'undefined') return;
  try {
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: eventName, metadata: meta }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

export default function DictationStudio({
  series = 'bo-de-2026-02',
  testNum = 1,
  authToken = null,
  userRole = 'FREE',
  onRequireVip = null,
  sampleTracks = null,
  studioMode = 'app',
  defaultDifficulty = 'standard',
  defaultSpeed = 1.0,
  sectionSlug = '',
  onTrackComplete = null,
}) {
  const isSeoMode = studioMode === 'seo' || (Array.isArray(sampleTracks) && sampleTracks.length > 0);
  const effectiveSeries = isSeoMode ? `seo_${sectionSlug || 'hub'}` : series;
  const effectiveTestNum = isSeoMode ? 1 : testNum;

  const [tracks, setTracks] = useState(Array.isArray(sampleTracks) ? sampleTracks : []);
  const [isLoading, setIsLoading] = useState(!Array.isArray(sampleTracks));
  const [isVipLocked, setIsVipLocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [selectedPart, setSelectedPart] = useState('ALL');
  const [dictationMode, setDictationMode] = useState('cloze');

  const [inputs, setInputs] = useState({});
  const [lockedBlanks, setLockedBlanks] = useState({});
  const [wrongBlanks, setWrongBlanks] = useState({});
  const [wrongAttemptCounts, setWrongAttemptCounts] = useState({});
  const [hintLevels, setHintLevels] = useState({});
  const [focusedBlankIdx, setFocusedBlankIdx] = useState(0);
  const [isSolutionRevealed, setIsSolutionRevealed] = useState(false);
  const [comboCount, setComboCount] = useState(0);
  const [activeFeedback, setActiveFeedback] = useState(null);

  const [difficulty, setDifficulty] = useState(defaultDifficulty);
  const [sentenceFocusMode, setSentenceFocusMode] = useState(false);
  const [focusedSentenceIdx, setFocusedSentenceIdx] = useState(0);
  const [misheardWords, setMisheardWords] = useState([]);
  const [savedMisheardAll, setSavedMisheardAll] = useState(false);

  const [fullSentenceInput, setFullSentenceInput] = useState('');
  const [fullDiffResult, setFullDiffResult] = useState(null);
  const [blindSentenceMode, setBlindSentenceMode] = useState(false);
  const [blindSegIdx, setBlindSegIdx] = useState(0);
  const [blindInput, setBlindInput] = useState('');
  const [blindDiffBySeg, setBlindDiffBySeg] = useState({});

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(defaultSpeed);
  const [accent, setAccent] = useState('en-US');
  const [manualAccentOverride, setManualAccentOverride] = useState(false);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);
  const [loopSegment, setLoopSegment] = useState(false);
  const [autoPlayOnSwitch, setAutoPlayOnSwitch] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [showLabSettings, setShowLabSettings] = useState(false);
  const [voices, setVoices] = useState([]);
  const [preferredVoiceURI, setPreferredVoiceURI] = useState('');
  const hasPlayedOnceRef = useRef(false);
  const loopRef = useRef(false);
  const stopFlagRef = useRef(false);
  const pendingAutoPlayRef = useRef(false);

  const [isShadowing, setIsShadowing] = useState(false);
  const [shadowingSegIdx, setShadowingSegIdx] = useState(0);
  const [shadowingPhase, setShadowingPhase] = useState('idle');
  const shadowingTimerRef = useRef(null);

  const [progressMap, setProgressMap] = useState({});
  const [showTrackGrid, setShowTrackGrid] = useState(false);
  const [trackStatusFilter, setTrackStatusFilter] = useState('all');

  const [dictLookup, setDictLookup] = useState(null);
  const [translationVi, setTranslationVi] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const inputRefs = useRef([]);
  const seriesLabel = isSeoMode ? 'Phòng Luyện Miễn Phí' : getSeriesMeta(series).label;

  useEffect(() => {
    loopRef.current = loopSegment;
  }, [loopSegment]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    try {
      const savedVoice = window.localStorage.getItem('gp_dictation_voice_v1');
      if (savedVoice) setPreferredVoiceURI(savedVoice);
    } catch {
      // ignore
    }
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    setProgressMap(loadDictationProgress(effectiveSeries, effectiveTestNum));
  }, [effectiveSeries, effectiveTestNum]);

  const stopShadowing = useCallback(() => {
    if (shadowingTimerRef.current) {
      clearTimeout(shadowingTimerRef.current);
      shadowingTimerRef.current = null;
    }
    setIsShadowing(false);
    setShadowingPhase('idle');
  }, []);

  const stopAudio = useCallback(() => {
    stopFlagRef.current = true;
    stopShadowing();
    stopHybridAudio();
    setIsPlaying(false);
  }, [stopShadowing]);

  const resetTrackState = useCallback(() => {
    stopAudio();
    setInputs({});
    setLockedBlanks({});
    setWrongBlanks({});
    setWrongAttemptCounts({});
    setHintLevels({});
    setFocusedBlankIdx(0);
    setFocusedSentenceIdx(0);
    setIsSolutionRevealed(false);
    setComboCount(0);
    setActiveFeedback(null);
    setFullSentenceInput('');
    setFullDiffResult(null);
    setBlindSegIdx(0);
    setBlindInput('');
    setBlindDiffBySeg({});
    setActiveSegmentIdx(0);
    setDictLookup(null);
    setTranslationVi(null);
  }, [stopAudio]);

  const recordMisheardWord = useCallback((word = '') => {
    const clean = String(word || '').trim().toLowerCase();
    if (!clean || clean.length < 2) return;
    setMisheardWords((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setSavedMisheardAll(false);
  }, []);

  useEffect(() => {
    if (!Array.isArray(sampleTracks)) return;
    setTracks(sampleTracks);
    setCurrentTrackIndex(0);
    setIsLoading(false);
    setIsVipLocked(false);
    setErrorMsg(null);
    resetTrackState();
  }, [sampleTracks, resetTrackState]);

  useEffect(() => {
    if (Array.isArray(sampleTracks)) return undefined;
    let isMounted = true;
    setIsLoading(true);
    setIsVipLocked(false);
    setErrorMsg(null);

    const headers = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    fetch(`/api/toeic/dictation/${series}/${testNum}`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.success && Array.isArray(data.tracks) && data.tracks.length > 0) {
          setTracks(data.tracks);
          setCurrentTrackIndex(0);
          resetTrackState();
        } else if (data.isVipRequired || data.error === 'VIP_UPGRADE_REQUIRED') {
          setIsVipLocked(true);
          setErrorMsg(data.message || `Đề ${seriesLabel} Test ${String(testNum).padStart(2, '0')} yêu cầu quyền VIP.`);
          if (onRequireVip) onRequireVip();
        } else {
          setErrorMsg(data.error || 'Không thể tải danh sách bài nghe.');
          setTracks(SAMPLE_FALLBACK_TRACKS);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setTracks(SAMPLE_FALLBACK_TRACKS);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      stopAudio();
    };
  }, [sampleTracks, series, testNum, authToken, userRole, seriesLabel, resetTrackState, stopAudio]);

  const filteredTracks = useMemo(
    () => (selectedPart === 'ALL' ? tracks : tracks.filter((t) => t.part === selectedPart)),
    [tracks, selectedPart]
  );

  const currentTrack = filteredTracks[currentTrackIndex] || tracks[0] || null;
  const effectiveAccent = manualAccentOverride ? accent : (currentTrack?.native_accent || accent);
  const rankedAccentVoices = useMemo(
    () => getRankedVoicesForAccent(voices, effectiveAccent),
    [voices, effectiveAccent]
  );
  const segments = useMemo(() => splitTrackIntoSegments(currentTrack || {}), [currentTrack]);
  const connectedSpeechTraps = useMemo(
    () => detectConnectedSpeechTraps(currentTrack?.full_text || ''),
    [currentTrack]
  );

  const speakSegment = useCallback(
    (segIdx, sequential = false, speedOverride = null) => {
      if (!segments || segments.length === 0) return;
      const safeIdx = Math.min(Math.max(0, segIdx), segments.length - 1);
      const seg = segments[safeIdx];
      if (!seg) return;

      if (!hasPlayedOnceRef.current && isSeoMode) {
        hasPlayedOnceRef.current = true;
        trackSeoFunnelEvent('dictation_seo_play_first', { section: sectionSlug || 'hub' });
      }

      stopFlagRef.current = false;
      setActiveSegmentIdx(safeIdx);
      setIsPlaying(true);

      const usedSpeed = speedOverride || playbackSpeed;

      playHybridSegment({
        audioUrl: seg.audioUrl || null,
        speakText: seg.speakText,
        speed: usedSpeed,
        accent: effectiveAccent,
        speaker: seg.speaker,
        voices,
        preferredVoiceURI,
        onEnd: () => {
          if (stopFlagRef.current) return;
          if (!sequential && loopRef.current) {
            setTimeout(() => {
              if (!stopFlagRef.current) speakSegment(safeIdx, false, speedOverride);
            }, 650);
            return;
          }
          if (sequential && safeIdx + 1 < segments.length) {
            const pauseMs = currentTrack?.part === 3 && seg.speaker !== segments[safeIdx + 1]?.speaker ? 520 : 440;
            setTimeout(() => {
              if (!stopFlagRef.current) speakSegment(safeIdx + 1, true, speedOverride);
            }, pauseMs);
            return;
          }
          setIsPlaying(false);
        },
        onError: () => setIsPlaying(false),
      });
    },
    [segments, effectiveAccent, playbackSpeed, voices, preferredVoiceURI, currentTrack?.part, isSeoMode, sectionSlug]
  );

  const handlePlayFullTrack = useCallback(() => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    speakSegment(0, true);
  }, [isPlaying, stopAudio, speakSegment]);

  const handleReplayActiveSegment = useCallback(() => {
    speakSegment(activeSegmentIdx, false);
  }, [speakSegment, activeSegmentIdx]);

  const handleSlowMoActiveSegment = useCallback(() => {
    speakSegment(activeSegmentIdx, false, 0.75);
  }, [speakSegment, activeSegmentIdx]);

  const runShadowingStep = useCallback(
    (segIdx) => {
      if (!segments || segIdx >= segments.length) {
        stopShadowing();
        setIsPlaying(false);
        return;
      }
      const seg = segments[segIdx];
      setIsShadowing(true);
      setShadowingSegIdx(segIdx);
      setShadowingPhase('listening');
      setActiveSegmentIdx(segIdx);
      setIsPlaying(true);
      stopFlagRef.current = false;

      playHybridSegment({
        speakText: seg.speakText,
        speed: playbackSpeed,
        accent: effectiveAccent,
        speaker: seg.speaker,
        voices,
        preferredVoiceURI,
        onEnd: () => {
          if (stopFlagRef.current) return;
          setIsPlaying(false);
          setShadowingPhase('speaking');
          const waitMs = estimateShadowingPauseMs(seg.speakText, playbackSpeed);
          shadowingTimerRef.current = setTimeout(() => {
            if (!stopFlagRef.current) {
              runShadowingStep(segIdx + 1);
            }
          }, waitMs);
        },
        onError: () => {
          stopShadowing();
          setIsPlaying(false);
        },
      });
    },
    [segments, playbackSpeed, effectiveAccent, voices, preferredVoiceURI, stopShadowing]
  );

  const handleToggleShadowing = useCallback(() => {
    if (isShadowing) {
      stopAudio();
      return;
    }
    if (isSeoMode) trackSeoFunnelEvent('dictation_shadowing_start', { section: sectionSlug || 'hub' });
    runShadowingStep(0);
  }, [isShadowing, stopAudio, runShadowingStep, isSeoMode, sectionSlug]);

  const adaptiveCloze = useMemo(
    () => buildAdaptiveCloze(currentTrack || {}, difficulty),
    [currentTrack, difficulty]
  );
  const activeBlankAnswers = adaptiveCloze.blankAnswers;
  const clozeSegments = useMemo(
    () => (adaptiveCloze.clozeText ? adaptiveCloze.clozeText.split('_____') : []),
    [adaptiveCloze.clozeText]
  );
  const sentenceUnits = useMemo(() => {
    const blocks = buildStructuredClozeBlocks(adaptiveCloze.clozeText, activeBlankAnswers, currentTrack?.part);
    return blocks.length > 0 ? blocks : buildSentenceClozeUnits(adaptiveCloze.clozeText, activeBlankAnswers);
  }, [adaptiveCloze.clozeText, activeBlankAnswers, currentTrack?.part]);
  const structuredBlocks = useMemo(
    () => buildStructuredClozeBlocks(adaptiveCloze.clozeText, activeBlankAnswers, currentTrack?.part),
    [adaptiveCloze.clozeText, activeBlankAnswers, currentTrack?.part]
  );
  const safeSentenceIdx = Math.min(focusedSentenceIdx, Math.max(0, sentenceUnits.length - 1));

  const totalBlanks = activeBlankAnswers.length;
  const correctCount = Object.keys(lockedBlanks).filter((k) => lockedBlanks[k]).length;
  const isClozeCompleted = totalBlanks > 0 && !isSolutionRevealed && correctCount === totalBlanks;
  const hintsUsedCount = Object.keys(hintLevels).length;
  const estAcc = Math.max(70, 100 - hintsUsedCount * 5);

  useEffect(() => {
    if (!isClozeCompleted || !currentTrack) return;
    const key = getTrackKey(currentTrack, currentTrackIndex);
    const updated = saveTrackProgress(effectiveSeries, effectiveTestNum, key, estAcc);
    setProgressMap(updated);
    if (!isSeoMode) incrementDailyGoal('dictationTracks', 1);
    else trackSeoFunnelEvent('dictation_seo_track_complete', { section: sectionSlug || 'hub', accuracy: estAcc });
    if (onTrackComplete) onTrackComplete(key, estAcc, updated);
  }, [isClozeCompleted, currentTrack, currentTrackIndex, effectiveSeries, effectiveTestNum, estAcc, isSeoMode, sectionSlug, onTrackComplete]);

  const handleInputChange = (blankIdx, value) => {
    setInputs((prev) => ({ ...prev, [blankIdx]: value }));
    if (wrongBlanks[blankIdx]) {
      setWrongBlanks((prev) => ({ ...prev, [blankIdx]: false }));
    }
  };

  const checkBlank = (blankIdx) => {
    if (!currentTrack) return;
    const expectedVal = activeBlankAnswers[blankIdx] || '';
    const userVal = inputs[blankIdx] || '';

    if (isBlankAnswerMatch(userVal, expectedVal)) {
      const nextLocked = { ...lockedBlanks, [blankIdx]: true };
      const allNowDone = totalBlanks > 0 && Object.keys(nextLocked).filter((k) => nextLocked[k]).length === totalBlanks;
      if (sfxEnabled) playDictationSfx(allNowDone ? 'complete' : 'correct');
      setInputs((prev) => ({ ...prev, [blankIdx]: expectedVal }));
      setLockedBlanks(nextLocked);
      setWrongBlanks((prev) => ({ ...prev, [blankIdx]: false }));
      setComboCount((c) => c + 1);
      setActiveFeedback(null);

      if (sentenceFocusMode && sentenceUnits[safeSentenceIdx]) {
        const curUnit = sentenceUnits[safeSentenceIdx];
        const allCurSolved = curUnit.blankIndices.every((bi) => Boolean(nextLocked[bi]));
        if (allCurSolved && safeSentenceIdx + 1 < sentenceUnits.length) {
          const nextSIdx = safeSentenceIdx + 1;
          setFocusedSentenceIdx(nextSIdx);
          if (segments[nextSIdx]) {
            setTimeout(() => speakSegment(nextSIdx, false), 220);
          }
          const nextFirstBlank = sentenceUnits[nextSIdx]?.blankIndices?.[0];
          if (nextFirstBlank !== undefined) {
            setFocusedBlankIdx(nextFirstBlank);
            setTimeout(() => inputRefs.current[nextFirstBlank]?.focus(), 120);
          }
          return;
        }
      }

      for (let next = blankIdx + 1; next < totalBlanks; next++) {
        if (!nextLocked[next] && inputRefs.current[next]) {
          inputRefs.current[next].focus();
          setFocusedBlankIdx(next);
          break;
        }
      }
    } else if (userVal.trim().length > 0) {
      if (sfxEnabled) playDictationSfx('wrong');
      setWrongBlanks((prev) => ({ ...prev, [blankIdx]: true }));
      setComboCount(0);
      const nextCount = (wrongAttemptCounts[blankIdx] || 0) + 1;
      setWrongAttemptCounts((prev) => ({ ...prev, [blankIdx]: nextCount }));
      const charDiff = computeCharDiff(userVal, expectedVal);
      const diagnosis = diagnoseAcousticBlindSpot(userVal, expectedVal);
      setActiveFeedback({ blankIdx, attempt: nextCount, charDiff, diagnosis, expectedVal });
      if (nextCount >= 2 && expectedVal) {
        recordMisheardWord(expectedVal);
      }
    }
  };

  const handleBlankKeyDown = (blankIdx, e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      for (let step = 1; step <= totalBlanks; step++) {
        const cand = (blankIdx + step) % totalBlanks;
        if (!lockedBlanks[cand] && inputRefs.current[cand]) {
          inputRefs.current[cand].focus();
          setFocusedBlankIdx(cand);
          return;
        }
      }
      return;
    }

    const expectedVal = activeBlankAnswers[blankIdx] || '';
    const allowSpaceInside = isMultiWordAnswer(expectedVal);
    if (e.key === 'Enter' || (e.key === ' ' && !allowSpaceInside)) {
      e.preventDefault();
      checkBlank(blankIdx);
    }
  };

  const handleHintForFocusedBlank = useCallback(() => {
    if (!currentTrack || dictationMode !== 'cloze') return;
    let targetIdx = focusedBlankIdx;
    if (sentenceFocusMode && sentenceUnits[safeSentenceIdx]) {
      const openInSentence = sentenceUnits[safeSentenceIdx].blankIndices.find((bi) => !lockedBlanks[bi]);
      if (openInSentence !== undefined) targetIdx = openInSentence;
    } else if (lockedBlanks[targetIdx]) {
      const firstOpen = Array.from({ length: totalBlanks }, (_, i) => i).find((i) => !lockedBlanks[i]);
      if (firstOpen === undefined) return;
      targetIdx = firstOpen;
      setFocusedBlankIdx(firstOpen);
    }
    setHintLevels((prev) => ({ ...prev, [targetIdx]: (prev[targetIdx] || 0) + 1 }));
    if (activeBlankAnswers[targetIdx]) {
      recordMisheardWord(activeBlankAnswers[targetIdx]);
    }
    inputRefs.current[targetIdx]?.focus();
  }, [currentTrack, dictationMode, focusedBlankIdx, sentenceFocusMode, sentenceUnits, safeSentenceIdx, lockedBlanks, totalBlanks, activeBlankAnswers, recordMisheardWord]);

  const handleRevealAll = () => {
    if (!currentTrack) return;
    if (isSolutionRevealed) {
      resetTrackState();
      return;
    }
    const newInputs = {};
    const newLocked = {};
    activeBlankAnswers.forEach((ans, i) => {
      if (!lockedBlanks[i] && ans) recordMisheardWord(ans);
      newInputs[i] = ans;
      newLocked[i] = true;
    });
    setInputs(newInputs);
    setLockedBlanks(newLocked);
    setWrongBlanks({});
    setActiveFeedback(null);
    setIsSolutionRevealed(true);
  };

  const handleSaveAllMisheardFlashcards = () => {
    if (misheardWords.length === 0) return;
    try {
      const items = misheardWords.map((w) => {
        const hint = currentTrack?.vocab_hints?.[w.toLowerCase()];
        return {
          id: `dict_misheard_${w.replace(/\s+/g, '_')}`,
          word: w,
          phonetic: hint?.ipa || '',
          part_of_speech: hint?.pos || '',
          meaning_vi: hint?.meaning_vi || 'Từ hay nghe nhầm trong Dictation Studio',
          source: 'dictation_misheard_bank',
        };
      });
      queueLinkedFlashcards(items);
      addCustomSavedVocab(items);
      setSavedMisheardAll(true);
    } catch {
      // ignore
    }
  };

  const speakSingleWord = (word, speedVal = null) => {
    if (!word) return;
    playHybridSegment({
      speakText: word,
      speed: speedVal || Math.min(1.0, playbackSpeed),
      accent: effectiveAccent,
      speaker: 0,
      voices,
      preferredVoiceURI,
    });
  };

  const handleScoreFullSentence = () => {
    if (!currentTrack) return;
    const diff = computeWordDiffScore(fullSentenceInput, currentTrack.full_text);
    setFullDiffResult(diff);
    if (sfxEnabled) playDictationSfx(diff.accuracyPct >= 80 ? 'complete' : 'wrong');
    if (diff.accuracyPct >= 80) {
      const key = getTrackKey(currentTrack, currentTrackIndex);
      const updated = saveTrackProgress(effectiveSeries, effectiveTestNum, key, diff.accuracyPct);
      setProgressMap(updated);
      if (!isSeoMode) incrementDailyGoal('dictationTracks', 1);
      if (onTrackComplete) onTrackComplete(key, diff.accuracyPct, updated);
    }
  };

  const handleScoreBlindSentence = () => {
    const seg = segments[blindSegIdx];
    if (!seg) return;
    const diff = computeWordDiffScore(blindInput, seg.text);
    const nextMap = { ...blindDiffBySeg, [blindSegIdx]: diff };
    setBlindDiffBySeg(nextMap);
    if (sfxEnabled) playDictationSfx(diff.accuracyPct >= 80 ? 'correct' : 'wrong');

    if (Object.keys(nextMap).length === segments.length && currentTrack) {
      const avg = Math.round(
        Object.values(nextMap).reduce((sum, d) => sum + (d.accuracyPct || 0), 0) / segments.length
      );
      if (avg >= 75) {
        if (sfxEnabled) playDictationSfx('complete');
        const key = getTrackKey(currentTrack, currentTrackIndex);
        const updated = saveTrackProgress(effectiveSeries, effectiveTestNum, key, avg);
        setProgressMap(updated);
        if (!isSeoMode) incrementDailyGoal('dictationTracks', 1);
        if (onTrackComplete) onTrackComplete(key, avg, updated);
      }
    }
  };

  const goToTrack = useCallback(
    (nextIdx) => {
      if (nextIdx < 0 || nextIdx >= filteredTracks.length) return;
      setCurrentTrackIndex(nextIdx);
      resetTrackState();
      if (autoPlayOnSwitch) pendingAutoPlayRef.current = true;
    },
    [filteredTracks.length, resetTrackState, autoPlayOnSwitch]
  );

  useEffect(() => {
    if (!pendingAutoPlayRef.current || segments.length === 0) return undefined;
    pendingAutoPlayRef.current = false;
    const t = setTimeout(() => speakSegment(0, true), 260);
    return () => clearTimeout(t);
  }, [currentTrackIndex, segments, speakSegment]);

  const firstUnfinishedIdx = useMemo(
    () => filteredTracks.findIndex((t, idx) => !progressMap[getTrackKey(t, idx)]?.completed),
    [filteredTracks, progressMap]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const isTyping = e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA';
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        handleReplayActiveSegment();
        return;
      }
      if (e.shiftKey && e.code === 'Space') {
        e.preventDefault();
        handleSlowMoActiveSegment();
        return;
      }
      if (e.altKey && (e.key === 'h' || e.key === 'H')) {
        e.preventDefault();
        handleHintForFocusedBlank();
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft' && currentTrackIndex > 0) {
        e.preventDefault();
        goToTrack(currentTrackIndex - 1);
        return;
      }
      if (e.altKey && e.key === 'ArrowRight' && currentTrackIndex < filteredTracks.length - 1) {
        e.preventDefault();
        goToTrack(currentTrackIndex + 1);
        return;
      }
      if (e.code === 'Space' && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handlePlayFullTrack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayFullTrack, handleReplayActiveSegment, handleSlowMoActiveSegment, handleHintForFocusedBlank, currentTrackIndex, filteredTracks.length, goToTrack]);

  const handleTranscriptDoubleClick = async () => {
    if (typeof window === 'undefined') return;
    const rawSel = window.getSelection ? window.getSelection().toString() : '';
    const cleanWord = String(rawSel || '').trim().replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '').toLowerCase();
    if (!cleanWord || cleanWord.length < 2 || cleanWord.length > 32 || !/^[a-z][a-z-]*$/.test(cleanWord)) return;

    setDictLookup({ word: cleanWord, loading: true, data: null, saved: false, error: null });
    try {
      const res = await fetch(`/api/dictionary?word=${encodeURIComponent(cleanWord)}`);
      if (!res.ok) throw new Error('Lookup failed');
      const data = await res.json();
      setDictLookup({ word: cleanWord, loading: false, data, saved: false, error: null });
    } catch {
      setDictLookup({ word: cleanWord, loading: false, data: null, saved: false, error: 'Chưa tìm thấy nghĩa cho từ này.' });
    }
  };

  const handleSaveDictFlashcard = () => {
    if (!dictLookup?.word || !dictLookup?.data) return;
    try {
      const entry = {
        id: `dict_${dictLookup.word}`,
        word: dictLookup.word,
        meaning_vi: dictLookup.data.vietnamese || dictLookup.data.englishDefinition || '',
        phonetic: dictLookup.data.phonetic || '',
        part_of_speech: dictLookup.data.partOfSpeech || '',
        example_en: dictLookup.data.examples?.[0] || '',
        source: 'dictation_studio',
      };
      queueLinkedFlashcards([entry]);
      addCustomSavedVocab([entry]);
      setDictLookup((prev) => (prev ? { ...prev, saved: true } : prev));
    } catch {
      // ignore
    }
  };

  const handleTranslateTranscript = async () => {
    if (!currentTrack || isTranslating) return;
    if (translationVi) {
      setTranslationVi(null);
      return;
    }
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate-sentence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: currentTrack.full_text }),
      });
      const data = await res.json();
      setTranslationVi(data.translation || data.vietnamese || 'Không thể dịch đoạn này lúc này.');
    } catch {
      setTranslationVi('Không thể kết nối dịch vụ dịch lúc này.');
    } finally {
      setIsTranslating(false);
    }
  };

  const completedTrackCount = tracks.filter((t, i) => progressMap[getTrackKey(t, i)]?.completed).length;
  const isBlindAllScored = blindSentenceMode && segments.length > 0 && Object.keys(blindDiffBySeg).length >= segments.length;
  const showTranscriptPanel = isClozeCompleted || isSolutionRevealed || Boolean(fullDiffResult) || isBlindAllScored;

  return (
    <div className="toeic-card" style={{ padding: '1.15rem', marginBottom: '1.5rem', overflow: 'visible' }}>
      {/* 1. COMPACT HEADER */}
      <div className="toeic-flex-between" style={{ paddingBottom: '0.85rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '0.95rem', flexWrap: 'wrap', gap: '0.6rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
            <ToeicBadge variant="primary" icon="headphones">
              Studio 3.0 · {seriesLabel}
            </ToeicBadge>
            <ToeicBadge variant="muted">
              {completedTrackCount}/{tracks.length || 0} bài xong
            </ToeicBadge>
            {comboCount >= 2 && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.22rem',
                  padding: '0.18rem 0.55rem',
                  borderRadius: '999px',
                  backgroundColor: 'var(--ds-warning-bg)',
                  border: '1px solid var(--ds-warning)',
                  color: 'var(--ds-warning)',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                }}
              >
                <KitIcon name="flame" size={12} color="var(--ds-warning)" />
                <span>Combo ×{comboCount}</span>
              </span>
            )}
            {!isSeoMode && <AiContentBadge label="Kịch bản & âm thanh tạo bởi AI" compact />}
          </div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
            {currentTrack ? `Bài ${currentTrackIndex + 1}/${filteredTracks.length} — Part ${currentTrack.part}` : 'Phòng Luyện Nghe Chép Chính Tả'}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setShowLabSettings((v) => !v)}
            style={{
              minHeight: '36px',
              padding: '0.32rem 0.75rem',
              borderRadius: 'var(--ds-radius-sm)',
              border: `1px solid ${showLabSettings ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
              backgroundColor: showLabSettings ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
              color: showLabSettings ? 'var(--ds-accent)' : 'var(--ds-text)',
              fontSize: '0.76rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              cursor: 'pointer',
            }}
          >
            <KitIcon name="sliders" size={14} color={showLabSettings ? 'var(--ds-accent)' : 'var(--ds-text-secondary)'} />
            <span>Cài đặt Lab</span>
          </button>

          <button
            type="button"
            onClick={handleRevealAll}
            className="toeic-btn toeic-btn-sm toeic-btn-outline"
            style={{ minHeight: '36px', fontSize: '0.76rem' }}
          >
            {isSolutionRevealed ? 'Ẩn & Gõ Lại' : 'Hiện Đáp Án'}
          </button>
        </div>
      </div>

      {/* 2. MAIN AUDIO DOCK */}
      <div
        style={{
          padding: '0.9rem 1rem',
          borderRadius: 'var(--ds-radius-md)',
          border: '1px solid var(--ds-border)',
          backgroundColor: 'var(--ds-bg-elevated)',
          marginBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.7rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handlePlayFullTrack}
              style={{
                minHeight: '42px',
                padding: '0 1.05rem',
                borderRadius: '999px',
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-text-on-accent)',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: '0.82rem',
              }}
              title="Phát / Dừng cả bài (Phím Space)"
            >
              <KitIcon name={isPlaying ? 'pause' : 'play'} size={15} color="var(--ds-text-on-accent)" />
              <span>{isPlaying ? 'Dừng' : 'Nghe cả bài'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplayActiveSegment}
              style={{
                minHeight: '40px',
                padding: '0 0.85rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-card)',
                color: 'var(--ds-text)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
              title="Nghe lại câu đang chọn (Ctrl + Space)"
            >
              <KitIcon name="refresh" size={13} color="var(--ds-text-secondary)" />
              <span>Lặp câu {activeSegmentIdx + 1}</span>
            </button>

            <button
              type="button"
              onClick={handleSlowMoActiveSegment}
              style={{
                minHeight: '40px',
                padding: '0 0.82rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: '1px solid var(--ds-accent)',
                backgroundColor: 'var(--ds-accent-bg)',
                color: 'var(--ds-accent)',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
              title="Nghe chậm 0.75× riêng câu này (Shift + Space)"
            >
              <KitIcon name="tool-audio" size={13} color="var(--ds-accent)" />
              <span>0.75× Chậm</span>
            </button>

            {dictationMode === 'cloze' && (
              <button
                type="button"
                onClick={handleHintForFocusedBlank}
                style={{
                  minHeight: '40px',
                  padding: '0 0.8rem',
                  borderRadius: 'var(--ds-radius-sm)',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-card)',
                  color: 'var(--ds-accent)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
                title="Gợi ý thêm 1 chữ cái cho ô đang gõ (Alt + H)"
              >
                <KitIcon name="tool-spark" size={13} color="var(--ds-accent)" />
                <span>Gợi ý (Alt+H)</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <svg width="46" height="22" viewBox="0 0 46 22" aria-hidden="true">
              {[4, 12, 20, 28, 36].map((x, idx) => {
                const idleH = [6, 12, 16, 10, 8][idx];
                const h = isPlaying ? [16, 20, 12, 19, 14][idx] : idleH;
                const y = (22 - h) / 2;
                return (
                  <rect
                    key={x}
                    x={x}
                    y={y}
                    width="4"
                    height={h}
                    rx="2"
                    fill={isPlaying ? 'var(--ds-accent)' : 'var(--ds-border-strong)'}
                    style={{ transition: 'all 0.2s ease' }}
                  />
                );
              })}
            </svg>
            <span
              style={{
                padding: '0.2rem 0.5rem',
                borderRadius: '999px',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-card)',
                color: 'var(--ds-text-secondary)',
                fontSize: '0.72rem',
                fontWeight: 800,
              }}
            >
              {effectiveAccent.replace('en-', '')} · {playbackSpeed}×
            </span>
          </div>
        </div>

        {segments.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', paddingTop: '0.35rem', borderTop: '1px dashed var(--ds-border-subtle)' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Chọn câu:</span>
            {segments.map((seg) => {
              const blk = structuredBlocks[seg.index];
              const isSegSolved = blk && blk.blankIndices.length > 0 && blk.blankIndices.every((bi) => Boolean(lockedBlanks[bi]));
              const isActive = activeSegmentIdx === seg.index;
              return (
                <button
                  key={seg.index}
                  type="button"
                  onClick={() => speakSegment(seg.index, false)}
                  style={{
                    padding: '0.22rem 0.55rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    border: `1px solid ${isActive ? 'var(--ds-accent)' : isSegSolved ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                    backgroundColor: isActive ? 'var(--ds-accent-bg)' : isSegSolved ? 'var(--ds-success-bg)' : 'var(--ds-card)',
                    color: isActive ? 'var(--ds-accent)' : isSegSolved ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.22rem',
                  }}
                >
                  <KitIcon name="play" size={10} color={isActive ? 'var(--ds-accent)' : isSegSolved ? 'var(--ds-success)' : 'var(--ds-text-muted)'} />
                  <span>{seg.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {showLabSettings && (
          <div
            style={{
              padding: '0.75rem',
              borderRadius: 'var(--ds-radius-sm)',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Chế độ:</span>
                {[
                  { id: 'cloze', label: 'Điền từ khuyết' },
                  { id: 'full', label: 'Chép trọn câu' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDictationMode(m.id)}
                    style={{
                      padding: '0.24rem 0.58rem',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      border: `1px solid ${dictationMode === m.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: dictationMode === m.id ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                      color: dictationMode === m.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {dictationMode === 'cloze' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Độ khó:</span>
                  {[
                    { id: 'easy', label: 'Cơ bản' },
                    { id: 'standard', label: 'Chuẩn đề' },
                    { id: 'hard', label: 'Thử thách' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDifficulty(d.id);
                        setInputs({});
                        setLockedBlanks({});
                        setWrongBlanks({});
                        setHintLevels({});
                        setIsSolutionRevealed(false);
                        setFocusedSentenceIdx(0);
                      }}
                      style={{
                        padding: '0.24rem 0.58rem',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        border: `1px solid ${difficulty === d.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                        backgroundColor: difficulty === d.id ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                        color: difficulty === d.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Giọng:</span>
                {[
                  { code: 'en-US', label: 'US' },
                  { code: 'en-GB', label: 'UK' },
                  { code: 'en-AU', label: 'AU' },
                  { code: 'en-CA', label: 'CA' },
                ].map((ac) => (
                  <button
                    key={ac.code}
                    type="button"
                    onClick={() => {
                      setAccent(ac.code);
                      setManualAccentOverride(true);
                      setPreferredVoiceURI('');
                    }}
                    style={{
                      padding: '0.2rem 0.48rem',
                      borderRadius: '0.35rem',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      border: `1px solid ${effectiveAccent === ac.code ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: effectiveAccent === ac.code ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                      color: effectiveAccent === ac.code ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {ac.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Tốc độ:</span>
                {[0.75, 0.85, 1.0, 1.25].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    style={{
                      padding: '0.2rem 0.48rem',
                      borderRadius: '0.35rem',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      border: `1px solid ${playbackSpeed === spd ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: playbackSpeed === spd ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                      color: playbackSpeed === spd ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setLoopSegment((v) => !v)}
                style={{
                  padding: '0.25rem 0.6rem',
                  borderRadius: '6px',
                  border: `1px solid ${loopSegment ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                  backgroundColor: loopSegment ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                  color: loopSegment ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {loopSegment ? 'Tự lặp câu: BẬT' : 'Tự lặp câu'}
              </button>

              <button
                type="button"
                onClick={() => setAutoPlayOnSwitch((v) => !v)}
                style={{
                  padding: '0.25rem 0.6rem',
                  borderRadius: '6px',
                  border: `1px solid ${autoPlayOnSwitch ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                  backgroundColor: autoPlayOnSwitch ? 'var(--ds-success-bg)' : 'var(--ds-bg-elevated)',
                  color: autoPlayOnSwitch ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {autoPlayOnSwitch ? 'Tự phát khi đổi bài: BẬT' : 'Tự phát khi đổi bài'}
              </button>

              <button
                type="button"
                onClick={() => setSfxEnabled((v) => !v)}
                style={{
                  padding: '0.25rem 0.6rem',
                  borderRadius: '6px',
                  border: `1px solid ${sfxEnabled ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                  backgroundColor: sfxEnabled ? 'var(--ds-accent-bg)' : 'var(--ds-bg-elevated)',
                  color: sfxEnabled ? 'var(--ds-accent)' : 'var(--ds-text-muted)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {sfxEnabled ? 'Âm báo SFX: BẬT' : 'Âm báo SFX: TẮT'}
              </button>

              {sentenceUnits.length > 1 && dictationMode === 'cloze' && (
                <button
                  type="button"
                  onClick={() => {
                    setSentenceFocusMode((v) => !v);
                    setFocusedSentenceIdx(0);
                  }}
                  style={{
                    padding: '0.25rem 0.6rem',
                    borderRadius: '6px',
                    border: `1px solid ${sentenceFocusMode ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                    backgroundColor: sentenceFocusMode ? 'var(--ds-success-bg)' : 'var(--ds-bg-elevated)',
                    color: sentenceFocusMode ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {sentenceFocusMode ? 'Chế độ 1 câu (Focus): BẬT' : 'Chế độ 1 câu (Focus)'}
                </button>
              )}

              {rankedAccentVoices.length > 0 && (
                <select
                  aria-label="Chọn giọng đọc tự nhiên"
                  value={preferredVoiceURI}
                  onChange={(e) => {
                    const nextUri = e.target.value;
                    setPreferredVoiceURI(nextUri);
                    try {
                      if (nextUri) window.localStorage.setItem('gp_dictation_voice_v1', nextUri);
                      else window.localStorage.removeItem('gp_dictation_voice_v1');
                    } catch {
                      // ignore
                    }
                  }}
                  style={{
                    maxWidth: '185px',
                    padding: '0.24rem 0.45rem',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-text)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">
                    Auto ({rankedAccentVoices[0].score >= 80 ? 'Natural' : rankedAccentVoices[0].voice.name.split(' ').slice(0, 2).join(' ')})
                  </option>
                  {rankedAccentVoices.slice(0, 10).map(({ voice, score }) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {score >= 80 ? '[AI] ' : ''}{voice.name.replace(/^Microsoft\s+/i, '').replace(/\s*\(Natural\)/i, ' Natural')}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. PART FILTER & TRACK NAVIGATOR */}
      <div style={{ marginBottom: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {!isSeoMode ? (
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: `Tất cả (${tracks.length})` },
                { id: 1, label: `Part 1 (${tracks.filter((t) => t.part === 1).length})` },
                { id: 2, label: `Part 2 (${tracks.filter((t) => t.part === 2).length})` },
                { id: 3, label: `Part 3 (${tracks.filter((t) => t.part === 3).length})` },
                { id: 4, label: `Part 4 (${tracks.filter((t) => t.part === 4).length})` },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPart(p.id);
                    setCurrentTrackIndex(0);
                    resetTrackState();
                  }}
                  className={`toeic-target-chip ${selectedPart === p.id ? 'active' : ''}`}
                  style={{ padding: '0.28rem 0.65rem', fontSize: '0.76rem' }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {filteredTracks.map((t, idx) => {
                const isDone = Boolean(progressMap[getTrackKey(t, idx)]?.completed);
                const isActive = idx === currentTrackIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToTrack(idx)}
                    className={`toeic-target-chip ${isActive ? 'active' : ''}`}
                    style={{
                      padding: '0.28rem 0.65rem',
                      fontSize: '0.76rem',
                      borderColor: isDone && !isActive ? 'var(--ds-success)' : undefined,
                    }}
                  >
                    {isDone ? '✓ ' : ''}Bài {idx + 1}
                  </button>
                );
              })}
            </div>
          )}

          {!isSeoMode && !isLoading && !isVipLocked && filteredTracks.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
              {firstUnfinishedIdx !== -1 && firstUnfinishedIdx !== currentTrackIndex && (
                <button
                  type="button"
                  onClick={() => goToTrack(firstUnfinishedIdx)}
                  style={{
                    padding: '0.32rem 0.68rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-accent)',
                    backgroundColor: 'var(--ds-accent-bg)',
                    color: 'var(--ds-accent)',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Tiếp tục bài dở ({formatTrackLabel(filteredTracks[firstUnfinishedIdx])})
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowTrackGrid((v) => !v)}
                style={{
                  padding: '0.32rem 0.7rem',
                  borderRadius: 'var(--ds-radius-sm)',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: showTrackGrid ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                  color: showTrackGrid ? 'var(--ds-accent)' : 'var(--ds-text)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {showTrackGrid ? 'Thu gọn Track' : `Chọn Track (${currentTrackIndex + 1}/${filteredTracks.length})`}
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div style={{ padding: '1rem', color: 'var(--ds-text-muted)', fontSize: '0.85rem' }}>
            Đang tải dữ liệu bài nghe...
          </div>
        ) : isVipLocked ? (
          <div
            style={{
              padding: '1.15rem 1rem',
              backgroundColor: 'var(--ds-bg-elevated)',
              borderRadius: '0.75rem',
              border: '1px solid var(--ds-warning)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, fontSize: '0.9rem', color: 'var(--ds-warning)' }}>
                <KitIcon name="lock" size={14} color="var(--ds-warning)" />
                <span>Nội dung thuộc gói VIP Premium</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ds-text-secondary)', marginTop: '0.2rem' }}>
                {errorMsg || `Đề ${seriesLabel} Test ${String(testNum).padStart(2, '0')} yêu cầu tài khoản VIP. Học viên miễn phí mở trọn vẹn Test 01.`}
              </div>
            </div>
            {onRequireVip && (
              <button
                type="button"
                onClick={onRequireVip}
                className="toeic-btn toeic-btn-primary"
                style={{ padding: '0.45rem 1rem', fontSize: '0.8rem', fontWeight: 700 }}
              >
                <KitIcon name="sparkles" size={14} color="var(--ds-text-on-accent)" />
                <span>Mở khóa VIP</span>
              </button>
            )}
          </div>
        ) : (
          !isSeoMode && showTrackGrid && (() => {
            const doneTotal = filteredTracks.filter((t, idx) => Boolean(progressMap[getTrackKey(t, idx)]?.completed)).length;
            const todoTotal = filteredTracks.length - doneTotal;
            const visibleEntries = filteredTracks
              .map((t, idx) => ({ t, idx, isDone: Boolean(progressMap[getTrackKey(t, idx)]?.completed) }))
              .filter((e) => (trackStatusFilter === 'todo' ? !e.isDone : trackStatusFilter === 'done' ? e.isDone : true));

            return (
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: 'var(--ds-radius-md)',
                  border: '1px solid var(--ds-border)',
                  backgroundColor: 'var(--ds-bg-elevated)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: `Tất cả (${filteredTracks.length})` },
                      { id: 'todo', label: `Chưa làm (${todoTotal})` },
                      { id: 'done', label: `Đã xong (${doneTotal})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTrackStatusFilter(f.id)}
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          border: `1px solid ${trackStatusFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                          backgroundColor: trackStatusFilter === f.id ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                          color: trackStatusFilter === f.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                          cursor: 'pointer',
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: '0.4rem', maxHeight: '210px', overflowY: 'auto' }}>
                  {visibleEntries.map(({ t, idx, isDone }) => {
                    const isActive = idx === currentTrackIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          goToTrack(idx);
                          setShowTrackGrid(false);
                        }}
                        className={`toeic-target-chip ${isActive ? 'active' : ''}`}
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.35rem 0.45rem',
                          justifyContent: 'center',
                          borderColor: isDone && !isActive ? 'var(--ds-success)' : undefined,
                        }}
                      >
                        {isDone ? '✓ ' : ''}{formatTrackLabel(t)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* 4. INTERACTIVE WORKSPACE */}
      {currentTrack && !isVipLocked && (
        <div style={{ padding: '1.1rem', borderRadius: '0.9rem', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', marginBottom: '1rem' }}>
          {dictationMode === 'cloze' ? (
            <>
              {sentenceFocusMode && sentenceUnits[safeSentenceIdx] ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <ToeicBadge variant="primary">
                      {sentenceUnits[safeSentenceIdx]?.label
                        ? `${sentenceUnits[safeSentenceIdx].label} · ${safeSentenceIdx + 1}/${sentenceUnits.length}`
                        : `Câu ${safeSentenceIdx + 1} / ${sentenceUnits.length}`}
                    </ToeicBadge>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => speakSegment(safeSentenceIdx, false)}
                        style={{
                          padding: '0.26rem 0.65rem',
                          borderRadius: '999px',
                          border: '1px solid var(--ds-accent)',
                          backgroundColor: 'var(--ds-accent-bg)',
                          color: 'var(--ds-accent)',
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Nghe câu này
                      </button>
                      <button
                        type="button"
                        disabled={safeSentenceIdx === 0}
                        onClick={() => setFocusedSentenceIdx((i) => Math.max(0, i - 1))}
                        style={{
                          padding: '0.26rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-card)',
                          color: 'var(--ds-text)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          opacity: safeSentenceIdx === 0 ? 0.4 : 1,
                          cursor: safeSentenceIdx === 0 ? 'default' : 'pointer',
                        }}
                      >
                        &larr;
                      </button>
                      <button
                        type="button"
                        disabled={safeSentenceIdx >= sentenceUnits.length - 1}
                        onClick={() => setFocusedSentenceIdx((i) => Math.min(sentenceUnits.length - 1, i + 1))}
                        style={{
                          padding: '0.26rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-card)',
                          color: 'var(--ds-text)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          opacity: safeSentenceIdx >= sentenceUnits.length - 1 ? 0.4 : 1,
                          cursor: safeSentenceIdx >= sentenceUnits.length - 1 ? 'default' : 'pointer',
                        }}
                      >
                        &rarr;
                      </button>
                    </div>
                  </div>

                  <div style={{ padding: '1rem 1.1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)', fontSize: '1.08rem', lineHeight: 2.3, fontWeight: 500, color: 'var(--ds-text)' }}>
                    {sentenceUnits[safeSentenceIdx].pieces.map((piece, pIdx) => {
                      const isLastPiece = pIdx === sentenceUnits[safeSentenceIdx].pieces.length - 1;
                      const gIdx = sentenceUnits[safeSentenceIdx].blankIndices[pIdx];
                      const isLocked = gIdx !== undefined && Boolean(lockedBlanks[gIdx]);
                      const isWrong = gIdx !== undefined && Boolean(wrongBlanks[gIdx]);
                      const expectedVal = gIdx !== undefined ? (activeBlankAnswers[gIdx] || '') : '';
                      const hintLvl = gIdx !== undefined ? (hintLevels[gIdx] || 0) : 0;
                      const placeholderText = hintLvl > 0 ? getProgressiveHint(expectedVal, hintLvl) : isMultiWordAnswer(expectedVal) ? '2+ từ...' : '...';

                      return (
                        <React.Fragment key={pIdx}>
                          <span>{piece}</span>
                          {!isLastPiece && gIdx !== undefined && (
                            <input
                              ref={(el) => { inputRefs.current[gIdx] = el; }}
                              type="text"
                              disabled={isLocked}
                              value={inputs[gIdx] || ''}
                              placeholder={placeholderText}
                              autoCapitalize="none"
                              autoCorrect="off"
                              autoComplete="off"
                              spellCheck={false}
                              enterKeyHint="next"
                              onFocus={() => setFocusedBlankIdx(gIdx)}
                              onChange={(e) => handleInputChange(gIdx, e.target.value)}
                              onKeyDown={(e) => handleBlankKeyDown(gIdx, e)}
                              className={`toeic-cloze-input ${isLocked ? 'correct' : ''}`}
                              style={{
                                width: `${Math.max(84, Math.min(210, (expectedVal.length + 3) * 11))}px`,
                                margin: '0 0.3rem',
                                fontSize: '1rem',
                                borderColor: isWrong ? 'var(--ds-danger)' : undefined,
                                backgroundColor: isWrong ? 'var(--ds-danger-bg)' : undefined,
                              }}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {(structuredBlocks.length > 0 ? structuredBlocks : [{ blockIdx: 0, kind: 'monologue', label: '01', speaker: 0, pieces: clozeSegments, blankIndices: activeBlankAnswers.map((_, i) => i) }]).map((blk) => {
                    const isDialogue = blk.kind === 'dialogue';
                    const isActiveAudio = isPlaying && activeSegmentIdx === blk.blockIdx;
                    const isFocusedRow = blk.blankIndices.includes(focusedBlankIdx);
                    const isHighlighted = isActiveAudio || isFocusedRow;
                    const isRowSolved = blk.blankIndices.length > 0 && blk.blankIndices.every((bi) => Boolean(lockedBlanks[bi]));

                    const speakerTone = isDialogue
                      ? blk.speaker === 1
                        ? { accent: 'var(--ds-accent)', bg: 'var(--ds-accent-bg)' }
                        : blk.speaker === 0
                          ? { accent: 'var(--ds-success)', bg: 'var(--ds-success-bg)' }
                          : { accent: 'var(--ds-warning)', bg: 'var(--ds-warning-bg)' }
                      : { accent: 'var(--ds-accent)', bg: 'var(--ds-accent-bg)' };

                    return (
                      <div
                        key={blk.blockIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.7rem',
                          padding: '0.72rem 0.9rem',
                          borderRadius: 'var(--ds-radius-md)',
                          border: `1px solid ${isHighlighted ? speakerTone.accent : 'var(--ds-border)'}`,
                          borderLeft: `3.5px solid ${isRowSolved ? 'var(--ds-success)' : isDialogue || isHighlighted ? speakerTone.accent : 'var(--ds-border)'}`,
                          backgroundColor: isHighlighted ? 'var(--ds-card)' : 'var(--ds-bg-elevated)',
                          transition: 'border-color 0.15s ease, background-color 0.15s ease',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => speakSegment(blk.blockIdx, false)}
                          title={`Nghe riêng ${blk.label}`}
                          style={{
                            flexShrink: 0,
                            marginTop: '0.32rem',
                            minWidth: isDialogue ? '84px' : '56px',
                            padding: '0.24rem 0.55rem',
                            borderRadius: '999px',
                            border: `1px solid ${isDialogue || isHighlighted ? speakerTone.accent : 'var(--ds-border)'}`,
                            backgroundColor: isDialogue || isHighlighted ? speakerTone.bg : 'var(--ds-card)',
                            color: isDialogue || isHighlighted ? speakerTone.accent : 'var(--ds-text-secondary)',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          <KitIcon name={isActiveAudio ? 'pause' : 'play'} size={11} color={isDialogue || isHighlighted ? speakerTone.accent : 'var(--ds-text-secondary)'} />
                          <span>{blk.label}</span>
                        </button>

                        <div style={{ flex: 1, minWidth: 0, fontSize: '1.02rem', lineHeight: 2.2, fontWeight: 500, color: 'var(--ds-text)' }}>
                          {blk.pieces.map((piece, pIdx) => {
                            const isLastPiece = pIdx === blk.pieces.length - 1;
                            const gIdx = blk.blankIndices[pIdx];
                            const isLocked = gIdx !== undefined && Boolean(lockedBlanks[gIdx]);
                            const isWrong = gIdx !== undefined && Boolean(wrongBlanks[gIdx]);
                            const expectedVal = gIdx !== undefined ? (activeBlankAnswers[gIdx] || '') : '';
                            const hintLvl = gIdx !== undefined ? (hintLevels[gIdx] || 0) : 0;
                            const placeholderText = hintLvl > 0 ? getProgressiveHint(expectedVal, hintLvl) : isMultiWordAnswer(expectedVal) ? '2+ từ...' : '...';
                            const nextStartsWithPunct = !isLastPiece && /^[.,?!;:]/.test(blk.pieces[pIdx + 1] || '');

                            return (
                              <React.Fragment key={pIdx}>
                                <span>{piece}</span>
                                {!isLastPiece && gIdx !== undefined && (
                                  <input
                                    ref={(el) => { inputRefs.current[gIdx] = el; }}
                                    type="text"
                                    disabled={isLocked}
                                    value={inputs[gIdx] || ''}
                                    placeholder={placeholderText}
                                    autoCapitalize="none"
                                    autoCorrect="off"
                                    autoComplete="off"
                                    spellCheck={false}
                                    enterKeyHint="next"
                                    onFocus={() => {
                                      setFocusedBlankIdx(gIdx);
                                      setActiveSegmentIdx(blk.blockIdx);
                                    }}
                                    onChange={(e) => handleInputChange(gIdx, e.target.value)}
                                    onKeyDown={(e) => handleBlankKeyDown(gIdx, e)}
                                    className={`toeic-cloze-input ${isLocked ? 'correct' : ''}`}
                                    style={{
                                      width: `${Math.max(84, Math.min(205, (expectedVal.length + 3) * 10.5))}px`,
                                      marginLeft: '0.28rem',
                                      marginRight: nextStartsWithPunct ? '0.08rem' : '0.28rem',
                                      fontSize: '1rem',
                                      borderColor: isWrong ? 'var(--ds-danger)' : undefined,
                                      backgroundColor: isWrong ? 'var(--ds-danger-bg)' : undefined,
                                    }}
                                  />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>

                        {isRowSolved && (
                          <span title="Đã điền đúng tất cả ô trong câu này" style={{ flexShrink: 0, marginTop: '0.4rem' }}>
                            <KitIcon name="check-circle" size={16} color="var(--ds-success)" />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeFeedback && wrongBlanks[activeFeedback.blankIdx] && (
                <div
                  style={{
                    marginTop: '0.75rem',
                    padding: '0.72rem 0.9rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-danger)',
                    backgroundColor: 'var(--ds-danger-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ds-danger)' }}>
                      {activeFeedback.diagnosis?.label || 'Chưa khớp'} · Độ dài {activeFeedback.expectedVal.length} ký tự (chữ đầu: &ldquo;{activeFeedback.expectedVal.slice(0, 1)}&rdquo;)
                    </span>
                    <button
                      type="button"
                      onClick={handleSlowMoActiveSegment}
                      style={{
                        padding: '0.18rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid var(--ds-danger)',
                        backgroundColor: 'var(--ds-card)',
                        color: 'var(--ds-danger)',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Nghe chậm 0.75×
                    </button>
                  </div>

                  {activeFeedback.attempt >= 2 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', flexWrap: 'wrap', fontFamily: 'monospace', fontSize: '0.92rem', fontWeight: 800 }}>
                      <span style={{ fontFamily: 'inherit', fontSize: '0.74rem', color: 'var(--ds-text-secondary)', marginRight: '0.25rem' }}>Soi ký tự:</span>
                      {activeFeedback.charDiff.map((cd, ci) => (
                        <span
                          key={ci}
                          style={{
                            padding: '0 0.16rem',
                            borderRadius: '3px',
                            color: cd.status === 'match' ? 'var(--ds-success)' : cd.status === 'missing' ? 'var(--ds-warning)' : 'var(--ds-danger)',
                            textDecoration: cd.status === 'wrong' || cd.status === 'extra' ? 'underline' : 'none',
                            backgroundColor: 'var(--ds-card)',
                          }}
                        >
                          {cd.char}
                        </span>
                      ))}
                    </div>
                  )}

                  {activeFeedback.diagnosis?.tip && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--ds-text-secondary)' }}>
                      <strong>Mẹo tai nghe:</strong> {activeFeedback.diagnosis.tip}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setBlindSentenceMode(false)}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      border: `1px solid ${!blindSentenceMode ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: !blindSentenceMode ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                      color: !blindSentenceMode ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    Chép cả bài
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBlindSentenceMode(true);
                      setBlindSegIdx(0);
                      setBlindInput('');
                    }}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      border: `1px solid ${blindSentenceMode ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                      backgroundColor: blindSentenceMode ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                      color: blindSentenceMode ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    Nghe mù từng câu
                  </button>
                </div>
              </div>

              {blindSentenceMode && segments.length > 0 ? (
                (() => {
                  const safeBlindIdx = Math.min(blindSegIdx, Math.max(0, segments.length - 1));
                  const activeBlindDiff = blindDiffBySeg[safeBlindIdx] || null;
                  const canGoNextBlind = safeBlindIdx + 1 < segments.length;

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.9rem', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <ToeicBadge variant="primary">Câu {safeBlindIdx + 1} / {segments.length}</ToeicBadge>
                        <button
                          type="button"
                          onClick={() => speakSegment(safeBlindIdx, false)}
                          style={{
                            padding: '0.28rem 0.72rem',
                            borderRadius: '999px',
                            border: '1px solid var(--ds-accent)',
                            backgroundColor: 'var(--ds-accent-bg)',
                            color: 'var(--ds-accent)',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Nghe câu {safeBlindIdx + 1}
                        </button>
                      </div>
                      <textarea
                        value={blindInput}
                        onChange={(e) => setBlindInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleScoreBlindSentence();
                          }
                        }}
                        placeholder={`Gõ trọn câu ${safeBlindIdx + 1} rồi nhấn Enter...`}
                        rows={2}
                        style={{ width: '100%', padding: '0.8rem', borderRadius: '0.65rem', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', color: 'var(--ds-text)', fontSize: '1rem', fontFamily: 'inherit', boxSizing: 'border-box' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button type="button" onClick={handleScoreBlindSentence} className="toeic-btn toeic-btn-primary" style={{ fontSize: '0.78rem', padding: '0.42rem 0.95rem', fontWeight: 800 }}>
                          Chấm Câu Này
                        </button>
                        {activeBlindDiff && canGoNextBlind && (
                          <button
                            type="button"
                            onClick={() => {
                              setBlindSegIdx(safeBlindIdx + 1);
                              setBlindInput('');
                              speakSegment(safeBlindIdx + 1, false);
                            }}
                            className="toeic-btn toeic-btn-secondary"
                            style={{ fontSize: '0.78rem', padding: '0.42rem 0.95rem', fontWeight: 800 }}
                          >
                            Câu tiếp theo &rarr;
                          </button>
                        )}
                      </div>
                      {activeBlindDiff && (
                        <div style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', fontSize: '0.86rem' }}>
                          <strong>Độ chính xác: {activeBlindDiff.accuracyPct}%</strong> ({activeBlindDiff.matchedCount}/{activeBlindDiff.totalWords} từ)
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <>
                  <textarea
                    value={fullSentenceInput}
                    onChange={(e) => setFullSentenceInput(e.target.value)}
                    placeholder="Nghe audio và gõ trọn vẹn đoạn tiếng Anh vào đây..."
                    rows={4}
                    style={{ width: '100%', padding: '0.9rem', borderRadius: '0.75rem', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)', color: 'var(--ds-text)', fontSize: '1rem', fontFamily: 'inherit', lineHeight: 1.6, boxSizing: 'border-box' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => { setFullSentenceInput(''); setFullDiffResult(null); }}
                      className="toeic-btn toeic-btn-secondary"
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}
                    >
                      Xóa gõ lại
                    </button>
                    <button
                      type="button"
                      onClick={handleScoreFullSentence}
                      className="toeic-btn toeic-btn-primary"
                      style={{ fontSize: '0.8rem', padding: '0.45rem 1rem', fontWeight: 800 }}
                    >
                      Chấm Điểm Từng Từ
                    </button>
                  </div>
                  {fullDiffResult && (
                    <div style={{ padding: '0.85rem', borderRadius: 'var(--ds-radius-md)', border: `1.5px solid ${fullDiffResult.accuracyPct >= 80 ? 'var(--ds-success)' : 'var(--ds-warning)'}`, backgroundColor: 'var(--ds-card)', fontSize: '0.9rem' }}>
                      <strong>Độ chính xác: {fullDiffResult.accuracyPct}%</strong> ({fullDiffResult.matchedCount}/{fullDiffResult.totalWords} từ đúng)
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {showTranscriptPanel && (
            <DictationPostTrackCard
              currentTrack={currentTrack}
              trackLabel={formatTrackLabel(currentTrack)}
              segments={segments}
              accuracyPct={fullDiffResult ? fullDiffResult.accuracyPct : estAcc}
              hintsUsed={hintsUsedCount}
              misheardWords={misheardWords}
              savedMisheardAll={savedMisheardAll}
              onSaveAllMisheard={handleSaveAllMisheardFlashcards}
              onSpeakSingleWord={speakSingleWord}
              onSpeakSegment={(idx, seq) => speakSegment(idx, seq)}
              connectedSpeechTraps={connectedSpeechTraps}
              dictLookup={dictLookup}
              onCloseDictLookup={() => setDictLookup(null)}
              onSaveDictFlashcard={handleSaveDictFlashcard}
              onTranscriptDoubleClick={handleTranscriptDoubleClick}
              translationVi={translationVi}
              isTranslating={isTranslating}
              onTranslateTranscript={handleTranslateTranscript}
              isShadowing={isShadowing}
              shadowingSegIdx={shadowingSegIdx}
              shadowingPhase={shadowingPhase}
              onToggleShadowing={handleToggleShadowing}
            />
          )}
        </div>
      )}

      {/* 5. BOTTOM NAVIGATION */}
      <div className="toeic-flex-between" style={{ paddingTop: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button
          type="button"
          disabled={currentTrackIndex === 0}
          onClick={() => goToTrack(currentTrackIndex - 1)}
          className="toeic-btn toeic-btn-secondary"
          style={{ opacity: currentTrackIndex === 0 ? 0.4 : 1, cursor: currentTrackIndex === 0 ? 'default' : 'pointer', fontSize: '0.8rem' }}
        >
          &larr; Bài trước
        </button>

        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
          {dictationMode === 'cloze'
            ? `Tiến độ: ${correctCount}/${totalBlanks} ô đúng`
            : `Bài ${currentTrackIndex + 1} / ${filteredTracks.length}`}
        </span>

        {currentTrackIndex < filteredTracks.length - 1 && (
          <button
            type="button"
            onClick={() => goToTrack(currentTrackIndex + 1)}
            className="toeic-btn toeic-btn-primary"
            style={{ fontSize: '0.8rem', fontWeight: 800 }}
          >
            Bài tiếp theo &rarr;
          </button>
        )}
      </div>

      {/* 6. STICKY MOBILE MINI BAR */}
      {currentTrack && !isVipLocked && (
        <div
          className="ge-dictation-mini-bar"
          role="region"
          aria-label="Điều khiển nghe nhanh trên điện thoại"
          style={isSeoMode ? { bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' } : undefined}
        >
          <button
            type="button"
            onClick={handlePlayFullTrack}
            style={{
              minWidth: '44px',
              minHeight: '44px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: 'var(--ds-accent)',
              color: 'var(--ds-text-on-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.3rem',
              padding: '0 0.85rem',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <KitIcon name={isPlaying ? 'pause' : 'play'} size={15} color="var(--ds-text-on-accent)" />
            <span>{isPlaying ? 'Dừng' : 'Nghe'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplayActiveSegment}
            style={{
              minHeight: '42px',
              padding: '0 0.65rem',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-text)',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: 'pointer',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <KitIcon name="refresh" size={13} color="var(--ds-text-secondary)" />
            <span>Câu {activeSegmentIdx + 1}</span>
          </button>

          <button
            type="button"
            onClick={handleSlowMoActiveSegment}
            style={{
              minHeight: '42px',
              padding: '0 0.58rem',
              borderRadius: '8px',
              border: '1px solid var(--ds-accent)',
              backgroundColor: 'var(--ds-accent-bg)',
              color: 'var(--ds-accent)',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            0.75×
          </button>

          <button
            type="button"
            onClick={dictationMode === 'cloze' ? handleHintForFocusedBlank : handleScoreFullSentence}
            style={{
              minHeight: '42px',
              padding: '0 0.68rem',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-card)',
              color: 'var(--ds-accent)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginLeft: 'auto',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <KitIcon name="tool-spark" size={13} color="var(--ds-accent)" />
            <span>{dictationMode === 'cloze' ? 'Gợi ý' : 'Chấm'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
