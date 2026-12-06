#!/usr/bin/env node
/**
 * Phase 17 (M17.3): Optimize 5 Arcade 3D Clay Icons (PNG ~1.2MB -> WebP 192x192 < 25KB)
 * Uses `sharp` if available in node_modules; exits gracefully otherwise.
 */

import fs from "fs";
import path from "path";

async function main() {
  const dir = path.join(process.cwd(), "public", "assets", "arcade");
  if (!fs.existsSync(dir)) {
    console.log("ℹ️ Chưa có thư mục public/assets/arcade — bỏ qua tối ưu ảnh.");
    return;
  }

  let sharp = null;
  try {
    const mod = await import("sharp");
    sharp = mod.default || mod;
  } catch {
    console.log("ℹ️ Không tìm thấy package 'sharp'. Giữ nguyên file PNG gốc (WebP fallback tự động bật).");
    return;
  }

  const pngs = fs.readdirSync(dir).filter((f) => f.startsWith("arcade-") && f.endsWith(".png"));
  if (pngs.length === 0) {
    console.log("ℹ️ Không tìm thấy file arcade-*.png nào để chuyển đổi.");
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
  console.warn("⚠️ Lỗi tối ưu WebP:", err.message);
});
