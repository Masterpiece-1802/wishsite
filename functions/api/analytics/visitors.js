/**
 * WishSite v13 — functions/api/analytics/visitors.js
 * GET /api/analytics/visitors — Edge-cached read for footer visitor pill (auto-reveals at 500+).
 */
import { jsonResponse } from '../../../lib/server.js';

const VISITOR_KEY = 'visitors_total';
const REVEAL_THRESHOLD = 500;

export async function onRequestGet(context) {
  const { env } = context;
  try {
    const row = await env.DB.prepare('SELECT value FROM site_counters WHERE key = ?1')
      .bind(VISITOR_KEY)
      .first();
    const count = Number((row && row.value) || 0);
    return jsonResponse(
      { ok: true, count, visible: count >= REVEAL_THRESHOLD, threshold: REVEAL_THRESHOLD },
      200,
      { 'Cache-Control': 'public, max-age=300' }
    );
  } catch (_) {
    return jsonResponse({ ok: true, count: 0, visible: false, threshold: REVEAL_THRESHOLD });
  }
}
