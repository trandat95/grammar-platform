/**
 * TOEIC Sentence X-Ray Role & Anchor Normalizer
 * Fixes 4 verified pedagogical clarity defects without mutating raw corpus JSON:
 * 1. Same-POS 4-option Vocabulary questions (4 distinct stems) labeled only as "Noun/Adj/Adv/Verb"
 *    -> clarifies "Từ vựng theo ngữ cảnh (4 ... cùng loại — xét nghĩa & cụm neo)"
 * 2. English-only academic jargon in required_grammatical_role -> clean Vietnamese
 * 3. Ambiguous "Plural Noun or 3rd-Person Singular Verb (-s/-es)" -> disambiguates Noun vs Verb
 * 4. Missing left/right anchor words -> extracts clean fallback anchors from stem/context_sentence
 */

const FUNCTION_WORD_SETS = {
  pronoun: new Set([
    "i", "me", "my", "mine", "myself",
    "you", "your", "yours", "yourself", "yourselves",
    "he", "him", "his", "himself",
    "she", "her", "hers", "herself",
    "it", "its", "itself",
    "we", "us", "our", "ours", "ourselves",
    "they", "them", "their", "theirs", "themselves",
    "who", "whom", "whose", "which", "that", "what", "whoever", "whichever",
  ]),
  preposition: new Set([
    "in", "on", "at", "by", "for", "with", "from", "to", "into", "onto", "of",
    "about", "above", "across", "after", "against", "along", "among", "around",
    "before", "behind", "below", "beneath", "beside", "between", "beyond", "during",
    "except", "inside", "near", "off", "outside", "over", "past", "since", "through",
    "throughout", "toward", "towards", "under", "until", "upon", "within", "without",
    "despite", "regarding", "concerning", "following", "including",
  ]),
  conjunction: new Set([
    "and", "but", "or", "nor", "so", "yet", "although", "though", "even though",
    "because", "since", "while", "whereas", "unless", "until", "if", "whether",
    "however", "therefore", "moreover", "furthermore", "nevertheless", "otherwise",
    "meanwhile", "consequently", "besides", "instead", "thus", "hence", "once", "as",
  ]),
};

const NOUN_PRECEDING_RE =
  /\b(the|a|an|this|that|these|those|my|your|his|her|its|our|their|some|any|many|several|few|all|both|other|various|numerous|additional|new|local|recent|potential|specific|more|most|of|for|with|from|to|in|on|at|by|about|regarding)\s*$/i;

const VERB_PRECEDING_RE =
  /\b(he|she|it|who|which|that|everyone|someone|nobody|each|company|department|manager|director|team|board|committee|system|program|policy|report|service|office|store|center|centre|hotel|airline|always|often|usually|currently|regularly|recently|already|never)\s*$/i;

function extractOptionTexts(options) {
  if (!options) return [];
  const raw = Array.isArray(options) ? options : Object.values(options);
  return raw
    .map((o) => (typeof o === "string" ? o : o?.text || o?.label || ""))
    .map((s) => String(s).replace(/^[A-D]\.\s*/i, "").trim())
    .filter(Boolean);
}

function normalizeStem(word) {
  return String(word || "")
    .toLowerCase()
    .replace(/^(to|be|been|being|have|has|had|will|would|can|could|should|must|may|might)\s+/i, "")
    .replace(/^(un|in|im|ir|dis|re|pre|non|mis|over|under)/, "")
    .replace(/(ingly|edly|ation|ition|ment|ness|able|ible|ious|eous|ally|ical|ship|ance|ence|ing|ed|es|ly|er|or|al|ic|ty|s)$/, "")
    .slice(0, 4);
}

function isDistinctStemVocabOptions(optTexts) {
  if (optTexts.length !== 4) return false;
  const lower = optTexts.map((w) => w.toLowerCase());
  // Exclude long clauses/sentences
  if (!lower.every((w) => w.split(/\s+/).length <= 2)) return false;
  // Exclude pronoun sets
  const pronounCount = lower.filter((w) => FUNCTION_WORD_SETS.pronoun.has(w)).length;
  if (pronounCount >= 3) return false;
  // Check distinct normalized stems (word-form & verb-tense questions share stems!)
  const stems = new Set(lower.map(normalizeStem).filter((s) => s.length >= 2));
  return stems.size === 4;
}

function detectFunctionWordCategory(optTexts) {
  const lower = optTexts.map((w) => w.toLowerCase());
  if (lower.filter((w) => FUNCTION_WORD_SETS.preposition.has(w)).length >= 3) return "Giới từ";
  if (lower.filter((w) => FUNCTION_WORD_SETS.conjunction.has(w)).length >= 3) return "Liên từ / Trạng từ nối";
  return null;
}

function disambiguatePluralNounOrVerb(role, leftAnchor, optTexts) {
  const lowerOpts = optTexts.map((w) => w.toLowerCase());
  // Check if options are clearly nouns or clearly verbs via left anchor context
  const looksLikeNounContext = NOUN_PRECEDING_RE.test(leftAnchor);
  const looksLikeVerbContext = VERB_PRECEDING_RE.test(leftAnchor);

  if (looksLikeNounContext && !looksLikeVerbContext) {
    return "Danh từ số nhiều";
  }
  if (looksLikeVerbContext && !looksLikeNounContext) {
    return "Động từ chia ngôi 3 số ít (-s/-es)";
  }
  // Heuristic fallback: if any option does not end in -s (e.g. uncountable noun 'furniture'), it's Noun!
  if (lowerOpts.length === 4 && lowerOpts.some((w) => !w.endsWith("s"))) {
    return "Danh từ";
  }
  return "Danh từ số nhiều";
}

function detectPosCategoryVi(roleText) {
  const r = String(roleText || "").toLowerCase();
  if (/danh từ số nhiều|plural noun/.test(r)) return "Danh từ số nhiều";
  if (/danh từ|noun/.test(r)) return "Danh từ";
  if (/trạng từ|adverb/.test(r)) return "Trạng từ";
  if (/tính từ|adjective/.test(r)) return "Tính từ";
  if (/phân từ|gerund|v-ing|v-ed|v3|động từ|verb/.test(r)) return "Động từ";
  if (/giới từ|preposition/.test(r)) return "Giới từ";
  if (/liên từ|conjunction|transition/.test(r)) return "Liên từ";
  return null;
}

function translateEnglishRoleToVi(rawRole) {
  let s = String(rawRole || "").trim();
  if (!s) return "Từ loại phù hợp";

  // Already has Vietnamese diacritics -> keep clean, just normalize common ugly hybrids
  const hasVi = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(s);
  if (hasVi) {
    return s
      .replace(/Plural Noun or 3rd-Person Singular Verb \(-s\/-es\)/gi, "Danh từ số nhiều / Động từ ngôi 3 số ít")
      .replace(/Adverb \(Trạng từ đuôi -ly\)/gi, "Trạng từ (đuôi -ly)")
      .replace(/Noun \(Danh từ\)/gi, "Danh từ")
      .replace(/Adjective \(Tính từ\)/gi, "Tính từ")
      .trim();
  }

  // Pure English role mappings (sorted from most specific to general)
  const rules = [
    [/^reflexive pronoun.*$/i, "Đại từ phản thân (làm tân ngữ / nhấn mạnh)"],
    [/^possessive adjective.*$/i, "Tính từ sở hữu (trước danh từ)"],
    [/^possessive pronoun.*$/i, "Đại từ sở hữu"],
    [/^object pronoun.*$/i, "Đại từ tân ngữ"],
    [/^subject pronoun.*$/i, "Đại từ chủ ngữ"],
    [/^relative pronoun.*$/i, "Đại từ quan hệ"],
    [/^indefinite pronoun.*$/i, "Đại từ bất định"],
    [/^base verb for imperative.*$/i, "Động từ nguyên mẫu (câu mệnh lệnh)"],
    [/^base verb.*$|^bare infinitive.*$|^verb \(base form\).*$/i, "Động từ nguyên mẫu (V-inf)"],
    [/^to-?infinitive.*$/i, "Động từ nguyên mẫu có 'to' (to-V)"],
    [/^v-ing\b.*$|^gerund.*$|^present participle.*$/i, "Danh động từ / Phân từ hiện tại (V-ing)"],
    [/^v-ed\/v3.*$|^past participle.*$/i, "Quá khứ đơn / Phân từ II (V-ed/V3)"],
    [/^past tense.*$|^simple past.*$/i, "Động từ thì Quá khứ đơn (V2/V-ed)"],
    [/^present tense.*$|^finite verb.*$/i, "Động từ chính chia theo thì & chủ ngữ"],
    [/^passive verb.*$/i, "Động từ dạng Bị động (be + V3/ed)"],
    [/^modal verb.*$/i, "Động từ khuyết thiếu (Modal Verb)"],
    [/^subject noun.*$/i, "Danh từ làm chủ ngữ"],
    [/^object noun.*$/i, "Danh từ làm tân ngữ"],
    [/^singular noun.*$/i, "Danh từ số ít"],
    [/^plural noun.*$/i, "Danh từ số nhiều"],
    [/^compound noun.*$/i, "Danh từ ghép"],
    [/^noun\b.*$/i, "Danh từ"],
    [/^comparative adjective.*$/i, "Tính từ so sánh hơn"],
    [/^superlative adjective.*$/i, "Tính từ so sánh nhất"],
    [/^adjective modifying noun\s*['"]?([^'"]+)['"]?$/i, "Tính từ bổ nghĩa cho danh từ '$1'"],
    [/^adjective\b.*$/i, "Tính từ"],
    [/^adverb \(transition\).*$|^conjunctive adverb.*$/i, "Trạng từ nối (liên kết mệnh đề)"],
    [/^adverb modifying.*$/i, "Trạng từ bổ nghĩa cho động từ / tính từ"],
    [/^adverb\b.*$/i, "Trạng từ"],
    [/^preposition\b.*$/i, "Giới từ"],
    [/^subordinating conjunction.*$/i, "Liên từ phụ thuộc (nối mệnh đề)"],
    [/^coordinating conjunction.*$/i, "Liên từ đẳng lập"],
    [/^conjunction\b.*$/i, "Liên từ"],
    [/^determiner\b.*$/i, "Từ hạn định (đứng trước danh từ)"],
    [/^quantifier\b.*$/i, "Lượng từ (đứng trước danh từ)"],
    [/^verb\b.*$/i, "Động từ"],
  ];

  for (const [pattern, replacement] of rules) {
    if (pattern.test(s)) {
      return s.replace(pattern, replacement);
    }
  }
  return s;
}

function extractFallbackAnchors(question) {
  const src = String(question?.stem || question?.context_sentence || "").trim();
  if (!src) return { left: "", right: "" };
  const match = src.match(/(.{0,45}?)(?:_{2,}|-{3,}|\[\s*blank\s*\]|\(\d+\))(.{0,45})/i);
  if (!match) return { left: "", right: "" };
  const leftWords = match[1].trim().split(/\s+/).slice(-3).join(" ");
  const rightWords = match[2].trim().split(/\s+/).slice(0, 3).join(" ");
  return { left: leftWords, right: rightWords };
}

/**
 * Normalizes a raw sentence_xray object for crystal-clear Vietnamese learner display.
 * Never mutates the original input object.
 */
export function normalizeSentenceXRay(rawXray, question = null) {
  if (!rawXray || typeof rawXray !== "object") return rawXray || null;

  const optTexts = extractOptionTexts(question?.options || question?.choices);
  let leftAnchor = String(rawXray.left_anchor_words || "").trim();
  let rightAnchor = String(rawXray.right_anchor_words || "").trim();

  // Fix #4: Fallback anchors if both are empty
  if (!leftAnchor && !rightAnchor && question) {
    const fb = extractFallbackAnchors(question);
    leftAnchor = fb.left;
    rightAnchor = fb.right;
  }

  let role = String(rawXray.required_grammatical_role || "").trim();

  // Fix #3: Disambiguate ambiguous "Plural Noun or 3rd-Person Singular Verb (-s/-es)"
  if (/plural noun or 3rd-person singular verb/i.test(role)) {
    role = disambiguatePluralNounOrVerb(role, leftAnchor, optTexts);
  } else {
    // Fix #2: Translate English-only academic jargon into clear Vietnamese
    role = translateEnglishRoleToVi(role);
  }

  // Fix #1: Same-POS 4-option Vocabulary clarification (4 distinct stems!)
  const alreadyMentionsVocab = /(từ vựng|ngữ cảnh|collocation|nghĩa|cả 4|4 đáp án|cụm từ)/i.test(role);
  let isSamePosVocab = false;

  if (!alreadyMentionsVocab && isDistinctStemVocabOptions(optTexts)) {
    const fnCat = detectFunctionWordCategory(optTexts);
    if (fnCat) {
      role = `${fnCat} theo ngữ cảnh (cả 4 đáp án cùng nhóm — xét quan hệ nghĩa)`;
      isSamePosVocab = true;
    } else {
      const posVi = detectPosCategoryVi(role);
      if (posVi) {
        role = `Từ vựng theo ngữ cảnh (4 ${posVi} cùng loại — xét nghĩa & cụm neo)`;
        isSamePosVocab = true;
      }
    }
  }

  return {
    ...rawXray,
    left_anchor_words: leftAnchor,
    right_anchor_words: rightAnchor,
    required_grammatical_role: role,
    is_same_pos_vocab: isSamePosVocab,
  };
}
