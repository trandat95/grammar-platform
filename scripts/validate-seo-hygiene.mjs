#!/usr/bin/env node
/**
 * Milestone 5.1 + 5.2 + 5.3: Automated SEO & IP/Brand Hygiene Gate
 * - Fails with exit code 1 if ANY restricted third-party author/publisher trademark
 *   or raw source_url/source_title appears in public SEO pages, layouts, sitemap,
 *   53 grammar lessons, 1,000 vocab cards, or 20 mock exams.
 */

import fs from "fs";
import path from "path";
import { getAllGrammarLessonSlugs, getGrammarLessonBySlug } from "../lib/seo/grammar-loader.js";
import { getAllVocabSlugs, getVocabWordBySlug, getVocabHubData } from "../lib/seo/vocab-loader.js";
import { getAllMockExamSlugs, getMockExamBySlug } from "../lib/seo/exam-loader.js";

const ROOT = process.cwd();

const RESTRICTED_PATTERNS = [
  { label: "Restricted author name (MLH)", regex: /mai\s+lan\s+h[uư][oơ]ng/gi },
  { label: "Restricted author name (HTU)", regex: /h[aà]\s+thanh\s+uy[eê]n/gi },
  { label: "Restricted publisher acronym (ETS)", regex: /\bets\b/gi },
];

const PUBLIC_SEO_PAGES = [
  "pages/ve-chung-toi.js",
  "pages/bang-gia.js",
  "pages/lien-he.js",
  "pages/dieu-khoan.js",
  "pages/bao-mat.js",
  "pages/ngu-phap/index.js",
  "pages/ngu-phap/[slug].js",
  "pages/tu-vung-toeic/index.js",
  "pages/tu-vung-toeic/nhom/[moduleId].js",
  "pages/tu-vung-toeic/[slug].js",
  "pages/de-thi-toeic/index.js",
  "pages/de-thi-toeic/[slug].js",
  "pages/cong-cu/phan-tich-cau.js",
  "pages/top-loi-ngu-phap-nguoi-viet.js",
  "pages/lich-thi-toeic.js",
  "pages/bai-viet/index.js",
  "pages/bai-viet/[slug].js",
];

const OTHER_PUBLIC_FILES = [
  "public/robots.txt",
  "pages/sitemap.xml.js",
  "components/seo/SeoHead.jsx",
  "components/seo/InlineMiniQuiz.jsx",
  "components/layout/PublicSeoLayout.jsx",
  "components/browser/InAppHandoffBanner.jsx",
  "components/monetization/ActiveTrialPill.jsx",
  "data/seo/blog_posts.json",
];

const HEX_COLOR_REGEX = /#[0-9a-fA-F]{3,8}\b/g;
const MAX_PAYLOAD_BYTES = 60 * 1024;

let errors = [];
let checksPassed = 0;

function checkFileExists(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`[MISSING] Required SEO file not found: ${relPath}`);
    return null;
  }
  checksPassed++;
  return fs.readFileSync(full, "utf8");
}

function scanRestricted(serialized, contextLabel) {
  for (const { label, regex } of RESTRICTED_PATTERNS) {
    regex.lastIndex = 0;
    const match = serialized.match(regex);
    if (match) {
      errors.push(`[IP-HYGIENE] ${contextLabel} leaked ${label}: "${match[0]}"`);
    } else {
      checksPassed++;
    }
  }
}

// 1. Validate robots.txt
const robots = checkFileExists("public/robots.txt");
if (robots) {
  if (!robots.includes("Sitemap: https://grammarpro.io.vn/sitemap.xml")) {
    errors.push("[ROBOTS] Missing canonical Sitemap directive in public/robots.txt");
  } else checksPassed++;
  if (!robots.includes("Disallow: /api/") || !robots.includes("Disallow: /admin")) {
    errors.push("[ROBOTS] Missing Disallow for /api/ or /admin in public/robots.txt");
  } else checksPassed++;
}

// 2. Scan all public SEO pages & shared components
for (const relPath of [...PUBLIC_SEO_PAGES, ...OTHER_PUBLIC_FILES]) {
  const content = checkFileExists(relPath);
  if (!content) continue;
  scanRestricted(content, relPath);

  if (PUBLIC_SEO_PAGES.includes(relPath)) {
    if (!content.includes("<SeoHead")) errors.push(`[SEO-META] ${relPath} is missing <SeoHead />`);
    else checksPassed++;
    if (!content.includes("title=") || !content.includes("description=") || !content.includes("path=")) {
      errors.push(`[SEO-META] ${relPath} <SeoHead> must define title, description, and path`);
    } else checksPassed++;
    const hexMatches = content.match(HEX_COLOR_REGEX);
    if (hexMatches && hexMatches.length > 0) {
      errors.push(`[DESIGN-TOKEN] ${relPath} has hardcoded HEX color(s): ${hexMatches.join(", ")}`);
    } else checksPassed++;
  }
}

// 3. Validate all 53 grammar lessons (M5.2)
const grammarSlugs = getAllGrammarLessonSlugs();
if (grammarSlugs.length !== 53) errors.push(`[M5.2] Expected 53 grammar lessons, got ${grammarSlugs.length}`);
else checksPassed++;
let maxGrammarBytes = 0;
for (const slug of grammarSlugs) {
  const serialized = JSON.stringify(getGrammarLessonBySlug(slug));
  const bytes = Buffer.byteLength(serialized, "utf8");
  if (bytes > maxGrammarBytes) maxGrammarBytes = bytes;
  if (bytes > MAX_PAYLOAD_BYTES) errors.push(`[PAYLOAD-SIZE] /ngu-phap/${slug} is ${(bytes / 1024).toFixed(1)} KB`);
  else checksPassed++;
  scanRestricted(serialized, `/ngu-phap/${slug}`);
}

// 4. Validate all 1,000 vocab cards & hub (M5.3)
const vocabHubJson = JSON.stringify(getVocabHubData());
if (vocabHubJson.includes("source_url") || vocabHubJson.includes("source_title")) {
  errors.push("[ALLOWLIST-LEAK] Vocab hub leaked source_url or source_title");
} else checksPassed++;
scanRestricted(vocabHubJson, "/tu-vung-toeic (hub)");

const vocabSlugs = getAllVocabSlugs();
if (vocabSlugs.length !== 1000) errors.push(`[M5.3] Expected 1000 vocab words, got ${vocabSlugs.length}`);
else checksPassed++;
let indexableVocab = 0;
let maxVocabBytes = 0;
for (const slug of vocabSlugs) {
  const payload = getVocabWordBySlug(slug);
  if (payload?.card?.isIndexable) indexableVocab++;
  const serialized = JSON.stringify(payload);
  const bytes = Buffer.byteLength(serialized, "utf8");
  if (bytes > maxVocabBytes) maxVocabBytes = bytes;
  if (serialized.includes("source_url") || serialized.includes("source_title")) {
    errors.push(`[ALLOWLIST-LEAK] /tu-vung-toeic/${slug} leaked source_url or source_title`);
  }
  scanRestricted(serialized, `/tu-vung-toeic/${slug}`);
}

// 5. Validate all 20 mock exams (M5.3)
const examSlugs = getAllMockExamSlugs();
if (examSlugs.length !== 20) errors.push(`[M5.3] Expected 20 mock exams, got ${examSlugs.length}`);
else checksPassed++;
for (const slug of examSlugs) {
  const serialized = JSON.stringify(getMockExamBySlug(slug));
  scanRestricted(serialized, `/de-thi-toeic/${slug}`);
}

console.log(`\n=== GrammarPro Phase 5 SEO & IP Hygiene Gate ===`);
console.log(`Grammar lessons validated : ${grammarSlugs.length} (max ${(maxGrammarBytes / 1024).toFixed(1)} KB)`);
console.log(`Vocab words validated     : ${vocabSlugs.length} (${indexableVocab} indexable, max ${(maxVocabBytes / 1024).toFixed(1)} KB)`);
console.log(`Mock exams validated      : ${examSlugs.length}`);
console.log(`Checks passed             : ${checksPassed}`);
console.log(`Violations                : ${errors.length}`);

if (errors.length > 0) {
  console.error("\nFAILURES:");
  for (const err of errors.slice(0, 20)) console.error("  - " + err);
  process.exit(1);
}

console.log("STATUS: 100% PASS (Zero IP leaks, Zero allowlist leaks, Zero HEX violations)\n");
process.exit(0);
