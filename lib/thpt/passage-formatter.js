/**
 * Semantic Passage Formatter for Thi THPT Quốc Gia (Cấu trúc mới 2027)
 * Mirrors TOEIC SplitPassageReader's document-skin approach:
 * - Detects authentic THPT document skin: flyer (S1), notice/leaflet (S2), cloze_essay (S4), reading (S5/S6)
 * - Unwraps messy single newlines while preserving paragraphs, headings, bullet lists, and bold lead-ins
 * - Assigns paragraph indices [1], [2], [3]... for Reading Comprehension passages so "In paragraph X..." is effortless
 */

export const THPT_PASSAGE_SKINS = {
  flyer: {
    id: 'flyer',
    badge: 'Tờ rơi · Quảng cáo',
    accent: 'var(--ds-accent)',
    bg: 'var(--ds-accent-bg)',
    border: 'var(--ds-accent-border)',
    numberedParagraphs: false,
  },
  notice: {
    id: 'notice',
    badge: 'Thông báo · Hướng dẫn',
    accent: 'var(--ds-success)',
    bg: 'var(--ds-success-bg)',
    border: 'var(--ds-success-border)',
    numberedParagraphs: false,
  },
  cloze_essay: {
    id: 'cloze_essay',
    badge: 'Bài đọc điền mệnh đề',
    accent: 'var(--ds-warning)',
    bg: 'var(--ds-warning-bg)',
    border: 'var(--ds-warning-border)',
    numberedParagraphs: false,
  },
  reading_short: {
    id: 'reading_short',
    badge: 'Bài đọc hiểu (8 câu)',
    accent: 'var(--ds-accent)',
    bg: 'var(--ds-accent-bg)',
    border: 'var(--ds-accent-border)',
    numberedParagraphs: true,
  },
  reading_long: {
    id: 'reading_long',
    badge: 'Bài đọc hiểu nâng cao (10 câu)',
    accent: 'var(--ds-danger)',
    bg: 'var(--ds-danger-bg)',
    border: 'var(--ds-danger-border)',
    numberedParagraphs: true,
  },
};

export function detectThptPassageSkin(passage) {
  const sec = Number(passage?.section_number || 0);
  const st = String(passage?.section_type || '').toUpperCase();
  if (sec === 1 || st.includes('AD') || st.includes('FLYER')) return THPT_PASSAGE_SKINS.flyer;
  if (sec === 2 || st.includes('LEAFLET') || st.includes('NOTICE')) return THPT_PASSAGE_SKINS.notice;
  if (sec === 4 || st.includes('CLAUSE')) return THPT_PASSAGE_SKINS.cloze_essay;
  if (sec === 6 || (Array.isArray(passage?.questions) && passage.questions.length >= 9)) {
    return THPT_PASSAGE_SKINS.reading_long;
  }
  return THPT_PASSAGE_SKINS.reading_short;
}

const BULLET_LINE_RE = /^(?:[•●▪▸►✓✔➢❖–—-]|\d+[.)])\s+(.+)$/;
const LEAD_IN_LABEL_RE = /^([A-Z][A-Za-z0-9\s&/-]{1,32}:)\s+(.+)$/;

/**
 * Parses a raw THPT passage text into structured semantic blocks:
 * - { kind: 'heading', text }
 * - { kind: 'bullets', items: [{ label?, text }] }
 * - { kind: 'paragraph', index: 1..N, label?, text }
 */
export function parseThptPassageBlocks(rawText, { isFlyerOrNotice = false } = {}) {
  if (!rawText) return [];
  const normalized = String(rawText).replace(/\r\n/g, '\n').trim();
  const rawChunks = normalized.split(/\n\n+/).map((c) => c.trim()).filter(Boolean);

  const blocks = [];
  let paraCounter = 0;

  for (let i = 0; i < rawChunks.length; i++) {
    const chunk = rawChunks[i];
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);

    // 1. Check if chunk is a list of bullet lines
    const bulletCount = lines.filter((l) => BULLET_LINE_RE.test(l)).length;
    if (lines.length >= 1 && bulletCount >= Math.max(1, Math.ceil(lines.length * 0.6))) {
      const items = [];
      for (const line of lines) {
        const m = line.match(BULLET_LINE_RE);
        const body = m ? m[1].trim() : line;
        const lead = body.match(LEAD_IN_LABEL_RE);
        if (lead) {
          items.push({ label: lead[1], text: lead[2] });
        } else {
          items.push({ label: null, text: body });
        }
      }
      blocks.push({ kind: 'bullets', items });
      continue;
    }

    // Join soft-wrapped lines inside a single paragraph
    const joined = lines.join(' ').replace(/\s{2,}/g, ' ').trim();

    // 2. Detect short title/subheading inside flyers & notices (all caps or short bold header)
    const isShortHeader =
      isFlyerOrNotice &&
      joined.length <= 78 &&
      !/[.?!]$/.test(joined) &&
      (joined === joined.toUpperCase() || i === 0 || /^\*\*[^*]+\*\*$/.test(joined));

    if (isShortHeader) {
      blocks.push({
        kind: 'heading',
        text: joined.replace(/^\*\*|\*\*$/g, '').trim(),
      });
      continue;
    }

    // 3. Regular paragraph (with optional bold lead-in label on flyers/notices)
    paraCounter += 1;
    const leadMatch = isFlyerOrNotice ? joined.match(LEAD_IN_LABEL_RE) : null;
    blocks.push({
      kind: 'paragraph',
      index: paraCounter,
      label: leadMatch ? leadMatch[1] : null,
      text: leadMatch ? leadMatch[2] : joined,
    });
  }

  return blocks;
}

/**
 * Splits a Vietnamese translation into paragraph array aligned 1:1 with English paragraphs.
 */
export function splitTranslationParagraphs(translationVi) {
  if (!translationVi) return [];
  return String(translationVi)
    .replace(/\r\n/g, '\n')
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}
