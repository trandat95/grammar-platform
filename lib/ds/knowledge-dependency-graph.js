/**
 * Phase DS-3A (Static): Knowledge Dependency Graph (Q-Matrix Prerequisite DAG) & Root-Cause Routing
 * Maps 22+ TOEIC grammar_taxonomy topic IDs (`GRM_*`) to their foundational prerequisites.
 * Enables Root-Cause Routing immediately without waiting for live user IRT telemetry:
 * e.g., if a learner misses `GRM_VERB_PARTICIPLE` and has weak `GRM_VERB_PASSIVE` (<60%),
 * the adaptive brain reroutes their 3-Minute Commuter Quest to fix `GRM_VERB_PASSIVE` first.
 */

export const TOPIC_PREREQUISITE_DAG = {
  // Layer 0 (Foundations)
  GRM_POS_NOUN: {
    level: 0,
    prerequisites: [],
    foundationNoteVi: "Nền tảng gốc: nhận diện Danh từ & Cụm danh từ.",
  },
  GRM_POS_VERB: {
    level: 0,
    prerequisites: [],
    foundationNoteVi: "Nền tảng gốc: phân biệt Động từ chia thì chính của mệnh đề.",
  },
  GRM_PRON_CASE: {
    level: 0,
    prerequisites: ["GRM_POS_NOUN"],
    foundationNoteVi: "Cần nắm vị trí Danh từ trước khi thay thế bằng Đại từ.",
  },

  // Layer 1 (Core Modifiers & Basic Verb Grammar)
  GRM_POS_ADJ: {
    level: 1,
    prerequisites: ["GRM_POS_NOUN"],
    foundationNoteVi: "Tính từ bổ nghĩa trực tiếp cho Danh từ (Adj + N).",
  },
  GRM_POS_ADV: {
    level: 1,
    prerequisites: ["GRM_POS_ADJ", "GRM_POS_VERB"],
    foundationNoteVi: "Cần phân biệt Động từ thường vs. Tính từ để đặt đúng Trạng từ (-ly).",
  },
  GRM_VERB_TENSE: {
    level: 1,
    prerequisites: ["GRM_POS_VERB"],
    foundationNoteVi: "Cần xác định đúng Động từ chính trước khi chia thì.",
  },
  GRM_VERB_SVA: {
    level: 1,
    prerequisites: ["GRM_POS_NOUN", "GRM_POS_VERB"],
    foundationNoteVi: "Muốn chia SVA đúng phải xác định được Danh từ trung tâm của Cụm chủ ngữ.",
  },
  GRM_PREP_TIME_PLACE: {
    level: 1,
    prerequisites: ["GRM_POS_NOUN"],
    foundationNoteVi: "Giới từ luôn đi trước Cụm danh từ chỉ thời gian/nơi chốn.",
  },
  GRM_CONN_PREP_MEANING: {
    level: 1,
    prerequisites: ["GRM_POS_NOUN"],
    foundationNoteVi: "Giới từ mang nghĩa logic luôn kéo theo Cụm danh từ/V-ing.",
  },
  GRM_COMP_QUANTIFIER: {
    level: 1,
    prerequisites: ["GRM_POS_NOUN"],
    foundationNoteVi: "Lượng từ (many/much/each/every) phụ thuộc vào Danh từ đếm được/không đếm được.",
  },

  // Layer 2 (Intermediate Clause & Voice Mechanics)
  GRM_VERB_PASSIVE: {
    level: 2,
    prerequisites: ["GRM_VERB_TENSE", "GRM_POS_VERB"],
    foundationNoteVi: "Bị động (be + V3/ed) đòi hỏi nắm chắc Thì của động từ và phân biệt Ngoại động từ.",
  },
  GRM_VERB_INFINITIVE_GERUND: {
    level: 2,
    prerequisites: ["GRM_POS_VERB", "GRM_POS_NOUN"],
    foundationNoteVi: "V-ing/To-V hoạt động như Danh từ/Bổ ngữ khi câu đã có Động từ chính.",
  },
  GRM_PRON_RELATIVE: {
    level: 2,
    prerequisites: ["GRM_PRON_CASE", "GRM_POS_NOUN"],
    foundationNoteVi: "Đại từ quan hệ (who/which/whose) kế thừa trực tiếp vai trò Chủ/Tân/Sở hữu của Đại từ.",
  },
  GRM_REL_CLAUSE: {
    level: 2,
    prerequisites: ["GRM_PRON_CASE", "GRM_POS_NOUN"],
    foundationNoteVi: "Mệnh đề quan hệ đòi hỏi nắm chắc cấu trúc Cụm danh từ và vai trò Đại từ.",
  },
  GRM_CONN_PREP_VS_CONJ: {
    level: 2,
    prerequisites: ["GRM_POS_NOUN", "GRM_POS_VERB"],
    foundationNoteVi: "Phân biệt Although/Despite cốt lõi là nhìn ra sau chỗ trống là Cụm danh từ hay Mệnh đề (S+V).",
  },
  GRM_CONN_CORRELATIVE_COORD: {
    level: 2,
    prerequisites: ["GRM_POS_NOUN", "GRM_POS_ADJ"],
    foundationNoteVi: "Cấu trúc song song (both...and, either...or) yêu cầu nhận diện đồng loại từ 2 vế.",
  },
  GRM_MOD_COMPARISON: {
    level: 2,
    prerequisites: ["GRM_POS_ADJ", "GRM_POS_ADV"],
    foundationNoteVi: "So sánh hơn/nhất cần phân biệt rõ Tính từ vs. Trạng từ gốc.",
  },

  // Layer 3 (Advanced Synthesis — High-Frequency 750+ Traps)
  GRM_VERB_PARTICIPLE: {
    level: 3,
    prerequisites: ["GRM_VERB_PASSIVE", "GRM_PRON_RELATIVE", "GRM_POS_ADJ"],
    foundationNoteVi: "Phân từ (V-ing/V3-ed) là rút gọn của Mệnh đề quan hệ + hướng Chủ động/Bị động.",
  },
  GRM_MOD_CONDITIONAL: {
    level: 3,
    prerequisites: ["GRM_VERB_TENSE", "GRM_POS_VERB"],
    foundationNoteVi: "Câu Điều kiện là bài toán phối hợp Thì giữa mệnh đề If và mệnh đề chính.",
  },
  GRM_COND_INVERSION: {
    level: 3,
    prerequisites: ["GRM_MOD_CONDITIONAL", "GRM_VERB_TENSE"],
    foundationNoteVi: "Đảo ngữ (Should/Were/Had) đòi hỏi thuộc chắc 3 loại Câu Điều kiện gốc trước.",
  },
  GRM_CONN_TRANSITION: {
    level: 3,
    prerequisites: ["GRM_CONN_PREP_VS_CONJ"],
    foundationNoteVi: "Trạng từ liên kết (However/Therefore) cần phân biệt rạch ròi với Liên từ và Giới từ.",
  },
};

/**
 * Returns direct and transitive prerequisites in foundational-first order (BFS).
 */
export function getPrerequisiteChain(topicId, maxDepth = 2) {
  const start = String(topicId || "").trim().toUpperCase();
  if (!start || !TOPIC_PREREQUISITE_DAG[start]) return [];

  const visited = new Set([start]);
  const queue = [{ id: start, depth: 0 }];
  const chain = [];

  while (queue.length > 0) {
    const { id, depth } = queue.shift();
    if (depth >= maxDepth) continue;
    const node = TOPIC_PREREQUISITE_DAG[id];
    const prereqs = node?.prerequisites || [];
    for (const p of prereqs) {
      if (!visited.has(p)) {
        visited.add(p);
        chain.push({
          topicId: p,
          depth: depth + 1,
          level: TOPIC_PREREQUISITE_DAG[p]?.level ?? 0,
          noteVi: TOPIC_PREREQUISITE_DAG[p]?.foundationNoteVi || "",
        });
        queue.push({ id: p, depth: depth + 1 });
      }
    }
  }

  // Sort deepest / lowest-level foundations first
  chain.sort((a, b) => a.level - b.level || b.depth - a.depth);
  return chain;
}

/**
 * Root-Cause Routing Algorithm:
 * Given a missed `topicId` and an optional user `masteryMap` ({ TOPIC_ID: accuracyPct 0..100 }),
 * checks if any prerequisite topic is below `thresholdPct` (default 60%).
 * If found, returns the deepest unmastered prerequisite as `rootTopicId` so the learner
 * patches the root cause before drilling the surface symptom.
 */
export function findRootCauseTopic(topicId, masteryMap = {}, thresholdPct = 60) {
  const cleanId = String(topicId || "").trim().toUpperCase();
  const node = TOPIC_PREREQUISITE_DAG[cleanId];
  if (!node) {
    return {
      originalTopicId: cleanId,
      rootTopicId: cleanId,
      isRootCauseRerouted: false,
      directPrerequisites: [],
      reasonVi: "",
    };
  }

  const chain = getPrerequisiteChain(cleanId, 2);
  const directPrerequisites = node.prerequisites || [];

  // Look for the most foundational prerequisite whose accuracy is strictly below thresholdPct
  let weakestPrereq = null;
  for (const item of chain) {
    const score = masteryMap?.[item.topicId];
    if (typeof score === "number" && !Number.isNaN(score) && score < thresholdPct) {
      if (!weakestPrereq || item.level < weakestPrereq.level || score < weakestPrereq.score) {
        weakestPrereq = { ...item, score };
      }
    }
  }

  if (weakestPrereq) {
    return {
      originalTopicId: cleanId,
      rootTopicId: weakestPrereq.topicId,
      isRootCauseRerouted: true,
      weakestPrereqScore: weakestPrereq.score,
      directPrerequisites,
      reasonVi: `Bạn đang hổng nền tảng ${weakestPrereq.topicId} (${Math.round(
        weakestPrereq.score
      )}%) — nên vá gốc này trước khi ôn ${cleanId}.`,
    };
  }

  return {
    originalTopicId: cleanId,
    rootTopicId: cleanId,
    isRootCauseRerouted: false,
    directPrerequisites,
    reasonVi: node.foundationNoteVi || "",
  };
}

/**
 * Re-ranks and annotates a list of weak TOEIC topics using Root-Cause Routing.
 * Compatible with `ToeicGrammarBridgeCard` weakTopics array.
 */
export function rerouteWeakTopicsByRootCause(weakTopics = [], masteryMap = {}, thresholdPct = 60) {
  const list = Array.isArray(weakTopics) ? weakTopics : [];
  const enriched = [];
  const seen = new Set();

  for (const wt of list) {
    const rawId = String(wt.topicId || wt.grammar_topic_id || "").trim().toUpperCase();
    const rc = findRootCauseTopic(rawId, masteryMap, thresholdPct);
    const effectiveId = rc.rootTopicId || rawId;

    if (effectiveId && !seen.has(effectiveId)) {
      seen.add(effectiveId);
      enriched.push({
        ...wt,
        topicId: effectiveId,
        originalTopicId: rawId,
        isRootCauseRerouted: rc.isRootCauseRerouted,
        rootCauseReasonVi: rc.reasonVi,
        directPrerequisites: rc.directPrerequisites,
        _priority: rc.isRootCauseRerouted ? 0 : 1,
      });
    }
  }

  // Bubble root-cause foundational repairs to the front
  enriched.sort((a, b) => a._priority - b._priority);
  return enriched;
}
