import { verifyServerSession } from '../../../lib/supabase/middleware';
import { getAdminClient } from '../../../lib/supabase/server';

function sanitizeName(name) {
  const clean = String(name || 'Thí sinh').trim().slice(0, 32);
  return clean || 'Thí sinh';
}

function sanitizeProvince(p) {
  const clean = String(p || 'Toàn quốc').trim().slice(0, 40);
  return clean || 'Toàn quốc';
}

export default async function handler(req, res) {
  const user = await verifyServerSession(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'UNAUTHORIZED' });
  }

  const admin = getAdminClient(req);

  if (req.method === 'GET') {
    try {
      const [attemptsRes, diagRes, mistakesRes] = await Promise.all([
        admin
          .from('thpt_exam_attempts')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(100),
        admin
          .from('thpt_diagnostic_results')
          .select('*')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(1),
        admin
          .from('thpt_mistakes')
          .select('*')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })
          .limit(180),
      ]);

      return res.status(200).json({
        success: true,
        attempts: (attemptsRes.data || []).map((row) => ({
          clientKey: row.client_attempt_key,
          slug: row.exam_slug,
          title: row.exam_title,
          mode: row.mode,
          score10: Number(row.score_10),
          correct: row.correct_count,
          total: row.total_questions,
          accuracyPct: row.accuracy_pct,
          elapsedSec: row.elapsed_sec,
          radar: row.radar_json || [],
          weekKey: row.week_key,
          savedAt: row.created_at,
        })),
        latestDiagnostic: diagRes.data?.[0]
          ? {
              score10: Number(diagRes.data[0].score_10),
              correct: diagRes.data[0].correct_count,
              total: diagRes.data[0].total_questions,
              accuracyPct: diagRes.data[0].accuracy_pct,
              elapsedSec: diagRes.data[0].elapsed_sec,
              level: { label: diagRes.data[0].level_label },
              radar: diagRes.data[0].radar_json || [],
              weakestTwo: diagRes.data[0].weakest_drills || [],
              completedAt: diagRes.data[0].completed_at,
            }
          : null,
        mistakes: (mistakesRes.data || []).map((row) => ({
          ...(row.snapshot_json || {}),
          id: row.question_id,
          sourceTitle: row.source_title,
          radar_group: row.radar_group,
          wrongCount: row.wrong_count,
          resolved: Boolean(row.resolved),
          updatedAt: row.updated_at,
        })),
      });
    } catch (err) {
      console.error('[api/thpt/sync] GET error:', err.message);
      return res.status(500).json({ success: false, error: 'SYNC_READ_FAILED' });
    }
  }

  if (req.method === 'POST') {
    try {
      const {
        attempts = [],
        diagnostic = null,
        mistakes = [],
        displayName = 'Thí sinh',
        province = 'Toàn quốc',
        awardXpDelta = 0,
      } = req.body || {};

      const safeName = sanitizeName(displayName);
      const safeProvince = sanitizeProvince(province);
      let syncedAttempts = 0;
      let syncedMistakes = 0;

      // 1. Upsert exam attempts (idempotent via client_attempt_key)
      if (Array.isArray(attempts) && attempts.length > 0) {
        const rows = attempts.slice(0, 60).map((a) => ({
          user_id: user.id,
          client_attempt_key: String(
            a.clientKey || `${a.slug || 'exam'}_${a.savedAt || Date.now()}`
          ).slice(0, 120),
          display_name: safeName,
          province: safeProvince,
          exam_slug: String(a.slug || '').slice(0, 120),
          exam_title: String(a.title || '').slice(0, 200),
          mode: a.mode === 'practice' ? 'practice' : 'exam',
          score_10: Math.min(10, Math.max(0, Number(a.score10 || 0))),
          correct_count: Math.max(0, Number(a.correct || 0)),
          total_questions: Math.max(1, Number(a.total || 40)),
          accuracy_pct: Math.min(100, Math.max(0, Number(a.accuracyPct || 0))),
          elapsed_sec: Math.max(0, Number(a.elapsedSec || 0)),
          radar_json: Array.isArray(a.radar) ? a.radar : [],
          week_key: String(a.weekKey || '').slice(0, 20),
          created_at: a.savedAt || new Date().toISOString(),
        }));

        const { error: attErr } = await admin
          .from('thpt_exam_attempts')
          .upsert(rows, { onConflict: 'user_id,client_attempt_key', ignoreDuplicates: true });
        if (!attErr) syncedAttempts = rows.length;
      }

      // 2. Insert latest diagnostic if provided & not already saved with same timestamp
      if (diagnostic && typeof diagnostic === 'object' && diagnostic.completedAt) {
        const { data: existingDiag } = await admin
          .from('thpt_diagnostic_results')
          .select('id')
          .eq('user_id', user.id)
          .eq('completed_at', diagnostic.completedAt)
          .limit(1);

        if (!existingDiag || existingDiag.length === 0) {
          await admin.from('thpt_diagnostic_results').insert({
            user_id: user.id,
            score_10: Math.min(10, Math.max(0, Number(diagnostic.score10 || 0))),
            correct_count: Math.max(0, Number(diagnostic.correct || 0)),
            total_questions: Math.max(1, Number(diagnostic.total || 20)),
            accuracy_pct: Math.min(100, Math.max(0, Number(diagnostic.accuracyPct || 0))),
            elapsed_sec: Math.max(0, Number(diagnostic.elapsedSec || 0)),
            level_label: String(diagnostic.level?.label || '').slice(0, 80),
            radar_json: Array.isArray(diagnostic.radar) ? diagnostic.radar : [],
            weakest_drills: Array.isArray(diagnostic.weakestTwo) ? diagnostic.weakestTwo : [],
            completed_at: diagnostic.completedAt,
          });
        }
      }

      // 3. Upsert mistakes
      if (Array.isArray(mistakes) && mistakes.length > 0) {
        const mRows = mistakes.slice(0, 120).map((m) => ({
          user_id: user.id,
          question_id: String(m.id || '').slice(0, 140),
          exam_slug: String(m.source_exam_slug || '').slice(0, 120),
          source_title: String(m.sourceTitle || 'Đề thi THPT').slice(0, 200),
          radar_group: String(m.radar_group || 'T1_CLOZE_GRAMMAR').slice(0, 40),
          wrong_count: Math.max(1, Number(m.wrongCount || 1)),
          resolved: Boolean(m.resolved),
          snapshot_json: {
            number: m.number,
            stem: m.stem,
            utterances: m.utterances,
            passage_excerpt: m.passage_excerpt,
            options: m.options,
            correct_answer: m.correct_answer,
            linked_lesson_id: m.linked_lesson_id,
            explanation_vi: m.explanation_vi,
            structured_explanation: m.structured_explanation,
            ai_analysis: m.ai_analysis,
          },
          updated_at: m.updatedAt || new Date().toISOString(),
        }));

        const { error: mErr } = await admin
          .from('thpt_mistakes')
          .upsert(mRows, { onConflict: 'user_id,question_id' });
        if (!mErr) syncedMistakes = mRows.length;
      }

      // 4. Optional non-blocking XP reward into global user_learning_trackers
      const xpBoost = Math.min(100, Math.max(0, Number(awardXpDelta || 0)));
      if (xpBoost > 0) {
        try {
          const { data: tracker } = await admin
            .from('user_learning_trackers')
            .select('xp')
            .eq('user_id', user.id)
            .single();
          if (tracker) {
            await admin
              .from('user_learning_trackers')
              .update({ xp: Number(tracker.xp || 0) + xpBoost })
              .eq('user_id', user.id);
          }
        } catch {
          // ignore if tracker row not yet created
        }
      }

      return res.status(200).json({
        success: true,
        syncedAttempts,
        syncedMistakes,
      });
    } catch (err) {
      console.error('[api/thpt/sync] POST error:', err.message);
      return res.status(500).json({ success: false, error: 'SYNC_WRITE_FAILED' });
    }
  }

  return res.status(405).json({ success: false, error: 'METHOD_NOT_ALLOWED' });
}
