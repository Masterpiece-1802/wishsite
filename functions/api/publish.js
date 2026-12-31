/**
 * Step 23 — functions/api/publish.js
 * POST /api/publish — Dev Bypass publisher (strictly disabled on production hosts!).
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  isDevBypassEnabled,
  parseSitePayload,
  getHostingMeta,
  publishDraft,
} from '../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!isDevBypassEnabled(request, env)) {
    return jsonResponse(
      { error: 'Direct publishing is disabled in production. Please complete checkout.' },
      403
    );
  }

  try {
    const body = await request.json();
    const draftId = String((body && body.draftId) || '').trim();

    if (!draftId) {
      return jsonResponse({ error: 'Missing draftId' }, 400);
    }

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();
    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    const baseUrl = getPublicBaseUrl(request, env);
    const keepForever = Boolean(body && body.keepForever);
    const dPayload = parseSitePayload(draft.payload);
    const chCount = dPayload.custom && Array.isArray(dPayload.custom.storyChapters)
      ? dPayload.custom.storyChapters.length
      : 4;
    const hosting = getHostingMeta(chCount, keepForever);
    const result = await publishDraft(env, draft, baseUrl, { keepForever, hosting });
    return jsonResponse(result);
  } catch (err) {
    console.error('Publish error:', err);
    return jsonResponse({ error: 'Failed to publish draft' }, 500);
  }
}
