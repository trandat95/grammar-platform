/**
 * Phase 3 — Smart Gemini Multi-Key Pool Rotator
 * Supports:
 *  - GEMINI_API_KEY (single key OR comma-separated pool)
 *  - GEMINI_API_KEYS (comma-separated pool)
 *  - GEMINI_API_KEY_1 .. GEMINI_API_KEY_20
 *  - GOOGLE_GENERATIVE_AI_API_KEY
 *  - On local Windows PC: auto-fallback to D:\fb-growth-agent\.env GEMINI_API_KEY pool
 *
 * Features:
 *  - Round-robin rotation with automatic failover on HTTP 429 / 403 / 503
 *  - Never logs raw API keys (uses 8-char SHA-256 fingerprint `k_xxxxxxxx`)
 */

import fs from "node:fs";
import crypto from "node:crypto";

const SHARED_PC_ENV_PATH = "D:\\fb-growth-agent\\.env";
let _roundRobinIdx = 0;

function parseKeysFromValue(raw) {
  if (!raw || typeof raw !== "string") return [];
  return raw
    .replace(/^["']|["']$/g, "")
    .split(/[,\s;]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 20);
}

export function keyFingerprint(key) {
  return "k_" + crypto.createHash("sha256").update(String(key)).digest("hex").slice(0, 8);
}

export function loadGeminiApiKeyPool() {
  const keys = [];
  const pushMany = (arr) => {
    for (const k of arr) {
      if (k && !keys.includes(k)) keys.push(k);
    }
  };

  pushMany(parseKeysFromValue(process.env.GEMINI_API_KEYS));
  pushMany(parseKeysFromValue(process.env.GEMINI_API_KEY));
  pushMany(parseKeysFromValue(process.env.GOOGLE_GENERATIVE_AI_API_KEY));

  for (let i = 1; i <= 20; i++) {
    pushMany(parseKeysFromValue(process.env[`GEMINI_API_KEY_${i}`]));
  }

  // On PC Primary (Windows local), automatically share the existing pool from D:\fb-growth-agent\.env
  if (keys.length === 0 && fs.existsSync(SHARED_PC_ENV_PATH)) {
    try {
      const txt = fs.readFileSync(SHARED_PC_ENV_PATH, "utf8");
      for (const line of txt.split(/\r?\n/)) {
        const m = line.trim().match(/^GEMINI_API_KEYS?(?:_\d+)?=(.+)$/);
        if (m) pushMany(parseKeysFromValue(m[1]));
      }
    } catch {}
  }

  return keys;
}

export function getGeminiPoolStatus() {
  const keys = loadGeminiApiKeyPool();
  return {
    totalKeys: keys.length,
    fingerprints: keys.map(keyFingerprint),
    source:
      process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY
        ? "env"
        : keys.length > 0
        ? "shared_pc_pool"
        : "none",
  };
}

/**
 * Calls Gemini generateContent rotating across the entire key pool on 429 / 403 / 503.
 */
export async function callGeminiWithKeyPool({
  model = process.env.SEO_GEMINI_MODEL || "gemini-3.5-flash-lite",
  prompt,
  temperature = 0.45,
  maxOutputTokens = 3500,
  responseMimeType = "application/json",
}) {
  const pool = loadGeminiApiKeyPool();
  if (pool.length === 0) {
    return {
      ok: false,
      error: "Không tìm thấy Gemini API Key nào trong GEMINI_API_KEY / GEMINI_API_KEYS hoặc D:\\fb-growth-agent\\.env.",
      poolSize: 0,
    };
  }

  const startIdx = _roundRobinIdx % pool.length;
  _roundRobinIdx = (_roundRobinIdx + 1) % pool.length;
  const errors = [];

  const candidateModels = Array.from(new Set([model, "gemini-3.5-flash-lite", "gemini-3.5-flash"]));

  for (const activeModel of candidateModels) {
    let modelNotFound = false;
    for (let attempt = 0; attempt < pool.length; attempt++) {
      const key = pool[(startIdx + attempt) % pool.length];
      const fp = keyFingerprint(key);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(key)}`;

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(35000),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature,
              maxOutputTokens,
              responseMimeType,
            },
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          return { ok: true, text, model: activeModel, keyFingerprint: fp, poolSize: pool.length, attempts: attempt + 1 };
        }

        const errText = await res.text().catch(() => "");
        errors.push(`${activeModel}/${fp}: HTTP ${res.status}`);
        if (res.status === 404) {
          modelNotFound = true;
          break; // Try next fallback model immediately
        }
        // Rotate immediately on rate limit / quota / transient errors
        if ([429, 403, 500, 502, 503].includes(res.status)) {
          continue;
        }
        return {
          ok: false,
          error: `Gemini API HTTP ${res.status} (${activeModel}/${fp}): ${errText.slice(0, 180)}`,
          poolSize: pool.length,
        };
      } catch (err) {
        errors.push(`${activeModel}/${fp}: ${err.message}`);
      }
    }
    if (!modelNotFound) break;
  }

  return {
    ok: false,
    error: `Đã thử toàn bộ ${pool.length} key trong pool đều thất bại: ${errors.slice(0, 4).join(" | ")}`,
    poolSize: pool.length,
  };
}
