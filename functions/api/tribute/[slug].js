/**
 * WishSite v20 — functions/api/tribute/[slug].js
 * GET/POST /api/tribute/:slug — Collaborative Group Tribute Board API
 * Friends add a short message, emoji & optional photo URL (free, rate-limited, honeypot-safe).
 */
import {
  jsonResponse,
  cleanText,
  isSafePhotoUrl,
  checkRateLimit,
} from '../../../lib/server.js';

export async function onRequestGet(context) {
  const { env, params } = context;
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{3,40}$/.test(slug)) {
    return jsonResponse({ error: 'Invalid wish link' }, 400);
  }
  try {
    const site = await env.DB.prepare('SELECT slug, occasion, template, payload FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ error: 'Wish not found' }, 404);
    let recipientName = '';
    try { recipientName = JSON.parse(site.payload || '{}').recipientName || ''; } catch (_) {}
    let items = [];
    try {
      const r = await env.DB.prepare(
        'SELECT id, name, message, photo_url, emoji, created_at FROM tribute_contributions WHERE site_slug = ?1 AND approved = 1 ORDER BY created_at DESC LIMIT 100'
      ).bind(slug).all();
      items = (r && r.results) || [];
    } catch (_) {}
    return jsonResponse({ success: true, slug, recipientName, items });
  } catch (err) {
    console.error('Tribute GET error:', err);
    return jsonResponse({ error: 'Could not load tribute board.' }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'tribute_post', 10, 300, env))) {
    return jsonResponse({ error: 'Too many submissions. Please wait a few minutes.' }, 429);
  }
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{3,40}$/.test(slug)) {
    return jsonResponse({ error: 'Invalid wish link' }, 400);
  }
  try {
    const body = await request.json().catch(() => ({}));
    if (body && body.website) return jsonResponse({ success: true, ignored: true });
    const name = cleanText(body.name, 60);
    const message = cleanText(body.message, 400);
    const emoji = cleanText(body.emoji || '💖', 8) || '💖';
    const rawPhoto = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
    const photoUrl = rawPhoto && isSafePhotoUrl(rawPhoto) ? rawPhoto : '';
    if (!name || !message) return jsonResponse({ error: 'Please add your name and message.' }, 400);

    const site = await env.DB.prepare('SELECT slug FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ error: 'Wish not found.' }, 404);

    const id = `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO tribute_contributions (id, site_slug, name, message, photo_url, emoji, approved, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7)`
    )
      .bind(id, slug, name, message, photoUrl, emoji, now)
      .run();

    return jsonResponse({ success: true, entry: { id, name, message, photo_url: photoUrl, emoji, created_at: now } }, 201);
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ error: 'Group board is opening shortly.' }, 503);
    }
    console.error('Tribute POST error:', err);
    return jsonResponse({ error: 'Could not save your tribute note.' }, 500);
  }
}
