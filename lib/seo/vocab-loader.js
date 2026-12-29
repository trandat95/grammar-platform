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
let _cachedThptBridge = null;
let _cachedHandcraftedSvg = null;

function loadHandcraftedSvgMap() {
  if (_cachedHandcraftedSvg) return _cachedHandcraftedSvg;
  const svgPath = path.join(process.cwd(), "data", "toeic", "vocab_svg_handcrafted.json");
  if (!fs.existsSync(svgPath)) {
    _cachedHandcraftedSvg = {};
    return _cachedHandcraftedSvg;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(svgPath, "utf8"));
    _cachedHandcraftedSvg = parsed?.bySlug || {};
  } catch {
    _cachedHandcraftedSvg = {};
  }
  return _cachedHandcraftedSvg;
}

function loadThptVocabBridge() {
  if (_cachedThptBridge) return _cachedThptBridge;
  const bp = path.join(process.cwd(), "data", "seo", "unified_vocab_thpt_bridge.json");
  if (!fs.existsSync(bp)) {
    _cachedThptBridge = { bySlug: {} };
    return _cachedThptBridge;
  }
  try {
    _cachedThptBridge = JSON.parse(fs.readFileSync(bp, "utf8"));
  } catch {
    _cachedThptBridge = { bySlug: {} };
  }
  return _cachedThptBridge;
}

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
  const enrichBySlug = loadVocabEnrichment().bySlug || {};

  const cards = [];
  const bySlug = new Map();
  const byTopic = new Map();

  for (const item of raw.flashcards || []) {
    const word = sanitizePublicText(item.word || "");
    if (!word) continue;

    const slug = toWordSlug(word) || `word-${item.id}`;
    const topicId = Number(item.topic_id || 0);
    const meaningVi = sanitizePublicText(item.meaning_vi || "");
    const partOfSpeech = sanitizePublicText(item.part_of_speech || "");
    const toeicScoreBand = sanitizePublicText(item.toeic_score_band || "");

    // Always link canonical slug inside each topic silo (zero -2/-3 cannibalization links!)
    if (!byTopic.has(topicId)) byTopic.set(topicId, []);
    const topicWords = byTopic.get(topicId);
    if (!topicWords.some((w) => w.slug === slug)) {
      topicWords.push({
        slug,
        word,
        partOfSpeech,
        meaningVi,
        toeicScoreBand,
      });
    }

    // Merge multi-module homonyms/repeats into ONE canonical authority card
    if (bySlug.has(slug)) {
      const existing = bySlug.get(slug);
      if (!existing.ipaUs && item.ipa_us) {
        existing.ipaUs = sanitizePublicText(item.ipa_us);
      }
      const extraSyns = Array.isArray(item.synonyms)
        ? item.synonyms.map((s) => sanitizePublicText(String(s))).filter(Boolean)
        : [];
      for (const syn of extraSyns) {
        if (existing.synonyms.length < 8 && !existing.synonyms.includes(syn)) {
          existing.synonyms.push(syn);
        }
      }
      const exEn = sanitizePublicText(item.example_en || "");
      if (exEn && exEn !== existing.exampleEn && existing.additionalContexts.length < 4) {
        existing.additionalContexts.push({
          moduleId: sanitizePublicText(item.module_id || ""),
          moduleNameVi: sanitizePublicText(item.module_name_vi || ""),
          topicNameVi: sanitizePublicText(item.topic_name_vi || ""),
          partOfSpeech,
          meaningVi,
          collocation: sanitizePublicText(item.collocation || ""),
          exampleEn: exEn,
          exampleVi: sanitizePublicText(item.example_vi || ""),
        });
      }
      continue;
    }

    // STRICT ALLOWLIST PROJECTION (never exposes sources, source_title, source_url)
    const projected = {
      id: Number(item.id || 0),
      slug,
      word,
      partOfSpeech,
      ipaUs: sanitizePublicText(item.ipa_us || ""),
      meaningVi,
      definitionEn: sanitizePublicText(item.definition_en || ""),
      collocation: sanitizePublicText(item.collocation || ""),
      exampleEn: sanitizePublicText(item.example_en || ""),
      exampleVi: sanitizePublicText(item.example_vi || ""),
      clozeSentenceEn: sanitizePublicText(item.cloze_sentence_en || ""),
      cefrLevel: sanitizePublicText(item.cefr_level || ""),
      toeicScoreBand,
      synonyms: Array.isArray(item.synonyms)
        ? item.synonyms.slice(0, 6).map((s) => sanitizePublicText(String(s))).filter(Boolean)
        : [],
      moduleId: sanitizePublicText(item.module_id || ""),
      moduleNameVi: sanitizePublicText(item.module_name_vi || ""),
      topicId,
      topicNameVi: sanitizePublicText(item.topic_name_vi || ""),
      additionalContexts: [],
    };

    const enrichmentEntry =
      enrichBySlug[slug] || enrichBySlug[`${slug}-2`] || enrichBySlug[`${slug}-3`];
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
  }

  for (const topicWords of byTopic.values()) {
    for (const tw of topicWords) {
      tw.isIndexable = Boolean(bySlug.get(tw.slug)?.isIndexable);
    }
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

export function isVocabSlugIndexable(slug) {
  if (!slug) return false;
  return Boolean(loadVocabCatalog().bySlug.get(String(slug).toLowerCase())?.isIndexable);
}

export function getGoldVocabSlugs(limit = 40) {
  const { bySlug } = loadVocabCatalog();
  const { goldSlugsOrdered = [], bySlug: enrichBySlug = {} } = loadVocabEnrichment();
  const bridgeBySlug = loadThptVocabBridge().bySlug || {};
  let confusableSlugs = new Set();
  try {
    for (const p of getAllConfusablePairs()) {
      for (const s of p.relatedVocabSlugs || []) confusableSlugs.add(s);
    }
  } catch {}

  const candidates = [];
  const seen = new Set();
  for (const slug of goldSlugsOrdered) {
    if (/-\d+$/.test(slug) || seen.has(slug)) continue;
    const card = bySlug.get(slug);
    if (!card || !card.isIndexable) continue;
    seen.add(slug);
    const enrich = enrichBySlug[slug] || {};
    const wfLen = Array.isArray(enrich.wordFamily) ? enrich.wordFamily.length : 0;
    const hasPrep = /\b(with|to|for|from|in|on|at|of|into|upon|about|against|under|over|between|among)\b/i.test(card.collocation || "");
    const hasConfusable = confusableSlugs.has(slug);
    const hasThpt = Array.isArray(bridgeBySlug[slug]?.examTags) && bridgeBySlug[slug].examTags.includes("THPT");
    const score = (hasPrep ? 40 : 0) + (hasConfusable ? 30 : 0) + (wfLen >= 2 ? 20 : 0) + (hasThpt ? 10 : 0);
    candidates.push({ slug, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  const selected = candidates.slice(0, limit).map((c) => c.slug);

  if (selected.length < limit) {
    const pickedSet = new Set(selected);
    for (const s of getBalancedVocabSlugs(limit * 2)) {
      if (selected.length >= limit) break;
      if (!pickedSet.has(s)) {
        pickedSet.add(s);
        selected.push(s);
      }
    }
  }
  return selected;
}

export function getSitemapVocabSlugs() {
  const envLimit = Number(process.env.SEO_VOCAB_SITEMAP_LIMIT || 40);
  const clamped = Number.isFinite(envLimit) && envLimit > 0 ? Math.min(1200, envLimit) : 40;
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
        .flatMap((t) => t.words.filter((w) => w.isIndexable).slice(0, 2))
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

  // Keep every module page < 95 KB HTML for AI Search & Bing crawlers (M11=443 & M12=476 cap SSR display to top 120 words, prioritizing indexable cards)
  const topicCount = Math.max(1, (mod.topics || []).length);
  const maxPerTopic = mod.wordCount > 140 ? Math.max(12, Math.floor(120 / topicCount)) : 999;
  let displayedCount = 0;
  const projectedTopics = (mod.topics || []).map((t) => {
    const sorted = [...(t.words || [])].sort((a, b) => Number(Boolean(b.isIndexable)) - Number(Boolean(a.isIndexable)));
    const picked = sorted.slice(0, maxPerTopic).map((w) => ({
      slug: w.slug,
      word: w.word,
      partOfSpeech: w.partOfSpeech,
      meaningVi: w.meaningVi,
      ...(w.isIndexable ? { isIndexable: true } : {}),
    }));
    displayedCount += picked.length;
    return {
      topicId: t.topicId,
      topicNameVi: t.topicNameVi,
      topicNameEn: t.topicNameEn,
      totalInTopic: (t.words || []).length,
      words: picked,
    };
  });

  return {
    moduleData: {
      moduleId: mod.moduleId,
      moduleNameVi: mod.moduleNameVi,
      moduleNameEn: mod.moduleNameEn,
      wordCount: mod.wordCount,
      displayedCount,
      slug: mod.moduleId.toLowerCase(),
      topics: projectedTopics,
    },
    prevMod,
    nextMod,
  };
}

export function getVocabWordBySlug(slug) {
  const { cards, bySlug, byTopic } = loadVocabCatalog();
  const card = bySlug.get(slug);
  if (!card) return null;

  const enrichBySlug = loadVocabEnrichment().bySlug || {};
  const mergedQuestions = [];
  const seenStems = new Set();
  let mergedWordFamily = [];
  for (const key of [slug, `${slug}-2`, `${slug}-3`, `${slug}-4`]) {
    const entry = enrichBySlug[key];
    if (!entry) continue;
    if (mergedWordFamily.length === 0 && Array.isArray(entry.wordFamily) && entry.wordFamily.length > 0) {
      mergedWordFamily = entry.wordFamily;
    }
    for (const q of entry.questions || []) {
      const stemKey = String(q.stem || "").trim();
      if (stemKey && !seenStems.has(stemKey) && mergedQuestions.length < 5) {
        seenStems.add(stemKey);
        mergedQuestions.push(q);
      }
    }
  }
  const idx = cards.findIndex((c) => c.slug === slug);
  let prevWord = null;
  for (let i = idx - 1; i >= 0; i--) {
    if (cards[i].isIndexable) {
      prevWord = { slug: cards[i].slug, word: cards[i].word, meaningVi: cards[i].meaningVi };
      break;
    }
  }
  let nextWord = null;
  if (idx >= 0) {
    for (let i = idx + 1; i < cards.length; i++) {
      if (cards[i].isIndexable) {
        nextWord = { slug: cards[i].slug, word: cards[i].word, meaningVi: cards[i].meaningVi };
        break;
      }
    }
  }
  const siblingWords = (byTopic.get(card.topicId) || [])
    .filter((w) => w.slug !== slug && w.isIndexable)
    .slice(0, 8);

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

  const bridgeEntry = loadThptVocabBridge().bySlug?.[slug] || null;
  if (mergedWordFamily.length === 0 && Array.isArray(bridgeEntry?.wordFamily) && bridgeEntry.wordFamily.length > 0) {
    mergedWordFamily = bridgeEntry.wordFamily;
  }

  return {
    card: {
      ...card,
      isGoldEnriched: mergedQuestions.length > 0,
      examTags: bridgeEntry?.examTags || ["TOEIC"],
    },
    toeicQuestions: mergedQuestions,
    thptBridge: bridgeEntry
      ? {
          thptModuleNameVi: sanitizePublicText(bridgeEntry.thptModuleNameVi || ""),
          thptExampleEn: sanitizePublicText(bridgeEntry.thptExampleEn || ""),
          thptExampleVi: sanitizePublicText(bridgeEntry.thptExampleVi || ""),
          thptRealExamSentences: (bridgeEntry.thptRealExamSentences || []).slice(0, 2).map((s) => ({
            examTitle: sanitizePublicText(s.examTitle || ""),
            year: Number(s.year || 2026),
            questionNumber: Number(s.questionNumber || 1),
            sentenceEn: sanitizePublicText(s.sentenceEn || ""),
          })),
        }
      : null,
    wordFamily: mergedWordFamily.map((wf) => ({
      ...wf,
      isIndexable: Boolean(wf?.slug && bySlug.get(wf.slug)?.isIndexable),
    })),
    relatedConfusablePairs,
    handcraftedSvg: loadHandcraftedSvgMap()[slug] || null,
    prevWord,
    nextWord,
    siblingWords,
  };
}
