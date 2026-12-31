/**
 * WishSite v13 — functions/api/analytics/event.js
 * POST /api/analytics/event — Privacy-first, zero-cookie atomic D1 aggregate analytics.
 */
import { jsonResponse, isBotUserAgent } from '../../../lib/server.js';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'demo_view',
  'story_open',
  'tool_use',
  'guide_view',
  'lang_switch',
  'wa_copy',
  'search_open',
  'fav_add',
]);

export async function onRequestPost(context) {
  const { request, env } = context;
  const body = await request.json().catch(() => ({}));
  const ev = String((body && body.event) || '');
  if (!ALLOWED_EVENTS.has(ev)) return jsonResponse({ ok: false }, 400);
  if (isBotUserAgent(request.headers.get('user-agent'))) {
    return jsonResponse({ ok: true, skipped: true });
  }

  const label = String((body && body.label) || 'default')
    .replace(/[^a-zA-Z0-9_/-]/g, '')
    .slice(0, 48) || 'default';
  const day = new Date().toISOString().slice(0, 10);
  const now = Date.now();
  const subKey = `${ev}:${label}`;

  try {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO daily_analytics (day, metric, count, updated_at)
         VALUES (?1, ?2, 1, ?3)
         ON CONFLICT(day, metric) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at`
      ).bind(day, ev, now),
      env.DB.prepare(
        `INSERT INTO daily_analytics (day, metric, count, updated_at)
         VALUES (?1, ?2, 1, ?3)
         ON CONFLICT(day, metric) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at`
      ).bind(day, subKey, now),
    ]);
  } catch (_) {
    return jsonResponse({ ok: true, pendingMigration: true });
  }
  return jsonResponse({ ok: true });
}
