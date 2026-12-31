/**
 * WishSite v13 — functions/api/analytics/summary.js
 * GET /api/analytics/summary — Protected 7-day D1 analytics + lifetime visitor counter.
 * Requires Authorization: Bearer <ADMIN_API_KEY>.
 */
import { jsonResponse, timingSafeEqualHex } from '../../../lib/server.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const key = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!key) return jsonResponse({ error: 'ADMIN_API_KEY not configured' }, 503);

  const auth = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!timingSafeEqualHex(auth, key)) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const minDay = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    const [rows, counter] = await Promise.all([
      env.DB.prepare('SELECT day, metric, count FROM daily_analytics WHERE day >= ?1 ORDER BY day DESC')
        .bind(minDay)
        .all(),
      env.DB.prepare("SELECT value FROM site_counters WHERE key = 'visitors_total'").first(),
    ]);
    const days = {};
    for (const r of (rows && rows.results) || []) {
      if (!days[r.day]) days[r.day] = {};
      days[r.day][r.metric] = Number(r.count);
    }
    return jsonResponse({
      ok: true,
      visitorsTotal: Number((counter && counter.value) || 0),
      days,
    });
  } catch (err) {
    console.error('Analytics summary error:', err);
    return jsonResponse({ error: 'Could not load summary' }, 500);
  }
}
