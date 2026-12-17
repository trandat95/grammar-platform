import fs from 'fs';
import path from 'path';
import { checkApiRateLimit, getCorrelationId } from '../../../../../lib/api/security-guard';

export default function handler(req, res) {
  const correlationId = getCorrelationId(req);
  res.setHeader('x-correlation-id', correlationId);

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const rate = checkApiRateLimit(req, res, {
    windowMs: 60000,
    maxRequests: 60,
    tier: 'toeic_dictation_playlist_get',
    correlationId,
  });
  if (!rate.allowed) return;

  const safeSlug = String(req.query?.slug || '').replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) {
    return res.status(400).json({ success: false, error: 'Invalid playlist slug' });
  }

  const topicPath = path.join(process.cwd(), 'data', 'seo', 'dictation', 'topics', `${safeSlug}.json`);
  const corePath = path.join(process.cwd(), 'data', 'seo', 'dictation', `${safeSlug}.json`);
  const targetPath = fs.existsSync(topicPath) ? topicPath : fs.existsSync(corePath) ? corePath : null;

  if (!targetPath) {
    return res.status(404).json({ success: false, error: 'Playlist not found' });
  }

  try {
    const data = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
    return res.status(200).json({
      success: true,
      slug: safeSlug,
      title: data.title || safeSlug,
      tracks: data.tracks || [],
    });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to load playlist' });
  }
}
