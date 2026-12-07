import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import KitIcon from '../ui-2026/KitIcon';
import AiContentBadge from '../ui-2026/AiContentBadge';
import { ToeicBadge } from './ui';
import { getSeriesMeta } from '../../lib/toeic/series-slugs';
import { queueLinkedFlashcards } from '../../lib/toeic/flashcard-client-store';
import { addCustomSavedVocab, incrementDailyGoal } from '../../lib/toeic/daily-goal-store';
import {
  isMultiWordAnswer,
  isBlankAnswerMatch,
  getProgressiveHint,
  computeWordDiffScore,
  splitTrackIntoSegments,
  pickPreferredVoice,
  getRankedVoicesForAccent,
  normalizeTextForNaturalSpeech,
  getInterSegmentPauseMs,
  loadDictationProgress,
  saveTrackProgress,
  buildAdaptiveCloze,
  buildSentenceClozeUnits,
  buildStructuredClozeBlocks,
  detectConnectedSpeechTraps,
  playDictationSfx,
} from '../../lib/toeic/dictation-engine';

/**
 * DictationStudio 2.0 (Phase 23: M23.1 – M23.5)
 * - Fixed multi-word Cloze answers (Space allowed for 2+ word phrases; Enter submits)
 * - Per-blank wrong feedback + Progressive Letter Hint (Alt+H)
 * - Real LCS Word-Level Diff Scorer for Full-Sentence Dictation mode
 * - Audio Pro Lab: Full track + Sentence-by-Sentence replay (Ctrl+Space) + Auto-Loop + US/UK/AU accents + Speed
 * - Transcript Deep Study: Double-click word dictionary + Save Flashcard + On-demand Vietnamese translation
 * - Persistent localStorage Track Progress + Zero-Horizontal-Scroll Track Grid Navigator
 * Strict Design Token Discipline: var(--ds-*).
 */
const SAMPLE_FALLBACK_TRACKS = [
  {
    part: 1,
    track: 1,
    question_range: '1',
    cloze_text: '[Part 1: Q01] (A) The woman is _____ a _____ of food. (B) The woman is _____ a _____ . (C) The woman is _____ up her _____ . (D) The woman is _____ her _____ .',
    full_text: '(A) The woman is carrying a tray of food. (B) The woman is throwing away a plastic item. (C) The woman is zipping up her jacket. (D) The woman is checking her phone.',
    blank_answers: ['carrying', 'tray', 'throwing away', 'plastic item', 'zipping', 'jacket', 'checking', 'phone'],
    blank_count: 8,
    audio_duration_sec: 18,
  },
  {
    part: 1,
    track: 2,
    question_range: '2',
    cloze_text: '[Part 1: Q02] (A) Some men are _____ on a _____ . (B) Some people are _____ onto a _____ . (C) A vehicle is _____ into a _____ . (D) Some pedestrians are _____ a _____ .',
    full_text: '(A) Some men are working on a roof. (B) Some people are boarding onto a bus. (C) A vehicle is turning into a driveway. (D) Some pedestrians are crossing a street.',
    blank_answers: ['working', 'roof', 'boarding', 'bus', 'turning', 'driveway', 'crossing', 'street'],
    blank_count: 8,
    audio_duration_sec: 20,
  },
  {
    part: 2,
    track: 7,
    question_range: '7',
    cloze_text: "[Part 2: Q07] Where should I _____ the extra _____ ? (A) In the _____ cabinet. (B) No, I haven't seen it. (C) By the end of _____ .",
    full_text: "Where should I store the extra supplies? (A) In the storage cabinet. (B) No, I haven't seen it. (C) By the end of tomorrow.",
    blank_answers: ['store', 'supplies', 'storage', 'tomorrow'],
    blank_count: 4,
    audio_duration_sec: 14,
  },
  {
    part: 3,
    track: 32,
    question_range: '32-34',
    cloze_text: '[Part 3: Q32] Good morning, Ms. Robinson. Have you _____ the new _____ for the marketing campaign? Yes, but we need to _____ the final _____ before Friday.',
    full_text: 'Good morning, Ms. Robinson. Have you reviewed the new budget for the marketing campaign? Yes, but we need to submit the final draft before Friday.',
    blank_answers: ['reviewed', 'budget', 'submit', 'draft'],
    blank_count: 4,
    audio_duration_sec: 22,
  },
  {
    part: 4,
    track: 71,
    question_range: '71-73',
    cloze_text: '[Part 4: Q71] Attention all passengers, the _____ to Chicago has been _____ due to severe _____ conditions.',
    full_text: 'Attention all passengers, the flight to Chicago has been delayed due to severe weather conditions.',
    blank_answers: ['flight', 'delayed', 'weather'],
    blank_count: 3,
    audio_duration_sec: 16,
  },
];

export const formatTrackLabel = (t) => {
  if (!t) return '';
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
  return `T${t.track} (${q})`;
};

function getTrackKey(t, fallbackIdx = 0) {
  if (!t) return `idx_${fallbackIdx}`;
  return `p${t.part || 0}_t${t.track || fallbackIdx}_${t.question_range || fallbackIdx}`;
}

export default function DictationStudio({
  series = 'bo-de-2026-02',
  testNum = 1,
  authToken = null,
  userRole = 'FREE',
  onRequireVip = null,
}) {
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVipLocked, setIsVipLocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [selectedPart, setSelectedPart] = useState('ALL'); // 'ALL' | 1 | 2 | 3 | 4
  const [dictationMode, setDictationMode] = useState('cloze'); // 'cloze' | 'full'

  // Cloze state
  const [inputs, setInputs] = useState({});
  const [lockedBlanks, setLockedBlanks] = useState({});
  const [wrongBlanks, setWrongBlanks] = useState({});
  const [wrongAttemptCounts, setWrongAttemptCounts] = useState({});
  const [hintLevels, setHintLevels] = useState({});
  const [focusedBlankIdx, setFocusedBlankIdx] = useState(0);
  const [isSolutionRevealed, setIsSolutionRevealed] = useState(false);

  // Phase 23B: Difficulty (easy | standard | hard), Sentence Focus Mode, Listening Mistake Bank
  const [difficulty, setDifficulty] = useState('standard'); // 'easy' | 'standard' | 'hard'
  const [sentenceFocusMode, setSentenceFocusMode] = useState(false);
  const [focusedSentenceIdx, setFocusedSentenceIdx] = useState(0);
  const [misheardWords, setMisheardWords] = useState([]); // string[] unique session words
  const [savedMisheardAll, setSavedMisheardAll] = useState(false);

  // Full Sentence Diff + Blind Sentence-by-Sentence state (Phase 23D #3)
  const [fullSentenceInput, setFullSentenceInput] = useState('');
  const [fullDiffResult, setFullDiffResult] = useState(null);
  const [blindSentenceMode, setBlindSentenceMode] = useState(false);
  const [blindSegIdx, setBlindSegIdx] = useState(0);
  const [blindInput, setBlindInput] = useState('');
  const [blindDiffBySeg, setBlindDiffBySeg] = useState({}); // { [segIdx]: diffResult }

  // Audio Lab Pro state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [accent, setAccent] = useState('en-US'); // 'en-US' | 'en-GB' | 'en-AU'
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);
  const [loopSegment, setLoopSegment] = useState(false);
  const [autoPlayOnSwitch, setAutoPlayOnSwitch] = useState(false); // Phase 23C (#2): Hands-free Auto-Play
  const [sfxEnabled, setSfxEnabled] = useState(true); // Phase 23D (#2): Sound FX toggle
  const [voices, setVoices] = useState([]);
  const [preferredVoiceURI, setPreferredVoiceURI] = useState('');
  const loopRef = useRef(false);
  const stopFlagRef = useRef(false);
  const pendingAutoPlayRef = useRef(false);

  // Progress & Track Grid Drawer
  const [progressMap, setProgressMap] = useState({});
  const [showTrackGrid, setShowTrackGrid] = useState(false);
  const [trackStatusFilter, setTrackStatusFilter] = useState('all'); // 'all' | 'todo' | 'done'

  // Deep Study: Dictionary + Translation
  const [dictLookup, setDictLookup] = useState(null);
  const [translationVi, setTranslationVi] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const inputRefs = useRef([]);
  const seriesLabel = getSeriesMeta(series).label;

  useEffect(() => {
    loopRef.current = loopSegment;
  }, [loopSegment]);

  // Load available browser SpeechSynthesis voices + restore user's preferred voice
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    try {
      const savedVoice = window.localStorage.getItem('gp_dictation_voice_v1');
      if (savedVoice) setPreferredVoiceURI(savedVoice);
    } catch {
      // ignore storage errors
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

  const rankedAccentVoices = useMemo(
    () => getRankedVoicesForAccent(voices, accent),
    [voices, accent]
  );

  // Load saved local progress for current series + test
  useEffect(() => {
    setProgressMap(loadDictationProgress(series, testNum));
  }, [series, testNum]);

  const stopAudio = useCallback(() => {
    stopFlagRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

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

  // Fetch tracks for selected series & test
  useEffect(() => {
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
  }, [series, testNum, authToken, userRole, seriesLabel, resetTrackState, stopAudio]);

  const filteredTracks = useMemo(
    () => (selectedPart === 'ALL' ? tracks : tracks.filter((t) => t.part === selectedPart)),
    [tracks, selectedPart]
  );

  const currentTrack = filteredTracks[currentTrackIndex] || tracks[0] || null;
  const segments = useMemo(() => splitTrackIntoSegments(currentTrack || {}), [currentTrack]);
  const connectedSpeechTraps = useMemo(
    () => detectConnectedSpeechTraps(currentTrack?.full_text || ''),
    [currentTrack]
  );

  // Speak a single segment (optionally auto-looping or advancing sequentially)
  const speakSegment = useCallback(
    (segIdx, sequential = false) => {
      if (!segments || segments.length === 0) return;
      const safeIdx = Math.min(Math.max(0, segIdx), segments.length - 1);
      const seg = segments[safeIdx];
      if (!seg) return;

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsPlaying((prev) => !prev);
        return;
      }

      window.speechSynthesis.cancel();
      stopFlagRef.current = false;
      setActiveSegmentIdx(safeIdx);
      setIsPlaying(true);

      const utt = new SpeechSynthesisUtterance(normalizeTextForNaturalSpeech(seg.speakText));
      utt.rate = playbackSpeed;

      const chosenVoice = pickPreferredVoice(voices, accent, seg.speaker, preferredVoiceURI);
      if (chosenVoice) {
        utt.voice = chosenVoice;
        utt.lang = chosenVoice.lang || accent;
      } else {
        utt.lang = accent;
      }

      // Keep natural pitch (1.0) whenever this speaker has a distinct voice from peer speakers;
      // apply subtle pitch separation only when a minimal device shares the exact same voice.
      const peerSpeakerIdx = seg.speaker === 2 ? 0 : seg.speaker === 3 ? 1 : seg.speaker === 1 ? 0 : 1;
      const peerVoice = pickPreferredVoice(voices, accent, peerSpeakerIdx, preferredVoiceURI);
      const sharesVoiceWithPeer = Boolean(chosenVoice && peerVoice && chosenVoice.voiceURI === peerVoice.voiceURI);

      if (!sharesVoiceWithPeer) {
        utt.pitch = 1.0;
      } else if (seg.speaker === 2) {
        utt.pitch = 1.08;
      } else if (seg.speaker === 3) {
        utt.pitch = 0.93;
      } else {
        utt.pitch = seg.speaker === 1 ? 1.06 : 0.94;
      }

      utt.onend = () => {
        if (stopFlagRef.current) return;
        if (!sequential && loopRef.current) {
          setTimeout(() => {
            if (!stopFlagRef.current) speakSegment(safeIdx, false);
          }, 650);
          return;
        }
        if (sequential && safeIdx + 1 < segments.length) {
          const pauseMs = getInterSegmentPauseMs(currentTrack?.part, seg, segments[safeIdx + 1]);
          setTimeout(() => {
            if (!stopFlagRef.current) speakSegment(safeIdx + 1, true);
          }, pauseMs);
          return;
        }
        setIsPlaying(false);
      };

      utt.onerror = () => {
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utt);
    },
    [segments, accent, playbackSpeed, voices, preferredVoiceURI, currentTrack?.part]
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

  // Adaptive Cloze (easy | standard | hard) & Sentence Focus units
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

  // Save track completion when Cloze hits 100%
  useEffect(() => {
    if (!isClozeCompleted || !currentTrack) return;
    const key = getTrackKey(currentTrack, currentTrackIndex);
    const hintsUsed = Object.keys(hintLevels).length;
    const estAcc = Math.max(70, 100 - hintsUsed * 5);
    const updated = saveTrackProgress(series, testNum, key, estAcc);
    setProgressMap(updated);
    incrementDailyGoal('dictationTracks', 1);
  }, [isClozeCompleted, currentTrack, currentTrackIndex, series, testNum, hintLevels]);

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

      // In Sentence Focus Mode: if all blanks in current sentence are now solved, auto-advance & speak next sentence!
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

      // Auto-focus next unlocked blank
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
      const nextCount = (wrongAttemptCounts[blankIdx] || 0) + 1;
      setWrongAttemptCounts((prev) => ({ ...prev, [blankIdx]: nextCount }));
      if (nextCount >= 2 && expectedVal) {
        recordMisheardWord(expectedVal);
      }
    }
  };

  const handleBlankKeyDown = (blankIdx, e) => {
    // Phase 23D (#2): Tab skips cleanly to next unlocked blank without getting stuck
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
      if (sentenceFocusMode && safeSentenceIdx + 1 < sentenceUnits.length) {
        const nextSIdx = safeSentenceIdx + 1;
        setFocusedSentenceIdx(nextSIdx);
        const nextFirst = sentenceUnits[nextSIdx]?.blankIndices?.[0];
        if (nextFirst !== undefined) {
          setFocusedBlankIdx(nextFirst);
          setTimeout(() => inputRefs.current[nextFirst]?.focus(), 80);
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
    if (inputRefs.current[targetIdx]) {
      inputRefs.current[targetIdx].focus();
    }
  }, [currentTrack, dictationMode, focusedBlankIdx, sentenceFocusMode, sentenceUnits, safeSentenceIdx, lockedBlanks, totalBlanks, activeBlankAnswers, recordMisheardWord]);

  const handleRevealAll = () => {
    if (!currentTrack) return;
    if (isSolutionRevealed) {
      setInputs({});
      setLockedBlanks({});
      setWrongBlanks({});
      setHintLevels({});
      setIsSolutionRevealed(false);
      setFullDiffResult(null);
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
    setIsSolutionRevealed(true);
  };

  const handleSaveAllMisheardFlashcards = () => {
    if (misheardWords.length === 0) return;
    try {
      const items = misheardWords.map((w) => ({
        id: `dict_misheard_${w.replace(/\s+/g, '_')}`,
        word: w,
        meaning_vi: 'Từ hay nghe nhầm trong Dictation Studio',
        source: 'dictation_misheard_bank',
      }));
      queueLinkedFlashcards(items);
      addCustomSavedVocab(items);
      setSavedMisheardAll(true);
    } catch {
      // ignore storage errors
    }
  };

  const speakSingleWord = (word) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !word) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = accent;
    u.rate = Math.min(1.0, playbackSpeed);
    const v = pickPreferredVoice(voices, accent, 0, preferredVoiceURI);
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  };

  const handleScoreFullSentence = () => {
    if (!currentTrack) return;
    const diff = computeWordDiffScore(fullSentenceInput, currentTrack.full_text);
    setFullDiffResult(diff);
    if (sfxEnabled) playDictationSfx(diff.accuracyPct >= 80 ? 'complete' : 'wrong');
    if (diff.accuracyPct >= 80) {
      const key = getTrackKey(currentTrack, currentTrackIndex);
      const updated = saveTrackProgress(series, testNum, key, diff.accuracyPct);
      setProgressMap(updated);
      incrementDailyGoal('dictationTracks', 1);
    }
  };

  // Phase 23D (#3): Score a single sentence in Blind Sentence-by-Sentence mode
  const handleScoreBlindSentence = () => {
    const seg = segments[blindSegIdx];
    if (!seg) return;
    const diff = computeWordDiffScore(blindInput, seg.text);
    const nextMap = { ...blindDiffBySeg, [blindSegIdx]: diff };
    setBlindDiffBySeg(nextMap);
    if (sfxEnabled) playDictationSfx(diff.accuracyPct >= 80 ? 'correct' : 'wrong');

    // If all segments scored with avg >= 80%, mark track completed!
    if (Object.keys(nextMap).length === segments.length && currentTrack) {
      const avg = Math.round(
        Object.values(nextMap).reduce((sum, d) => sum + (d.accuracyPct || 0), 0) / segments.length
      );
      if (avg >= 75) {
        if (sfxEnabled) playDictationSfx('complete');
        const key = getTrackKey(currentTrack, currentTrackIndex);
        const updated = saveTrackProgress(series, testNum, key, avg);
        setProgressMap(updated);
        incrementDailyGoal('dictationTracks', 1);
      }
    }
  };

  const goToTrack = useCallback(
    (nextIdx) => {
      if (nextIdx < 0 || nextIdx >= filteredTracks.length) return;
      setCurrentTrackIndex(nextIdx);
      resetTrackState();
      if (autoPlayOnSwitch) {
        pendingAutoPlayRef.current = true;
      }
    },
    [filteredTracks.length, resetTrackState, autoPlayOnSwitch]
  );

  // Trigger hands-free Auto-Play right after switching track
  useEffect(() => {
    if (!pendingAutoPlayRef.current || segments.length === 0) return undefined;
    pendingAutoPlayRef.current = false;
    const t = setTimeout(() => {
      speakSegment(0, true);
    }, 260);
    return () => clearTimeout(t);
  }, [currentTrackIndex, segments, speakSegment]);

  // Jump directly to first uncompleted track in filteredTracks (Phase 23C #3)
  const firstUnfinishedIdx = useMemo(
    () => filteredTracks.findIndex((t, idx) => !progressMap[getTrackKey(t, idx)]?.completed),
    [filteredTracks, progressMap]
  );

  // Global keyboard shortcuts: Space (Play/Pause), Ctrl+Space (Replay segment), Alt+H (Hint), Alt+ArrowLeft/Right (Prev/Next track)
  useEffect(() => {
    const onKeyDown = (e) => {
      const isTyping = e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA';
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        handleReplayActiveSegment();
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
  }, [handlePlayFullTrack, handleReplayActiveSegment, handleHintForFocusedBlank, currentTrackIndex, filteredTracks.length, goToTrack]);

  // Double-click word lookup inside revealed/completed transcript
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
      // ignore storage errors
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

  // Overall progress metrics for current test
  const completedKeys = Object.keys(progressMap).filter((k) => progressMap[k]?.completed);
  const completedTrackCount = tracks.filter((t, i) => progressMap[getTrackKey(t, i)]?.completed).length;
  const avgAccuracy =
    completedKeys.length > 0
      ? Math.round(completedKeys.reduce((acc, k) => acc + (progressMap[k]?.bestAccuracy || 100), 0) / completedKeys.length)
      : 0;

  const isBlindAllScored = blindSentenceMode && segments.length > 0 && Object.keys(blindDiffBySeg).length >= segments.length;
  const showTranscriptPanel = isClozeCompleted || isSolutionRevealed || Boolean(fullDiffResult) || isBlindAllScored;

  return (
    <div className="toeic-card" style={{ padding: '1.2rem', marginBottom: '1.5rem', overflow: 'visible' }}>
      {/* 1. HEADER & OVERALL PROGRESS */}
      <div className="toeic-flex-between" style={{ paddingBottom: '0.9rem', borderBottom: '1px solid var(--ds-border)', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.65rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
            <ToeicBadge variant="primary" icon="headphones">
              Dictation Studio 2.0 • {seriesLabel}
            </ToeicBadge>
            <ToeicBadge variant="muted">
              Test {String(testNum).padStart(2, '0')} • {completedTrackCount}/{tracks.length || 54} hoàn thành
              {avgAccuracy > 0 ? ` • TB ${avgAccuracy}%` : ''}
            </ToeicBadge>
            <AiContentBadge label="Kịch bản & âm thanh tạo bởi AI" compact />
          </div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--ds-text)' }}>
            Luyện Nghe Chép Chính Tả Chuẩn Phòng Lab
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {/* Mode Switcher */}
          <div style={{ display: 'flex', padding: '0.2rem', backgroundColor: 'var(--ds-bg-elevated)', borderRadius: '0.5rem', border: '1px solid var(--ds-border)' }}>
            <button
              type="button"
              onClick={() => setDictationMode('cloze')}
              style={{
                minHeight: '34px',
                padding: '0.3rem 0.7rem',
                borderRadius: '0.35rem',
                fontSize: '0.76rem',
                fontWeight: 700,
                border: 'none',
                backgroundColor: dictationMode === 'cloze' ? 'var(--ds-card)' : 'transparent',
                color: dictationMode === 'cloze' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                cursor: 'pointer',
              }}
            >
              Điền Từ Khuyết
            </button>
            <button
              type="button"
              onClick={() => setDictationMode('full')}
              style={{
                minHeight: '34px',
                padding: '0.3rem 0.7rem',
                borderRadius: '0.35rem',
                fontSize: '0.76rem',
                fontWeight: 700,
                border: 'none',
                backgroundColor: dictationMode === 'full' ? 'var(--ds-card)' : 'transparent',
                color: dictationMode === 'full' ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                cursor: 'pointer',
              }}
            >
              Chép Trọn Câu
            </button>
          </div>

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

      {/* 2. AUDIO PRO LAB: PLAY FULL + REPLAY SEGMENT + LOOP + US/UK/AU + SPEED */}
      <div
        style={{
          padding: '0.9rem 1rem',
          borderRadius: 'var(--ds-radius-md)',
          border: '1px solid var(--ds-border)',
          backgroundColor: 'var(--ds-bg-elevated)',
          marginBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handlePlayFullTrack}
              style={{
                minHeight: '40px',
                padding: '0 1rem',
                borderRadius: '999px',
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-text-on-accent)',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: '0.8rem',
              }}
              title="Phát / Dừng cả bài (Phím Space)"
            >
              <KitIcon name={isPlaying ? 'pause' : 'play'} size={15} style={{ color: 'var(--ds-text-on-accent)' }} />
              <span>{isPlaying ? 'Dừng' : 'Nghe cả bài'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplayActiveSegment}
              style={{
                minHeight: '38px',
                padding: '0 0.8rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-card)',
                color: 'var(--ds-text)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              title="Nghe lại riêng câu đang chọn (Ctrl + Space)"
            >
              ↺ Lặp câu {activeSegmentIdx + 1}
            </button>

            <button
              type="button"
              onClick={() => setLoopSegment((v) => !v)}
              style={{
                minHeight: '38px',
                padding: '0 0.72rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: `1px solid ${loopSegment ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                backgroundColor: loopSegment ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                color: loopSegment ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {loopSegment ? '✓ Tự lặp: BẬT' : 'Tự lặp'}
            </button>

            <button
              type="button"
              onClick={() => setAutoPlayOnSwitch((v) => !v)}
              title="Bật chế độ rảnh tay: tự động phát audio ngay khi chuyển sang Track mới"
              style={{
                minHeight: '38px',
                padding: '0 0.72rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: `1px solid ${autoPlayOnSwitch ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                backgroundColor: autoPlayOnSwitch ? 'var(--ds-success-bg)' : 'var(--ds-card)',
                color: autoPlayOnSwitch ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {autoPlayOnSwitch ? '✓ Tự phát: BẬT' : 'Tự phát'}
            </button>

            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              title="Bật / Tắt hiệu ứng âm thanh phản hồi khi gõ đúng hoặc sai"
              style={{
                minHeight: '38px',
                padding: '0 0.72rem',
                borderRadius: 'var(--ds-radius-sm)',
                border: `1px solid ${sfxEnabled ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                backgroundColor: sfxEnabled ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                color: sfxEnabled ? 'var(--ds-accent)' : 'var(--ds-text-muted)',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {sfxEnabled ? '🔊 Âm báo' : '🔇 Tắt âm'}
            </button>
          </div>

          {/* Accent (US / UK / AU / CA) & Speed Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', fontWeight: 700 }}>Giọng:</span>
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
                    setPreferredVoiceURI('');
                    try {
                      window.localStorage.removeItem('gp_dictation_voice_v1');
                    } catch {
                      // ignore
                    }
                  }}
                  style={{
                    padding: '0.2rem 0.48rem',
                    borderRadius: '0.35rem',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    border: `1px solid ${accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                    backgroundColor: accent === ac.code ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                    color: accent === ac.code ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  {ac.label}
                </button>
              ))}
            </div>

            {rankedAccentVoices.length > 0 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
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
                    padding: '0.22rem 0.45rem',
                    borderRadius: '0.35rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-text)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">
                    Auto ({rankedAccentVoices[0].score >= 80 ? '★ Natural' : rankedAccentVoices[0].voice.name.split(' ').slice(0, 2).join(' ')})
                  </option>
                  {rankedAccentVoices.slice(0, 12).map(({ voice, score }) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {score >= 80 ? '★ ' : ''}{voice.name.replace(/^Microsoft\s+/i, '').replace(/\s*\(Natural\)/i, ' Natural')}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', fontWeight: 700 }}>Tốc độ:</span>
              {[0.75, 0.9, 1.0, 1.25].map((spd) => (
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
                    backgroundColor: playbackSpeed === spd ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                    color: playbackSpeed === spd ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sentence-by-Sentence Replay Chips (Zero horizontal scroll — clean wrap!) */}
        {segments.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', paddingTop: '0.45rem', borderTop: '1px dashed var(--ds-border-subtle)' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Nghe từng câu:</span>
            {segments.map((seg) => (
              <button
                key={seg.index}
                type="button"
                onClick={() => speakSegment(seg.index, false)}
                style={{
                  padding: '0.22rem 0.55rem',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  border: `1px solid ${activeSegmentIdx === seg.index ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                  backgroundColor: activeSegmentIdx === seg.index ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                  color: activeSegmentIdx === seg.index ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                  cursor: 'pointer',
                }}
              >
                ▶ {seg.label}
              </button>
            ))}
          </div>
        )}

        {rankedAccentVoices.length > 0 && rankedAccentVoices[0].score < 70 && (
          <div style={{ fontSize: '0.72rem', color: 'var(--ds-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span>💡 Trình duyệt hiện tại chỉ có giọng hệ thống cơ bản. Mẹo: Mở bằng <strong>Microsoft Edge</strong> để nghe miễn phí giọng <strong>★ AI Natural</strong> siêu thật.</span>
          </div>
        )}
      </div>

      {/* 3. PART FILTER + ZERO-HORIZONTAL-SCROLL TRACK NAVIGATOR */}
      <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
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

          {!isLoading && !isVipLocked && filteredTracks.length > 0 && (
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
                  ▶ Tiếp tục bài dở ({formatTrackLabel(filteredTracks[firstUnfinishedIdx])})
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
                {showTrackGrid ? 'Thu gọn danh sách Track' : `Chọn Track (${currentTrackIndex + 1}/${filteredTracks.length}) ▾`}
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
              border: '1px solid var(--ds-warning-border, rgba(234, 88, 12, 0.25))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, fontSize: '0.9rem', color: 'var(--ds-warning)' }}>
                <KitIcon name="lock" size={14} />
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
                <KitIcon name="sparkles" size={14} />
                <span>Mở khóa VIP</span>
              </button>
            )}
          </div>
        ) : (
          showTrackGrid && (() => {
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
                  {firstUnfinishedIdx !== -1 && (
                    <button
                      type="button"
                      onClick={() => {
                        goToTrack(firstUnfinishedIdx);
                        setShowTrackGrid(false);
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--ds-accent)',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Nhảy tới Track chưa làm &rarr;
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))',
                    gap: '0.4rem',
                    maxHeight: '210px',
                    overflowY: 'auto',
                  }}
                >
                  {visibleEntries.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '0.75rem', fontSize: '0.8rem', color: 'var(--ds-text-muted)' }}>
                      Không có Track nào trong bộ lọc này.
                    </div>
                  ) : (
                    visibleEntries.map(({ t, idx, isDone }) => {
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
                          {isDone ? '✓ ' : ''}
                          {formatTrackLabel(t)}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* 4. INTERACTIVE WORKSPACE: SMART CLOZE OR FULL-SENTENCE DIFF */}
      {currentTrack && !isVipLocked && (
        <div style={{ padding: '1.25rem', borderRadius: '0.9rem', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-bg-elevated)', marginBottom: '1rem' }}>
          {dictationMode === 'cloze' ? (
            <>
              {/* Phase 23B Toolbar: 3 Difficulty Levels + Sentence Focus Mode + Hint */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem', paddingBottom: '0.65rem', borderBottom: '1px dashed var(--ds-border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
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
                        fontWeight: 800,
                        border: `1px solid ${difficulty === d.id ? 'var(--ds-accent)' : 'var(--ds-border)'}`,
                        backgroundColor: difficulty === d.id ? 'var(--ds-accent-bg)' : 'var(--ds-card)',
                        color: difficulty === d.id ? 'var(--ds-accent)' : 'var(--ds-text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      {d.label}
                    </button>
                  ))}

                  {sentenceUnits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSentenceFocusMode((v) => !v);
                        setFocusedSentenceIdx(0);
                      }}
                      style={{
                        padding: '0.24rem 0.62rem',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        border: `1px solid ${sentenceFocusMode ? 'var(--ds-success)' : 'var(--ds-border)'}`,
                        backgroundColor: sentenceFocusMode ? 'var(--ds-success-bg)' : 'var(--ds-card)',
                        color: sentenceFocusMode ? 'var(--ds-success)' : 'var(--ds-text-secondary)',
                        cursor: 'pointer',
                        marginLeft: '0.2rem',
                      }}
                    >
                      {sentenceFocusMode ? '✓ Từng câu (Focus): BẬT' : 'Từng câu (Focus)'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleHintForFocusedBlank}
                  style={{
                    padding: '0.28rem 0.65rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-card)',
                    color: 'var(--ds-accent)',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Hiện thêm 1 chữ cái cho ô đang gõ (Alt + H)"
                >
                  💡 Gợi ý chữ cái (Alt+H)
                </button>
              </div>

              {sentenceFocusMode && sentenceUnits[safeSentenceIdx] ? (
                /* PHASE 23B (#1): SENTENCE FOCUS MODE — 1 sentence at a time + auto-play */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <ToeicBadge variant="primary">
                        {sentenceUnits[safeSentenceIdx]?.label
                          ? `${sentenceUnits[safeSentenceIdx].label} • ${safeSentenceIdx + 1}/${sentenceUnits.length}`
                          : `Câu ${safeSentenceIdx + 1} / ${sentenceUnits.length}`}
                      </ToeicBadge>
                    </div>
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
                        ▶ Nghe câu này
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
                        ←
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
                        →
                      </button>
                    </div>
                  </div>

                  <div style={{ padding: '1rem 1.1rem', borderRadius: 'var(--ds-radius-md)', backgroundColor: 'var(--ds-card)', border: '1px solid var(--ds-border)', fontSize: '1.12rem', lineHeight: 2.35, fontWeight: 500, color: 'var(--ds-text)' }}>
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
                              ref={(el) => {
                                inputRefs.current[gIdx] = el;
                              }}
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
                                width: `${Math.max(82, Math.min(210, (expectedVal.length + 3) * 11))}px`,
                                margin: '0 0.3rem',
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

                    // Speaker-coded accent palette (strictly var(--ds-*) tokens)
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
                          <span>{isActiveAudio ? '❚❚' : '▶'}</span>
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
                                    ref={(el) => {
                                      inputRefs.current[gIdx] = el;
                                    }}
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
                                      width: `${Math.max(82, Math.min(205, (expectedVal.length + 3) * 10.5))}px`,
                                      marginLeft: '0.28rem',
                                      marginRight: nextStartsWithPunct ? '0.08rem' : '0.28rem',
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
                          <span
                            title="Đã điền đúng tất cả ô trong câu này"
                            style={{
                              flexShrink: 0,
                              marginTop: '0.4rem',
                              fontSize: '0.82rem',
                              fontWeight: 900,
                              color: 'var(--ds-success)',
                            }}
                          >
                            ✓
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {Object.values(wrongBlanks).some(Boolean) && (
                <div style={{ marginTop: '0.65rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--ds-danger)' }}>
                  ✕ Ô viền đỏ chưa chính xác — nghe lại câu (Ctrl+Space), bấm Tab để nhảy qua ô khó, hoặc Gợi ý chữ cái (Alt+H).
                </div>
              )}
            </>
          ) : (
            /* FULL SENTENCE DICTATION + BLIND SENTENCE-BY-SENTENCE MODE (PHASE 23D) */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>Kiểu chép:</span>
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
                    Nghe mù từng câu (Blind)
                  </button>
                </div>

                {blindSentenceMode && segments.length > 0 && (
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ds-text-muted)' }}>
                    Đã chấm {Object.keys(blindDiffBySeg).length}/{segments.length} câu
                  </span>
                )}
              </div>

              {blindSentenceMode && segments.length > 0 ? (
                (() => {
                  const safeBlindIdx = Math.min(blindSegIdx, Math.max(0, segments.length - 1));
                  const activeBlindDiff = blindDiffBySeg[safeBlindIdx] || null;
                  const canGoNextBlind = safeBlindIdx + 1 < segments.length;

                  const jumpBlindSegment = (targetIdx, shouldAutoPlay = false) => {
                    const clamped = Math.max(0, Math.min(segments.length - 1, targetIdx));
                    setBlindSegIdx(clamped);
                    setBlindInput('');
                    if (shouldAutoPlay) {
                      speakSegment(clamped, false);
                    }
                  };

                  return (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        padding: '0.9rem',
                        borderRadius: 'var(--ds-radius-md)',
                        border: '1px solid var(--ds-border)',
                        backgroundColor: 'var(--ds-card)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              padding: '0.2rem 0.6rem',
                              borderRadius: '999px',
                              fontSize: '0.74rem',
                              fontWeight: 800,
                              backgroundColor: 'var(--ds-accent-bg)',
                              color: 'var(--ds-accent)',
                            }}
                          >
                            Câu {safeBlindIdx + 1} / {segments.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakSegment(safeBlindIdx, false)}
                            style={{
                              padding: '0.28rem 0.72rem',
                              borderRadius: '999px',
                              border: '1px solid var(--ds-accent)',
                              backgroundColor: 'var(--ds-card)',
                              color: 'var(--ds-accent)',
                              fontSize: '0.75rem',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            ▶ Nghe câu {safeBlindIdx + 1}
                          </button>
                        </div>

                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <button
                            type="button"
                            disabled={safeBlindIdx === 0}
                            onClick={() => jumpBlindSegment(safeBlindIdx - 1, false)}
                            style={{
                              padding: '0.24rem 0.55rem',
                              borderRadius: 'var(--ds-radius-sm)',
                              border: '1px solid var(--ds-border)',
                              backgroundColor: 'var(--ds-bg-elevated)',
                              color: 'var(--ds-text)',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              cursor: safeBlindIdx === 0 ? 'not-allowed' : 'pointer',
                              opacity: safeBlindIdx === 0 ? 0.45 : 1,
                            }}
                          >
                            ← Câu trước
                          </button>
                          <button
                            type="button"
                            disabled={!canGoNextBlind}
                            onClick={() => jumpBlindSegment(safeBlindIdx + 1, false)}
                            style={{
                              padding: '0.24rem 0.55rem',
                              borderRadius: 'var(--ds-radius-sm)',
                              border: '1px solid var(--ds-border)',
                              backgroundColor: 'var(--ds-bg-elevated)',
                              color: 'var(--ds-text)',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              cursor: !canGoNextBlind ? 'not-allowed' : 'pointer',
                              opacity: !canGoNextBlind ? 0.45 : 1,
                            }}
                          >
                            Câu sau →
                          </button>
                        </div>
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
                        placeholder={`Nghe mù hoàn toàn (không gợi ý độ dài) — gõ trọn câu ${safeBlindIdx + 1} rồi nhấn Enter để chấm ngay...`}
                        rows={2}
                        autoCapitalize="none"
                        autoCorrect="off"
                        autoComplete="off"
                        spellCheck={false}
                        style={{
                          width: '100%',
                          padding: '0.8rem 0.95rem',
                          borderRadius: '0.65rem',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-bg-elevated)',
                          color: 'var(--ds-text)',
                          fontSize: '0.98rem',
                          fontFamily: 'inherit',
                          lineHeight: 1.55,
                          boxSizing: 'border-box',
                        }}
                      />

                      <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setBlindInput('');
                            setBlindDiffBySeg((prev) => {
                              const next = { ...prev };
                              delete next[safeBlindIdx];
                              return next;
                            });
                          }}
                          className="toeic-btn toeic-btn-secondary"
                          style={{ fontSize: '0.78rem', padding: '0.42rem 0.85rem' }}
                        >
                          Xóa gõ lại
                        </button>
                        <button
                          type="button"
                          onClick={handleScoreBlindSentence}
                          className="toeic-btn toeic-btn-primary"
                          style={{ fontSize: '0.78rem', padding: '0.42rem 0.95rem', fontWeight: 800 }}
                        >
                          Chấm Câu Này
                        </button>
                        {activeBlindDiff && canGoNextBlind && (
                          <button
                            type="button"
                            onClick={() => jumpBlindSegment(safeBlindIdx + 1, true)}
                            style={{
                              fontSize: '0.78rem',
                              padding: '0.42rem 0.95rem',
                              fontWeight: 800,
                              borderRadius: 'var(--ds-radius-sm)',
                              border: '1px solid var(--ds-success)',
                              backgroundColor: 'var(--ds-success-bg)',
                              color: 'var(--ds-success)',
                              cursor: 'pointer',
                            }}
                          >
                            Câu tiếp theo →
                          </button>
                        )}
                      </div>

                      {activeBlindDiff && (
                        <div
                          style={{
                            padding: '0.85rem 0.95rem',
                            borderRadius: 'var(--ds-radius-md)',
                            border: `1.5px solid ${activeBlindDiff.accuracyPct >= 80 ? 'var(--ds-success)' : 'var(--ds-warning)'}`,
                            backgroundColor: 'var(--ds-bg-elevated)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.55rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <span
                              style={{
                                fontWeight: 800,
                                fontSize: '0.88rem',
                                color: activeBlindDiff.accuracyPct >= 80 ? 'var(--ds-success)' : 'var(--ds-warning)',
                              }}
                            >
                              Độ chính xác: {activeBlindDiff.accuracyPct}% ({activeBlindDiff.matchedCount}/{activeBlindDiff.totalWords} từ đúng)
                            </span>
                            <span style={{ fontSize: '0.74rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                              Sai: {activeBlindDiff.wrongCount} • Thiếu: {activeBlindDiff.missingCount}
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', lineHeight: 1.8, fontSize: '0.92rem' }}>
                            {activeBlindDiff.diffItems.map((item, di) => {
                              if (item.status === 'correct') {
                                return (
                                  <span key={di} style={{ color: 'var(--ds-success)', fontWeight: 600 }}>
                                    {item.word}
                                  </span>
                                );
                              }
                              if (item.status === 'wrong') {
                                return (
                                  <span key={di} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', padding: '0 0.3rem', borderRadius: '4px', backgroundColor: 'var(--ds-danger-bg)' }}>
                                    <s style={{ color: 'var(--ds-danger)' }}>{item.typed}</s>
                                    <strong style={{ color: 'var(--ds-success)' }}>{item.expected}</strong>
                                  </span>
                                );
                              }
                              if (item.status === 'missing') {
                                return (
                                  <span key={di} style={{ padding: '0 0.35rem', borderRadius: '4px', backgroundColor: 'var(--ds-warning-bg)', color: 'var(--ds-warning)', fontWeight: 700 }}>
                                    +{item.expected}
                                  </span>
                                );
                              }
                              return (
                                <s key={di} style={{ color: 'var(--ds-text-muted)', opacity: 0.7 }}>
                                  {item.typed}
                                </s>
                              );
                            })}
                          </div>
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
                    placeholder="Nghe audio (có thể nghe từng câu ở trên) và gõ trọn vẹn đoạn tiếng Anh vào đây..."
                    rows={4}
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck={false}
                    style={{
                      width: '100%',
                      padding: '0.9rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-card)',
                      color: 'var(--ds-text)',
                      fontSize: '0.98rem',
                      fontFamily: 'inherit',
                      lineHeight: 1.6,
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setFullSentenceInput('');
                        setFullDiffResult(null);
                      }}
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
                    <div
                      style={{
                        padding: '0.9rem 1rem',
                        borderRadius: 'var(--ds-radius-md)',
                        border: `1.5px solid ${fullDiffResult.accuracyPct >= 80 ? 'var(--ds-success)' : 'var(--ds-warning)'}`,
                        backgroundColor: 'var(--ds-card)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.6rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: '0.92rem',
                            color: fullDiffResult.accuracyPct >= 80 ? 'var(--ds-success)' : 'var(--ds-warning)',
                          }}
                        >
                          Độ chính xác: {fullDiffResult.accuracyPct}% ({fullDiffResult.matchedCount}/{fullDiffResult.totalWords} từ đúng)
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                          Sai: {fullDiffResult.wrongCount} • Thiếu: {fullDiffResult.missingCount}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', lineHeight: 1.8, fontSize: '0.92rem' }}>
                        {fullDiffResult.diffItems.map((item, di) => {
                          if (item.status === 'correct') {
                            return (
                              <span key={di} style={{ color: 'var(--ds-success)', fontWeight: 600 }}>
                                {item.word}
                              </span>
                            );
                          }
                          if (item.status === 'wrong') {
                            return (
                              <span key={di} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', padding: '0 0.3rem', borderRadius: '4px', backgroundColor: 'var(--ds-danger-bg)' }}>
                                <s style={{ color: 'var(--ds-danger)' }}>{item.typed}</s>
                                <strong style={{ color: 'var(--ds-success)' }}>{item.expected}</strong>
                              </span>
                            );
                          }
                          if (item.status === 'missing') {
                            return (
                              <span key={di} style={{ padding: '0 0.35rem', borderRadius: '4px', backgroundColor: 'var(--ds-warning-bg)', color: 'var(--ds-warning)', fontWeight: 700 }}>
                                +{item.expected}
                              </span>
                            );
                          }
                          return (
                            <s key={di} style={{ color: 'var(--ds-text-muted)', opacity: 0.7 }}>
                              {item.typed}
                            </s>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* PHASE 23B (#3): LISTENING MISTAKE BANK -> ONLY SHOW AFTER TRACK COMPLETED/REVEALED (ZERO SPOILER!) */}
          {showTranscriptPanel && misheardWords.length > 0 && (
            <div
              role="region"
              aria-label="Sổ tay từ hay nghe nhầm"
              style={{
                marginTop: '1rem',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--ds-radius-md)',
                border: '1px solid var(--ds-warning)',
                backgroundColor: 'var(--ds-warning-bg)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.55rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ds-warning)' }}>
                  Từ hay nghe nhầm trong phiên này ({misheardWords.length} từ — bấm để nghe phát âm):
                </span>
                <button
                  type="button"
                  disabled={savedMisheardAll}
                  onClick={handleSaveAllMisheardFlashcards}
                  style={{
                    padding: '0.28rem 0.7rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: `1px solid ${savedMisheardAll ? 'var(--ds-success)' : 'var(--ds-accent)'}`,
                    backgroundColor: savedMisheardAll ? 'var(--ds-success-bg)' : 'var(--ds-card)',
                    color: savedMisheardAll ? 'var(--ds-success)' : 'var(--ds-accent)',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    cursor: savedMisheardAll ? 'default' : 'pointer',
                  }}
                >
                  {savedMisheardAll ? `✓ Đã lưu ${misheardWords.length} từ vào Flashcard` : '+ Lưu tất cả vào Flashcard SRS'}
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {misheardWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => speakSingleWord(w)}
                    style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      border: '1px solid var(--ds-border)',
                      backgroundColor: 'var(--ds-card)',
                      color: 'var(--ds-text)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                    title="Bấm để nghe phát âm chuẩn"
                  >
                    🔊 {w}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DEEP STUDY TRANSCRIPT + DOUBLE-CLICK DICTIONARY + TRANSLATION */}
          {showTranscriptPanel && (
            <div
              onDoubleClick={handleTranscriptDoubleClick}
              style={{
                marginTop: '1.1rem',
                padding: '0.95rem 1rem',
                borderRadius: 'var(--ds-radius-md)',
                border: '1px solid var(--ds-border)',
                backgroundColor: 'var(--ds-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, fontSize: '0.82rem', color: 'var(--ds-success)' }}>
                  <KitIcon name="check-circle" size={15} color="var(--ds-success)" />
                  <span>TRANSCRIPT CHUẨN ({formatTrackLabel(currentTrack)}) — Nhấp đúp từ bất kỳ để tra &amp; lưu Flashcard</span>
                </span>
                <button
                  type="button"
                  onClick={handleTranslateTranscript}
                  disabled={isTranslating}
                  style={{
                    padding: '0.25rem 0.65rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1px solid var(--ds-border)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    color: 'var(--ds-accent)',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isTranslating ? 'Đang dịch...' : translationVi ? 'Ẩn bản dịch' : 'Dịch tiếng Việt'}
                </button>
              </div>

              {/* Instant Double-Click Dictionary Card */}
              {dictLookup && (
                <div
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    border: '1.5px solid var(--ds-accent)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ fontSize: '0.84rem', color: 'var(--ds-text)' }}>
                    <strong style={{ color: 'var(--ds-accent)' }}>{dictLookup.word}</strong>{' '}
                    {dictLookup.data?.phonetic && <span style={{ color: 'var(--ds-text-muted)', fontFamily: 'monospace' }}>{dictLookup.data.phonetic}</span>}{' '}
                    {dictLookup.loading ? '— Đang tra...' : dictLookup.error ? `— ${dictLookup.error}` : `— ${dictLookup.data?.vietnamese || dictLookup.data?.englishDefinition || ''}`}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {dictLookup.data && (
                      <button
                        type="button"
                        disabled={dictLookup.saved}
                        onClick={handleSaveDictFlashcard}
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          border: `1px solid ${dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)'}`,
                          backgroundColor: dictLookup.saved ? 'var(--ds-success-bg)' : 'var(--ds-accent-bg)',
                          color: dictLookup.saved ? 'var(--ds-success)' : 'var(--ds-accent)',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          cursor: dictLookup.saved ? 'default' : 'pointer',
                        }}
                      >
                        {dictLookup.saved ? '✓ Đã lưu' : '+ Lưu Flashcard'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDictLookup(null)}
                      style={{ padding: '0.18rem 0.45rem', borderRadius: '6px', border: '1px solid var(--ds-border)', backgroundColor: 'var(--ds-card)', color: 'var(--ds-text-muted)', fontSize: '0.72rem', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              {/* Structured Segment Transcript */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--ds-text)' }}>
                {segments.map((seg) => (
                  <div
                    key={seg.index}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '0.5rem',
                      padding: currentTrack.part === 3 ? '0.4rem 0.65rem' : '0.15rem 0',
                      borderLeft: currentTrack.part === 3 ? `3px solid ${seg.speaker === 1 ? 'var(--ds-success)' : 'var(--ds-accent)'}` : 'none',
                      backgroundColor: currentTrack.part === 3 ? 'var(--ds-bg-elevated)' : 'transparent',
                      borderRadius: currentTrack.part === 3 ? '6px' : 0,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => speakSegment(seg.index, false)}
                      title={`Nghe lại ${seg.label}`}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--ds-accent)',
                        fontWeight: 800,
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                        padding: 0,
                        flexShrink: 0,
                      }}
                    >
                      ▶ {seg.label}
                    </button>
                    <span>{seg.text}</span>
                  </div>
                ))}
              </div>

              {/* Phase 23C (#4): Connected Speech & -ed Ending Traps Inspector */}
              {connectedSpeechTraps.length > 0 && (
                <div
                  role="region"
                  aria-label="Bẫy nối âm và âm đuôi TOEIC"
                  style={{
                    padding: '0.65rem 0.8rem',
                    borderRadius: 'var(--ds-radius-sm)',
                    backgroundColor: 'var(--ds-bg-elevated)',
                    border: '1px dashed var(--ds-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--ds-accent)' }}>
                    Bẫy nối âm &amp; âm đuôi cần chú ý trong bài này (bấm để nghe chuẩn):
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {connectedSpeechTraps.map((trap, ti) => (
                      <button
                        key={ti}
                        type="button"
                        onClick={() => speakSingleWord(trap.speakText)}
                        title={trap.note}
                        style={{
                          padding: '0.2rem 0.58rem',
                          borderRadius: '999px',
                          border: '1px solid var(--ds-border)',
                          backgroundColor: 'var(--ds-card)',
                          color: 'var(--ds-text)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                      >
                        <span>🔊 {trap.display}</span>
                        <span style={{ fontSize: '0.68rem', color: 'var(--ds-text-muted)', fontWeight: 600 }}>
                          • {trap.note}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {translationVi && (
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: 'var(--ds-radius-sm)', backgroundColor: 'var(--ds-bg-elevated)', borderLeft: '3px solid var(--ds-accent)', fontSize: '0.84rem', color: 'var(--ds-text-secondary)', lineHeight: 1.6 }}>
                  <strong>Bản dịch tiếng Việt:</strong> {translationVi}
                </div>
              )}
            </div>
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
          &larr; Track trước (Alt+&larr;)
        </button>

        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ds-text-secondary)' }}>
          {dictationMode === 'cloze'
            ? `Tiến độ bài này: ${correctCount}/${totalBlanks} ô chính xác`
            : fullDiffResult
              ? `Độ chính xác: ${fullDiffResult.accuracyPct}%`
              : `Track ${currentTrackIndex + 1} / ${filteredTracks.length}`}
        </span>

        {currentTrackIndex < filteredTracks.length - 1 && (
          <button
            type="button"
            onClick={() => goToTrack(currentTrackIndex + 1)}
            className="toeic-btn toeic-btn-primary"
            style={{ fontSize: '0.8rem', fontWeight: 800 }}
          >
            Track tiếp theo (Alt+&rarr;) &rarr;
          </button>
        )}
      </div>

      {/* 6. MOBILE STICKY MINI AUDIO PLAYER BAR */}
      {currentTrack && !isVipLocked && (
        <div className="ge-dictation-mini-bar" role="region" aria-label="Điều khiển nghe nhanh trên điện thoại">
          <button
            type="button"
            onClick={handlePlayFullTrack}
            style={{
              minWidth: '44px',
              minHeight: '42px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: 'var(--ds-accent)',
              color: 'var(--ds-text-on-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              padding: '0 0.85rem',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <KitIcon name={isPlaying ? 'pause' : 'play'} size={15} style={{ color: 'var(--ds-text-on-accent)' }} />
            <span>{isPlaying ? 'Dừng' : 'Nghe'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplayActiveSegment}
            style={{
              minHeight: '38px',
              padding: '0 0.65rem',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-bg-elevated)',
              color: 'var(--ds-text)',
              fontSize: '0.75rem',
              fontWeight: 800,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ↺ Câu {activeSegmentIdx + 1}
          </button>

          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ds-text-muted)', whiteSpace: 'nowrap' }}>
            {correctCount}/{totalBlanks} ô
          </span>

          <button
            type="button"
            onClick={dictationMode === 'cloze' ? handleHintForFocusedBlank : handleScoreFullSentence}
            style={{
              minHeight: '38px',
              padding: '0 0.7rem',
              borderRadius: '8px',
              border: '1px solid var(--ds-border)',
              backgroundColor: 'var(--ds-card)',
              color: 'var(--ds-accent)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginLeft: 'auto',
              whiteSpace: 'nowrap',
            }}
          >
            {dictationMode === 'cloze' ? '💡 Gợi ý' : 'Chấm điểm'}
          </button>
        </div>
      )}
    </div>
  );
}
