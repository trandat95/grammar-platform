/**
 * Phase 23 (M23.1 & M23.2): Dictation Studio Core Engine
 * - Smart blank matching (multi-word safe, contraction & punctuation tolerant)
 * - Progressive per-blank letter hints (Alt+H)
 * - LCS Word-Level Diff Scorer for Full-Sentence Dictation mode
 * - Part 1 / 2 / 3 / 4 sentence & speaker segment splitter for sentence-by-sentence audio replay
 * - Multi-accent Web Speech voice selector (US / UK / AU)
 * - Persistent localStorage track completion & accuracy tracker
 */

const CONTRACTIONS = {
  "don't": "do not",
  "doesn't": "does not",
  "didn't": "did not",
  "can't": "cannot",
  "won't": "will not",
  "wouldn't": "would not",
  "couldn't": "could not",
  "shouldn't": "should not",
  "isn't": "is not",
  "aren't": "are not",
  "wasn't": "was not",
  "weren't": "were not",
  "haven't": "have not",
  "hasn't": "has not",
  "hadn't": "had not",
  "i'm": "i am",
  "you're": "you are",
  "we're": "we are",
  "they're": "they are",
  "he's": "he is",
  "she's": "she is",
  "it's": "it is",
  "that's": "that is",
  "there's": "there is",
  "here's": "here is",
  "what's": "what is",
  "who's": "who is",
  "i've": "i have",
  "you've": "you have",
  "we've": "we have",
  "they've": "they have",
  "i'll": "i will",
  "you'll": "you will",
  "we'll": "we will",
  "they'll": "they will",
  "he'll": "he will",
  "she'll": "she will",
  "i'd": "i would",
  "we'd": "we would",
  "let's": "let us",
};

export function normalizeDictationToken(raw = "") {
  let s = String(raw || "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!s) return "";
  return s
    .split(" ")
    .map((w) => CONTRACTIONS[w] || w.replace(/^'+|'+$/g, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isMultiWordAnswer(expected = "") {
  return String(expected || "").trim().includes(" ");
}

export function isBlankAnswerMatch(userVal = "", expectedVal = "") {
  const uRaw = String(userVal || "").trim().toLowerCase();
  const eRaw = String(expectedVal || "").trim().toLowerCase();
  if (!uRaw || !eRaw) return false;
  if (uRaw === eRaw) return true;
  return normalizeDictationToken(uRaw) === normalizeDictationToken(eRaw);
}

/**
 * Progressive hint: level 1 shows 1st char of each word, level 2 shows 2 chars, etc.
 */
export function getProgressiveHint(expectedVal = "", level = 1) {
  const words = String(expectedVal || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  return words
    .map((w) => {
      const show = Math.min(w.length, Math.max(1, level));
      if (show >= w.length) return w;
      return w.slice(0, show) + "•".repeat(Math.max(1, w.length - show));
    })
    .join(" ");
}

/**
 * Strip structural markers like "(A)", "[Part 1: Q01]", "M:", "W:" before word-diff scoring
 */
function tokenizeForDiff(text = "") {
  const cleaned = String(text || "")
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\([A-D]\)/gi, " ")
    .replace(/\b(?:M|W|Man|Woman|Speaker\s*\d)\s*:/gi, " ");
  return cleaned
    .split(/\s+/)
    .map((raw) => ({
      raw,
      norm: normalizeDictationToken(raw),
    }))
    .filter((t) => t.norm.length > 0);
}

/**
 * LCS Word-Level Diff Scorer for Full-Sentence Dictation Mode
 */
export function computeWordDiffScore(userText = "", targetText = "") {
  const uTokens = tokenizeForDiff(userText);
  const tTokens = tokenizeForDiff(targetText);
  const m = tTokens.length;
  const n = uTokens.length;

  if (m === 0) {
    return { accuracyPct: 0, matchedCount: 0, totalWords: 0, missingCount: 0, wrongCount: 0, diffItems: [] };
  }

  // Dynamic programming LCS table (bounded cleanly; typical TOEIC track is 25-95 words)
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (tTokens[i - 1].norm === uTokens[j - 1].norm) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }

  // Backtrack to build aligned diff stream
  const reversed = [];
  let i = m;
  let j = n;
  let matchedCount = 0;
  let missingCount = 0;
  let wrongCount = 0;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && tTokens[i - 1].norm === uTokens[j - 1].norm) {
      reversed.push({ status: "correct", word: tTokens[i - 1].raw });
      matchedCount++;
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i - 1][j - 1] >= dp[i - 1][j] && dp[i - 1][j - 1] >= dp[i][j - 1]) {
      reversed.push({ status: "wrong", typed: uTokens[j - 1].raw, expected: tTokens[i - 1].raw });
      wrongCount++;
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      reversed.push({ status: "missing", expected: tTokens[i - 1].raw });
      missingCount++;
      i--;
    } else {
      reversed.push({ status: "extra", typed: uTokens[j - 1].raw });
      j--;
    }
  }

  const diffItems = reversed.reverse();
  const accuracyPct = Math.round((matchedCount / m) * 100);

  return {
    accuracyPct,
    matchedCount,
    totalWords: m,
    missingCount,
    wrongCount,
    diffItems,
  };
}

/**
 * Split a TOEIC Listening track into clean replayable segments (Part 1, 2, 3, 4)
 */
export function splitTrackIntoSegments(track = {}) {
  const full = String(track.full_text || "")
    .replace(/\[(?:Part\s*\d+\s*:\s*Q?\d+(?:-\d+)?|Câu\s*\d+\s*:\s*\([A-D]\))\]\s*/gi, "")
    .trim();
  if (!full) return [];

  const part = Number(track.part) || 1;

  // Part 1 & Part 2: Split on (A), (B), (C), (D)
  if ((part === 1 || part === 2) && /\([A-D]\)/.test(full)) {
    const pieces = full.split(/(?=\([A-D]\)\s*)/).map((s) => s.trim()).filter(Boolean);
    return pieces.map((piece, idx) => {
      const m = piece.match(/^\(([A-D])\)\s*(.+)$/);
      if (m) {
        return { index: idx, label: `(${m[1]})`, speaker: idx % 2, text: m[2].trim(), speakText: m[2].trim() };
      }
      return { index: idx, label: "Question", speaker: 0, text: piece, speakText: piece };
    });
  }

  // Part 3: Split on explicit speaker markers (M:, W:, Man:, Woman:) if present
  if (part === 3 && /\b(?:M|W|Man|Woman|M1|M2|W1|W2)\s*:/i.test(full)) {
    const pieces = full.split(/(?=\b(?:M|W|Man|Woman|M1|M2|W1|W2)\s*:)/i).map((s) => s.trim()).filter(Boolean);
    return pieces.map((piece, idx) => {
      const m = piece.match(/^(M1?|W1?|M2|W2|Man|Woman)\s*:\s*(.+)$/i);
      if (m) {
        const rawRole = m[1].toUpperCase();
        const isFemale = rawRole.startsWith("W");
        return {
          index: idx,
          label: isFemale ? "Woman" : "Man",
          speaker: isFemale ? 1 : 0,
          text: m[2].trim(),
          speakText: m[2].trim(),
        };
      }
      return { index: idx, label: `Turn ${idx + 1}`, speaker: idx % 2, text: piece, speakText: piece };
    });
  }

  // Part 3 fallback / Part 4: Split into clean individual sentences
  const sentences = full.split(/(?<=[.?!]["”’']?)\s+(?=[A-Z0-9"“(])/).map((s) => s.trim()).filter(Boolean);
  return sentences.map((sent, idx) => ({
    index: idx,
    label: `Câu ${idx + 1}`,
    speaker: part === 3 ? idx % 2 : 0,
    text: sent,
    speakText: sent,
  }));
}

/**
 * Pick the best Web Speech voice for the chosen TOEIC accent (en-US, en-GB, en-AU)
 */
export function pickPreferredVoice(voices = [], accent = "en-US", speakerIndex = 0) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const normAccent = String(accent || "en-US").toLowerCase();
  const exactMatches = voices.filter((v) => String(v.lang || "").toLowerCase().replace("_", "-").startsWith(normAccent));
  const pool = exactMatches.length > 0 ? exactMatches : voices.filter((v) => String(v.lang || "").toLowerCase().startsWith("en"));
  if (pool.length === 0) return null;

  // Prefer natural/neural/Google/Microsoft voices first
  const sorted = [...pool].sort((a, b) => {
    const score = (v) => {
      const name = String(v.name || "").toLowerCase();
      let s = 0;
      if (name.includes("natural") || name.includes("online") || name.includes("google")) s += 4;
      if (name.includes("microsoft") || name.includes("samantha") || name.includes("daniel") || name.includes("karen")) s += 2;
      return s;
    };
    return score(b) - score(a);
  });

  return sorted[speakerIndex % sorted.length] || sorted[0];
}

/**
 * Persistent Track Progress Store (localStorage, safe for SSR)
 */
const STORAGE_PREFIX = "gp_dictation_progress_v2_";

export function loadDictationProgress(series = "", testNum = 1) {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${series}_${testNum}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveTrackProgress(series = "", testNum = 1, trackKey = "", accuracyPct = 100) {
  if (typeof window === "undefined" || !trackKey) return {};
  try {
    const cur = loadDictationProgress(series, testNum);
    const prevBest = Number(cur[trackKey]?.bestAccuracy || 0);
    const next = {
      ...cur,
      [trackKey]: {
        completed: true,
        bestAccuracy: Math.max(prevBest, Math.round(accuracyPct)),
        updatedAt: Date.now(),
      },
    };
    window.localStorage.setItem(`${STORAGE_PREFIX}${series}_${testNum}`, JSON.stringify(next));
    return next;
  } catch {
    return {};
  }
}

/**
 * Phase 23B (#2): Adaptive Cloze Generator (easy | standard | hard)
 * - standard: exact corpus cloze_text & blank_answers
 * - easy: keeps ~45% of blanks (every other blank filled in for gentle onboarding)
 * - hard: hides ~75% of words directly from full_text to train connected speech & endings
 */
export function buildAdaptiveCloze(track = {}, difficulty = "standard") {
  if (!track) return { clozeText: "", blankAnswers: [] };

  const cleanStandardCloze = String(track.cloze_text || "")
    .replace(/\[(?:Part\s*\d+\s*:\s*Q?\d+(?:-\d+)?|Câu\s*\d+\s*:\s*\([A-D]\))\]\s*/gi, "")
    .replace(/\s+(?=\([A-D]\)\s*)/g, "\n")
    .trim();
  const standardAnswers = Array.isArray(track.blank_answers) ? track.blank_answers : [];

  if (difficulty === "standard") {
    return { clozeText: cleanStandardCloze, blankAnswers: standardAnswers };
  }

  if (difficulty === "easy") {
    const parts = cleanStandardCloze.split("_____");
    const keptAnswers = [];
    let rebuilt = "";
    for (let i = 0; i < parts.length; i++) {
      rebuilt += parts[i];
      if (i < parts.length - 1) {
        const ans = standardAnswers[i] || "";
        // Keep ~50% of blanks (odd indices or single key words), fill in the rest
        if (i % 2 === 0 || keptAnswers.length === 0) {
          rebuilt += "_____";
          keptAnswers.push(ans);
        } else {
          rebuilt += ans;
        }
      }
    }
    return { clozeText: rebuilt, blankAnswers: keptAnswers };
  }

  // difficulty === 'hard': generate dense ~75% blanks from full_text
  const fullClean = String(track.full_text || "")
    .replace(/\[(?:Part\s*\d+\s*:\s*Q?\d+(?:-\d+)?|Câu\s*\d+\s*:\s*\([A-D]\))\]\s*/gi, "")
    .replace(/\s+(?=\([A-D]\)\s*)/g, "\n")
    .trim();
  if (!fullClean) return { clozeText: cleanStandardCloze, blankAnswers: standardAnswers };

  const hardAnswers = [];
  let wordCounter = 0;
  const hardText = fullClean
    .split("\n")
    .map((line) => {
      const tokens = line.split(/(\s+)/);
      return tokens
        .map((tok) => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          // Preserve structural markers like (A), (B), M:, W:
          if (/^\([A-D]\)$/.test(tok) || /^(?:M1?|W1?|Man|Woman):$/i.test(tok)) return tok;
          const m = tok.match(/^([^A-Za-z0-9']*)([A-Za-z0-9'-]+)([^A-Za-z0-9']*)$/);
          if (!m) return tok;
          const [, lead, core, trail] = m;
          wordCounter++;
          // Hide ~75% of words (keep every 4th word as an anchor so learner stays oriented)
          if (core.length >= 2 && wordCounter % 4 !== 1) {
            hardAnswers.push(core);
            return `${lead}_____${trail}`;
          }
          return tok;
        })
        .join("");
    })
    .join("\n");

  return { clozeText: hardText, blankAnswers: hardAnswers };
}

/**
 * Phase 23B (#1): Split adaptive cloze into individual sentences with exact global blank indices
 * so Sentence Focus Mode renders 1 sentence at a time while preserving global blank state.
 */
export function buildSentenceClozeUnits(clozeText = "", blankAnswers = []) {
  if (!clozeText) return [];
  // First split by explicit newlines (Part 1/2), then split long prose lines into sentences
  const rawLines = clozeText.split("\n").map((l) => l.trim()).filter(Boolean);
  const sentenceStrings = [];
  for (const ln of rawLines) {
    if (/^\([A-D]\)/.test(ln)) {
      sentenceStrings.push(ln);
    } else {
      const sents = ln.split(/(?<=[.?!]["”’']?)\s+(?=[A-Z0-9"“_(])/).map((s) => s.trim()).filter(Boolean);
      sentenceStrings.push(...sents);
    }
  }

  let globalBlankIdx = 0;
  return sentenceStrings.map((sent, sIdx) => {
    const pieces = sent.split("_____");
    const blankIndices = [];
    for (let i = 0; i < pieces.length - 1; i++) {
      blankIndices.push(globalBlankIdx);
      globalBlankIdx++;
    }
    return {
      sentenceIdx: sIdx,
      pieces,
      blankIndices,
      answers: blankIndices.map((bi) => blankAnswers[bi] || ""),
    };
  });
}

/**
 * Phase 23C (#4): Detect TOEIC Connected Speech, Contraction & -ed Ending Traps in a track's transcript
 * Returns up to 10 high-value listening trap pills for post-completion review.
 */
export function detectConnectedSpeechTraps(text = "") {
  const clean = String(text || "")
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/\([A-D]\)/gi, " ")
    .replace(/\b(?:M1?|W1?|M2|W2|Man|Woman)\s*:/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return [];

  const traps = [];
  const seen = new Set();
  const pushTrap = (kind, display, speakText, note) => {
    const k = `${kind}:${speakText.toLowerCase()}`;
    if (seen.has(k) || traps.length >= 10) return;
    seen.add(k);
    traps.push({ kind, display, speakText, note });
  };

  // 1. Common TOEIC Phrasal / Consonant-to-Vowel Linking (pick‿up, throwing‿away, zipping‿up, check‿in...)
  const LINKING_RE = /\b([a-z]{2,}(?:ing|k|p|t|d|n|r|l|v|z|s|m))\s+(up|out|in|on|off|away|at|into|onto|over|about|around|after|ahead|a|an|of)\b/gi;
  let m;
  while ((m = LINKING_RE.exec(clean)) !== null) {
    const w1 = m[1];
    const w2 = m[2];
    if (/^(is|are|was|were|be|the|and|but|that|this|with|from|they|them|their|have|has|had)$/i.test(w1)) continue;
    pushTrap("linking", `${w1}‿${w2}`, `${w1} ${w2}`, "Nối âm C‿V");
  }

  // 2. Contractions / Weak Forms (haven't, don't, we'll, it's, I'm...)
  const CONTRACTION_RE = /\b([A-Za-z]+(?:n't|'ll|'re|'ve|'m|'d|'s))\b/g;
  while ((m = CONTRACTION_RE.exec(clean)) !== null) {
    const token = m[1];
    const norm = CONTRACTIONS[token.toLowerCase()];
    if (norm) {
      pushTrap("contraction", token, token, `Rút gọn: ${norm}`);
    }
  }

  // 3. -ed endings frequently dropped in fast TOEIC audio
  const ED_RE = /\b([a-z]{4,}ed)\b/gi;
  const NOT_ED_VERBS = new Set(["need", "seed", "feed", "speed", "proceed", "exceed", "succeed", "indeed", "hundred", "united", "related"]);
  while ((m = ED_RE.exec(clean)) !== null) {
    const w = m[1];
    const low = w.toLowerCase();
    if (NOT_ED_VERBS.has(low)) continue;
    const stem = low.slice(0, -2);
    let sound = "/d/";
    if (/[td]$/.test(stem)) sound = "/ɪd/";
    else if (/(?:k|p|s|f|sh|ch|x|ce)$/.test(stem)) sound = "/t/";
    pushTrap("ending_ed", `${w} (${sound})`, w, `Âm đuôi -ed đọc ${sound}`);
  }

  return traps;
}

/**
 * Phase 23D (#2): Lightweight Web Audio API Sound FX (zero external mp3 files)
 * - 'correct': soft pleasant chime
 * - 'wrong': soft muted low tone
 * - 'complete': celebratory 3-note triad
 */
let _sharedAudioCtx = null;

export function playDictationSfx(type = "correct") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_sharedAudioCtx) _sharedAudioCtx = new AudioCtx();
    if (_sharedAudioCtx.state === "suspended") {
      _sharedAudioCtx.resume().catch(() => {});
    }

    const ctx = _sharedAudioCtx;
    const now = ctx.currentTime;

    const beep = (freq, startOffset, duration, gainVal, oscType = "sine") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === "correct") {
      beep(660, 0, 0.09, 0.06, "sine");
      beep(880, 0.06, 0.11, 0.055, "sine");
    } else if (type === "wrong") {
      beep(210, 0, 0.12, 0.06, "triangle");
    } else if (type === "complete") {
      beep(523.25, 0, 0.11, 0.06, "sine");
      beep(659.25, 0.08, 0.11, 0.06, "sine");
      beep(783.99, 0.16, 0.18, 0.07, "sine");
    }
  } catch {
    // ignore audio context restrictions
  }
}
