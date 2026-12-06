/**
 * Phase 22 (Milestones M22.1 & M22.2): Semantic TOEIC Passage Parser & Formatter
 * - Unwraps broken OCR mid-sentence line breaks across all 40 tests (816 passages)
 * - Splits glued Double/Triple passages (Q176-200) into distinct structured documents
 * - Normalizes 238 raw corpus document types into 8 canonical semantic skins
 * - Parses Chat bubbles, Email/Memo headers, Business Letterhead/Sign-off,
 *   Web Page URLs, Article Headlines, Bullet Lists & Notes with 0% text loss
 */

export const SKIN_LABELS_VI = {
  chat: "Hội thoại Chat / Tin nhắn",
  email: "Email thương mại",
  memo: "Thông báo nội bộ (Memo)",
  letter: "Thư tín doanh nghiệp",
  webpage: "Trang web",
  review: "Đánh giá khách hàng",
  notice: "Thông báo / Quảng cáo",
  schedule: "Lịch trình / Sự kiện",
  form: "Biểu mẫu / Đăng ký",
  invoice: "Hóa đơn / Bảng giá",
  table_doc: "Bảng biểu / Biểu mẫu",
  article: "Bài báo / Thông cáo",
};

const EMAIL_HEADER_RE = /^(To|From|Date|Sent|Subject|Re|Cc|Bcc|Attachment|Attachments|Ref)\s*:\s*(.+)$/i;
const SALUTATION_RE = /^(Dear\s+[^,\n]{1,60}[,:]?|To\s+Whom\s+It\s+May\s+Concern[:,]?|Hello\s+[^,\n]{1,40}[,!]|Hi\s+[^,\n]{1,40}[,!]|Attention\s+[^,\n]{1,50}[:,]?|Greetings[:,!]?)$/i;
const SIGNOFF_START_RE = /^(Best\s+regards|Kind\s+regards|Warm\s+regards|Regards|Sincerely|Yours\s+sincerely|Yours\s+truly|Respectfully|Cordially|Thank\s+you|Thanks|Many\s+thanks|All\s+the\s+best|Best\s+wishes|Best|Cheers|See\s+you\s+soon|Looking\s+forward\s+to\s+hearing\s+from\s+you)[,.!]?$/i;
const BULLET_LINE_RE = /^([•●▪▸\-–—*]|\d+[.)])\s+(.+)$/;
const URL_LINE_RE = /^(https?:\/\/\S+|www\.\S+)$/i;
const NAV_BAR_RE = /^[^|]{2,28}(\s*\|\s*[^|]{2,32}){2,}$/;
const SCHEDULE_ROW_RE = /^(\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?\s*(?:a\.m\.|p\.m\.|A\.M\.|P\.M\.|AM|PM))\s+(.+)$/;
const REVIEW_META_RE = /^(Guest\s+review\s+by|Review\s+by|Reviewed\s+by|Posted\s+by|Written\s+by|Submitted\s+by|Customer\s+Review|Product\s+Review|Online\s+Review)\s*[:\-]/i;
const DOC_TITLE_KEYWORD_RE = /\b(Registration\s+Form|Order\s+Form|Application\s+Form|Survey\s+Form|Feedback\s+Form|Membership\s+Form|Reservation\s+Form|Return\s+Form|Class\s+Schedule|Event\s+Schedule|Schedule\s+of\s+Events|Upcoming\s+.*Classes|Itinerary|Invoice|Receipt|Order\s+Confirmation|Booking\s+Confirmation|E-?Ticket|Boarding\s+Pass|Price\s+List|Customer\s+Reviews?|Product\s+Reviews?|Online\s+Reviews?|Press\s+Release|Job\s+Posting|Job\s+Listing|Employee\s+Handbook|FAQ|Frequently\s+Asked\s+Questions)\b/i;
const CHAT_TURN_INLINE_RE = /(?:^|\n|(?<=[.?!]["”’')\]]?\s+))\s*([A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+(?:\s+[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+){1,2})\s*[:\-–]?\s*[\[(]?\s*((?:[A-Z][a-z]+\s+\d{1,2},\s*)?\d{1,2}:\d{2}(?:\s*(?:a\.m\.|p\.m\.|A\.M\.|P\.M\.|AM|PM|am|pm))?)\s*[\])]?\s*[:\-–]?\s+/g;

function isStructuralLine(line = "") {
  const t = line.trim();
  if (!t) return true;
  if (EMAIL_HEADER_RE.test(t)) return true;
  if (SALUTATION_RE.test(t)) return true;
  if (SIGNOFF_START_RE.test(t)) return true;
  if (BULLET_LINE_RE.test(t)) return true;
  if (URL_LINE_RE.test(t)) return true;
  if (NAV_BAR_RE.test(t)) return true;
  if (SCHEDULE_ROW_RE.test(t)) return true;
  if (REVIEW_META_RE.test(t)) return true;
  if (/^[A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2}\s*[\[(]?\s*\d{1,2}:\d{2}/.test(t)) return true;
  if (/^[A-Z0-9\s\-&/!?:,.'’"]{5,90}$/.test(t) && /[A-Z]{3,}/.test(t) && !/[a-z]/.test(t)) return true;
  return false;
}

/**
 * Inject missing newlines into OCR-flattened single-line / ultra-dense passages
 * (e.g. 2,500-char Triple Passages stored with 0 newlines) before clear structural anchors.
 */
function injectMissingStructuralBreaks(text = "") {
  const lineCount = text.split("\n").filter((l) => l.trim()).length;
  if (text.length < 450 || lineCount > 5) return text;

  return text
    .replace(/\s+(?=(?:To|From|Date|Sent|Subject|Attachment|Attachments|Cc)\s*:\s+\S)/gi, "\n")
    .replace(/\s+(?=(?:https?:\/\/|www\.)\S+)/gi, "\n")
    .replace(/(?<=[.?!:;])\s+(?=(?:Dear\s+[A-Z][^,\n]{1,45}[,:]|To\s+Whom\s+It\s+May\s+Concern[:,]))/g, "\n")
    .replace(/(?<=[.?!])\s+(?=(?:Best\s+regards|Kind\s+regards|Warm\s+regards|Best\s+wishes|Sincerely|Regards|Yours\s+sincerely|Yours\s+truly|Thank\s+you|Thanks)[,.!])/gi, "\n")
    .replace(/(?<=[.?!])\s+(?=(?:Customer\s+Reviews?|Online\s+Reviews?|Product\s+Reviews?|Guest\s+review\s+by:|Review\s+by:|Comment\s+Card|Order\s+Form|Registration\s+Form|Application\s+Form|Membership\s+Form|Survey\s+Form|Feedback\s+Form|INVOICE|RECEIPT|MEMORANDUM|MEMO\b))/gi, "\n");
}

/**
 * M22.1: Safely unwrap broken OCR line breaks inside sentences
 * while preserving intentional line breaks (headers, addresses, salutations, bullets, chat turns).
 */
export function unwrapOcrLineBreaks(rawText = "") {
  const normalized = injectMissingStructuralBreaks(
    String(rawText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim()
  );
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
    const curIsInlineUrlContinuation = URL_LINE_RE.test(cur.replace(/[.,;!?]+$/, "")) && !prevEndsSentence && prev.length >= 20;
    const curIsStructural = isStructuralLine(cur) && !curIsInlineUrlContinuation;
    const prevIsHeader = EMAIL_HEADER_RE.test(prev) || SALUTATION_RE.test(prev) || SIGNOFF_START_RE.test(prev) || URL_LINE_RE.test(prev);
    const prevIsAllCaps = /^[A-Z0-9\s\-&/!?:,.'’"]{4,90}$/.test(prev) && /[A-Z]{3,}/.test(prev) && !/[a-z]/.test(prev);
    const curStartsLower = /^[a-z]/.test(cur);
    const curIsDanglingContinuation =
      curIsInlineUrlContinuation ||
      (!curIsStructural &&
        !prevEndsSentence &&
        !prevIsHeader &&
        !prevIsAllCaps &&
        prev.length >= 28 &&
        (curStartsLower ||
          /^(Auto|Group|Corp|Inc|Ltd|LLC|Co\.|Company|Street|Avenue|Road|Boulevard|Park|Center|Centre|Studios|Hotel|Museum|University|Department|Manager|Director|Team|Office|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(cur) ||
          cur.split(/\s+/).length <= 3));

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

  // 3. Online review vs Web page
  if (
    s.split("\n").slice(0, 4).some((l) => REVIEW_META_RE.test(l.trim())) ||
    /\b(Customer\s+Review|Product\s+Review|Online\s+Review|Guest\s+review|Book\s+Review|★{2,})\b/i.test(s.slice(0, 220)) ||
    tp.includes("review")
  ) {
    return "review";
  }
  if (
    URL_LINE_RE.test(s.split("\n")[0]?.trim() || "") ||
    s.split("\n").slice(0, 4).some((l) => NAV_BAR_RE.test(l.trim())) ||
    tp.includes("web") ||
    tp.includes("blog") ||
    tp.includes("forum")
  ) {
    return "webpage";
  }

  // 3b. Form vs Invoice/Price List vs Schedule detected from content
  const scheduleRowCount = s.split("\n").filter((l) => SCHEDULE_ROW_RE.test(l.trim())).length;
  if (
    /\b(Registration Form|Order Form|Survey Form|Application Form|Feedback Form|Membership Form|Reservation Form|Return Form|Please fill in|Survey)\b/i.test(s.slice(0, 220)) ||
    /(Yes\s*[□☐■☑]|Payment method)/i.test(s)
  ) {
    return "form";
  }
  if (
    /\b(Invoice|Receipt|Order Confirmation|Booking Confirmation|Price List|Boarding Pass|E-?Ticket|Subtotal|Total Due)\b/i.test(s.slice(0, 220)) ||
    tp.includes("invoice") ||
    tp.includes("receipt") ||
    tp.includes("price")
  ) {
    return "invoice";
  }
  if (
    scheduleRowCount >= 3 ||
    /\b(Class Schedule|Event Schedule|Schedule of Events|Upcoming .*Classes|Itinerary|Agenda|Program)\b/i.test(s.slice(0, 220)) ||
    /Instructor\s*:.*Cost\s*:/i.test(s) ||
    tp.includes("schedule") ||
    tp.includes("itinerary")
  ) {
    return "schedule";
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
 * Infer expected document count from passage metadata (TOEIC Part 7 invariant):
 * - Part 6 (131-146) & Part 7 Single (147-175): 1 document
 * - Part 7 Double (176-185): 2 documents
 * - Part 7 Triple (186-200): 3 documents
 */
export function inferExpectedDocCount(passage = {}) {
  const nums = Array.isArray(passage.questions) ? passage.questions.map(Number).filter(Number.isFinite) : [];
  let minQ = nums.length > 0 ? Math.min(...nums) : null;
  if (minQ == null) {
    const idStr = String(passage.passage_group_id || passage.id || "");
    const m = idStr.match(/P?(\d{3})-(\d{3})/);
    if (m) minQ = Number(m[1]);
  }
  if (minQ == null) return null;
  if (minQ < 176) return 1;
  if (minQ < 186) return 2;
  return 3;
}

/**
 * M22.2 (Precision Scored Splitter): Split glued Double/Triple passages into exact
 * sub-documents without losing a single character, never over-splitting Single passages.
 */
export function splitGluedMultiDocuments(rawText = "", rawType = "", targetDocs = null) {
  const cleaned = unwrapOcrLineBreaks(rawText);
  if (!cleaned) return [];

  // Preserve blank-line gap flags while indexing non-empty lines
  const rawLines = cleaned.split("\n");
  const lines = [];
  const hasBlankBefore = [];
  let sawBlank = false;
  for (const rl of rawLines) {
    const t = rl.trim();
    if (!t) {
      sawBlank = true;
      continue;
    }
    lines.push(t);
    hasBlankBefore.push(sawBlank);
    sawBlank = false;
  }
  if (lines.length === 0) return [];

  // If OCR flattened an entire Double/Triple passage into 1..4 giant lines (>450 chars each),
  // split giant lines at clear sentence boundaries so both reading typography & doc splitting work cleanly.
  if (targetDocs && targetDocs >= 2 && lines.length < targetDocs * 3) {
    const expandedLines = [];
    const expandedBlank = [];
    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li];
      if (ln.length > 420) {
        const sentences = ln.split(/(?<=[.?!]["”’']?)\s+(?=[A-Z0-9"“])/).map((s) => s.trim()).filter(Boolean);
        let buf = "";
        for (let si = 0; si < sentences.length; si++) {
          const sent = sentences[si];
          if (buf && (buf.length + sent.length > 260 || /^(To|From|Date|Subject|Dear|Best|Sincerely|Regards|Thanks|Note|Review|Customer|Guest|Order|Registration|Comment|Invoice|Receipt)\b/i.test(sent))) {
            expandedLines.push(buf);
            expandedBlank.push(expandedLines.length === 1 ? hasBlankBefore[li] : true);
            buf = sent;
          } else {
            buf = buf ? `${buf} ${sent}` : sent;
          }
        }
        if (buf) {
          expandedLines.push(buf);
          expandedBlank.push(true);
        }
      } else {
        expandedLines.push(ln);
        expandedBlank.push(hasBlankBefore[li]);
      }
    }
    lines.length = 0;
    hasBlankBefore.length = 0;
    expandedLines.forEach((l, idx) => {
      lines.push(l);
      hasBlankBefore.push(expandedBlank[idx]);
    });
  }

  // Never split a confirmed Single Passage (Part 6 or Q147-175)
  if (targetDocs === 1) {
    const subText = lines.join("\n").trim();
    const skin = detectSemanticSkin(subText, rawType);
    return [{ subDocIndex: 0, skin, skinLabelVi: SKIN_LABELS_VI[skin] || SKIN_LABELS_VI.article, text: subText }];
  }

  // Score every potential boundary index
  const candidateScores = new Map();
  const addCandidate = (idx, score) => {
    if (idx <= 1 || idx >= lines.length - 1) return;
    const prev = candidateScores.get(idx) || 0;
    if (score > prev) candidateScores.set(idx, score);
  };

  for (let i = 2; i < lines.length - 1; i++) {
    const line = lines[i];
    const prev1 = lines[i - 1] || "";
    const prev2 = lines[i - 2] || "";
    const next1 = lines[i + 1] || "";
    const next2 = lines[i + 2] || "";
    const blankBonus = hasBlankBefore[i] ? 10 : 0;

    // Boundary A (100): New Email/Memo header block starts mid-document
    if (/^(To|From)\s*:\s*\S+/i.test(line) && (EMAIL_HEADER_RE.test(next1) || EMAIL_HEADER_RE.test(next2))) {
      addCandidate(i, 100);
      continue;
    }

    // Boundary B (96): Standalone URL starting a new Web Page document
    if (URL_LINE_RE.test(line)) {
      addCandidate(i, 96);
      continue;
    }

    // Boundary C (95): Website Navigation Bar ("Home | Slideshow | Facilities | Rates | Dining")
    if (NAV_BAR_RE.test(line)) {
      const prevIsTitle = prev1.length <= 65 && !/[.?!]$/.test(prev1) && !SIGNOFF_START_RE.test(prev1) && !EMAIL_HEADER_RE.test(prev1);
      addCandidate(prevIsTitle ? i - 1 : i, 95);
      continue;
    }

    // Boundary D (94): Explicit Form / Schedule / Review / Invoice / Receipt / Ticket / Press Release title
    if (line.length <= 165 && !/[.?!]$/.test(line) && DOC_TITLE_KEYWORD_RE.test(line)) {
      addCandidate(i, 94 + blankBonus);
      continue;
    }
    if (/^(FOR IMMEDIATE RELEASE|MEMORANDUM|MEMO|INVOICE|RECEIPT|ORDER CONFIRMATION|ITINERARY|TICKET|BOARDING PASS|SURVEY|FORUM|NOTICE|ANNOUNCEMENT)$/i.test(line)) {
      addCandidate(i, 92 + blankBonus);
      continue;
    }

    // Boundary E (90): Review metadata line ("Guest review by: ...", "Posted by: ...")
    if (REVIEW_META_RE.test(line)) {
      const prevIsTitle = prev1.length <= 85 && !/[.?!]$/.test(prev1) && !EMAIL_HEADER_RE.test(prev1);
      addCandidate(prevIsTitle ? i - 1 : i, 90);
      continue;
    }

    // Boundary F (88): Post-Sign-off document break (Email/Letter ends with "Best wishes, / Name / Title / Company")
    if (SIGNOFF_START_RE.test(line)) {
      let sigEnd = i + 1;
      let sigLines = 0;
      while (sigEnd < lines.length && sigLines < 4) {
        const cand = lines[sigEnd];
        if (
          EMAIL_HEADER_RE.test(cand) ||
          URL_LINE_RE.test(cand) ||
          NAV_BAR_RE.test(cand) ||
          DOC_TITLE_KEYWORD_RE.test(cand) ||
          REVIEW_META_RE.test(cand) ||
          SCHEDULE_ROW_RE.test(cand) ||
          cand.length > 62
        ) {
          break;
        }
        const afterCand = lines[sigEnd + 1] || "";
        const afterCand2 = lines[sigEnd + 2] || "";
        // Note: Do NOT break on DOC_TITLE_KEYWORD_RE.test(afterCand) because afterCand itself is Doc 2's title,
        // meaning cand (e.g. "Homestead Photo Club") still belongs to Doc 1's signature block!
        if (
          sigLines >= 1 &&
          (NAV_BAR_RE.test(afterCand) ||
            SCHEDULE_ROW_RE.test(afterCand) ||
            SCHEDULE_ROW_RE.test(afterCand2) ||
            /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\b/.test(afterCand))
        ) {
          break;
        }
        // Stop if cand itself looks like a new document title with colon (not a phone/email line)
        if (sigLines >= 1 && /:\s+\S+/.test(cand) && !/^(Tel|Phone|Fax|E-?mail|Ext)\s*:/i.test(cand)) {
          break;
        }
        sigEnd++;
        sigLines++;
      }
      if (sigEnd < lines.length - 1) {
        addCandidate(sigEnd, 88);
      }
      continue;
    }

    // Boundary G (85): Business Letterhead + Date + Salutation ("Dear ...") starting mid-document
    if (SALUTATION_RE.test(line) && i >= 4) {
      // Walk back up to 5 short letterhead/date/address lines
      let lhStart = i;
      for (let k = i - 1; k >= Math.max(2, i - 5); k--) {
        if (lines[k].length <= 58 && !/[.?!]$/.test(lines[k]) && !EMAIL_HEADER_RE.test(lines[k])) {
          lhStart = k;
        } else {
          break;
        }
      }
      if (lhStart >= 2 && !EMAIL_HEADER_RE.test(lines[lhStart - 1] || "")) {
        addCandidate(lhStart, 85);
      }
    }

    // Boundary H (84): Chat / Text-message chain starting mid-document
    if (/^[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+(?:\s+[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+){1,2}\s*[:\-–]?\s*[\[(]?\s*\d{1,2}:\d{2}/.test(line) &&
        !/^[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+(?:\s+[A-ZÀ-Ỹ][A-Za-zÀ-ỹ.'-]+){1,2}\s*[:\-–]?\s*[\[(]?\s*\d{1,2}:\d{2}/.test(prev1)) {
      addCandidate(i, 84);
      continue;
    }

    // Boundary I (82): Post-Schedule / Post-Footnote Headline transitioning into Article/Notice
    const wasScheduleOrNote =
      SCHEDULE_ROW_RE.test(prev1) ||
      (prev1.startsWith("*") && prev1.length <= 130) ||
      (SCHEDULE_ROW_RE.test(prev2) && prev1.length <= 140);
    if (
      wasScheduleOrNote &&
      !SCHEDULE_ROW_RE.test(line) &&
      line.length >= 12 &&
      line.length <= 95 &&
      !/[.?!]$/.test(line) &&
      /^[A-Z]/.test(line) &&
      next1.length >= 60
    ) {
      addCandidate(i, 82);
      continue;
    }

    // Boundary J (72 + blankBonus): Strong ALL-CAPS or Title-Case Headline after blank line + full paragraph before/after
    const isShortHeadline =
      line.length >= 8 &&
      line.length <= 88 &&
      !/[.?!,]$/.test(line) &&
      /^[A-Z0-9"“]/.test(line) &&
      !BULLET_LINE_RE.test(line) &&
      !SCHEDULE_ROW_RE.test(line);
    const isAllCapsHeadline = /^[A-Z0-9\s\-&/!?:,.'’"]{6,88}$/.test(line) && /[A-Z]{4,}/.test(line) && !/[a-z]/.test(line);
    // Also allow gentle sentence-break fallback when a confirmed Double/Triple still needs a split (e.g. single-line OCR blobs)
    if (isAllCapsHeadline && (hasBlankBefore[i] || /[.?!]$/.test(prev1))) {
      addCandidate(i, 76 + blankBonus);
    } else if (isShortHeadline && hasBlankBefore[i] && /[.?!]$/.test(prev1) && (next1.length >= 55 || EMAIL_HEADER_RE.test(next1))) {
      addCandidate(i, 70 + blankBonus);
    } else if (isShortHeadline && /[.?!]$/.test(prev1) && next1.length >= 45 && !/^(By|Date|Note|Page)\b/i.test(line)) {
      addCandidate(i, 66);
    } else if (hasBlankBefore[i] && (isShortHeadline || /[.?!]$/.test(prev1))) {
      addCandidate(i, isShortHeadline ? 58 : 48);
    } else if (targetDocs && targetDocs >= 2 && /[.?!]$/.test(prev1) && i >= 3 && i <= lines.length - 3) {
      addCandidate(i, 42);
    }
  }

  // Select top non-overlapping split boundaries
  const maxSplits = targetDocs && targetDocs >= 2 ? targetDocs - 1 : 2;
  const minThreshold = targetDocs && targetDocs >= 2 ? 42 : 82;

  const sortedCandidates = Array.from(candidateScores.entries())
    .filter(([, score]) => score >= minThreshold)
    .sort((a, b) => b[1] - a[1]);

  const chosen = [0];
  for (const [idx] of sortedCandidates) {
    if (chosen.length - 1 >= maxSplits) break;
    // Ensure minimum spacing (either >= 2 lines, or 1 long line >= 160 chars, and total >= 85 chars)
    const testSplits = [...chosen, idx].sort((a, b) => a - b);
    let valid = true;
    for (let s = 0; s < testSplits.length; s++) {
      const segStart = testSplits[s];
      const segEnd = s + 1 < testSplits.length ? testSplits[s + 1] : lines.length;
      const segLen = lines.slice(segStart, segEnd).join("\n").length;
      if ((segEnd - segStart < 2 && segLen < 160) || segLen < 85) {
        valid = false;
        break;
      }
    }
    if (valid) chosen.push(idx);
  }

  // Final balanced fallback if a confirmed Double/Triple passage still needs 1 more split
  if (targetDocs && targetDocs >= 2 && chosen.length < targetDocs && lines.length >= targetDocs) {
    for (let i = 1; i < lines.length; i++) {
      if (chosen.length >= targetDocs) break;
      if (chosen.includes(i)) continue;
      const testSplits = [...chosen, i].sort((a, b) => a - b);
      let valid = true;
      for (let s = 0; s < testSplits.length; s++) {
        const segStart = testSplits[s];
        const segEnd = s + 1 < testSplits.length ? testSplits[s + 1] : lines.length;
        const segLen = lines.slice(segStart, segEnd).join("\n").length;
        if (segLen < 85) {
          valid = false;
          break;
        }
      }
      if (valid) chosen.push(i);
    }
  }

  const splitIndices = chosen.sort((a, b) => a - b);
  const docs = [];
  for (let sIdx = 0; sIdx < splitIndices.length; sIdx++) {
    const start = splitIndices[sIdx];
    const end = sIdx + 1 < splitIndices.length ? splitIndices[sIdx + 1] : lines.length;
    const subText = lines.slice(start, end).join("\n").trim();
    if (!subText) continue;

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

  const blocks = [];
  for (const line of lines.slice(idx)) {
    // 1. Website navigation bar: "Home | Slideshow | Facilities | Rates | Dining"
    if (NAV_BAR_RE.test(line)) {
      blocks.push({
        kind: "navbar",
        items: line.split("|").map((x) => x.trim()).filter(Boolean),
      });
      continue;
    }

    // 2. Review metadata: "Guest review by: Jamie Wilder (jwilder@nwpostal.com)"
    if (REVIEW_META_RE.test(line)) {
      blocks.push({ kind: "review_meta", text: line });
      continue;
    }

    // 3. Schedule time row: "7:15 P.M. Opening remarks will be given by..."
    const sm = line.match(SCHEDULE_ROW_RE);
    if (sm) {
      const rest = sm[2].trim();
      const colonIdx = rest.indexOf(":");
      if (colonIdx > 1 && colonIdx <= 34) {
        blocks.push({
          kind: "schedule_row",
          time: sm[1].trim(),
          label: rest.slice(0, colonIdx).trim(),
          text: rest.slice(colonIdx + 1).trim(),
        });
      } else {
        blocks.push({
          kind: "schedule_row",
          time: sm[1].trim(),
          label: "",
          text: rest,
        });
      }
      continue;
    }

    // 4. OCR-flattened course/schedule entries with repeated "Instructor: ... Cost: $..."
    if (/Instructor\s*:.*Cost\s*:/i.test(line)) {
      const entries = line.split(/(?<=\$\d+(?:\.\d{2})?)\s+(?=[A-Z])/).map((e) => e.trim()).filter(Boolean);
      for (const entry of entries) {
        const cm = entry.match(/^(.+?)\s+Instructor\s*:\s*(.+?)\s+Cost\s*:\s*(\S+.*)$/i);
        if (cm) {
          blocks.push({
            kind: "course_row",
            title: cm[1].trim(),
            instructor: cm[2].trim(),
            cost: cm[3].trim(),
          });
        } else {
          blocks.push({ kind: "paragraph", text: entry });
        }
      }
      continue;
    }

    // 5. OCR-flattened Form field lines: "Name Raymond Hardy Address 2094..." / "Phone ... E-mail ..." / "Course ... Payment method ..."
    if (
      /^(Name|Full Name|Applicant Name|Phone|Telephone|E-?mail|Address|Course|Class|Payment method|Date|Order\s*#|Invoice\s*#|Account\s*#|Confirmation\s*#|Quantity|Total)\b/i.test(line) &&
      line.length <= 160 &&
      !/[.?!]$/.test(line)
    ) {
      const FIELD_SPLIT_RE = /\s+(?=(?:Address|Phone|Telephone|E-?mail|Course|Class|Payment method|Date|Zip|City|State|Quantity|Total|Price)\b)/g;
      const parts = line.split(FIELD_SPLIT_RE).map((p) => p.trim()).filter(Boolean);
      for (const part of parts) {
        const fm = part.match(/^(Full Name|Applicant Name|Payment method|Order\s*#|Invoice\s*#|Account\s*#|Confirmation\s*#|Name|Address|Phone|Telephone|E-?mail|Course|Class|Date|Quantity|Total|Price)\s*:?\s+(.+)$/i);
        if (fm) {
          blocks.push({ kind: "form_field", label: fm[1].trim(), value: fm[2].trim() });
        } else {
          blocks.push({ kind: "paragraph", text: part });
        }
      }
      continue;
    }

    // 6. Checkbox question inside a form: "Do you have ...? Yes □ No ■"
    if (/[□☐■☑✓]/.test(line)) {
      blocks.push({ kind: "form_checkbox", text: line });
      continue;
    }

    const bm = line.match(BULLET_LINE_RE);
    if (bm) {
      blocks.push({ kind: "bullet", marker: bm[1], text: bm[2] });
      continue;
    }
    if (/^(Note|Warning|Attention|Disclaimer|\*)/i.test(line) && line.length <= 180) {
      blocks.push({ kind: "note", text: line });
      continue;
    }
    if (line.length <= 75 && !/[.?!]$/.test(line) && /^[A-Z]/.test(line) && line.split(/\s+/).length <= 10) {
      blocks.push({ kind: "subheading", text: line });
      continue;
    }
    blocks.push({ kind: "paragraph", text: line });
  }

  // Post-pass: Zip OCR-flattened multi-day schedule headers + multi-time row + course_row items into a real HTML table
  const courseIndices = [];
  blocks.forEach((b, bi) => {
    if (b.kind === "course_row") courseIndices.push(bi);
  });
  if (courseIndices.length >= 3) {
    // Extract date tokens from headline or preceding paragraph (e.g. "May 8 (Mon)", "May 9 (Tues)")
    const DATE_TOKEN_RE = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}\s*\([A-Za-z.]+\)/g;
    const TIME_TOKEN_RE = /\d{1,2}:\d{2}\s*(?:A\.M\.|P\.M\.|a\.m\.|p\.m\.|AM|PM)/g;
    let dates = (headline.match(DATE_TOKEN_RE) || []);
    let times = [];
    const removeBlockIndices = new Set();

    // Clean dates out of headline if they were glued onto the headline
    if (dates.length >= 3) {
      headline = headline.replace(DATE_TOKEN_RE, "").replace(/\s{2,}/g, " ").trim();
    }

    for (let bi = 0; bi < courseIndices[0]; bi++) {
      const b = blocks[bi];
      const rawLine = b.kind === "schedule_row" ? `${b.time} ${b.label ? `${b.label}: ` : ""}${b.text}` : b.text || "";
      const foundDates = rawLine.match(DATE_TOKEN_RE) || [];
      const foundTimes = rawLine.match(TIME_TOKEN_RE) || [];
      if (foundDates.length >= 3 && dates.length === 0) {
        dates = foundDates;
        const leftoverTitle = rawLine.replace(DATE_TOKEN_RE, "").replace(/\s{2,}/g, " ").trim();
        if (leftoverTitle && !headline) headline = leftoverTitle;
        else if (leftoverTitle && leftoverTitle.length >= 12) {
          blocks[bi] = { kind: "subheading", text: leftoverTitle };
        } else {
          removeBlockIndices.add(bi);
        }
      } else if (foundTimes.length >= 3 && times.length === 0) {
        times = foundTimes;
        removeBlockIndices.add(bi);
      }
    }

    if (dates.length >= courseIndices.length || times.length >= courseIndices.length) {
      const headers = [];
      if (dates.length > 0) headers.push("Ngày");
      if (times.length > 0) headers.push("Giờ");
      headers.push("Khóa học", "Giảng viên", "Học phí");

      const rows = courseIndices.map((ci, rowIdx) => {
        const c = blocks[ci];
        const row = [];
        if (dates.length > 0) row.push(dates[rowIdx] || "—");
        if (times.length > 0) row.push(times[rowIdx] || "—");
        row.push(c.title, c.instructor, c.cost);
        return row;
      });

      const firstCourseIdx = courseIndices[0];
      courseIndices.forEach((ci) => removeBlockIndices.add(ci));

      const rebuilt = [];
      for (let bi = 0; bi < blocks.length; bi++) {
        if (bi === firstCourseIdx) {
          rebuilt.push({ kind: "inline_table", headers, rows });
        }
        if (!removeBlockIndices.has(bi)) {
          rebuilt.push(blocks[bi]);
        }
      }
      return { url, headline, byline, blocks: rebuilt, skin };
    }
  }

  return { url, headline, byline, blocks, skin };
}

/**
 * Master entry point: takes a raw corpus passage object and returns 1..3
 * fully structured, formatted semantic documents ready for rich rendering.
 */
export function formatPassageToSemanticDocs(passage = {}, options = {}) {
  const rawText = String(passage.content || passage.text || "");
  const rawType = String(passage.type || passage.doc_type || "");
  const expectedTotal = options.targetDocs ?? inferExpectedDocCount(passage);
  const splitDocs = splitGluedMultiDocuments(rawText, rawType, expectedTotal);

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

/**
 * Set-level formatter: respects exact TOEIC Single (1) / Double (2) / Triple (3) invariants
 * when a set already has multiple raw passage entries (prevents over-splitting!).
 */
export function formatPassageSetToSemanticDocs(passages = []) {
  if (!Array.isArray(passages) || passages.length === 0) return [];
  const expectedSetDocs = inferExpectedDocCount(passages[0]);

  // If raw passages already equal or exceed expected count (e.g. 3 raw docs for a Triple Passage), keep 1:1
  if (expectedSetDocs && passages.length >= expectedSetDocs) {
    return passages.flatMap((p) => formatPassageToSemanticDocs(p, { targetDocs: 1 }));
  }

  // If 1 raw passage holds all 2 or 3 glued documents, split to exact expectedSetDocs
  if (passages.length === 1) {
    return formatPassageToSemanticDocs(passages[0], { targetDocs: expectedSetDocs });
  }

  // If 2 raw passages hold 3 documents (1 is glued, 1 is single): pick the one whose type indicates combined docs or splits cleanest
  if (expectedSetDocs === 3 && passages.length === 2) {
    const t0 = String(passages[0].type || "").toLowerCase();
    const t1 = String(passages[1].type || "").toLowerCase();
    const hasAnd0 = /\band\b|_and_|,/.test(t0);
    const hasAnd1 = /\band\b|_and_|,/.test(t1);
    let gluedIdx = -1;
    if (hasAnd0 && !hasAnd1) gluedIdx = 0;
    else if (hasAnd1 && !hasAnd0) gluedIdx = 1;
    else {
      const len0 = String(passages[0].content || passages[0].text || "").length;
      const len1 = String(passages[1].content || passages[1].text || "").length;
      gluedIdx = len0 >= len1 ? 0 : 1;
    }

    const firstTry = passages.flatMap((p, idx) =>
      formatPassageToSemanticDocs(p, { targetDocs: idx === gluedIdx ? 2 : 1 })
    );
    if (firstTry.length === 3) return firstTry;

    // Fallback: try splitting the other passage if firstTry didn't reach 3
    const otherIdx = gluedIdx === 0 ? 1 : 0;
    const secondTry = passages.flatMap((p, idx) =>
      formatPassageToSemanticDocs(p, { targetDocs: idx === otherIdx ? 2 : 1 })
    );
    return secondTry.length === 3 ? secondTry : firstTry;
  }

  return passages.flatMap((p) => formatPassageToSemanticDocs(p));
}
