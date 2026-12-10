import { getAdminClient } from '../../../lib/supabase/server';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'METHOD_NOT_ALLOWED' });
  }

  res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');

  const { slug = '', week = '', province = 'ALL', score = '', limit = '15' } = req.query || {};
  const admin = getAdminClient(req);

  try {
    const lbParams = {
      p_exam_slug: slug ? String(slug) : null,
      p_week_key: week ? String(week) : null,
      p_province: province && province !== 'ALL' ? String(province) : null,
      p_limit: Math.min(30, Math.max(1, Number(limit) || 15)),
    };

    const { data: rows, error: lbErr } = await admin.rpc('get_thpt_leaderboard', lbParams);
    if (lbErr) throw lbErr;

    let percentile = null;
    if (slug && score !== '' && !Number.isNaN(Number(score))) {
      const { data: pData } = await admin.rpc('get_thpt_exam_percentile', {
        p_exam_slug: String(slug),
        p_score: Number(score),
      });
      if (Array.isArray(pData) && pData[0]) {
        percentile = {
          totalAttempts: Number(pData[0].total_attempts || 0),
          higherThanPct: Number(pData[0].higher_than_pct || 0),
        };
      }
    }

    return res.status(200).json({
      success: true,
      leaderboard: (rows || []).map((r) => ({
        rank: Number(r.rank_pos),
        displayName: r.display_name,
        province: r.province,
        examSlug: r.exam_slug,
        score10: Number(r.score_10),
        elapsedSec: Number(r.elapsed_sec || 0),
        createdAt: r.created_at,
      })),
      percentile,
    });
  } catch (err) {
    console.error('[api/thpt/leaderboard] error:', err.message);
    return res.status(200).json({
      success: true,
      leaderboard: [],
      percentile: null,
    });
  }
}
