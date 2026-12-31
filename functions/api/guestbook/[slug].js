/**
 * Step 23 — functions/api/guestbook/[slug].js
 * GET/POST/DELETE /api/guestbook/:slug — Live wish wall API for Guestbook template.
 */

import { jsonResponse, cleanText, checkRateLimit, verifyTurnstileToken, parseSitePayload, sha256Hex, timingSafeEqualHex } from '../../../lib/server.js';

const SLUG_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const ALLOWED_EMOJIS = new Set(['💝', '🎉', '🎂', '✨', '❤️', '🥳', '🌟', '🙏', '💐', '🎈', '🫶', '🔥']);

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || '').trim();

  if (!SLUG_RE.test(slug)) {
    return jsonResponse({ error: 'Invalid slug' }, 400);
  }

  try {
    const site = await env.DB.prepare('SELECT payload FROM sites WHERE slug = ?1').bind(slug).first();
    if (site) {
      const payload = parseSitePayload(site.payload);
      if (payload.passcodeHash) {
        const url = new URL(request.url);
        const attempt = String(request.headers.get('x-wishsite-passcode') || url.searchParams.get('passcode') || '').trim().toLowerCase();
        if (!attempt) return jsonResponse({ entries: [], locked: true });
        const attemptHash = await sha256Hex(`wishsite-pin-v1:${attempt}`);
        if (!timingSafeEqualHex(attemptHash, payload.passcodeHash)) {
          return jsonResponse({ error: 'Locked', locked: true, entries: [] }, 403);
        }
      }
    }

    const rows = await env.DB.prepare(
      'SELECT id, name, message, emoji, created_at FROM guestbook_entries WHERE slug = ?1 ORDER BY created_at DESC LIMIT 200'
    )
      .bind(slug)
      .all();

    return jsonResponse({
      entries: rows && Array.isArray(rows.results) ? rows.results : [],
    });
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ entries: [], migrationRequired: true });
    }
    console.error('Guestbook GET error:', err);
    return jsonResponse({ error: 'Could not load wishes' }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'guestbook', 12, 60, env))) {
    return jsonResponse({ error: 'Too many wishes posted. Please wait a minute.' }, 429);
  }
  const slug = String(params.slug || '').trim();

  if (!SLUG_RE.test(slug)) {
    return jsonResponse({ error: 'Invalid slug' }, 400);
  }

  try {
    const site = await env.DB.prepare('SELECT id, template FROM sites WHERE slug = ?1')
      .bind(slug)
      .first();
    if (!site || site.template !== 'guestbook') {
      return jsonResponse({ error: 'Guestbook not found' }, 404);
    }

    const body = await request.json();
    // Honeypot spam trap + optional Cloudflare Turnstile verification
    if (body && body.website) {
      return jsonResponse({ success: true, ignored: true });
    }
    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!(await verifyTurnstileToken(env, body && body.turnstileToken, ip))) {
      return jsonResponse({ error: 'Security check failed. Please retry.' }, 403);
    }

    const name = cleanText(body && body.name, 48);
    const message = cleanText(body && body.message, 320);
    const rawEmoji = cleanText(body && body.emoji, 8);
    const emoji = ALLOWED_EMOJIS.has(rawEmoji) ? rawEmoji : '💝';

    if (!name || !message) {
      return jsonResponse({ error: 'Please enter both your name and wish.' }, 400);
    }

    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) as total FROM guestbook_entries WHERE slug = ?1'
    )
      .bind(slug)
      .first();
    if (countRow && Number(countRow.total) >= 500) {
      return jsonResponse({ error: 'This guestbook has reached its wish limit.' }, 429);
    }

    const id =
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      'INSERT INTO guestbook_entries (id, slug, name, message, emoji, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    )
      .bind(id, slug, name, message, emoji, now)
      .run();

    return jsonResponse(
      {
        success: true,
        entry: { id, name, message, emoji, created_at: now },
      },
      201
    );
  } catch (err) {
    console.error('Guestbook POST error:', err);
    return jsonResponse({ error: 'Could not post your wish. Please retry.' }, 500);
  }
}

export async function onRequestDelete(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || '').trim();
  const url = new URL(request.url);
  const token = String(url.searchParams.get('token') || '').trim();
  const entryId = String(url.searchParams.get('entryId') || '').trim();

  if (!SLUG_RE.test(slug) || !token || !entryId) {
    return jsonResponse({ error: 'Missing required parameters' }, 400);
  }

  try {
    const site = await env.DB.prepare(
      'SELECT id FROM sites WHERE slug = ?1 AND manage_token = ?2'
    )
      .bind(slug, token)
      .first();
    if (!site) {
      return jsonResponse({ error: 'Unauthorized' }, 403);
    }

    await env.DB.prepare(
      'DELETE FROM guestbook_entries WHERE id = ?1 AND slug = ?2'
    )
      .bind(entryId, slug)
      .run();

    return jsonResponse({ success: true });
  } catch (err) {
    console.error('Guestbook DELETE error:', err);
    return jsonResponse({ error: 'Could not remove wish' }, 500);
  }
}
