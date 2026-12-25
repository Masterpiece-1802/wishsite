/**
 * WishSite v10 — functions/api/site/[slug]/track.js
 * POST /api/site/:slug/track — Records per-chapter dwell time for /manage/:token analytics.
 */

import { jsonResponse, checkRateLimit } from '../../../../lib/server.js';
import { getTemplateById } from '../../../../public/assets/js/lib/registry.js';

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'track', 40, 60))) {
    return jsonResponse({ ok: false }, 429);
  }
  const slug = String(params.slug || '').trim();
  if (!slug || slug.startsWith('demo-') || !/^[a-zA-Z0-9_-]{3,64}$/.test(slug)) {
    return jsonResponse({ ok: false }, 400);
  }

  try {
    const body = await request.json();
    const chapterId = String((body && body.chapterId) || '').trim();
    const rawSec = Number(body && body.seconds);
    const seconds = Number.isFinite(rawSec) ? Math.min(600, Math.max(1, Math.round(rawSec))) : 0;
    const isView = Boolean(body && body.isView);

    if (!chapterId || !getTemplateById(chapterId) || (seconds <= 0 && !isView)) {
      return jsonResponse({ ok: false }, 400);
    }

    const site = await env.DB.prepare('SELECT id FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ ok: false }, 404);

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO chapter_dwell (slug, chapter_id, seconds, views, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(slug, chapter_id) DO UPDATE SET
         seconds = seconds + excluded.seconds,
         views = views + excluded.views,
         updated_at = excluded.updated_at`
    )
      .bind(slug, chapterId, seconds, isView ? 1 : 0, now)
      .run();

    return jsonResponse({ ok: true });
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ ok: true, pendingMigration: true });
    }
    return jsonResponse({ ok: false }, 500);
  }
}
