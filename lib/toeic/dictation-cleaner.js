/**
 * Runtime & Build-Time Dictation Track Cleaner (Phase 15 - M15.0)
 * - Extracts authentic accent metadata (en-AU, en-GB, en-CA, en-US) from Korean OCR tags
 * - Strips all 172 Korean OCR / copyright watermark fragments without breaking blank_answers alignment
 * - Guarantees 100% alignment: cloze_text.split('_____').length - 1 === blank_answers.length
 */

const HANGUL_RE = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;

function extractNativeAccent(text = '') {
  const s = String(text || '');
  if (/호주식\s*발음/.test(s)) return 'en-AU';
  if (/영국식\s*발음/.test(s)) return 'en-GB';
  if (/캐나다식\s*발음/.test(s)) return 'en-CA';
  return 'en-US';
}

function stripKoreanOcrAndWatermarks(text = '') {
  let s = String(text || '');
  if (!s) return '';

  // 1. Remove leading OCR fragments + accent tag (e.g. "graph. 호주식 발음 ", "message and schedule. 영국식 발음 ")
  s = s.replace(
    /^\s*(?:(?:__BLANK_\d+__|[A-Za-z0-9\s]{1,28})\.\s*)?(?:영국식|호주식|캐나다식|미국식)\s*발음\s*/i,
    ''
  );

  // 2. Remove inline accent tags if any remain
  s = s.replace(/(?:영국식|호주식|캐나다식|미국식)\s*발음\s*/gi, '');

  // 3. Remove full Korean publisher watermark blocks (e.g. "TEST 01 해커스 ... 금합니다.")
  s = s.replace(
    /(?:TEST\s*\d+\s*)?(?:\d+\s*)?(?:\d{4,}\s*TEST\s*)?(?:스크립트\s*)?해커스[\s\S]*?금합니다\.?(?:\s*PART\s*[1-4])?/gi,
    ' '
  );

  // 4. Remove residual page/test script markers
  s = s.replace(/(?:\d+\s*)?12345678910\s*(?:TEST\s*)?(?:스크립트)?/gi, ' ');
  s = s.replace(/\bTEST\s*\d+\s*(?:스크립트|Listening)\b/gi, ' ');
  s = s.replace(/스크립트(?:\s*PART\s*[1-4])?/gi, ' ');

  // 5. Strip any remaining Hangul characters
  if (HANGUL_RE.test(s)) {
    s = s.replace(/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]+/g, ' ');
  }

  // 6. Clean up stray double spaces & leading stray punctuation
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/^[,;:\-–—.]+\s+/, '');
  return s;
}

function cleanDictationTrack(track = {}) {
  if (!track || typeof track !== 'object') return track;

  const rawFull = String(track.full_text || '');
  const rawCloze = String(track.cloze_text || '');
  const rawAnswers = Array.isArray(track.blank_answers) ? track.blank_answers : [];

  const nativeAccent = track.native_accent || extractNativeAccent(`${rawFull} ${rawCloze}`);

  // Tokenize blanks before stripping so dropped blanks (inside watermarks) stay 100% synced
  let blankCounter = 0;
  const tokenizedCloze = rawCloze.replace(/_____/g, () => `__BLANK_${blankCounter++}__`);

  const cleanFull = stripKoreanOcrAndWatermarks(rawFull);
  const cleanTokenizedCloze = stripKoreanOcrAndWatermarks(tokenizedCloze);

  const survivingAnswers = [];
  const cleanCloze = cleanTokenizedCloze.replace(/__BLANK_(\d+)__/g, (_, idxStr) => {
    const idx = Number.parseInt(idxStr, 10);
    const ans = rawAnswers[idx];
    if (ans !== undefined) {
      survivingAnswers.push(ans);
      return '_____';
    }
    return '';
  });

  return {
    ...track,
    full_text: cleanFull,
    cloze_text: cleanCloze,
    blank_answers: survivingAnswers,
    blank_count: survivingAnswers.length,
    native_accent: nativeAccent,
  };
}

module.exports = {
  HANGUL_RE,
  extractNativeAccent,
  stripKoreanOcrAndWatermarks,
  cleanDictationTrack,
};
