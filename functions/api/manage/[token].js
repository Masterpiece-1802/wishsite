/**
 * Step 24 — functions/api/manage/[token].js
 * GET/PATCH/DELETE /api/manage/:token — Owner dashboard API with open timestamps,
 * recipient replies/reactions, passcode updates, guestbook moderation & deletion.
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  getTemplatePricing,
  sanitizePayload,
  parseSitePayload,
  stripPrivatePayloadFields,
} from '../../../lib/server.js';

const TOKEN_RE = /^[a-zA-Z0-9_-]{16,64}$/;

async function findSiteByToken(env, token) {
  return env.DB.prepare('SELECT * FROM sites WHERE manage_token = ?1').bind(token).first();
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const token = String(params.token || '').trim();
  if (!TOKEN_RE.test(token)) return jsonResponse({ error: 'Invalid manage link' }, 400);

  try {
    const site = await findSiteByToken(env, token);
    if (!site) return jsonResponse({ error: 'Site not found for this manage link' }, 404);

    const baseUrl = getPublicBaseUrl(request, env);
    const payload = stripPrivatePayloadFields(parseSitePayload(site.payload));
    const pricing = getTemplatePricing(site.template);

    let guestbookEntries = [];
    if (site.template === 'guestbook') {
      try {
        const rows = await env.DB.prepare(
          'SELECT id, name, message, emoji, created_at FROM guestbook_entries WHERE slug = ?1 ORDER BY created_at DESC LIMIT 200'
        )
          .bind(site.slug)
          .all();
        guestbookEntries = rows && Array.isArray(rows.results) ? rows.results : [];
      } catch (_) {}
    }

    let replies = [];
    try {
      const rRows = await env.DB.prepare(
        'SELECT id, name, reaction, message, created_at FROM site_replies WHERE slug = ?1 ORDER BY created_at DESC LIMIT 100'
      )
        .bind(site.slug)
        .all();
      replies = rRows && Array.isArray(rRows.results) ? rRows.results : [];
    } catch (_) {}

    return jsonResponse({
      site: {
        slug: site.slug,
        url: `${baseUrl}/e/${site.slug}`,
        occasion: site.occasion,
        template: site.template,
        maxPhotos: pricing.maxPhotos,
        tier: pricing.tier,
        views: Number(site.views) || 0,
        firstOpenedAt: site.first_opened_at || null,
        lastOpenedAt: site.last_opened_at || null,
        createdAt: site.created_at,
        ...payload,
      },
      guestbookEntries,
      replies,
    });
  } catch (err) {
    console.error('Manage GET error:', err);
    return jsonResponse({ error: 'Could not load site details' }, 500);
  }
}

export async function onRequestPatch(context) {
  const { request, env, params } = context;
  const token = String(params.token || '').trim();
  if (!TOKEN_RE.test(token)) return jsonResponse({ error: 'Invalid manage link' }, 400);

  try {
    const site = await findSiteByToken(env, token);
    if (!site) return jsonResponse({ error: 'Site not found' }, 404);

    const body = await request.json();
    const existing = parseSitePayload(site.payload);
    const pricing = getTemplatePricing(site.template);

    const merged = await sanitizePayload(
      {
        ...existing,
        ...body,
        photos: Array.isArray(body.photos) ? body.photos : existing.photos,
        custom:
          body.custom && typeof body.custom === 'object'
            ? { ...existing.custom, ...body.custom }
            : existing.custom,
      },
      pricing.maxPhotos,
      existing.passcodeHash || ''
    );

    if (!merged.recipientName || !merged.message) {
      return jsonResponse({ error: 'Recipient name and message are required.' }, 400);
    }

    await env.DB.prepare('UPDATE sites SET payload = ?1 WHERE id = ?2')
      .bind(JSON.stringify(merged), site.id)
      .run();

    return jsonResponse({
      success: true,
      site: {
        slug: site.slug,
        occasion: site.occasion,
        template: site.template,
        views: Number(site.views) || 0,
        ...stripPrivatePayloadFields(merged),
      },
    });
  } catch (err) {
    console.error('Manage PATCH error:', err);
    return jsonResponse({ error: 'Could not save updates' }, 500);
  }
}

export async function onRequestDelete(context) {
  const { env, params } = context;
  const token = String(params.token || '').trim();
  if (!TOKEN_RE.test(token)) return jsonResponse({ error: 'Invalid manage link' }, 400);

  try {
    const site = await findSiteByToken(env, token);
    if (!site) return jsonResponse({ error: 'Site not found' }, 404);

    try { await env.DB.prepare('DELETE FROM guestbook_entries WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
    try { await env.DB.prepare('DELETE FROM site_replies WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
    await env.DB.prepare('DELETE FROM sites WHERE id = ?1').bind(site.id).run();

    return jsonResponse({ success: true });
  } catch (err) {
    console.error('Manage DELETE error:', err);
    return jsonResponse({ error: 'Could not delete site' }, 500);
  }
}
