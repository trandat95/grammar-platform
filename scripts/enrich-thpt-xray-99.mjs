/**
 * Full Sentence X-Ray Enrichment Pipeline for ALL 99 THPT Exams + Drills + Diagnostic + Twins.
 * Generates structured `ai_analysis.sentence_xray` for 100% of questions across all 6 THPT sections:
 *  - Sections 1, 2, 4: `cloze_syntax` (exact sentence extraction around (N) ____, left/right anchors, grammatical role, causal bridge)
 *  - Section 3       : `arrangement_flow` (ordered cohesion sequence steps with discourse marker clues)
 *  - Sections 5, 6   : `reading_evidence` (paragraph-aware evidence sentence extraction, target word/marker highlight, causal bridge)
 *
 * Targets:
 *  1. D:/grammarproject/thpt/thpt_original_20/json/*.json  (20 Exclusive Original 2027 exams)
 *  2. D:/grammarproject/thpt/thpt_json/exams/*.json        (79 Province/School exams)
 *  3. public/data/thpt/exams/*.json                        (81 Deployed web exams)
 *  4. public/data/thpt/drills/*.json                       (6 Micro-drill packs)
 *  5. public/data/thpt/thpt_diagnostic_20q.json            (20-Q Diagnostic)
 *  6. public/data/thpt/thpt_twins_lite.json                (308 Twin questions)
 */

import fs from 'fs';
import path from 'path';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
  'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'that', 'this', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'we', 'our', 'you', 'your',
  'he', 'she', 'his', 'her', 'which', 'who', 'whom', 'whose', 'what', 'where', 'when', 'why', 'how',
  'not', 'no', 'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must', 'into',
  'about', 'over', 'after', 'before', 'between', 'through', 'during', 'under', 'above', 'such', 'than',
  'more', 'most', 'very', 'also', 'just', 'only', 'then', 'there', 'here', 'all', 'any', 'both', 'each',
  'following', 'paragraph', 'passage', 'according', 'mentioned', 'best', 'closest', 'opposite', 'meaning',
  'word', 'phrase', 'sentence', 'refers', 'true', 'false', 'except', 'replace', 'summarizes'
]);

const SUBTYPE_ROLE_MAP = {
  WORD_FORM: 'Từ loại (Danh / Động / Tính / Trạng từ)',
  WORD_ORDER_NP: 'Trật tự Cụm danh từ (Adj + Noun)',
  REDUCED_RELATIVE: 'Rút gọn Mệnh đề quan hệ (V-ing / V3-ed / to-V)',
  PREPOSITION: 'Giới từ đi kèm cố định',
  COLLOCATION: 'Cụm từ cố định (Collocation)',
  VERB_PATTERN: 'Dạng thức động từ (V-ing / to-V / V0)',
  PHRASAL_VERB: 'Cụm động từ (Phrasal Verb)',
  QUANTIFIER_DETERMINER: 'Lượng từ / Từ hạn định',
  CONNECTOR_LINKING: 'Liên từ / Từ nối logic',
  VOCAB_IN_CONTEXT: 'Từ vựng theo ngữ cảnh',
  PASSIVE_VOICE: 'Thể bị động (be + V3/ed)',
  TENSE_ASPECT: 'Thì của động từ',
  RELATIVE_CLAUSE: 'Mệnh đề quan hệ',
  CLAUSE_COMPLETION: 'Hoàn thành mệnh đề (S + V / Phân từ)',
  PARTICIPLE_CLAUSE: 'Mệnh đề phân từ rút gọn',
  DIALOGUE_ARRANGEMENT: 'Sắp xếp hội thoại giao tiếp',
  LETTER_ARRANGEMENT: 'Sắp xếp cấu trúc thư tín',
  PARAGRAPH_ARRANGEMENT: 'Sắp xếp mạch logic đoạn văn',
  READING_NOT_EXCEPT: 'Đọc tìm chi tiết ngoại lệ (NOT / EXCEPT)',
  READING_VOCAB_SYNONYM: 'Từ đồng nghĩa theo ngữ cảnh',
  READING_VOCAB_ANTONYM: 'Từ trái nghĩa theo ngữ cảnh',
  READING_REFERENCE: 'Quy chiếu đại từ / cụm từ',
  READING_PARAPHRASE: 'Diễn đạt tương đương (Paraphrase)',
  READING_DETAIL: 'Đọc tìm thông tin chi tiết',
  READING_INFERENCE: 'Suy luận từ bằng chứng bài đọc',
  READING_SUMMARY: 'Tóm tắt ý chính đoạn văn',
  READING_MAIN_IDEA: 'Ý chính toàn bài đọc',
  READING_SENTENCE_INSERTION: 'Điền câu vào vị trí mạch văn [I]–[IV]',
};

const COHESION_MARKERS = [
  { re: /^(?:[A-Z][a-z]+:\s*)?(hi|hey|hello|dear|good morning|excuse me)\b/i, clue: 'Lời chào mở đầu' },
  { re: /(?:^|[.!?]\s+)(first|firstly|to begin with|initially|at first)\b/i, clue: 'Ý thứ nhất (First/Initially)' },
  { re: /(?:^|[.!?]\s+)(second|secondly|next,|then,|after that)\b/i, clue: 'Ý nối tiếp (Second/Next/Then)' },
  { re: /(?:^|[.!?]\s+)(moreover|furthermore|in addition|additionally|besides|also,)\b/i, clue: 'Bổ sung ý (Moreover/In addition)' },
  { re: /(?:^|[.!?]\s+)(however|nevertheless|on the other hand|but\s|yet\s|although|though)\b/i, clue: 'Chuyển ý tương phản (However/But)' },
  { re: /(?:^|[.!?]\s+)(therefore|thus|consequently|as a result|hence|so,)\b/i, clue: 'Kết quả / Suy ra (Therefore/As a result)' },
  { re: /(?:^|[.!?]\s+)(finally|lastly|in conclusion|overall|to sum up|ultimately)\b/i, clue: 'Chốt ý kết đoạn (Finally/In conclusion)' },
  { re: /\b(for example|for instance|such as)\b/i, clue: 'Đưa ví dụ minh họa' },
  { re: /\b(best wishes|sincerely|warm regards|love,|cheers,|take care|write back|look forward)\b/i, clue: 'Lời chào kết thư' },
  { re: /^(?:[A-Z][a-z]+:\s*)?(thank you|thanks|that sounds|that's a|great idea|yes,|no,|sure,|of course|really\?|i agree)/i, clue: 'Phản hồi trực tiếp lượt trước' },
];

function cleanSpaces(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function cleanMarkdown(s) {
  return cleanSpaces(String(s || '').replace(/[`*]/g, ''));
}

function isHeadingLine(line) {
  const s = cleanSpaces(line);
  if (!s) return true;
  if (/^mark the letter a,\s*b,\s*c/i.test(s) || /on your answer sheet to indicate/i.test(s)) return true;
  if (s.length < 120 && !/[a-z]/.test(s) && /[A-Z]{3,}/.test(s)) return true;
  if (s.length < 90 && !/[.!?]$/.test(s) && !/\(\d+\)/.test(s) && !/\[(I|II|III|IV)\]/.test(s)) return true;
  return false;
}

function splitSentences(text) {
  const normalized = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|vs|etc|e\.g|i\.e|U\.S|U\.K)\./gi, '$1<DOT>');
  const rawParagraphs = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !isHeadingLine(p));
  const sentences = [];
  rawParagraphs.forEach((para, pIdx) => {
    // Keep standalone trailing [I]-[IV] attached to the preceding sentence
    const glued = para.replace(/([.!?])\s*(\[(?:I|II|III|IV)\])\s*(?=$|\n)/g, '$1 $2');
    const parts = glued.split(/(?<=[.!?])\s+(?=[A-Z0-9"“'(\[])/);
    parts.forEach((part) => {
      const s = cleanSpaces(part.replace(/<DOT>/g, '.'));
      if (s.length >= 12 && !isHeadingLine(s)) {
        sentences.push({ text: s, paraIndex: pIdx + 1 });
      }
    });
  });
  return sentences;
}

function getParagraphs(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((p) => cleanSpaces(p))
    .filter((p) => p.length > 25 && !isHeadingLine(p));
}

function extractAnchorWords(text, side = 'left', maxWords = 3) {
  const cleaned = cleanSpaces(text);
  if (!cleaned) return '';
  // Trim at clause boundary if punctuation is close
  let slice = cleaned;
  if (side === 'left') {
    const punctIdx = Math.max(slice.lastIndexOf('.'), slice.lastIndexOf('!'), slice.lastIndexOf('?'), slice.lastIndexOf(';'));
    if (punctIdx >= 0 && slice.length - punctIdx > 3) {
      slice = slice.slice(punctIdx + 1).trim();
    }
    const words = slice.split(/\s+/).filter(Boolean);
    return words.slice(-maxWords).join(' ').replace(/^[,;:\-–—]+/, '').trim();
  } else {
    const punctIdx = slice.search(/[.!?;]/);
    if (punctIdx > 3) {
      slice = slice.slice(0, punctIdx).trim();
    }
    const words = slice.split(/\s+/).filter(Boolean);
    return words.slice(0, maxWords).join(' ').replace(/[,;:\-–—]+$/, '').trim();
  }
}

function resolveGrammaticalRole(q) {
  const exp = q.structured_explanation || {};
  const sig = exp.signal && typeof exp.signal === 'object' ? exp.signal.identified_pattern : '';
  const topic = exp.rule && typeof exp.rule === 'object' ? exp.rule.topic : '';
  const subtype = String(q.question_subtype || '').toUpperCase();

  if (sig && sig.length >= 4 && sig.length <= 72) return cleanMarkdown(sig);
  if (topic && topic.length >= 4 && topic.length <= 72) return cleanMarkdown(topic);
  if (SUBTYPE_ROLE_MAP[subtype]) return SUBTYPE_ROLE_MAP[subtype];

  const sec = Number(q.section_number || 0);
  if (sec === 3) return 'Mạch liên kết hội thoại / đoạn văn';
  if (sec === 4) return 'Hoàn thành mệnh đề theo cấu trúc ngữ pháp';
  if (sec === 5 || sec === 6) return 'Đọc hiểu tìm bằng chứng';
  return 'Từ vựng / Ngữ pháp theo ngữ cảnh';
}

function classifyAnchorBadgeVi(phrase, side = 'left') {
  const words = cleanSpaces(phrase)
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-z]+|[^a-z]+$/g, ''))
    .filter(Boolean);
  if (words.length === 0) return side === 'left' ? 'MỞ ĐẦU CÂU' : 'KẾT THÚC CÂU';

  const first = words[0];
  const last = words[words.length - 1];
  const preps = new Set(['in', 'on', 'at', 'of', 'for', 'to', 'with', 'by', 'from', 'into', 'about', 'through', 'during', 'despite', 'without', 'between', 'among', 'under', 'over', 'after', 'before']);
  const dets = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'some', 'any', 'many', 'much', 'several', 'various', 'every', 'each']);
  const modals = new Set(['will', 'would', 'can', 'could', 'should', 'must', 'may', 'might', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had']);
  const conjs = new Set(['and', 'or', 'but', 'because', 'although', 'though', 'while', 'when', 'if', 'unless', 'since', 'whereas', 'that', 'which', 'who', 'where']);

  if (side === 'left') {
    if (last === 'to') return 'SAU "TO"';
    if (preps.has(last)) return 'GIỚI TỪ CHỐT';
    if (dets.has(last)) return 'MẠO TỪ / HẠN ĐỊNH';
    if (modals.has(last)) return 'TRỢ ĐỘNG TỪ / BE';
    if (conjs.has(last)) return 'LIÊN TỪ / ĐẠI TỪ QH';
    if (/(ly)$/.test(last) && last.length > 4) return 'TRẠNG TỪ';
    if (/(ed|ing)$/.test(last)) return 'ĐỘNG TỪ / PHÂN TỪ';
    return 'CHỐT NGỮ CẢNH TRƯỚC';
  } else {
    if (first === 'to') return 'THEO SAU "TO"';
    if (preps.has(first)) return 'CỤM GIỚI TỪ SAU';
    if (dets.has(first)) return 'CỤM DANH TỪ SAU';
    if (modals.has(first)) return 'ĐỘNG TỪ CHÍNH SAU';
    if (conjs.has(first)) return 'MỆNH ĐỀ NỐI SAU';
    return 'CHỐT NGỮ CẢNH SAU';
  }
}

function buildClozeXRay(q, passageText) {
  const num = Number(q.number || 0);
  const corrKey = q.correct_answer || 'A';
  const corrText = cleanSpaces(q.options?.[corrKey] || '');
  const role = resolveGrammaticalRole(q);

  // Locate blank `(N) ____` in passageText or context_sentence
  const blankRegex = new RegExp(`\\(${num}\\)\\s*(?:_{2,}|-{2,}|\\.{2,}|…+)?`);
  let sourceSentence = '';
  let match = null;

  if (passageText) {
    const sentences = splitSentences(passageText);
    for (let i = 0; i < sentences.length; i++) {
      const m = sentences[i].text.match(blankRegex);
      if (m) {
        sourceSentence = sentences[i].text;
        match = m;
        // If blank is an entire standalone sentence (common in Part 4 clause insertion), include adjacent sentence for context
        const beforeLen = cleanSpaces(sourceSentence.slice(0, m.index)).length;
        const afterLen = cleanSpaces(sourceSentence.slice(m.index + m[0].length)).replace(/^[.!?]+$/, '').length;
        if (beforeLen < 4 && afterLen < 4) {
          const prevSent = i > 0 ? sentences[i - 1].text : '';
          const nextSent = i + 1 < sentences.length ? sentences[i + 1].text : '';
          sourceSentence = cleanSpaces(`${prevSent} ${sourceSentence} ${nextSent}`);
          match = sourceSentence.match(blankRegex);
        }
        break;
      }
    }
    // Fallback: regex directly on passageText with +-140 char window
    if (!match) {
      const m = passageText.match(blankRegex);
      if (m && typeof m.index === 'number') {
        const start = Math.max(0, m.index - 140);
        const end = Math.min(passageText.length, m.index + m[0].length + 140);
        sourceSentence = cleanSpaces(passageText.slice(start, end));
        match = sourceSentence.match(blankRegex);
      }
    }
  }

  if (!match && q.context_sentence) {
    const m = q.context_sentence.match(blankRegex) || q.context_sentence.match(/_{3,}|-{3,}/);
    if (m) {
      sourceSentence = cleanSpaces(q.context_sentence);
      match = m;
    }
  }

  if (!match && q.stem) {
    const m = q.stem.match(blankRegex) || q.stem.match(/_{3,}|-{3,}/);
    if (m) {
      sourceSentence = cleanSpaces(q.stem);
      match = m;
    }
  }

  let leftContext = '';
  let rightContext = '';
  if (match && typeof match.index === 'number') {
    leftContext = cleanSpaces(sourceSentence.slice(0, match.index));
    rightContext = cleanSpaces(sourceSentence.slice(match.index + match[0].length));
  } else {
    leftContext = cleanSpaces(q.context_sentence || q.stem || '');
    rightContext = '';
  }

  // If extracted cloze context is still too short (<15 chars), pull +-130 char window from passageText around (N) or best-matching sentence
  if (leftContext.length + rightContext.length < 15 && passageText) {
    const flatP = cleanSpaces(passageText.replace(/Mark the letter A,[\s\S]*?following questions\.?/gi, ''));
    const m = flatP.match(blankRegex);
    if (m && typeof m.index === 'number') {
      const start = Math.max(0, m.index - 130);
      const end = Math.min(flatP.length, m.index + m[0].length + 130);
      const win = flatP.slice(start, end);
      const wm = win.match(blankRegex);
      if (wm && typeof wm.index === 'number') {
        leftContext = cleanSpaces(win.slice(0, wm.index));
        rightContext = cleanSpaces(win.slice(wm.index + wm[0].length));
      }
    } else {
      // OCR omitted (N) from passage — find best matching sentence in passage using option words
      const sents = splitSentences(flatP);
      const optWords = new Set(tokenizeContentWords(corrText));
      let best = sents[0]?.text || flatP.slice(0, 180);
      let bestScore = -1;
      for (const s of sents) {
        let sc = 0;
        for (const w of tokenizeContentWords(s.text)) if (optWords.has(w)) sc++;
        if (sc > bestScore) { bestScore = sc; best = s.text; }
      }
      leftContext = cleanSpaces(best);
      rightContext = '';
    }
  }

  // Trim overlong cloze contexts (>240 chars per side) cleanly to keep UI crisp
  if (leftContext.length > 240) {
    leftContext = '…' + leftContext.slice(-220).replace(/^\S*\s+/, '');
  }
  if (rightContext.length > 240) {
    rightContext = rightContext.slice(0, 220).replace(/\s+\S*$/, '') + '…';
  }

  // Strip other blank markers like (2) ______ from anchor display while keeping context clean
  const cleanForAnchor = (txt) => cleanSpaces(txt.replace(/\(\d+\)\s*(?:_{2,}|-{2,})?/g, ' '));
  const leftAnchor = extractAnchorWords(cleanForAnchor(leftContext), 'left', 3);
  const rightAnchor = extractAnchorWords(cleanForAnchor(rightContext), 'right', 3);
  const leftBadge = classifyAnchorBadgeVi(leftAnchor, 'left');
  const rightBadge = classifyAnchorBadgeVi(rightAnchor, 'right');

  const formula = cleanMarkdown(q.structured_explanation?.rule?.formula || '');
  const causalParts = [];
  if (leftAnchor) causalParts.push(`Chốt trước "${leftAnchor}" (${leftBadge.toLowerCase()})`);
  if (rightAnchor) causalParts.push(`kết hợp chốt sau "${rightAnchor}"`);
  const causalBridge = cleanMarkdown(`${causalParts.length > 0 ? causalParts.join(' ') : 'Cấu trúc vị trí trống'} đòi hỏi ${role}${formula ? ` (${formula})` : ''} ➔ Chọn (${corrKey}) "${corrText}".`);

  const displayLeft = leftAnchor || 'Đầu câu';
  const displayRight = rightAnchor || 'Cuối câu';

  return {
    xray_mode: 'cloze_syntax',
    left_context: leftContext,
    blank_slot: corrText,
    right_context: rightContext,
    left_anchor_words: leftAnchor,
    right_anchor_words: rightAnchor,
    left_badge: leftBadge,
    right_badge: rightBadge,
    required_grammatical_role: role,
    causal_bridge_vi: causalBridge,
    xray_pattern_display: `${displayLeft} ➔ [${role}: ${corrText}] ➔ ${displayRight}`,
  };
}

function parseUtterances(q) {
  const map = {};
  const normLbl = (raw) => {
    const l = String(raw || '').toLowerCase().replace(/[.):\-\s]+$/, '').trim();
    return l === 'đ' ? 'd' : l;
  };
  // Parse q.utterances first
  if (Array.isArray(q.utterances) && q.utterances.length > 0) {
    q.utterances.forEach((u, idx) => {
      if (typeof u === 'string') {
        const m = u.trim().match(/^([a-eđ1-5])[.):-]\s*(.+)$/i);
        if (m) map[normLbl(m[1])] = cleanSpaces(m[2]);
        else map[String.fromCharCode(97 + idx)] = cleanSpaces(u);
      } else if (u && typeof u === 'object') {
        const lbl = normLbl(u.label || u.key || String.fromCharCode(97 + idx));
        const txt = cleanSpaces(u.text || u.content || '');
        const spk = u.speaker ? `${u.speaker}: ` : '';
        if (txt) map[lbl] = `${spk}${txt}`.trim();
      }
    });
  }
  // Also parse q.stem (supports "a. ...", "a- ...", "đ. ...", "e In conclusion...", "1. ...", and inline "a- ... b- ... c- ...")
  if (q.stem) {
    const stemStr = String(q.stem);
    // Check inline "a- ... b- ... c- ..."
    const inlineMatches = [...stemStr.matchAll(/(?:^|\s)([a-eđ1-5])[.\-)]\s+([\s\S]*?)(?=(?:\s+[a-eđ1-5][.\-)]\s+)|$)/gi)];
    for (const m of inlineMatches) {
      const lbl = normLbl(m[1]);
      const txt = cleanSpaces(m[2]);
      if (txt && !map[lbl]) map[lbl] = txt;
    }
    const lines = stemStr.split(/\n+/);
    for (const line of lines) {
      const t = line.trim();
      const m = t.match(/^([a-eđ1-5])[.):-]\s*(.+)$/i) || t.match(/^([a-eđ])\s+([A-Z].{8,})$/);
      if (m) {
        const lbl = normLbl(m[1]);
        if (!map[lbl]) map[lbl] = cleanSpaces(m[2]);
      }
    }
  }
  return map;
}

function detectCohesionClue(text, stepIdx, totalSteps) {
  for (const rule of COHESION_MARKERS) {
    if (rule.re.test(text)) return rule.clue;
  }
  if (stepIdx === 0 && text.includes('?')) return 'Câu hỏi / Lời khen mở đầu hội thoại';
  if (stepIdx === 0) return 'Câu mở đầu giới thiệu chủ đề';
  if (stepIdx === totalSteps - 1) return 'Câu kết chốt ý / phản hồi cuối';
  return 'Câu triển khai nối tiếp mạch logic';
}

function buildArrangementXRay(q) {
  const corrKey = q.correct_answer || 'A';
  const seqStr = cleanSpaces(q.options?.[corrKey] || '');
  const cleanedSeq = seqStr.toLowerCase().replace(/[^a-e1-5\-–—>.\s,]/g, '');
  let order = cleanedSeq
    .split(/[\-–—>.\s,]+/)
    .map((s) => s.trim())
    .filter((s) => /^[a-e1-5]$/.test(s));
  if (order.length < 3 && /^[a-e1-5.\-\s]+$/.test(cleanedSeq)) {
    const chars = cleanedSeq.replace(/[^a-e1-5]/g, '').split('');
    if (chars.length >= 3 && chars.length <= 5) order = chars;
  }

  const uttMap = parseUtterances(q);
  const steps = order.map((lbl, idx) => {
    const text = uttMap[lbl] || `Câu (${lbl})`;
    const role =
      idx === 0
        ? 'Mở đầu'
        : idx === order.length - 1
        ? 'Kết thúc'
        : `Nối tiếp ${idx + 1}`;
    const clue = detectCohesionClue(text, idx, order.length);
    return {
      label: lbl,
      role,
      connector_clue: clue,
      preview: text.length > 135 ? `${text.slice(0, 132)}…` : text,
    };
  });

  const first = steps[0];
  const last = steps[steps.length - 1];
  const role = resolveGrammaticalRole(q);
  const arrowSeq = order.join(' → ') || seqStr;

  const causalBridge =
    first && last
      ? `Bắt đầu bằng (${first.label}) [${first.connector_clue}], nối mạch logic qua ${Math.max(0, steps.length - 2)} bước trung gian và chốt lại ở (${last.label}) [${last.connector_clue}] ➔ Trật tự đúng (${corrKey}): ${arrowSeq}.`
      : `Sắp xếp theo mạch liên kết ngữ nghĩa và từ nối ➔ Chọn (${corrKey}): ${arrowSeq}.`;

  return {
    xray_mode: 'arrangement_flow',
    left_context: first ? `(${first.label}) ${first.preview}` : '',
    blank_slot: arrowSeq,
    right_context: last && last !== first ? `(${last.label}) ${last.preview}` : '',
    left_anchor_words: first ? `Mở đầu (${first.label}): ${first.connector_clue}` : 'Mở đầu mạch văn',
    right_anchor_words: last ? `Chốt ý (${last.label}): ${last.connector_clue}` : 'Kết thúc mạch văn',
    required_grammatical_role: role,
    sequence_steps: steps,
    causal_bridge_vi: causalBridge,
    xray_pattern_display: `Mạch liên kết chuẩn: ${arrowSeq}`,
  };
}

function tokenizeContentWords(text) {
  return cleanSpaces(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function buildReadingXRay(q, passageText) {
  const corrKey = q.correct_answer || 'A';
  const corrText = cleanSpaces(q.options?.[corrKey] || '');
  const stem = cleanSpaces(q.stem || '');
  const role = resolveGrammaticalRole(q);

  // Detect paragraph reference in stem (e.g. "paragraph 2")
  const paraMatch = stem.match(/paragraph\s+(\d+)/i);
  const targetParaNum = paraMatch ? Number(paraMatch[1]) : null;
  const paragraphs = getParagraphs(passageText || '');
  const scopedText =
    targetParaNum && paragraphs[targetParaNum - 1]
      ? paragraphs[targetParaNum - 1]
      : passageText || '';

  // Detect quoted target word/phrase or insertion marker [I]-[IV]
  const quoteMatch = stem.match(/["“‘']([^"”’']{2,60})["”’']/);
  const insertionMatch = corrText.match(/^\[(I|II|III|IV)\]$/i);
  let targetPhrase = '';
  let readingFocusLabel = 'Tìm bằng chứng trực tiếp';

  if (insertionMatch) {
    targetPhrase = `[${insertionMatch[1].toUpperCase()}]`;
    readingFocusLabel = `Điền câu vào vị trí ${targetPhrase}`;
  } else if (/opposite in meaning/i.test(stem)) {
    targetPhrase = quoteMatch ? quoteMatch[1].trim() : '';
    readingFocusLabel = 'Tìm từ TRÁI NGHĨA trong ngữ cảnh';
  } else if (/closest in meaning|could be best replaced/i.test(stem)) {
    targetPhrase = quoteMatch ? quoteMatch[1].trim() : '';
    readingFocusLabel = 'Tìm từ ĐỒNG NGHĨA trong ngữ cảnh';
  } else if (/refers to/i.test(stem)) {
    targetPhrase = quoteMatch ? quoteMatch[1].trim() : '';
    readingFocusLabel = 'Quy chiếu đại từ về danh từ phía trước';
  } else if (/best paraphrases/i.test(stem)) {
    readingFocusLabel = 'Đối chiếu câu diễn đạt tương đương (Paraphrase)';
  } else if (/NOT mentioned|NOT true|EXCEPT/i.test(stem)) {
    readingFocusLabel = 'Loại trừ 3 chi tiết ĐÚNG có trong bài';
  } else if (/best summarises|best summarizes/i.test(stem)) {
    readingFocusLabel = targetParaNum ? `Tóm tắt ý chính Đoạn ${targetParaNum}` : 'Tóm tắt ý chính toàn bài';
  } else if (/inferred|infer/i.test(stem)) {
    readingFocusLabel = 'Suy luận logic từ dữ kiện bài đọc';
  }

  // Locate best evidence sentence
  let evidenceSentence = cleanSpaces(q.evidence_sentence_en || '');
  let foundParaNum = targetParaNum;

  if (!evidenceSentence && passageText) {
    const allBodyText = paragraphs.join('\n');
    const scopedSentences = splitSentences(scopedText);
    const allSentences = splitSentences(allBodyText || passageText);

    // Priority 1: Exact insertion marker [I]..[IV] (extract from joined paragraph so soft line-wraps never truncate)
    if (insertionMatch) {
      const hit = allSentences.find((s) => s.text.includes(targetPhrase));
      if (hit) {
        evidenceSentence = hit.text;
        foundParaNum = hit.paraIndex;
      } else {
        const flatPassage = cleanSpaces(passageText);
        const rawIdx = flatPassage.indexOf(targetPhrase);
        if (rawIdx >= 0) {
          const before = flatPassage.slice(Math.max(0, rawIdx - 220), rawIdx);
          const after = flatPassage.slice(rawIdx, Math.min(flatPassage.length, rawIdx + 220));
          const bCut = before.lastIndexOf('. ');
          const aCut = after.search(/[.!?](?:\s|$)/);
          const leftPart = bCut >= 0 ? before.slice(bCut + 2) : before;
          const rightPart = aCut > targetPhrase.length ? after.slice(0, aCut + 1) : after;
          evidenceSentence = cleanSpaces(`${leftPart}${rightPart}`);
          const paraIdx = paragraphs.findIndex((p) => p.includes(targetPhrase));
          if (paraIdx >= 0) foundParaNum = paraIdx + 1;
        } else {
          // Marker was omitted in OCR PDF — clear targetPhrase so UI doesn't expect literal highlight; match inserted quote instead
          targetPhrase = '';
        }
      }
    }

    // Priority 2: Exact quoted target phrase (search sentences, then direct flat passage window)
    if (!evidenceSentence && targetPhrase) {
      const escaped = targetPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'i');
      const hit =
        scopedSentences.find((s) => re.test(s.text)) ||
        allSentences.find((s) => re.test(s.text)) ||
        allSentences.find((s) => s.text.toLowerCase().includes(targetPhrase.toLowerCase()));
      if (hit) {
        evidenceSentence = hit.text;
        foundParaNum = targetParaNum || hit.paraIndex;
      } else {
        const flatPassage = cleanSpaces(passageText);
        const idx = flatPassage.toLowerCase().indexOf(targetPhrase.toLowerCase());
        if (idx >= 0) {
          const start = Math.max(0, idx - 140);
          const end = Math.min(flatPassage.length, idx + targetPhrase.length + 140);
          evidenceSentence = cleanSpaces(flatPassage.slice(start, end));
        } else {
          // Quoted phrase is a paraphrase not verbatim in passage
          targetPhrase = '';
        }
      }
    }

    // Priority 3: Highest lexical overlap with correct option + stem
    const pool = scopedSentences.length > 0 ? scopedSentences : allSentences;
    if (!evidenceSentence && pool.length > 0) {
      const queryWords = new Set([
        ...tokenizeContentWords(corrText),
        ...tokenizeContentWords(stem),
      ]);
      let bestScore = -1;
      let bestHit = pool[0];
      for (const s of pool) {
        if (s.text.length < 28) continue;
        const sWords = tokenizeContentWords(s.text);
        let score = 0;
        for (const w of sWords) {
          if (queryWords.has(w)) score += 1;
        }
        if (score > bestScore) {
          bestScore = score;
          bestHit = s;
        }
      }
      evidenceSentence = bestHit.text;
      foundParaNum = targetParaNum || bestHit.paraIndex;
    }
  }

  // Ensure evidence sentence is never too short (<25) or too long (>420)
  if (evidenceSentence.length > 420) {
    evidenceSentence = evidenceSentence.slice(0, 405).replace(/\s+\S*$/, '') + '…';
  }
  if (evidenceSentence.length < 25 && passageText) {
    if (targetPhrase && passageText.toLowerCase().includes(targetPhrase.toLowerCase())) {
      const flatP = cleanSpaces(passageText);
      const idx = flatP.toLowerCase().indexOf(targetPhrase.toLowerCase());
      evidenceSentence = cleanSpaces(flatP.slice(Math.max(0, idx - 110), Math.min(flatP.length, idx + targetPhrase.length + 140)));
    } else {
      const fallbackSent = splitSentences(passageText).find((s) => s.text.length >= 30);
      if (fallbackSent) evidenceSentence = fallbackSent.text.slice(0, 400);
    }
  }

  // Split evidenceSentence around targetPhrase if found
  let leftContext = evidenceSentence;
  let blankSlot = targetPhrase || corrText;
  let rightContext = '';
  if (evidenceSentence && targetPhrase) {
    const idx = evidenceSentence.toLowerCase().indexOf(targetPhrase.toLowerCase());
    if (idx >= 0) {
      leftContext = cleanSpaces(evidenceSentence.slice(0, idx));
      blankSlot = evidenceSentence.slice(idx, idx + targetPhrase.length);
      rightContext = cleanSpaces(evidenceSentence.slice(idx + targetPhrase.length));
    }
  }

  const paraBadge = foundParaNum ? `Đoạn ${foundParaNum}` : 'Bài đọc';
  const causalBridge = `${readingFocusLabel} tại ${paraBadge}${targetPhrase ? ` (điểm chốt: "${targetPhrase}")` : ''} ➔ Đối chiếu cho thấy đáp án (${corrKey}) "${corrText.length > 90 ? corrText.slice(0, 87) + '…' : corrText}" chính xác nhất.`;

  return {
    xray_mode: 'reading_evidence',
    paragraph_ref: paraBadge,
    reading_focus_vi: readingFocusLabel,
    target_phrase: targetPhrase || null,
    evidence_sentence_en: evidenceSentence,
    left_context: leftContext,
    blank_slot: blankSlot,
    right_context: rightContext,
    left_anchor_words: `${paraBadge} · ${readingFocusLabel}`,
    right_anchor_words: `Đáp án (${corrKey})`,
    required_grammatical_role: role,
    causal_bridge_vi: causalBridge,
    xray_pattern_display: `${paraBadge} ➔ [${readingFocusLabel}] ➔ (${corrKey})`,
  };
}

function isArrangementQuestion(q) {
  const stype = String(q.section_type || '').toUpperCase();
  if (stype.includes('ARRANGEMENT')) return true;
  if (Array.isArray(q.utterances) && q.utterances.length >= 2) return true;
  const corrOpt = cleanSpaces(q.options?.[q.correct_answer] || '');
  if (/^[a-e1-5](?:\s*[-–—>]\s*[a-e1-5]){2,4}$/i.test(corrOpt)) return true;
  return false;
}

function generateXRayForQuestion(q, passageMap) {
  const stype = String(q.section_type || '').toUpperCase();
  const p = q.passage_id ? passageMap.get(q.passage_id) : null;
  const passageText = p?.text || p?.content_en || '';
  const num = Number(q.number || 0);

  if (isArrangementQuestion(q)) {
    return buildArrangementXRay(q);
  }
  // If passage explicitly contains (N) blank, it is ALWAYS a cloze question even if section_type was mislabeled
  if (passageText && new RegExp(`\\(${num}\\)`).test(passageText)) {
    return buildClozeXRay(q, passageText);
  }
  if (stype.includes('CLOZE')) {
    return buildClozeXRay(q, passageText);
  }
  if (stype.includes('READING')) {
    return buildReadingXRay(q, passageText);
  }
  if (num >= 23 && num <= 40) {
    return buildReadingXRay(q, passageText);
  }
  return buildClozeXRay(q, passageText);
}

function enrichExamFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  const passageMap = new Map();
  for (const p of data.passages || []) {
    if (p.id) passageMap.set(p.id, p);
  }

  let count = 0;
  for (const q of data.questions || []) {
    if (!q.ai_analysis || typeof q.ai_analysis !== 'object') {
      q.ai_analysis = {};
    }
    q.ai_analysis.sentence_xray = generateXRayForQuestion(q, passageMap);
    count++;
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  return count;
}

function enrichArrayFile(filePath, key = 'questions') {
  if (!fs.existsSync(filePath)) return 0;
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const list = Array.isArray(data) ? data : (data[key] || data.items || []);
  const passageMap = new Map();
  for (const p of data.passages || []) {
    if (p.id) passageMap.set(p.id, p);
  }

  let count = 0;
  for (const q of list) {
    if (!q.ai_analysis || typeof q.ai_analysis !== 'object') {
      q.ai_analysis = {};
    }
    const localMap = new Map(passageMap);
    if (q.passage_text && q.passage_id) {
      localMap.set(q.passage_id, { id: q.passage_id, text: q.passage_text });
    } else if (q.passage_text) {
      q.passage_id = q.passage_id || '__inline__';
      localMap.set(q.passage_id, { id: q.passage_id, text: q.passage_text });
    }
    q.ai_analysis.sentence_xray = generateXRayForQuestion(q, localMap);
    count++;
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  return count;
}

function collectJsonFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectJsonFiles(full, out);
    else if (entry.name.endsWith('.json')) out.push(full);
  }
  return out;
}

function run() {
  const dirs = [
    { label: 'Original 20 (D:)', dir: 'D:/grammarproject/thpt/thpt_original_20/json' },
    { label: 'Corpus 79 (D:)', dir: 'D:/grammarproject/thpt/thpt_json/exams' },
    { label: 'Web Deployed 81 (public)', dir: path.resolve('public/data/thpt/exams') },
  ];

  for (const target of dirs) {
    if (!fs.existsSync(target.dir)) {
      console.log(`[SKIP] Missing: ${target.dir}`);
      continue;
    }
    const files = collectJsonFiles(target.dir);
    let totalQs = 0;
    for (const f of files) {
      totalQs += enrichExamFile(f);
    }
    console.log(`[OK] ${target.label}: ${files.length} exams, ${totalQs} questions enriched with sentence_xray`);
  }

  // Enrich drills
  const drillsDir = path.resolve('public/data/thpt/drills');
  if (fs.existsSync(drillsDir)) {
    const drillFiles = fs.readdirSync(drillsDir).filter((f) => f.endsWith('.json'));
    let drillQs = 0;
    for (const f of drillFiles) {
      drillQs += enrichArrayFile(path.join(drillsDir, f), 'questions');
    }
    console.log(`[OK] Drills (public): ${drillFiles.length} packs, ${drillQs} questions enriched`);
  }

  // Enrich diagnostic & twins
  const diagCount = enrichArrayFile(path.resolve('public/data/thpt/thpt_diagnostic_20q.json'), 'questions');
  console.log(`[OK] Diagnostic 20Q: ${diagCount} questions enriched`);

  const twinsPath = path.resolve('public/data/thpt/thpt_twins_lite.json');
  if (fs.existsSync(twinsPath)) {
    const twinsData = JSON.parse(fs.readFileSync(twinsPath, 'utf8'));
    let twinQs = 0;
    if (Array.isArray(twinsData.pool)) {
      for (const q of twinsData.pool) {
        if (!q.ai_analysis || typeof q.ai_analysis !== 'object') q.ai_analysis = {};
        const m = new Map();
        if (q.passage_text) {
          m.set('__inline__', { id: '__inline__', text: q.passage_text });
          q.passage_id = '__inline__';
        }
        q.ai_analysis.sentence_xray = generateXRayForQuestion(q, m);
        twinQs++;
      }
      fs.writeFileSync(twinsPath, JSON.stringify(twinsData, null, 2), 'utf8');
    }
    console.log(`[OK] Twins Lite: ${twinQs} questions enriched`);
  }
}

run();
