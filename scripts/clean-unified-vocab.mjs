#!/usr/bin/env node
/**
 * Phase 12 (M12.2A): Unified Vocabulary Cleaner, IPA Healer & TOEIC∩THPT Bridge Builder
 * - Cleans 100% OCR bleed & Vietnamese diacritic typos in public/data/thpt/thpt_flashcards_lite.json
 * - Cross-heals missing US IPA across TOEIC (1,919 cards) & THPT (703 cards) using 1,764 THPT vocab_bank entries + Gemini Multi-Key Pool
 * - Builds data/seo/unified_vocab_thpt_bridge.json mapping 178 shared TOEIC∩THPT words + real THPT exam sentences + word families
 */

import fs from "node:fs";
import path from "node:path";
import { callGeminiWithKeyPool, getGeminiPoolStatus } from "../lib/seo-agent/gemini-key-pool.js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const idx = t.indexOf("=");
    if (idx === -1) continue;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}
loadEnvLocal();

function toWordSlug(word) {
  return String(word || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

const VI_TYPO_FIXES = [
  [/\bbên vững\b/gi, "bền vững"],
  [/^6 nhiễm\b/i, "ô nhiễm"],
  [/\bsử dung\b/gi, "sử dụng"],
  [/\bsự hiéu\b/gi, "sự hiểu"],
  [/\bnôi lên\b/gi, "nổi lên"],
  [/\blâu dai\b/gi, "lâu dài"],
  [/\bdai han\b/gi, "dài hạn"],
  [/\bcó đông lực\b/gi, "có động lực"],
  [/\bthúc đây\b/gi, "thúc đẩy"],
  [/\bsố nhiêu\b/gi, "số nhiều"],
  [/\btinh từ\b/gi, "tính từ"],
  [/\btrang từ\b/gi, "trạng từ"],
];

function deterministicCleanMeaning(rawMeaning = "") {
  let m = String(rawMeaning || "").trim();
  // Strip leading markdown option bullets like "- **B.** unreliability /.../ (n): "
  m = m.replace(/^[-*•\s]*\*\*[A-D]\.\*\*\s*[a-zA-Z-]+\s*(?:\/[^/]+\/)?\s*\([a-z.]+\)\s*:\s*/i, "");
  // Strip trailing OCR grammar explanations or embedded secondary dictionary lines
  m = m.split(/\s+(?:Chỗ tr[oồ]ng|Tạm dịch:|Trước danh từ|Sau giới từ|Sau động từ|Đứng trước|Đứng sau|Ta cần|Ta dùng)\b/i)[0];
  m = m.split(/\s+[a-z]{4,}\s*\/[^/]{2,}\/\s*\([a-z.]+\)\s*:/i)[0];
  m = m.split(/\s*><\s*[a-zA-Z]/)[0];
  m = m.split(/\s*=\s*[a-zA-Z]{3,}\b/)[0];
  m = m.replace(/\s*—\s*the number of.*$/i, "");
  for (const [re, rep] of VI_TYPO_FIXES) {
    m = m.replace(re, rep);
  }
  return m.replace(/\s{2,}/g, " ").replace(/[;:,.\s]+$/, "").trim();
}

function isSuspiciousMeaning(m = "") {
  if (!m || m.length < 2 || m.length > 65) return true;
  if (/[>‘’“”*]|\/[^/]+\/|Chỗ tr|cân tinh|đáp án|\([nvadj.]+\):/i.test(m)) return true;
  return false;
}

async function main() {
  console.log("=== M12.2A: Unified Vocab Cleaner & IPA/WordFamily Healer ===");
  const poolStatus = getGeminiPoolStatus();
  console.log(`Gemini Key Pool: ${poolStatus.totalKeys} keys (${poolStatus.source})`);

  const examsIndex = JSON.parse(fs.readFileSync("data/thpt/exams_index.json", "utf8"));
  const thptFcPath = "public/data/thpt/thpt_flashcards_lite.json";
  const toeicFcPath = "data/toeic/flashcards_lite.json";
  const thptFcRaw = JSON.parse(fs.readFileSync(thptFcPath, "utf8"));
  const thptCards = Array.isArray(thptFcRaw) ? thptFcRaw : thptFcRaw.cards || thptFcRaw.items || [];
  const toeicFcRaw = JSON.parse(fs.readFileSync(toeicFcPath, "utf8"));
  const toeicCards = toeicFcRaw.flashcards || [];

  // 1. Harvest IPA, meanings, word_family_matrix, and real context sentences from all 81 THPT exams
  const knownIpa = new Map();
  const knownWordFamilies = new Map();
  const thptSentencesBySlug = new Map();
  const vocabBankEnriched = new Map();

  for (const c of toeicCards) {
    const sl = toWordSlug(c.word);
    if (sl && c.ipa_us) knownIpa.set(sl, c.ipa_us.trim());
  }
  for (const c of thptCards) {
    const sl = toWordSlug(c.word);
    if (sl && (c.ipa_us || c.ipa)) knownIpa.set(sl, (c.ipa_us || c.ipa).trim());
  }

  for (const ex of examsIndex) {
    const fp = path.join("public", ex.json_path.replace(/^\/+/, ""));
    if (!fs.existsSync(fp)) continue;
    const data = JSON.parse(fs.readFileSync(fp, "utf8"));

    for (const vb of data.vocab_bank || []) {
      const sl = toWordSlug(vb.word);
      if (!sl) continue;
      if (vb.ipa && !knownIpa.has(sl)) knownIpa.set(sl, String(vb.ipa).trim());
      if (!vocabBankEnriched.has(sl)) {
        vocabBankEnriched.set(sl, {
          word: String(vb.word).trim(),
          slug: sl,
          pos: String(vb.pos || "").trim(),
          ipa: String(vb.ipa || knownIpa.get(sl) || "").trim(),
          meaningVi: deterministicCleanMeaning(vb.meaning_vi || ""),
          exams: [ex.slug],
          sampleSentences: [],
        });
      } else {
        const entry = vocabBankEnriched.get(sl);
        if (!entry.exams.includes(ex.slug) && entry.exams.length < 5) entry.exams.push(ex.slug);
      }
    }

    for (const q of data.questions || []) {
      const wf = q.ai_analysis?.word_family_matrix;
      if (Array.isArray(wf) && wf.length >= 2) {
        for (const item of wf) {
          const sl = toWordSlug(item.word || item.form);
          if (sl && !knownWordFamilies.has(sl)) {
            knownWordFamilies.set(
              sl,
              wf
                .map((w) => ({
                  word: String(w.word || w.form || "").trim(),
                  partOfSpeech: String(w.pos || w.part_of_speech || "").trim(),
                  meaningVi: String(w.meaning_vi || "").trim(),
                }))
                .filter((w) => w.word)
            );
          }
        }
      }

      const ctx = String(q.context_sentence || "").trim();
      if (ctx.length >= 30 && ctx.length <= 240 && !/[\uFFFD]|tailieuchuan/i.test(ctx)) {
        // Match words appearing in context_sentence or correct option
        const correctOpt = q.options?.[q.correct_answer] || "";
        const filled = ctx.replace(/_{3,}|\(\d+\)\s*_{2,}/g, correctOpt ? `**${correctOpt}**` : "___");
        const tokens = new Set(
          `${ctx} ${correctOpt}`
            .toLowerCase()
            .match(/[a-z]{4,}(?:-[a-z]{2,})*/g) || []
        );
        for (const tk of tokens) {
          const sl = toWordSlug(tk);
          if (!thptSentencesBySlug.has(sl)) thptSentencesBySlug.set(sl, []);
          const arr = thptSentencesBySlug.get(sl);
          if (arr.length < 3 && !arr.some((s) => s.examSlug === ex.slug)) {
            arr.push({
              examSlug: ex.slug,
              examTitle: ex.title,
              year: ex.year,
              questionNumber: q.number,
              sentenceEn: filled,
              keyClue: String(q.key_clue || "").slice(0, 120),
            });
          }
          if (vocabBankEnriched.has(sl)) {
            const vbEntry = vocabBankEnriched.get(sl);
            if (vbEntry.sampleSentences.length < 2) vbEntry.sampleSentences.push(filled);
          }
        }
      }
    }
  }

  // 2. Deterministic pass on THPT flashcards + TOEIC flashcards
  const needsAiFix = new Map(); // slug -> { word, pos, currentMeaning, needIpa, needMeaning }

  for (const c of thptCards) {
    const sl = toWordSlug(c.word);
    if (!c.ipa_us && knownIpa.has(sl)) c.ipa_us = knownIpa.get(sl);
    const cleanedM = deterministicCleanMeaning(c.meaning_vi);
    const vbMeaning = vocabBankEnriched.get(sl)?.meaningVi;
    if (isSuspiciousMeaning(cleanedM) && vbMeaning && !isSuspiciousMeaning(vbMeaning)) {
      c.meaning_vi = vbMeaning;
    } else {
      c.meaning_vi = cleanedM || c.meaning_vi;
    }
    const needIpa = !c.ipa_us;
    const needMeaning = isSuspiciousMeaning(c.meaning_vi);
    if (needIpa || needMeaning) {
      needsAiFix.set(sl, {
        slug: sl,
        word: c.word,
        pos: c.part_of_speech || "",
        currentMeaning: c.meaning_vi || "",
        needIpa,
        needMeaning,
      });
    }
  }

  for (const c of toeicCards) {
    const sl = toWordSlug(c.word);
    if (!c.ipa_us && knownIpa.has(sl)) c.ipa_us = knownIpa.get(sl);
    if (!c.ipa_us && !needsAiFix.has(sl)) {
      needsAiFix.set(sl, {
        slug: sl,
        word: c.word,
        pos: c.part_of_speech || "",
        currentMeaning: c.meaning_vi || "",
        needIpa: true,
        needMeaning: false,
      });
    }
  }

  console.log(`After deterministic cross-healing: ${needsAiFix.size} unique words need AI IPA/Meaning completion.`);

  // 3. Batch heal via Gemini Multi-Key Pool (batches of 50, concurrency 4)
  const items = [...needsAiFix.values()];
  const BATCH_SIZE = 50;
  const batches = [];
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    batches.push(items.slice(i, i + BATCH_SIZE));
  }

  const aiResults = new Map();
  let nextBatchIdx = 0;

  async function worker() {
    while (nextBatchIdx < batches.length) {
      const bIdx = nextBatchIdx++;
      const batch = batches[bIdx];
      const payload = batch.map((x) => ({
        s: x.slug,
        w: x.word,
        p: x.pos,
        ...(x.needMeaning ? { fixMeaning: true, m: x.currentMeaning.slice(0, 60) } : {}),
      }));
      const prompt = `Bạn là từ điển học thuật Anh-Việt chuẩn IPA Mỹ (US IPA).
Với mỗi mục trong mảng JSON đầu vào, hãy trả về mảng JSON các object:
{"s": "<slug giữ nguyên>", "ipa": "/.../ (chuẩn US IPA)", "m": "<nghĩa tiếng Việt ngắn gọn 2-6 từ chuẩn xác, CHỈ trả trường m nếu đầu vào có fixMeaning=true>"}
Chỉ trả về JSON Array thuần túy, không giải thích.
Đầu vào:
${JSON.stringify(payload)}`;

      const res = await callGeminiWithKeyPool({
        prompt,
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      });
      if (res.ok && res.text) {
        try {
          const parsed = JSON.parse(res.text);
          const arr = Array.isArray(parsed) ? parsed : parsed.items || [];
          for (const row of arr) {
            if (row && row.s) aiResults.set(String(row.s), row);
          }
          console.log(`  Batch ${bIdx + 1}/${batches.length} OK (${arr.length} items via ${res.keyFingerprint})`);
        } catch (e) {
          console.warn(`  Batch ${bIdx + 1} JSON parse warning: ${e.message}`);
        }
      } else {
        console.warn(`  Batch ${bIdx + 1} failed: ${res.error}`);
      }
    }
  }

  if (poolStatus.totalKeys > 0 && batches.length > 0) {
    await Promise.all(Array.from({ length: 4 }, worker));
  }

  // Apply AI fixes back to THPT and TOEIC flashcards
  let thptIpaFilled = 0, thptMeaningFixed = 0, toeicIpaFilled = 0;
  for (const c of thptCards) {
    const sl = toWordSlug(c.word);
    const fix = aiResults.get(sl);
    if (!c.ipa_us && fix?.ipa) {
      c.ipa_us = String(fix.ipa).trim();
      thptIpaFilled++;
    }
    if (isSuspiciousMeaning(c.meaning_vi) && fix?.m) {
      c.meaning_vi = deterministicCleanMeaning(fix.m);
      thptMeaningFixed++;
    }
  }

  for (const c of toeicCards) {
    const sl = toWordSlug(c.word);
    const fix = aiResults.get(sl);
    if (!c.ipa_us && fix?.ipa) {
      c.ipa_us = String(fix.ipa).trim();
      toeicIpaFilled++;
    }
  }

  // Save updated flashcards cleanly
  if (Array.isArray(thptFcRaw)) {
    fs.writeFileSync(thptFcPath, JSON.stringify(thptCards, null, 2), "utf8");
  } else {
    fs.writeFileSync(thptFcPath, JSON.stringify({ ...thptFcRaw, cards: thptCards }, null, 2), "utf8");
  }
  fs.writeFileSync(toeicFcPath, JSON.stringify({ ...toeicFcRaw, flashcards: toeicCards }, null, 2), "utf8");

  // 4. Build data/seo/unified_vocab_thpt_bridge.json (178 TOEIC∩THPT shared words + THPT exam sentences + word families)
  const toeicSlugSet = new Set(toeicCards.map((c) => toWordSlug(c.word)));
  const sharedWords = {};
  let sharedCount = 0;

  for (const c of thptCards) {
    const sl = toWordSlug(c.word);
    if (!sl) continue;
    if (toeicSlugSet.has(sl)) {
      sharedCount++;
      sharedWords[sl] = {
        slug: sl,
        word: c.word,
        examTags: ["TOEIC", "THPT"],
        thptModuleNameVi: c.module_name_vi || "Từ vựng trọng tâm TN THPT",
        thptMeaningVi: c.meaning_vi || "",
        thptExampleEn: c.example_en || "",
        thptExampleVi: c.example_vi || "",
        thptRealExamSentences: thptSentencesBySlug.get(sl) || [],
        wordFamily: knownWordFamilies.get(sl) || [],
      };
    }
  }

  // Also attach THPT exam sentences to any other TOEIC Gold word that appeared in the 81 THPT exams!
  let extraToeicWithThptSentences = 0;
  for (const sl of toeicSlugSet) {
    if (!sharedWords[sl] && thptSentencesBySlug.has(sl)) {
      const sents = thptSentencesBySlug.get(sl);
      if (sents.length > 0) {
        extraToeicWithThptSentences++;
        sharedWords[sl] = {
          slug: sl,
          examTags: ["TOEIC", "THPT"],
          thptModuleNameVi: "Xuất hiện trong Đề thi thử TN THPT",
          thptRealExamSentences: sents.slice(0, 2),
          wordFamily: knownWordFamilies.get(sl) || [],
        };
      }
    }
  }

  const thptRemainingMissingIpa = thptCards.filter((c) => !c.ipa_us).length;
  const toeicRemainingMissingIpa = toeicCards.filter((c) => !c.ipa_us).length;
  const thptRemainingSuspicious = thptCards.filter((c) => isSuspiciousMeaning(c.meaning_vi)).length;

  const bridgePayload = {
    generatedAt: "2026-12-11",
    stats: {
      thptCardsTotal: thptCards.length,
      toeicCardsTotal: toeicCards.length,
      thptIpaFilled,
      thptMeaningFixed,
      toeicIpaFilled,
      thptRemainingMissingIpa,
      toeicRemainingMissingIpa,
      thptRemainingSuspicious,
      exactFlashcardOverlapCount: sharedCount,
      extraToeicWordsInThptExams: extraToeicWithThptSentences,
      totalBridgedWords: Object.keys(sharedWords).length,
      uniqueVocabBankWordsEnriched: vocabBankEnriched.size,
    },
    bySlug: sharedWords,
  };

  fs.mkdirSync("data/seo", { recursive: true });
  fs.writeFileSync("data/seo/unified_vocab_thpt_bridge.json", JSON.stringify(bridgePayload, null, 2), "utf8");
  console.log("=== M12.2A COMPLETE ===", JSON.stringify(bridgePayload.stats, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
