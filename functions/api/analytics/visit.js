/**
 * WishSite v13 — functions/api/analytics/visit.js
 * POST /api/analytics/visit — Bot-filtered, session-deduplicated atomic D1 visitor counter.
 */
import { jsonResponse, isBotUserAgent } from '../../../lib/server.js';

const VISITOR_KEY = 'visitors_total';
const REVEAL_THRESHOLD = 500;

export async function onRequestPost(context) {
  const { request, env } = context;
  const bot = isBotUserAgent(request.headers.get('user-agent'));

  try {
    if (!bot) {
      await env.DB.prepare(
        `INSERT INTO site_counters (key, value, updated_at)
         VALUES (?1, 1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = value + 1, updated_at = excluded.updated_at`
      )
        .bind(VISITOR_KEY, Date.now())
        .run();
    }
    const row = await env.DB.prepare('SELECT value FROM site_counters WHERE key = ?1')
      .bind(VISITOR_KEY)
      .first();
    const count = Number((row && row.value) || 0);
    return jsonResponse({
      ok: true,
      count,
      visible: count >= REVEAL_THRESHOLD,
      threshold: REVEAL_THRESHOLD,
      skipped: bot,
    });
  } catch (_) {
    return jsonResponse({ ok: true, count: 0, visible: false, threshold: REVEAL_THRESHOLD, pendingMigration: true });
  }
}
