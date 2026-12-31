/**
 * WishSite v13 — functions/api/cleanup.js
 * POST /api/cleanup — Admin-key guarded maintenance endpoint that prunes expired unpaid
 * drafts (>30 days) and old rate_limits rows. NEVER deletes or modifies paid live sites!
 */
import { jsonResponse, timingSafeEqualHex } from '../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const key = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!key) return jsonResponse({ error: 'ADMIN_API_KEY not configured' }, 503);

  const auth = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!timingSafeEqualHex(auth, key)) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const cutoffIso = new Date(Date.now() - 30 * 86400000).toISOString();
    const nowSec = Math.floor(Date.now() / 1000);

    const draftDel = await env.DB.prepare(
      `DELETE FROM drafts
       WHERE updated_at < ?1
         AND id NOT IN (SELECT draft_id FROM payments WHERE status = 'paid')`
    )
      .bind(cutoffIso)
      .run();

    let rlDeleted = 0;
    try {
      const rlDel = await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?1')
        .bind(nowSec)
        .run();
      rlDeleted = Number((rlDel && rlDel.meta && rlDel.meta.changes) || 0);
    } catch (_) {}

    return jsonResponse({
      ok: true,
      draftsPruned: Number((draftDel && draftDel.meta && draftDel.meta.changes) || 0),
      rateLimitsPruned: rlDeleted,
      note: 'Paid live sites are permanent and never touched.',
    });
  } catch (err) {
    console.error('Cleanup error:', err);
    return jsonResponse({ error: 'Cleanup failed' }, 500);
  }
}
