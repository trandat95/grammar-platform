/**
 * Milestone 5.3: Server-Only TOEIC Vocabulary SEO Loader (Read-Only)
 * - Reads data/toeic/flashcards_lite.json via fs (never bundled to client)
 * - STRICT Allowlist Projection: strips sources, source_title, source_url, color_hex
 * - Built-in Thin-Content Guard (isIndexable) + Wave-based Sitemap Rollout
 */

import fs from "fs";
import path from "path";
import { sanitizePublicText } from "./constants.js";
import { getAllConfusablePairs } from "./confusable-loader.js";

let _cachedVocab = null;
let _cachedEnrichment = null;

function loadVocabEnrichment() {
  if (_cachedEnrichment) return _cachedEnrichment;
  const enrichPath = path.join(process.cwd(), "data", "seo", "vocab_xray_enrichment.json");
  if (!fs.existsSync(enrichPath)) {
    _cachedEnrichment = { goldSlugsOrdered: [], bySlug: {}, stats: {} };
    return _cachedEnrichment;
  }
  try {
    _cachedEnrichment = JSON.parse(fs.readFileSync(enrichPath, "utf8"));
  } catch {
    _cachedEnrichment = { goldSlugsOrdered: [], bySlug: {}, stats: {} };
  }
  return _cachedEnrichment;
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

function loadVocabCatalog() {
  if (_cachedVocab) return _cachedVocab;
  const filePath = path.join(process.cwd(), "data", "toeic", "flashcards_lite.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));

  const usedSlugs = new Set();
  const cards = [];
  const bySlug = new Map();
  const byTopic = new Map();

  for (const item of raw.flashcards || []) {
    const word = sanitizePublicText(item.word || "");
    if (!word) continue;

    const baseSlug = toWordSlug(word) || `word-${item.id}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    // STRICT ALLOWLIST PROJECTION (never exposes sources, source_title, source_url)
    const projected = {
      id: Number(item.id || 0),
      slug,
      word,
      partOfSpeech: sanitizePublicText(item.part_of_speech || ""),
      ipaUs: sanitizePublicText(item.ipa_us || ""),
      meaningVi: sanitizePublicText(item.meaning_vi || ""),
      definitionEn: sanitizePublicText(item.definition_en || ""),
      collocation: sanitizePublicText(item.collocation || ""),
      exampleEn: sanitizePublicText(item.example_en || ""),
      exampleVi: sanitizePublicText(item.example_vi || ""),
      clozeSentenceEn: sanitizePublicText(item.cloze_sentence_en || ""),
      cefrLevel: sanitizePublicText(item.cefr_level || ""),
      toeicScoreBand: sanitizePublicText(item.toeic_score_band || ""),
      synonyms: Array.isArray(item.synonyms)
        ? item.synonyms.slice(0, 5).map((s) => sanitizePublicText(String(s))).filter(Boolean)
        : [],
      moduleId: sanitizePublicText(item.module_id || ""),
      moduleNameVi: sanitizePublicText(item.module_name_vi || ""),
      topicId: Number(item.topic_id || 0),
      topicNameVi: sanitizePublicText(item.topic_name_vi || ""),
    };

    // Thin-Content Guard (Phase 2 Enhanced):
    // Require real TOEIC X-Ray question enrichment (Tier-1 Gold = 1,432 words) for indexation.
    // Remaining ~487 words stay accessible to learners with `noindex, follow` to protect domain quality.
    const enrichmentEntry = loadVocabEnrichment().bySlug?.[slug];
    const hasXrayQuestions = Array.isArray(enrichmentEntry?.questions) && enrichmentEntry.questions.length > 0;
    projected.isGoldEnriched = hasXrayQuestions;
    projected.isIndexable = Boolean(
      hasXrayQuestions &&
        projected.word &&
        projected.meaningVi.length >= 3 &&
        projected.exampleEn.length >= 15
    );

    cards.push(projected);
    bySlug.set(slug, projected);

    if (!byTopic.has(projected.topicId)) byTopic.set(projected.topicId, []);
    byTopic.get(projected.topicId).push({
      slug: projected.slug,
      word: projected.word,
      partOfSpeech: projected.partOfSpeech,
      meaningVi: projected.meaningVi,
      toeicScoreBand: projected.toeicScoreBand,
    });
  }

  // Project modules & topics cleanly (allowlist only, zero source_url/source_title/color_hex)
  const modules = (raw.modules || []).map((m) => ({
    moduleId: sanitizePublicText(m.module_id || ""),
    moduleNameVi: sanitizePublicText(m.module_name_vi || ""),
    moduleNameEn: sanitizePublicText(m.module_name_en || ""),
    wordCount: Number(m.word_count || 0),
    topics: (raw.topics || [])
      .filter((t) => t.module_id === m.module_id)
      .map((t) => ({
        topicId: Number(t.topic_id || 0),
        topicNameVi: sanitizePublicText(t.topic_name_vi || ""),
        topicNameEn: sanitizePublicText(t.topic_name_en || ""),
        words: byTopic.get(Number(t.topic_id || 0)) || [],
      })),
  }));

  _cachedVocab = { cards, bySlug, byTopic, modules };
  return _cachedVocab;
}

export function getAllVocabSlugs() {
  return loadVocabCatalog().cards.map((c) => c.slug);
}

/**
 * Selects balanced top N indexable slugs across all 10 modules for build-time pre-render
 * or Wave 1 sitemap rollout (default 100 for build, 200 for Wave 1 sitemap).
 */
export function getBalancedVocabSlugs(limit = 100) {
  const { modules } = loadVocabCatalog();
  const perModule = Math.max(1, Math.ceil(limit / Math.max(1, modules.length)));
  const selected = [];
  const { bySlug } = loadVocabCatalog();

  for (const m of modules) {
    let picked = 0;
    for (const t of m.topics) {
      for (const w of t.words) {
        if (picked >= perModule || selected.length >= limit) break;
        const full = bySlug.get(w.slug);
        if (full && full.isIndexable) {
          selected.push(w.slug);
          picked++;
        }
      }
      if (picked >= perModule || selected.length >= limit) break;
    }
  }
  return selected;
}

export function getGoldVocabSlugs(limit = 200) {
  const { bySlug } = loadVocabCatalog();
  const { goldSlugsOrdered = [] } = loadVocabEnrichment();
  const selected = [];
  for (const slug of goldSlugsOrdered) {
    if (selected.length >= limit) break;
    const card = bySlug.get(slug);
    if (card && card.isIndexable) selected.push(slug);
  }
  if (selected.length < limit) {
    const seen = new Set(selected);
    for (const s of getBalancedVocabSlugs(limit)) {
      if (selected.length >= limit) break;
      if (!seen.has(s)) {
        seen.add(s);
        selected.push(s);
      }
    }
  }
  return selected;
}

export function getSitemapVocabSlugs() {
  const envLimit = Number(process.env.SEO_VOCAB_SITEMAP_LIMIT || 200);
  const clamped = Number.isFinite(envLimit) && envLimit > 0 ? Math.min(1200, envLimit) : 200;
  return getGoldVocabSlugs(clamped);
}

export function getVocabHubData() {
  const { cards, modules } = loadVocabCatalog();
  return {
    totalWords: cards.length,
    totalModules: modules.length,
    totalTopics: modules.reduce((acc, m) => acc + m.topics.length, 0),
    modules,
  };
}

/**
 * Milestone 6.2: Lightweight Hub Summary (< 15 KB) for /tu-vung-toeic
 * Replaces dumping 1,000 links on one page (726 KB HTML -> < 105 KB HTML).
 */
export function getVocabHubSummary() {
  const { cards, modules } = loadVocabCatalog();
  return {
    totalWords: cards.length,
    totalModules: modules.length,
    totalTopics: modules.reduce((acc, m) => acc + m.topics.length, 0),
    modules: modules.map((m) => ({
      moduleId: m.moduleId,
      slug: m.moduleId.toLowerCase(),
      moduleNameVi: m.moduleNameVi,
      moduleNameEn: m.moduleNameEn,
      wordCount: m.wordCount,
      topicNames: m.topics.map((t) => t.topicNameVi),
      sampleWords: m.topics
        .flatMap((t) => t.words.slice(0, 2))
        .slice(0, 8)
        .map((w) => ({ slug: w.slug, word: w.word, partOfSpeech: w.partOfSpeech })),
    })),
  };
}

export function getAllVocabModuleSlugs() {
  return loadVocabCatalog().modules.map((m) => m.moduleId.toLowerCase());
}

export function getVocabModuleBySlug(moduleSlug) {
  const { modules } = loadVocabCatalog();
  const target = String(moduleSlug || "").toLowerCase();
  const idx = modules.findIndex((m) => m.moduleId.toLowerCase() === target);
  if (idx === -1) return null;
  const mod = modules[idx];
  const prevMod = idx > 0 ? { slug: modules[idx - 1].moduleId.toLowerCase(), name: modules[idx - 1].moduleNameVi } : null;
  const nextMod = idx < modules.length - 1 ? { slug: modules[idx + 1].moduleId.toLowerCase(), name: modules[idx + 1].moduleNameVi } : null;
  return {
    moduleData: { ...mod, slug: mod.moduleId.toLowerCase() },
    prevMod,
    nextMod,
  };
}

export function getVocabWordBySlug(slug) {
  const { cards, bySlug, byTopic } = loadVocabCatalog();
  const card = bySlug.get(slug);
  if (!card) return null;

  const enrichment = loadVocabEnrichment().bySlug?.[slug] || { questions: [], wordFamily: [] };
  const idx = cards.findIndex((c) => c.slug === slug);
  const prevWord = idx > 0 ? { slug: cards[idx - 1].slug, word: cards[idx - 1].word, meaningVi: cards[idx - 1].meaningVi } : null;
  const nextWord = idx >= 0 && idx < cards.length - 1 ? { slug: cards[idx + 1].slug, word: cards[idx + 1].word, meaningVi: cards[idx + 1].meaningVi } : null;
  const siblingWords = (byTopic.get(card.topicId) || []).filter((w) => w.slug !== slug).slice(0, 8);

  // Match relevant /phan-biet/[slug] confusable pairs for contextual internal linking
  const lowerWord = card.word.toLowerCase().trim();
  let relatedConfusablePairs = [];
  try {
    relatedConfusablePairs = getAllConfusablePairs()
      .filter((p) => {
        const inItems = (p.items || []).some((it) => it.toLowerCase().includes(lowerWord));
        const inRelated = (p.relatedVocabSlugs || []).includes(slug);
        return inItems || inRelated;
      })
      .slice(0, 2)
      .map((p) => ({ slug: p.slug, title: p.title, label: (p.items || []).join(" vs ") }));
  } catch {
    relatedConfusablePairs = [];
  }

  return {
    card: {
      ...card,
      isGoldEnriched: (enrichment.questions || []).length > 0,
    },
    toeicQuestions: enrichment.questions || [],
    wordFamily: enrichment.wordFamily || [],
    relatedConfusablePairs,
    prevWord,
    nextWord,
    siblingWords,
  };
}
