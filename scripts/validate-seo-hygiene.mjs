#!/usr/bin/env node
/**
 * Milestone 5.1: Automated SEO & IP/Brand Hygiene Gate
 * - Fails with exit code 1 if ANY restricted third-party author/publisher trademark
 *   appears in public SEO pages, layouts, sitemap, or robots.txt.
 * - Verifies robots.txt, sitemap.xml.js, SeoHead usage, and zero hardcoded HEX in public pages.
 */

import fs from "fs";
import path from "path";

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
];

const OTHER_PUBLIC_FILES = [
  "public/robots.txt",
  "pages/sitemap.xml.js",
  "components/seo/SeoHead.jsx",
  "components/layout/PublicSeoLayout.jsx",
];

const HEX_COLOR_REGEX = /#[0-9a-fA-F]{3,8}\b/g;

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

console.log(`\n=== GrammarPro Phase 5 SEO & IP Hygiene Gate ===`);
console.log(`Checks passed: ${checksPassed}`);
console.log(`Violations   : ${errors.length}`);

if (errors.length > 0) {
  console.error("\nFAILURES:");
  for (const err of errors) console.error("  - " + err);
  process.exit(1);
}

console.log("STATUS: 100% PASS (Zero IP leaks, Zero HEX violations, SEO foundation valid)\n");
process.exit(0);
