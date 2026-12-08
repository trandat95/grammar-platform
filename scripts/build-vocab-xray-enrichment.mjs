/**
 * Phase 2 — Vocab-to-TOEIC X-Ray Enrichment Builder
 * Links 1,919 flashcards with real Part 5/6 TOEIC X-Ray questions + Word Family siblings.
 * Strictly strips third-party trademarks (IP Hygiene Guardrail G8).
 *
 * Output: data/seo/vocab_xray_enrichment.json
 */

import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const FLASHCARDS_PATH = path.join(ROOT, "data", "toeic", "flashcards_lite.json");
const MASTER_PATH = path.join(ROOT, "data", "toeic", "ets_toeic_ai_grammar_master.json");
const CROSSLINKS_PATH = path.join(ROOT, "public", "data", "toeic-flashcards", "crosslinks.json");
const OUTPUT_PATH = path.join(ROOT, "data", "seo", "vocab_xray_enrichment.json");

const RESTRICTED = [
  /mai\s+lan\s+h[uư][oơ]ng/gi,
  /h[aà]\s+thanh\s+uy[eê]n/gi,
  /\bets\s*\d*\b/gi,
  /\bhacker\s*\d*\b/gi,
];

function sanitize(text) {
  if (typeof text !== "string" || !text) return "";
  let out = text;
  for (const re of RESTRICTED) {
    out = out.replace(re, "").replace(/\s{2,}/g, " ");
  }
  return out.trim();
}

function toWordSlug(word) {
  return String(word || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function deriveRoot(word) {
  const clean = String(word || "").toLowerCase().trim();
  if (clean.includes(" ") || clean.length < 4) return "";
  return clean
    .replace(/(ation|ition|ment|ness|able|ible|ive|ous|ful|less|ing|ed|er|or|ist|ize|ise|ify|ly|al|ic|s)$/i, "")
    .slice(0, 12);
}

function main() {
  const fcRaw = JSON.parse(fs.readFileSync(FLASHCARDS_PATH, "utf8"));
  const masterRaw = JSON.parse(fs.readFileSync(MASTER_PATH, "utf8"));
  const crosslinksRaw = fs.existsSync(CROSSLINKS_PATH)
    ? JSON.parse(fs.readFileSync(CROSSLINKS_PATH, "utf8"))
    : { flashcardToQuestions: {} };

  const flashcards = fcRaw.flashcards || [];
  const grammarBank = masterRaw.part5_part6_grammar_bank || [];
  const taxonomyMap = new Map();
  for (const t of masterRaw.grammar_taxonomy || []) {
    taxonomyMap.set(t.id, sanitize(t.name_vi || t.name_en || ""));
  }

  // Index grammar bank by ID and build inverted token index for fast matching
  const questionById = new Map();
  const tokenToQuestionIds = new Map();

  for (const q of grammarBank) {
    if (!q.id || !q.stem || !q.options || !q.correct_answer) continue;
    if (String(q.stem).length < 25 || String(q.stem).length > 260) continue;
    questionById.set(q.id, q);

    const optValues = Object.values(q.options || {}).join(" ");
    const combined = `${q.stem} ${optValues}`.toLowerCase();
    const tokens = new Set(combined.match(/[a-z]{4,}/g) || []);
    for (const tok of tokens) {
      if (!tokenToQuestionIds.has(tok)) tokenToQuestionIds.set(tok, []);
      tokenToQuestionIds.get(tok).push(q.id);
    }
  }

  // Build slug list matching vocab-loader.js deterministically
  const usedSlugs = new Set();
  const cardEntries = [];
  const rootGroups = new Map();

  for (const item of flashcards) {
    const word = sanitize(item.word || "");
    if (!word) continue;
    const baseSlug = toWordSlug(word) || `word-${item.id}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const entry = {
      id: Number(item.id || 0),
      slug,
      word,
      partOfSpeech: sanitize(item.part_of_speech || ""),
      meaningVi: sanitize(item.meaning_vi || ""),
    };
    cardEntries.push(entry);

    const root = deriveRoot(word);
    if (root.length >= 4) {
      if (!rootGroups.has(root)) rootGroups.set(root, []);
      rootGroups.get(root).push(entry);
    }
  }

  function projectQuestion(q) {
    const cleanOptions = {};
    for (const key of ["A", "B", "C", "D"]) {
      if (q.options?.[key]) cleanOptions[key] = sanitize(String(q.options[key]));
    }
    const rawExp = sanitize(q.explanation_vi || "");
    return {
      part: Number(q.part || 5),
      band: Number(q.target_score_band || 600),
      topicVi: taxonomyMap.get(q.primary_grammar_topic_id) || "Ngữ pháp & Từ vựng TOEIC",
      stem: sanitize(q.stem),
      options: cleanOptions,
      answer: String(q.correct_answer || "").trim().toUpperCase(),
      keyClue: sanitize(q.key_clue || "").slice(0, 140),
      explanationVi: rawExp.slice(0, 320),
    };
  }

  const bySlug = {};
  let withQuestions = 0;
  let with2PlusQuestions = 0;
  let withWordFamily = 0;
  const goldSlugs = [];

  for (const entry of cardEntries) {
    const candidateIds = new Set();

    // 1. Pre-computed high-signal crosslinks first
    const linked = crosslinksRaw.flashcardToQuestions?.[String(entry.id)] || [];
    for (const l of linked) {
      if (l?.id && questionById.has(l.id)) candidateIds.add(l.id);
    }

    // 2. Direct token match in Part 5/6 stems & options (prefer exact base word + plural/past)
    const lowerWord = entry.word.toLowerCase().trim();
    const forms = [lowerWord];
    if (!lowerWord.includes(" ") && lowerWord.length >= 4) {
      forms.push(`${lowerWord}s`, `${lowerWord}es`, `${lowerWord}ed`, `${lowerWord}ing`);
    }
    for (const form of forms) {
      const hits = tokenToQuestionIds.get(form) || [];
      for (const qid of hits) {
        if (candidateIds.size >= 12) break;
        candidateIds.add(qid);
      }
    }

    // Rank candidates: prefer Part 5 (standalone), has explanation_vi, word appears in options or stem
    const ranked = Array.from(candidateIds)
      .map((qid) => questionById.get(qid))
      .filter(Boolean)
      .map((q) => {
        let score = 0;
        if (Number(q.part) === 5) score += 40;
        if (q.explanation_vi && q.explanation_vi.length >= 40) score += 30;
        const optStr = Object.values(q.options || {}).join(" ").toLowerCase();
        if (optStr.includes(lowerWord)) score += 35; // tested directly as an option!
        if (String(q.stem || "").toLowerCase().includes(lowerWord)) score += 15;
        return { q, score };
      })
      .sort((a, b) => b.score - a.score);

    const selectedQuestions = [];
    const seenStems = new Set();
    for (const { q } of ranked) {
      if (selectedQuestions.length >= 3) break;
      const stemKey = String(q.stem || "").slice(0, 60).toLowerCase();
      if (seenStems.has(stemKey)) continue;
      seenStems.add(stemKey);
      selectedQuestions.push(projectQuestion(q));
    }

    // 3. Word Family from sibling flashcards sharing root
    const root = deriveRoot(entry.word);
    const family = root.length >= 4
      ? (rootGroups.get(root) || [])
          .filter((f) => f.slug !== entry.slug)
          .slice(0, 5)
          .map((f) => ({
            slug: f.slug,
            word: f.word,
            partOfSpeech: f.partOfSpeech,
            meaningVi: f.meaningVi,
          }))
      : [];

    if (selectedQuestions.length > 0) withQuestions++;
    if (selectedQuestions.length >= 2) with2PlusQuestions++;
    if (family.length > 0) withWordFamily++;

    if (selectedQuestions.length >= 1) {
      goldSlugs.push({
        slug: entry.slug,
        qCount: selectedQuestions.length,
        fCount: family.length,
      });
    }

    if (selectedQuestions.length > 0 || family.length > 0) {
      bySlug[entry.slug] = {
        questions: selectedQuestions,
        wordFamily: family,
      };
    }
  }

  // Sort goldSlugs by richness (3 questions + word family first)
  goldSlugs.sort((a, b) => b.qCount * 10 + b.fCount - (a.qCount * 10 + a.fCount));

  const payload = {
    generatedAt: new Date().toISOString().slice(0, 10),
    stats: {
      totalCards: cardEntries.length,
      enrichedWithQuestions: withQuestions,
      enrichedWith2PlusQuestions: with2PlusQuestions,
      enrichedWithWordFamily: withWordFamily,
      goldTier1Count: goldSlugs.length,
    },
    goldSlugsOrdered: goldSlugs.map((g) => g.slug),
    bySlug,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload), "utf8");

  const sizeKB = Math.round(fs.statSync(OUTPUT_PATH).size / 1024);
  console.log("Generated vocab_xray_enrichment.json:", payload.stats, `Size: ${sizeKB} KB`);
}

main();
