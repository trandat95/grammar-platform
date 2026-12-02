#!/usr/bin/env node
/**
 * Milestone 5.1 + 5.2: Automated SEO & IP/Brand Hygiene Gate
 * - Fails with exit code 1 if ANY restricted third-party author/publisher trademark
 *   appears in public SEO pages, layouts, sitemap, robots.txt, or generated 53 lesson payloads.
 * - Verifies all 53 grammar lesson slugs are unique and each pageProps payload < 60 KB.
 */

import fs from "fs";
import path from "path";
import { getAllGrammarLessonSlugs, getGrammarLessonBySlug } from "../lib/seo/grammar-loader.js";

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
];

const OTHER_PUBLIC_FILES = [
  "public/robots.txt",
  "pages/sitemap.xml.js",
  "components/seo/SeoHead.jsx",
  "components/seo/InlineMiniQuiz.jsx",
  "components/layout/PublicSeoLayout.jsx",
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

// 1. Validate robots.txt
const robots = checkFileExists("public/robots.txt");
if (robots) {
  if (!robots.includes("Sitemap: https://grammarpro.io.vn/sitemap.xml")) {
    errors.push("[ROBOTS] Missing canonical Sitemap directive in public/robots.txt");
  } else {
    checksPassed++;
  }
  if (!robots.includes("Disallow: /api/") || !robots.includes("Disallow: /admin")) {
    errors.push("[ROBOTS] Missing Disallow for /api/ or /admin in public/robots.txt");
  } else {
    checksPassed++;
  }
}

// 2. Scan all public SEO pages & shared SEO components
for (const relPath of [...PUBLIC_SEO_PAGES, ...OTHER_PUBLIC_FILES]) {
  const content = checkFileExists(relPath);
  if (!content) continue;

  for (const { label, regex } of RESTRICTED_PATTERNS) {
    regex.lastIndex = 0;
    const match = content.match(regex);
    if (match) {
      errors.push(`[IP-HYGIENE] ${relPath} contains ${label}: "${match[0]}"`);
    } else {
      checksPassed++;
    }
  }

  if (PUBLIC_SEO_PAGES.includes(relPath)) {
    if (!content.includes("<SeoHead")) {
      errors.push(`[SEO-META] ${relPath} is missing <SeoHead ... />`);
    } else {
      checksPassed++;
    }
    if (!content.includes("title=") || !content.includes("description=") || !content.includes("path=")) {
      errors.push(`[SEO-META] ${relPath} <SeoHead> must define title, description, and path`);
    } else {
      checksPassed++;
    }
    const hexMatches = content.match(HEX_COLOR_REGEX);
    if (hexMatches && hexMatches.length > 0) {
      errors.push(`[DESIGN-TOKEN] ${relPath} has hardcoded HEX color(s): ${hexMatches.join(", ")}`);
    } else {
      checksPassed++;
    }
  }
}

// 3. Validate all 53 generated grammar lesson payloads (M5.2)
const slugs = getAllGrammarLessonSlugs();
if (slugs.length !== 53) {
  errors.push(`[M5.2] Expected 53 grammar lessons, got ${slugs.length}`);
} else {
  checksPassed++;
}

const uniqueSlugs = new Set(slugs);
if (uniqueSlugs.size !== slugs.length) {
  errors.push(`[M5.2] Duplicate grammar slugs detected`);
} else {
  checksPassed++;
}

let maxPayload = 0;
for (const slug of slugs) {
  const payload = getGrammarLessonBySlug(slug);
  const serialized = JSON.stringify(payload);
  const bytes = Buffer.byteLength(serialized, "utf8");
  if (bytes > maxPayload) maxPayload = bytes;
  if (bytes > MAX_PAYLOAD_BYTES) {
    errors.push(`[PAYLOAD-SIZE] /ngu-phap/${slug} payload is ${(bytes / 1024).toFixed(1)} KB (> 60 KB limit)`);
  } else {
    checksPassed++;
  }
  for (const { label, regex } of RESTRICTED_PATTERNS) {
    regex.lastIndex = 0;
    const match = serialized.match(regex);
    if (match) {
      errors.push(`[IP-HYGIENE-DATA] /ngu-phap/${slug} payload leaked ${label}: "${match[0]}"`);
    } else {
      checksPassed++;
    }
  }
}

console.log(`\n=== GrammarPro Phase 5 SEO & IP Hygiene Gate ===`);
console.log(`Grammar lessons validated : ${slugs.length}`);
console.log(`Max lesson pageProps size : ${(maxPayload / 1024).toFixed(1)} KB (limit: 60.0 KB)`);
console.log(`Checks passed             : ${checksPassed}`);
console.log(`Violations                : ${errors.length}`);

if (errors.length > 0) {
  console.error("\nFAILURES:");
  for (const err of errors) console.error("  - " + err);
  process.exit(1);
}

console.log("STATUS: 100% PASS (Zero IP leaks, Zero HEX violations, All 53 SSG lessons valid)\n");
process.exit(0);
