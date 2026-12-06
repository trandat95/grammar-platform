#!/usr/bin/env node
/**
 * Phase 18 (M18.1): Optimize 3 Study Track 3D Clay Icons (PNG ~1.3MB -> WebP 192x192 < 25KB)
 * Uses `sharp` if installed; falls back cleanly to PNG otherwise.
 */

import fs from "fs";
import path from "path";

async function main() {
  const dir = path.join(process.cwd(), "public", "assets", "study");
  if (!fs.existsSync(dir)) {
    console.log("ℹ️ Chưa có thư mục public/assets/study — bỏ qua tối ưu ảnh.");
    return;
  }

  let sharp = null;
  try {
    const mod = await import("sharp");
    sharp = mod.default || mod;
  } catch {
    console.log("ℹ️ Không tìm thấy 'sharp'. Giữ nguyên file PNG gốc (StudyTrackIcon3D tự fallback PNG).");
    return;
  }

  const pngs = fs.readdirSync(dir).filter((f) => f.startsWith("track-") && f.endsWith(".png"));
  if (pngs.length === 0) {
    console.log("ℹ️ Không tìm thấy file track-*.png nào để nén WebP.");
    return;
  }

  for (const file of pngs) {
    const src = path.join(dir, file);
    const dst = path.join(dir, file.replace(/\.png$/i, ".webp"));
    await sharp(src)
      .resize(192, 192, { fit: "cover" })
      .webp({ quality: 82 })
      .toFile(dst);
    const oldKb = (fs.statSync(src).size / 1024).toFixed(1);
    const newKb = (fs.statSync(dst).size / 1024).toFixed(1);
    console.log(`✅ ${file} (${oldKb} KB) -> ${path.basename(dst)} (${newKb} KB)`);
  }
}

main().catch((err) => {
  console.warn("⚠️ Lỗi nén WebP Study Icons:", err.message);
});
