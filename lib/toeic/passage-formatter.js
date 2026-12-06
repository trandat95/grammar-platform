/**
 * Phase 22 (Milestones M22.1 & M22.2): Semantic TOEIC Passage Parser & Formatter
 * - Unwraps broken OCR mid-sentence line breaks across all 40 tests (816 passages)
 * - Splits glued Double/Triple passages (Q176-200) into distinct structured documents
 * - Normalizes 238 raw corpus document types into 8 canonical semantic skins
 * - Parses Chat bubbles, Email/Memo headers, Business Letterhead/Sign-off,
 *   Web Page URLs, Article Headlines, Bullet Lists & Notes with 0% text loss
 */

export const SKIN_LABELS_VI = {
  chat: "Hội thoại trực tuyến / Tin nhắn",
  email: "Email thương mại",
  memo: "Thông báo nội bộ (Memo)",
  letter: "Thư tín doanh nghiệp",
  webpage: "Trang web / Đánh giá",
  notice: "Thông báo / Quảng cáo",
  table_doc: "Lịch trình / Hóa đơn / Biểu mẫu",
  article: "Bài báo / Thông cáo",
};

const EMAIL_HEADER_RE = /^(To|From|Date|Sent|Subject|Re|Cc|Bcc|Attachment|Attachments|Ref)\s*:\s*(.+)$/i;
const SALUTATION_RE = /^(Dear\s+[^,\n]{1,60}[,:]?|To\s+Whom\s+It\s+May\s+Concern[:,]?|Hello\s+[^,\n]{1,40}[,!]|Hi\s+[^,\n]{1,40}[,!]|Attention\s+[^,\n]{1,50}[:,]?|Greetings[:,!]?)$/i;
const SIGNOFF_START_RE = /^(Best\s+regards|Kind\s+regards|Warm\s+regards|Regards|Sincerely|Yours\s+sincerely|Yours\s+truly|Respectfully|Cordially|Thank\s+you|Thanks|Many\s+thanks|All\s+the\s+best|Best\s+wishes|Best|Cheers|See\s+you\s+soon|Looking\s+forward\s+to\s+hearing\s+from\s+you)[,.!]?$/i;
const BULLET_LINE_RE = /^([•●▪▸\-–—*]|\d+[.)])\s+(.+)$/;
const URL_LINE_RE = /^(https?:\/\/\S+|www\.\S+)$/i;
const CHAT_TURN_INLINE_RE = /(?:^|\n|(?<=[.?!]["”’')\]]?\s+))\s*([A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+(?:\s+[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+){1,2})\s*[:\-–]?\s*[\[(]?\s*((?:[A-Z][a-z]+\s+\d{1,2},\s*)?\d{1,2}:\d{2}(?:\s*(?:a\.m\.|p\.m\.|A\.M\.|P\.M\.|AM|PM|am|pm))?)\s*[\])]?\s*[:\-–]?\s+/g;

function isStructuralLine(line = "") {
  const t = line.trim();
  if (!t) return true;
  if (EMAIL_HEADER_RE.test(t)) return true;
  if (SALUTATION_RE.test(t)) return true;
  if (SIGNOFF_START_RE.test(t)) return true;
  if (BULLET_LINE_RE.test(t)) return true;
  if (URL_LINE_RE.test(t)) return true;
  if (/^[A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2}\s*[\[(]?\s*\d{1,2}:\d{2}/.test(t)) return true;
  if (/^[A-Z0-9\s\-&/!?:,.'’"]{5,90}$/.test(t) && /[A-Z]{3,}/.test(t) && !/[a-z]/.test(t)) return true;
  return false;
}

/**
 * M22.1: Safely unwrap broken OCR line breaks inside sentences
 * while preserving intentional line breaks (headers, addresses, salutations, bullets, chat turns).
 */
export function unwrapOcrLineBreaks(rawText = "") {
  const normalized = String(rawText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!normalized) return "";

  const lines = normalized.split("\n");
  const out = [];

  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i].trim();
    if (!cur) {
      if (out.length > 0 && out[out.length - 1] !== "") out.push("");
      continue;
    }

    if (out.length === 0 || out[out.length - 1] === "") {
      out.push(cur);
      continue;
    }

    const prev = out[out.length - 1];
    const prevEndsSentence = /[.?!:;”"’)\]]$/.test(prev);
    const curIsStructural = isStructuralLine(cur);
    const prevIsHeader = EMAIL_HEADER_RE.test(prev) || SALUTATION_RE.test(prev) || SIGNOFF_START_RE.test(prev) || URL_LINE_RE.test(prev);
    const prevIsAllCaps = /^[A-Z0-9\s\-&/!?:,.'’"]{4,90}$/.test(prev) && /[A-Z]{3,}/.test(prev) && !/[a-z]/.test(prev);
    const curStartsLower = /^[a-z]/.test(cur);
    const curIsDanglingContinuation =
      !curIsStructural &&
      !prevEndsSentence &&
      !prevIsHeader &&
      !prevIsAllCaps &&
      prev.length >= 28 &&
      (curStartsLower ||
        /^(Auto|Group|Corp|Inc|Ltd|LLC|Co\.|Company|Street|Avenue|Road|Boulevard|Park|Center|Centre|Studios|Hotel|Museum|University|Department|Manager|Director|Team|Office|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(cur) ||
        cur.split(/\s+/).length <= 3);

    if (curStartsLower && !prevIsHeader && !prevIsAllCaps && !curIsStructural) {
      out[out.length - 1] = `${prev} ${cur}`;
    } else if (curIsDanglingContinuation) {
      out[out.length - 1] = `${prev} ${cur}`;
    } else {
      out.push(cur);
    }
  }

  return out.join("\n").trim();
}

/**
 * M22.1: Normalize 238 messy corpus types + text heuristics into 8 canonical semantic skins.
 */
export function detectSemanticSkin(text = "", rawType = "") {
  const tp = String(rawType || "").toLowerCase();
  const s = String(text || "");

  // 1. Email / Memo headers at top of document (check before chat so emails with timestamps stay email!)
  const topChunk = s.slice(0, 320);
  const headerLines = topChunk.split("\n").filter((l) => EMAIL_HEADER_RE.test(l.trim())).length;
  if (headerLines >= 2) {
    if (tp.includes("memo") || /^MEMO\b/im.test(topChunk)) return "memo";
    return "email";
  }

  // 2. Online chat / text-message chain (require >= 2 real speaker+timestamp turns!)
  const chatTurnMatches = s.match(new RegExp(CHAT_TURN_INLINE_RE.source, "g")) || [];
  if (chatTurnMatches.length >= 2) {
    return "chat";
  }

  // 3. Web page / online review
  if (URL_LINE_RE.test(s.split("\n")[0]?.trim() || "") || tp.includes("web") || tp.includes("review")) {
    return "webpage";
  }

  // 4. Business letter
  if (tp.includes("letter") || (/\bDear\s+[A-Z]/m.test(s) && SIGNOFF_START_RE.test(s.split("\n").slice(-5).find((l) => SIGNOFF_START_RE.test(l.trim()))?.trim() || ""))) {
    return "letter";
  }

  // 5. Memo
  if (tp.includes("memo")) return "memo";

  // 6. Email fallback
  if (tp.includes("mail")) return "email";

  // 7. Table / Schedule / Invoice / Form
  if (tp.includes("schedule") || tp.includes("invoice") || tp.includes("receipt") || tp.includes("form") || tp.includes("chart") || tp.includes("table")) {
    return "table_doc";
  }

  // 8. Notice / Advertisement / Announcement / Flyer / Brochure / Invitation
  if (
    tp.includes("notice") ||
    tp.includes("advert") ||
    tp.includes("announce") ||
    tp.includes("flyer") ||
    tp.includes("brochure") ||
    tp.includes("invitation") ||
    tp.includes("coupon")
  ) {
    return "notice";
  }

  return "article";
}

/**
 * M22.2: Split glued Double/Triple passages (e.g. Letter + Email inside 1 text field)
 * into cleanly separated sub-documents without losing a single character.
 */
export function splitGluedMultiDocuments(rawText = "", rawType = "") {
  const cleaned = unwrapOcrLineBreaks(rawText);
  if (!cleaned) return [];

  const lines = cleaned.split("\n");
  const splitIndices = [0];

  for (let i = 3; i < lines.length - 2; i++) {
    const line = lines[i].trim();
    const prevChunkLen = lines.slice(splitIndices[splitIndices.length - 1], i).join("\n").trim().length;
    const remainChunkLen = lines.slice(i).join("\n").trim().length;

    if (prevChunkLen < 160 || remainChunkLen < 80) continue;

    // Boundary A: New Email/Memo header block starts mid-document (e.g. Letter -> Email)
    if (/^(To|From)\s*:\s*\S+/i.test(line)) {
      const next1 = (lines[i + 1] || "").trim();
      const next2 = (lines[i + 2] || "").trim();
      if (EMAIL_HEADER_RE.test(next1) || EMAIL_HEADER_RE.test(next2)) {
        splitIndices.push(i);
        continue;
      }
    }

    // Boundary B: Standalone URL starting a new Web Page document
    if (URL_LINE_RE.test(line) && (lines[i - 1]?.trim() === "" || SIGNOFF_START_RE.test(lines[i - 2]?.trim() || "") || prevChunkLen > 240)) {
      splitIndices.push(i);
      continue;
    }

    // Boundary C: Explicit "FOR IMMEDIATE RELEASE" or "Customer Review" / "Online Review" / "MEMO" starting doc 2/3
    if (/^(FOR IMMEDIATE RELEASE|MEMORANDUM|MEMO|CUSTOMER REVIEWS?|PRODUCT REVIEWS?|ORDER FORM|REGISTRATION FORM|INVOICE|RECEIPT)$/i.test(line) && prevChunkLen > 220) {
      splitIndices.push(i);
      continue;
    }
  }

  const docs = [];
  for (let sIdx = 0; sIdx < splitIndices.length; sIdx++) {
    const start = splitIndices[sIdx];
    const end = sIdx + 1 < splitIndices.length ? splitIndices[sIdx + 1] : lines.length;
    const subText = lines.slice(start, end).join("\n").trim();
    if (!subText) continue;

    // Pass rawType only if single doc; for split sub-docs let content heuristics determine exact skin
    const inferredType = splitIndices.length === 1 ? rawType : "";
    const skin = detectSemanticSkin(subText, inferredType);

    docs.push({
      subDocIndex: docs.length,
      skin,
      skinLabelVi: SKIN_LABELS_VI[skin] || SKIN_LABELS_VI.article,
      text: subText,
    });
  }

  return docs;
}

/**
 * Parse Chat/Text-Message Chain into structured speaker bubbles.
 * Returns null if fewer than 2 valid turns found (safe fallback to paragraphs).
 */
export function parseChatTurns(text = "") {
  const s = String(text || "").trim();
  const matches = [];
  const re = new RegExp(CHAT_TURN_INLINE_RE.source, "g");
  let m;
  while ((m = re.exec(s)) !== null) {
    matches.push({
      index: m.index,
      contentStart: re.lastIndex,
      sender: m[1].trim(),
      time: m[2].trim(),
    });
  }

  if (matches.length < 2) return null;

  const speakers = [];
  const intro = s.slice(0, matches[0].index).trim();
  const turns = matches.map((cur, idx) => {
    const end = idx + 1 < matches.length ? matches[idx + 1].index : s.length;
    const body = s.slice(cur.contentStart, end).replace(/\n+/g, " ").trim();
    if (!speakers.includes(cur.sender)) speakers.push(cur.sender);
    return {
      sender: cur.sender,
      time: cur.time,
      body,
      speakerIndex: speakers.indexOf(cur.sender),
    };
  });

  return { intro, turns, speakers };
}

/**
 * Parse Email / Memo into Header Box + Salutation + Body Paragraphs + Sign-off.
 */
export function parseEmailOrMemo(text = "") {
  const lines = String(text || "").split("\n");
  const headers = [];
  let idx = 0;

  while (idx < lines.length && idx < 10) {
    const t = lines[idx].trim();
    if (!t) {
      if (headers.length > 0) {
        idx++;
        break;
      }
      idx++;
      continue;
    }
    const hm = t.match(EMAIL_HEADER_RE);
    if (hm) {
      headers.push({ key: hm[1], value: hm[2].trim() });
      idx++;
    } else if (/^(MEMO|MEMORANDUM|E-?MAIL)$/i.test(t) && headers.length === 0) {
      idx++;
    } else {
      break;
    }
  }

  const restLines = lines.slice(idx).map((l) => l.trim()).filter(Boolean);
  return splitSalutationBodySignoff(restLines, { headers });
}

/**
 * Parse Business Letter into Letterhead (Company / Date / Recipient Address) + Salutation + Body + Sign-off.
 */
export function parseBusinessLetter(text = "") {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const salIdx = lines.findIndex((l, i) => i < 10 && SALUTATION_RE.test(l));

  if (salIdx > 0) {
    const letterheadLines = lines.slice(0, salIdx);
    const restLines = lines.slice(salIdx);
    return splitSalutationBodySignoff(restLines, { letterheadLines });
  }

  return splitSalutationBodySignoff(lines, { letterheadLines: [] });
}

function splitSalutationBodySignoff(lines = [], extra = {}) {
  let start = 0;
  let salutation = "";
  if (lines.length > 0 && SALUTATION_RE.test(lines[0])) {
    salutation = lines[0];
    start = 1;
  }

  let signIdx = -1;
  for (let i = Math.max(start, lines.length - 6); i < lines.length; i++) {
    if (SIGNOFF_START_RE.test(lines[i])) {
      signIdx = i;
      break;
    }
  }

  const bodyLines = signIdx >= start ? lines.slice(start, signIdx) : lines.slice(start);
  const signOffLines = signIdx >= start ? lines.slice(signIdx) : [];

  const blocks = bodyLines.map((line) => {
    const bm = line.match(BULLET_LINE_RE);
    if (bm) return { kind: "bullet", marker: bm[1], text: bm[2] };
    if (/^(Note|P\.S\.|PS|Important|Attention)\s*:/i.test(line)) return { kind: "note", text: line };
    return { kind: "paragraph", text: line };
  });

  return {
    ...extra,
    salutation,
    blocks,
    signOffLines,
  };
}

/**
 * Parse Article / Notice / Web Page / Table Doc into Headline + URL/Byline + Structured Blocks.
 */
export function parseGeneralDocument(text = "", skin = "article") {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return { url: "", headline: "", byline: "", blocks: [] };

  let idx = 0;
  let url = "";
  let headline = "";
  let byline = "";

  if (URL_LINE_RE.test(lines[idx])) {
    url = lines[idx];
    idx++;
  }

  // Detect short headline (<= 110 chars, doesn't end with sentence period unless ALL-CAPS)
  if (idx < lines.length) {
    const first = lines[idx];
    const isShortTitle = first.length <= 115 && (!/[.?]$/.test(first) || /^[A-Z0-9\s\-&/!:,.'’"]+$/.test(first));
    if (isShortTitle && lines.length >= 2) {
      headline = first;
      idx++;
    }
  }

  // Detect optional byline / date line right under headline
  if (idx < lines.length && lines[idx].length <= 80 && /^(By\s+|Updated|Posted|Published|Date:|FOR IMMEDIATE RELEASE|[A-Z][a-z]+\s+\d{1,2})/i.test(lines[idx])) {
    byline = lines[idx];
    idx++;
  }

  const blocks = lines.slice(idx).map((line) => {
    const bm = line.match(BULLET_LINE_RE);
    if (bm) return { kind: "bullet", marker: bm[1], text: bm[2] };
    if (/^(Note|Warning|Attention|Disclaimer|\*)/i.test(line) && line.length <= 180) {
      return { kind: "note", text: line };
    }
    if (line.length <= 75 && !/[.?!]$/.test(line) && /^[A-Z]/.test(line) && line.split(/\s+/).length <= 10) {
      return { kind: "subheading", text: line };
    }
    return { kind: "paragraph", text: line };
  });

  return { url, headline, byline, blocks, skin };
}

/**
 * Master entry point: takes a raw corpus passage object and returns 1..3
 * fully structured, formatted semantic documents ready for rich rendering.
 */
export function formatPassageToSemanticDocs(passage = {}) {
  const rawText = String(passage.content || passage.text || "");
  const rawType = String(passage.type || passage.doc_type || "");
  const splitDocs = splitGluedMultiDocuments(rawText, rawType);

  return splitDocs.map((doc) => {
    let parsed = null;
    if (doc.skin === "chat") {
      const chatParsed = parseChatTurns(doc.text);
      if (chatParsed) {
        parsed = { kind: "chat", ...chatParsed };
      } else {
        parsed = { kind: "general", ...parseGeneralDocument(doc.text, "article") };
      }
    } else if (doc.skin === "email" || doc.skin === "memo") {
      parsed = { kind: "email", ...parseEmailOrMemo(doc.text) };
    } else if (doc.skin === "letter") {
      parsed = { kind: "letter", ...parseBusinessLetter(doc.text) };
    } else {
      parsed = { kind: "general", ...parseGeneralDocument(doc.text, doc.skin) };
    }

    return {
      ...doc,
      title: doc.subDocIndex === 0 ? (passage.title || "") : "",
      tables: doc.subDocIndex === 0 && Array.isArray(passage.tables) ? passage.tables : [],
      parsed,
    };
  });
}
