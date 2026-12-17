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

const UK_US_EQUIV = {
  colour: "color",
  favour: "favor",
  neighbour: "neighbor",
  behaviour: "behavior",
  honour: "honor",
  labour: "labor",
  organise: "organize",
  recognise: "recognize",
  analyse: "analyze",
  realise: "realize",
  apologise: "apologize",
  centre: "center",
  theatre: "theater",
  metre: "meter",
  cheque: "check",
  programme: "program",
  catalogue: "catalog",
  cancelled: "canceled",
  travelling: "traveling",
  travelled: "traveled",
  defence: "defense",
  licence: "license",
  practise: "practice",
  "e-mail": "email",
};

const NUM_WORD_EQUIV = {
  0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five",
  6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten",
  11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen",
  16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen", 20: "twenty",
  30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety",
  100: "hundred", "1st": "first", "2nd": "second", "3rd": "third",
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
    .map((w) => {
      const cleanW = w.replace(/^'+|'+$/g, "");
      const expanded = CONTRACTIONS[w] || CONTRACTIONS[cleanW] || UK_US_EQUIV[cleanW] || NUM_WORD_EQUIV[cleanW] || cleanW;
      return expanded.replace(/-/g, "");
    })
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
    .replace(/^\[(?:Part\s*\d+[^\]]*|Câu\s*\d+[^\]]*)\]\s*/gi, "")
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

  // Part 3: Split on explicit speaker markers (M:, W:, M1:, M2:, W1:, W2:, Man:, Woman:)
  if (part === 3 && /\b(?:M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:/i.test(full)) {
    const pieces = full.split(/(?=\b(?:M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:)/i).map((s) => s.trim()).filter(Boolean);
    return pieces.map((piece, idx) => {
      const m = piece.match(/^(M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:\s*(.+)$/i);
      if (m) {
        const rawRole = m[1].replace(/\s+/g, "").toUpperCase();
        const isFemale = rawRole.startsWith("W");
        const isSecond = rawRole.endsWith("2");
        const isFirstExplicit = rawRole.endsWith("1");

        // Distinct speaker slots: 0 = Man 1, 1 = Woman 1, 2 = Man 2, 3 = Woman 2
        const speaker = isFemale ? (isSecond ? 3 : 1) : (isSecond ? 2 : 0);
        const label = isFemale
          ? isSecond ? "Woman 2" : isFirstExplicit ? "Woman 1" : "Woman"
          : isSecond ? "Man 2" : isFirstExplicit ? "Man 1" : "Man";

        return {
          index: idx,
          label,
          speaker,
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

const NOVELTY_VOICE_RE =
  /\b(espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|fred|junior|ralph|kathy|princess|vicki|bruce)\b/i;

const MALE_VOICE_RE =
  /\b(male|andrew|guy|ryan|william|liam|daniel|george|david|mark|christopher|eric|steffan|brian|roger|tony|davis|jason|alex|oliver|arthur|aaron|thomas|james|richard|sean|rishi)\b/i;

const FEMALE_VOICE_RE =
  /\b(female|ava|aria|jenny|sonia|natasha|clara|samantha|karen|zira|hazel|emma|michelle|libby|maisie|susan|heather|moira|tessa|serena|allison|victoria|kate|catherine|martha|sara|ana|amber|ashley|cora|elizabeth|monica)\b/i;

/**
 * Score browser SpeechSynthesis voice naturalness (0–100+):
 * Tier S (100+): Edge/Azure Online Natural/Neural/Multilingual voices
 * Tier A (70+):  Google Cloud voices & Apple Enhanced/Premium/Siri voices
 * Tier B (40+):  Clean macOS/iOS system voices
 * Tier C (15+):  Legacy Windows desktop voices
 */
export function scoreVoiceQuality(voice) {
  if (!voice) return 0;
  const name = String(voice.name || "");
  const lower = name.toLowerCase();
  if (NOVELTY_VOICE_RE.test(lower)) return -50;

  let score = 10;
  if (lower.includes("natural") || lower.includes("neural")) score += 95;
  if (lower.includes("multilingual")) score += 15;
  if (lower.includes("online")) score += 10;
  if (lower.includes("google")) score += 72;
  if (lower.includes("siri") || lower.includes("premium") || lower.includes("enhanced")) score += 68;
  if (/\b(ava|aria|andrew|jenny|guy|sonia|ryan|natasha|william|clara|liam)\b/i.test(lower)) score += 12;
  if (/\b(samantha|alex|daniel|karen|moira|tessa|serena|oliver|allison)\b/i.test(lower)) score += 35;
  if (lower.includes("microsoft") && !lower.includes("natural") && !lower.includes("online")) score += 8;
  if (voice.localService === false && score < 60) score += 20;
  return score;
}

export function detectVoiceGender(voice) {
  const name = String(voice?.name || "");
  if (FEMALE_VOICE_RE.test(name)) return "female";
  if (MALE_VOICE_RE.test(name)) return "male";
  // Chrome's default "Google US English" is female
  if (/^google us english$/i.test(name.trim())) return "female";
  return "unknown";
}

/**
 * Return English voices ranked by naturalness for a given TOEIC accent (en-US, en-GB, en-AU, en-CA)
 */
export function getRankedVoicesForAccent(voices = [], accent = "en-US") {
  if (!Array.isArray(voices) || voices.length === 0) return [];
  const normAccent = String(accent || "en-US").toLowerCase().replace("_", "-");
  const enVoices = voices.filter((v) => String(v.lang || "").toLowerCase().startsWith("en"));
  if (enVoices.length === 0) return [];

  const exactMatches = enVoices.filter((v) =>
    String(v.lang || "").toLowerCase().replace("_", "-").startsWith(normAccent)
  );
  const pool = exactMatches.length > 0 ? exactMatches : enVoices;

  return [...pool]
    .map((v) => ({
      voice: v,
      score: scoreVoiceQuality(v),
      gender: detectVoiceGender(v),
    }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Pick the best Web Speech voice for the chosen TOEIC accent (en-US, en-GB, en-AU, en-CA)
 * and speaker role:
 * - speakerIndex 0 = Man 1, 1 = Woman 1, 2 = Man 2, 3 = Woman 2
 * - Guarantees true Male vs Female separation (even on Chrome where en-US has no Google Male,
 *   it borrows a high-quality Male voice from en-GB/en-AU/en-CA — authentic to real TOEIC!).
 * - Supports 3-person Part 3 dialogues (M1 + M2 + W or W1 + W2 + M) by picking a 2nd distinct
 *   voice of the same gender (same accent first, then cross-accent high-quality English voice).
 */
export function pickPreferredVoice(voices = [], accent = "en-US", speakerIndex = 0, preferredVoiceURI = "") {
  const rankedAccent = getRankedVoicesForAccent(voices, accent);
  if (rankedAccent.length === 0) return null;

  const desiredGender = speakerIndex === 1 || speakerIndex === 3 ? "female" : "male";
  const isSecondOfGender = speakerIndex === 2 || speakerIndex === 3;

  // All English voices ranked by quality (for cross-accent authentic TOEIC partner/3rd speaker)
  const allEnglishRanked = voices
    .filter((v) => String(v.lang || "").toLowerCase().startsWith("en"))
    .map((v) => ({
      voice: v,
      score: scoreVoiceQuality(v),
      gender: detectVoiceGender(v),
    }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);

  // Build ordered candidate pool of the desired gender:
  // 1) High-quality same-accent voices of desired gender
  // 2) High-quality cross-accent English voices of desired gender (authentic TOEIC accent mix!)
  // 3) Remaining same-accent & cross-accent voices of desired gender (never use Woman voice for Man!)
  const seen = new Set();
  const genderCandidates = [];
  const pushUnique = (list) => {
    for (const item of list) {
      const key = item.voice.voiceURI || item.voice.name;
      if (!seen.has(key)) {
        seen.add(key);
        genderCandidates.push(item);
      }
    }
  };

  pushUnique(rankedAccent.filter((r) => r.gender === desiredGender && r.score >= 60));
  pushUnique(allEnglishRanked.filter((r) => r.gender === desiredGender && r.score >= 60));
  pushUnique(rankedAccent.filter((r) => r.gender === desiredGender));
  pushUnique(allEnglishRanked.filter((r) => r.gender === desiredGender));

  // If user manually selected a specific voice, honor it when its gender matches (or for single-speaker)
  if (preferredVoiceURI) {
    const manual = voices.find((v) => v.voiceURI === preferredVoiceURI || v.name === preferredVoiceURI);
    if (manual) {
      const manualGender = detectVoiceGender(manual);
      if (!isSecondOfGender && (manualGender === desiredGender || manualGender === "unknown")) {
        return manual;
      }
      // For 2nd speaker of same gender, exclude the manual voice so Man 2 / Woman 2 sounds distinct
      const alt = genderCandidates.find((c) => c.voice.voiceURI !== manual.voiceURI);
      if (alt) return alt.voice;
    }
  }

  if (genderCandidates.length > 0) {
    if (isSecondOfGender && genderCandidates.length >= 2) {
      return genderCandidates[1].voice;
    }
    return genderCandidates[0].voice;
  }

  // Absolute fallback if OS has zero gender-tagged voices
  return (rankedAccent[speakerIndex % rankedAccent.length] || rankedAccent[0]).voice;
}

/**
 * Polish transcript text for smoother, more natural Web Speech prosody
 */
export function normalizeTextForNaturalSpeech(text = "") {
  return String(text || "")
    .replace(/\s*(?:--+|—|–)\s*/g, ", ")
    .replace(/(\d)(a\.m\.|p\.m\.)/gi, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Authentic TOEIC natural pause duration (ms) between consecutive segments
 */
export function getInterSegmentPauseMs(part = 1, currentSeg = null, nextSeg = null) {
  const p = Number(part) || 1;
  if (p === 1 || p === 2) {
    if (currentSeg?.label === "Question") return 950;
    return 820;
  }
  if (p === 3) {
    return currentSeg?.speaker !== nextSeg?.speaker ? 520 : 380;
  }
  return 440;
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
    .replace(/^\[(?:Part\s*\d+[^\]]*|Câu\s*\d+[^\]]*)\]\s*/gi, "")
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
    .replace(/^\[(?:Part\s*\d+[^\]]*|Câu\s*\d+[^\]]*)\]\s*/gi, "")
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
          // Preserve structural markers like (A), (B), M:, W:, M1:, M2:, W1:, W2:
          if (/^\([A-D]\)$/.test(tok) || /^(?:M[12]?|W[12]?|Man|Woman):$/i.test(tok)) return tok;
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
 * Phase 23E: Build visually structured Cloze blocks for Parts 1–4
 * - Part 3: Separate dialogue rows per speaker turn (Woman / Man / Man 1 / Man 2 / Woman 2)
 * - Part 4: Numbered sentence rows (01, 02, 03...) to eliminate wall-of-text fatigue
 * - Part 1 & 2: Clean aligned rows for Question & (A)/(B)/(C)/(D)
 * Preserves exact global blankIndices and cleans floating spaces before punctuation.
 */
export function buildStructuredClozeBlocks(clozeText = "", blankAnswers = [], part = 1) {
  const clean = String(clozeText || "").trim();
  if (!clean) return [];

  const p = Number(part) || 1;
  const rawBlocks = [];

  if ((p === 1 || p === 2) && /\([A-D]\)/.test(clean)) {
    const pieces = clean
      .replace(/\n+/g, " ")
      .split(/(?=\([A-D]\)\s*)/)
      .map((s) => s.trim())
      .filter(Boolean);
    pieces.forEach((piece, idx) => {
      const m = piece.match(/^\(([A-D])\)\s*([\s\S]+)$/);
      if (m) {
        rawBlocks.push({ kind: "option", label: `(${m[1]})`, speaker: idx % 2, text: m[2].trim() });
      } else {
        rawBlocks.push({ kind: "question", label: "Câu hỏi", speaker: 0, text: piece });
      }
    });
  } else if (p === 3 && /\b(?:M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:/i.test(clean)) {
    const pieces = clean
      .replace(/\n+/g, " ")
      .split(/(?=\b(?:M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:)/i)
      .map((s) => s.trim())
      .filter(Boolean);
    pieces.forEach((piece, idx) => {
      const m = piece.match(/^(M1|M2|W1|W2|M|W|Man\s*\d*|Woman\s*\d*)\s*:\s*([\s\S]+)$/i);
      if (m) {
        const rawRole = m[1].replace(/\s+/g, "").toUpperCase();
        const isFemale = rawRole.startsWith("W");
        const isSecond = rawRole.endsWith("2");
        const isFirstExplicit = rawRole.endsWith("1");
        const speaker = isFemale ? (isSecond ? 3 : 1) : (isSecond ? 2 : 0);
        const label = isFemale
          ? isSecond ? "Woman 2" : isFirstExplicit ? "Woman 1" : "Woman"
          : isSecond ? "Man 2" : isFirstExplicit ? "Man 1" : "Man";
        rawBlocks.push({ kind: "dialogue", label, speaker, text: m[2].trim() });
      } else {
        rawBlocks.push({ kind: "dialogue", label: `Lượt ${idx + 1}`, speaker: idx % 2, text: piece });
      }
    });
  } else {
    const flat = clean.replace(/\n+/g, " ");
    const sents = flat
      .split(/(?<=[.?!]["”’']?)\s+(?=[A-Z0-9"“_(])/)
      .map((s) => s.trim())
      .filter(Boolean);
    sents.forEach((sent, idx) => {
      rawBlocks.push({
        kind: "monologue",
        label: String(idx + 1).padStart(2, "0"),
        speaker: p === 3 ? idx % 2 : 0,
        text: sent,
      });
    });
  }

  let globalBlankIdx = 0;
  return rawBlocks.map((blk, bIdx) => {
    const rawPieces = blk.text.split("_____");
    const pieces = rawPieces.map((piece, pIdx) => {
      let cleaned = piece;
      // Remove floating space before punctuation right after a blank (e.g. " ?" -> "?", " ." -> ".")
      if (pIdx > 0) {
        cleaned = cleaned.replace(/^\s+([.,?!;:])/, "$1");
      }
      // Trim trailing space before blank only lightly so input margin handles spacing cleanly
      if (pIdx < rawPieces.length - 1) {
        cleaned = cleaned.replace(/\s+$/, "");
      }
      return cleaned;
    });

    const blankIndices = [];
    for (let i = 0; i < pieces.length - 1; i++) {
      blankIndices.push(globalBlankIdx);
      globalBlankIdx++;
    }

    return {
      blockIdx: bIdx,
      kind: blk.kind,
      label: blk.label,
      speaker: blk.speaker,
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

/**
 * Phase 15 (M15.1): Character-Level LCS Diff for Instant Visual Error Pinpointing
 */
export function computeCharDiff(userVal = "", expectedVal = "") {
  const u = String(userVal || "").trim().toLowerCase();
  const e = String(expectedVal || "").trim().toLowerCase();
  if (!e) return [];
  if (!u) return e.split("").map((ch) => ({ char: ch, status: "missing" }));

  const m = e.length;
  const n = u.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = e[i - 1] === u[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const rev = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && e[i - 1] === u[j - 1]) {
      rev.push({ char: e[i - 1], status: "match" });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i - 1][j - 1] >= dp[i - 1][j] && dp[i - 1][j - 1] >= dp[i][j - 1]) {
      rev.push({ char: u[j - 1], expectedChar: e[i - 1], status: "wrong" });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      rev.push({ char: "•", expectedChar: e[i - 1], status: "missing" });
      i--;
    } else {
      rev.push({ char: u[j - 1], status: "extra" });
      j--;
    }
  }
  return rev.reverse();
}

const MINIMAL_PAIR_GROUPS = [
  ["live", "leave"], ["fill", "feel"], ["ship", "sheep"], ["sit", "seat"],
  ["bit", "beat"], ["hit", "heat"], ["pull", "pool"], ["full", "fool"],
  ["bad", "bed"], ["man", "men"], ["pan", "pen"], ["slip", "sleep"],
  ["cheap", "chip"], ["reach", "rich"],
];

const HOMOPHONE_GROUPS = [
  ["copy", "coffee"], ["hire", "higher"], ["board", "bored"], ["write", "right"],
  ["wait", "weight"], ["week", "weak"], ["see", "sea"], ["buy", "by"],
  ["there", "their"], ["new", "knew"], ["know", "no"], ["hear", "here"],
  ["mail", "male"], ["pair", "pear"], ["peace", "piece"], ["stationary", "stationery"],
];

/**
 * Phase 15 (M15.1): Diagnose which of the 6 Vietnamese Acoustic Blind Spots caused a typo
 */
export function diagnoseAcousticBlindSpot(userVal = "", expectedVal = "") {
  const u = String(userVal || "").trim().toLowerCase();
  const e = String(expectedVal || "").trim().toLowerCase();
  if (!u || !e || u === e) return null;

  // 1. Missing -ed or -s/-es ending
  if ((e.endsWith("ed") && u === e.slice(0, -2)) || (e.endsWith("d") && u === e.slice(0, -1)) || (e.endsWith("s") && u === e.slice(0, -1)) || (e.endsWith("es") && u === e.slice(0, -2))) {
    return {
      code: "ending_ed_s",
      label: "Bỏ sót âm đuôi",
      tip: e.endsWith("ed") ? "Chú ý phụ âm cuối -ed (đọc /t/, /d/ hoặc /ɪd/) thường bật rất nhẹ." : "Chú ý âm gió /s/ hoặc /z/ ở cuối danh từ số nhiều / động từ.",
    };
  }

  // 2. Minimal pairs (short vs long vowel)
  if (MINIMAL_PAIR_GROUPS.some((g) => g.includes(u) && g.includes(e))) {
    return {
      code: "minimal_pairs",
      label: "Nhầm nguyên âm ngắn–dài",
      tip: "Cặp từ khác nhau ở độ dài nguyên âm (/ɪ/ vs /iː/ hoặc /ʊ/ vs /uː/). Dựa thêm vào ngữ pháp câu để chốt.",
    };
  }

  // 3. Homophones / near-homophones
  if (HOMOPHONE_GROUPS.some((g) => g.includes(u) && g.includes(e))) {
    return {
      code: "homophones",
      label: "Bẫy đồng âm / gần âm",
      tip: "Hai từ phát âm gần giống nhau — cần bám sát nghĩa câu và từ loại đứng trước/sau.",
    };
  }

  // 4. Flap-T (t sounded like d)
  if (e.includes("t") && u.includes("d") && e.replace(/t/g, "d") === u.replace(/t/g, "d")) {
    return {
      code: "flap_t",
      label: "Âm Flap-T giọng Mỹ",
      tip: "Âm /t/ đứng giữa 2 nguyên âm trong giọng Mỹ thường lướt giống âm /d/ (water, meeting, later).",
    };
  }

  // 5. Contraction / apostrophe
  if (e.includes("'") || u.includes("'")) {
    return {
      code: "contraction",
      label: "Dạng rút gọn",
      tip: "Chú ý âm n't, 'll, 've, 're thường nối nhanh vào đại từ đứng trước.",
    };
  }

  return {
    code: "spelling_consonant",
    label: "Lệch chính tả / phụ âm",
    tip: "Nghe chậm 0.75× câu này hoặc bấm Gợi ý (Alt+H) để soi từng chữ cái.",
  };
}

/**
 * Phase 15 (M15.2): Shadowing pause duration (~1.3x normal speaking duration)
 */
export function estimateShadowingPauseMs(text = "", speed = 1.0) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  const baseMs = Math.max(1800, words * 450) / Math.max(0.6, speed);
  return Math.round(Math.min(9500, baseMs * 1.3));
}
