import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const SCAN_DIRS = ["pages", "components", "lib/legal", "lib/seo", "services", "hooks"];
const IGNORE_FILES = [
  "components/admin/AdminMonetizationPanel.jsx",
  "pages/api/admin/monetization.js",
  "pages/api/admin/users.js",
  "pages/admin/seo-agent.jsx",
  "pages/api/monetization/sepay-status.js",
  "pages/api/monetization/sepay-webhook.js",
  "pages/api/monetization/checkout.js",
  "pages/api/monetization/webhook.js",
];

const FORBIDDEN_PATTERNS = [
  { name: "Personal Tax ID (MST)", regex: /075097017992|MST cá nhân|Mã số thuế cá nhân/i },
  { name: "Personal Home Address", regex: /102 Phan Văn Hớn/i },
  { name: "Personal Gmail", regex: /trandat120995@gmail\.com/i },
  { name: "Owner Real Name", regex: /Trần Đạt/i },
  { name: "Public Pricing Link", regex: /href=["']\/bang-gia["']|path:\s*["']\/bang-gia["']/i },
  { name: "Currency / Price Mention", regex: /\d[\d.,]*\s*(?:đ\/|₫|VND|VNĐ)|(?:29|49|79|99|109|199|299|499)\.000đ|\(0đ\)|VIP 0đ|Chỉ từ\s*\d|priceCurrency:\s*["']VND["']/i },
  { name: "Google OAuth", regex: /signInWithOAuth/i },
  { name: "Email Account Prompt", regex: /tài khoản Email|đăng ký Email/i },
  { name: "Legacy 200m Trial Copy", regex: /200 phút|200p VIP/i },
];

const REMOVED_FILES = [
  "pages/bang-gia.js",
  "pages/chinh-sach-thanh-toan.js",
  "pages/chinh-sach-hoan-tien.js",
  "pages/chinh-sach-cung-cap-dich-vu.js",
];

const REQUIRED_FILES = [
  "lib/auth/zero-pii-auth.js",
  "pages/api/auth/register.js",
  "pages/api/auth/reset-password.js",
  "pages/api/auth/delete-account.js",
  "pages/api/vip/redeem-key.js",
  "pages/api/admin/vip-keys.js",
  "database/migrations/025_zero_pii_and_vip_keys.sql",
];

function walk(dir, out = []) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return out;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const rel = path.join(dir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      walk(rel, out);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

const failures = [];

for (const rf of REMOVED_FILES) {
  if (fs.existsSync(path.join(ROOT, rf))) {
    failures.push(`Forbidden commerce page still exists: ${rf}`);
  }
}

for (const reqf of REQUIRED_FILES) {
  if (!fs.existsSync(path.join(ROOT, reqf))) {
    failures.push(`Required Zero-PII file missing: ${reqf}`);
  }
}

const files = SCAN_DIRS.flatMap((d) => walk(d));
for (const rel of files) {
  if (IGNORE_FILES.includes(rel)) continue;
  const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(content)) {
      failures.push(`[${rule.name}] matched in ${rel}`);
    }
  }
}

// Verify social channels preserved in lib/legal/site-owner.js
const ownerContent = fs.readFileSync(path.join(ROOT, "lib/legal/site-owner.js"), "utf8");
for (const social of ["facebook.com/Grammarprovn", "youtube.com/@grammarprovn", "tiktok.com/@grammarpro7", "zalo.me/0901569147"]) {
  if (!ownerContent.includes(social)) {
    failures.push(`Missing preserved social channel in site-owner.js: ${social}`);
  }
}

if (failures.length > 0) {
  console.error("❌ ZERO-PII COMPLIANCE GATE FAILED:");
  for (const f of failures) console.error("  -", f);
  process.exit(1);
}

console.log(`✅ ZERO-PII COMPLIANCE GATE PASSED (${files.length} files scanned, 0 violations).`);
