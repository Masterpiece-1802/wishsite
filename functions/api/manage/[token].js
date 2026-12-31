/**
 * WishSite v10 — functions/api/manage/[token].js
 * GET/PATCH/DELETE /api/manage/:token — Owner dashboard with chapter dwell-time stats,
 * paid-tier enforcement (stops truncation & free upgrades), R2 asset cleanup on delete,
 * and rich field editing (ritual, music, palette, passcode, notifyEmail, venueMapUrl).
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  getTemplatePricing,
  sanitizePayload,
  parseSitePayload,
  stripPrivatePayloadFields,
  extractMediaKeys,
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
    const rawPayload = parseSitePayload(site.payload);
    const chCount = rawPayload.custom && Array.isArray(rawPayload.custom.storyChapters)
      ? rawPayload.custom.storyChapters.length
      : 4;
    const payload = stripPrivatePayloadFields(rawPayload, { keepPrivateMeta: true });
    const pricing = getTemplatePricing(site.template, '', chCount);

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

    let chapterDwell = [];
    try {
      const dRows = await env.DB.prepare(
        'SELECT chapter_id, seconds, views FROM chapter_dwell WHERE slug = ?1 ORDER BY seconds DESC LIMIT 20'
      )
        .bind(site.slug)
        .all();
      chapterDwell = dRows && Array.isArray(dRows.results) ? dRows.results : [];
    } catch (_) {}

    return jsonResponse({
      site: {
        slug: site.slug,
        url: `${baseUrl}/e/${site.slug}`,
        occasion: site.occasion,
        template: site.template,
        maxPhotos: pricing.maxPhotos,
        paidChapterCount: chCount,
        tier: pricing.tier,
        views: Number(site.views) || 0,
        firstOpenedAt: site.first_opened_at || null,
        lastOpenedAt: site.last_opened_at || null,
        createdAt: site.created_at,
        ...payload,
      },
      guestbookEntries,
      replies,
      chapterDwell,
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
    const hasExplicitChapters = existing.custom && Array.isArray(existing.custom.storyChapters) && existing.custom.storyChapters.length > 0;
    const paidChCount = hasExplicitChapters ? existing.custom.storyChapters.length : 4;
    const pricing = getTemplatePricing(site.template, '', hasExplicitChapters ? paidChCount : 0);

    // Block free post-pay tier upgrades: keep chapter list capped at original paid chapter count
    const incomingCustom = body.custom && typeof body.custom === 'object'
      ? { ...existing.custom, ...body.custom }
      : { ...(existing.custom || {}) };
    if (Array.isArray(incomingCustom.storyChapters) && incomingCustom.storyChapters.length > paidChCount) {
      incomingCustom.storyChapters = incomingCustom.storyChapters.slice(0, paidChCount);
    }

    const merged = await sanitizePayload(
      {
        ...existing,
        ...body,
        photos: Array.isArray(body.photos) ? body.photos : existing.photos,
        custom: incomingCustom,
      },
      pricing.maxPhotos,
      existing.passcodeHash || ''
    );
    // Preserve hosting duration metadata (never drop Keep Forever or expiry on edit!)
    if (existing.isForever !== undefined) merged.isForever = Boolean(existing.isForever);
    if (existing.hostingLabel) merged.hostingLabel = existing.hostingLabel;
    if (existing.expiresAt) merged.expiresAt = existing.expiresAt;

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
        maxPhotos: pricing.maxPhotos,
        ...stripPrivatePayloadFields(merged, { keepPrivateMeta: true }),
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

    // Clean up R2 images & audio objects belonging to this site
    const payload = parseSitePayload(site.payload);
    const keys = extractMediaKeys(payload);
    if (env.wishsite_photos && keys.length) {
      await Promise.allSettled(keys.map((k) => env.wishsite_photos.delete(k)));
    }

    try { await env.DB.prepare('DELETE FROM guestbook_entries WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
    try { await env.DB.prepare('DELETE FROM site_replies WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
    try { await env.DB.prepare('DELETE FROM chapter_dwell WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
    await env.DB.prepare('DELETE FROM sites WHERE id = ?1').bind(site.id).run();

    return jsonResponse({ success: true, deletedMedia: keys.length });
  } catch (err) {
    console.error('Manage DELETE error:', err);
    return jsonResponse({ error: 'Could not delete site' }, 500);
  }
}
