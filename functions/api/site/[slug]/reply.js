/**
 * Step 24 — functions/api/site/[slug]/reply.js
 * POST /api/site/:slug/reply — Saves recipient reaction + sweet reply visible in sender Manage dashboard.
 */

import { jsonResponse, getPublicBaseUrl, cleanText, parseSitePayload, sendResendAlert, escapeHtml, checkRateLimit, verifyTurnstileToken } from '../../../../lib/server.js';

const ALLOWED_REACTIONS = new Set(['❤️', '🥹', '😭', '😂', '🥰', '🎉', '🔥', '🤗']);

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'reply', 10, 60, env))) {
    return jsonResponse({ error: 'Too many replies. Please wait a moment.' }, 429);
  }
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{1,64}$/.test(slug)) {
    return jsonResponse({ error: 'Invalid slug' }, 400);
  }

  try {
    const site = await env.DB.prepare('SELECT id, payload FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ error: 'Site not found' }, 404);

    const body = await request.json();
    if (body && body.website) return jsonResponse({ success: true });
    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!(await verifyTurnstileToken(env, body && body.turnstileToken, ip))) {
      return jsonResponse({ error: 'Security check failed. Please retry.' }, 403);
    }

    const name = cleanText(body && body.name, 48);
    const message = cleanText(body && body.message, 400);
    const rawRx = cleanText(body && body.reaction, 8);
    const hasValidRx = Boolean(rawRx && ALLOWED_REACTIONS.has(rawRx));

    if (!message && !hasValidRx) {
      return jsonResponse({ error: 'Please pick a reaction or write a reply.' }, 400);
    }
    const reaction = hasValidRx ? rawRx : '❤️';

    const id =
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      'INSERT INTO site_replies (id, slug, name, reaction, message, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    )
      .bind(id, slug, name, reaction, message, now)
      .run();

    const parsed = parseSitePayload(site.payload);
    if (parsed.custom && parsed.custom.notifyEmail) {
      const baseUrl = getPublicBaseUrl(request, env);
      const alertTask = sendResendAlert(
        env,
        parsed.custom.notifyEmail,
        `${reaction} New reply on your WishSite!`,
        `<p><strong>${escapeHtml(name || 'Your recipient')}</strong> reacted ${reaction}:</p><blockquote>${escapeHtml(message || '(Reaction only)')}</blockquote><p><a href="${escapeHtml(baseUrl)}/e/${escapeHtml(slug)}">View your WishSite</a></p>`
      );
      if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);
    }

    return jsonResponse({ success: true, reply: { id, name, reaction, message, created_at: now } }, 201);
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ success: true, pendingMigration: true });
    }
    console.error('Reply POST error:', err);
    return jsonResponse({ error: 'Could not send reply.' }, 500);
  }
}
