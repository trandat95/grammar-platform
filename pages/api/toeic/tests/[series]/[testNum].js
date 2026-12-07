import { checkApiRateLimit, sendSafeServerError, getCorrelationId } from '../../../../../lib/api/security-guard';
import ToeicRepository from '../../../../../lib/toeic/toeic-repository';
import FlashcardRepository from '../../../../../lib/toeic/flashcard-repository';
import { verifyTestServerAccess } from '../../../../../lib/toeic/subscription/server-gate';
import { toInternalSeriesCode } from '../../../../../lib/toeic/series-slugs';

// Bounded L1 RAM cache for enriched static test payloads (avoids re-mapping 200 flashcards per request)
const enrichedTestCache = new Map();
const MAX_TEST_CACHE_ENTRIES = 12;

function getSlimEnrichedTest(s, tNum, mode) {
  const cacheKey = `${s}:${tNum}:${mode}`;
  if (enrichedTestCache.has(cacheKey)) {
    return enrichedTestCache.get(cacheKey);
  }
  const testData = ToeicRepository.getTestQuestionsAndPassages(s, tNum, mode);
  if (!testData || (!testData.questions?.length && !testData.passages?.length)) {
    return null;
  }
  const enrichedQuestions = (testData.questions || []).map((q) => {
    let slimAi = q.ai_analysis;
    if (slimAi && typeof slimAi === 'object' && 'ai_tutor_rag_context' in slimAi) {
      // Strip server-only RAG prompt context (only consumed server-side in /api/toeic/ai-tutor/ask)
      const { ai_tutor_rag_context: _ignored, ...restAi } = slimAi;
      slimAi = restAi;
    }
    return {
      ...q,
      ai_analysis: slimAi,
      matched_flashcards: FlashcardRepository.getMatchedFlashcardsForQuestion(q.id, 3),
    };
  });
  const payload = {
    success: true,
    series: s,
    testNumber: tNum,
    mode,
    passageGroups: testData.passageGroups,
    passages: testData.passages,
    questions: enrichedQuestions,
  };
  if (enrichedTestCache.size >= MAX_TEST_CACHE_ENTRIES) {
    const oldest = enrichedTestCache.keys().next().value;
    if (oldest) enrichedTestCache.delete(oldest);
  }
  enrichedTestCache.set(cacheKey, payload);
  return payload;
}

export default async function handler(req, res) {
  const correlationId = getCorrelationId(req);
  res.setHeader('x-correlation-id', correlationId);

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const rate = checkApiRateLimit(req, res, { windowMs: 60000, maxRequests: 60, tier: 'toeic_test_get', correlationId });
  if (!rate.allowed) return;

  try {
    const { series = 'bo-de-2026-01', testNum = '1', mode = 'full' } = req.query;

    const s = toInternalSeriesCode(series);
    const tNum = Number.parseInt(String(testNum), 10);
    if (!['ETS2024', 'ETS2026', 'HACKER_2', 'HACKER_3'].includes(s) || !Number.isInteger(tNum) || tNum < 1 || tNum > 10) {
      return res.status(400).json({
        success: false,
        error: 'Tham số bộ đề hoặc số thứ tự đề không hợp lệ.',
        correlationId
      });
    }

    // Server-Side Entitlement Check (E7.1 / E7.8)
    const gateCheck = await verifyTestServerAccess(req, s, tNum);
    if (!gateCheck.allowed) {
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(gateCheck.statusCode || 403).json({
        success: false,
        error: gateCheck.error,
        message: gateCheck.message,
        isVipRequired: true,
        correlationId
      });
    }

    const payload = getSlimEnrichedTest(s, tNum, mode);
    if (!payload) {
      return res.status(404).json({ success: false, error: `Không tìm thấy đề ${series} Test ${testNum}` });
    }

    // Safety Guardrail G1: ONLY public Free tests (ETS2024 Test 1-2, unauthenticated) may use Edge CDN cache!
    const isPublicFreeTest = s === 'ETS2024' && tNum <= 2 && !req.headers?.authorization;
    if (isPublicFreeTest) {
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }

    return res.status(200).json(payload);
  } catch (err) {
    return sendSafeServerError(res, err, correlationId, 'Lỗi lấy nội dung đề thi TOEIC');
  }
}
