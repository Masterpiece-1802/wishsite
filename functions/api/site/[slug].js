/**
 * Step 24 — functions/api/site/[slug].js
 * GET /api/site/:slug — Public site API with open tracking (views, first/last opened) & passcode masking.
 */

import { jsonResponse, getPublicBaseUrl, parseSitePayload, stripPrivatePayloadFields, sendResendAlert, escapeHtml } from '../../../lib/server.js';

export async function onRequestGet(context) {
  const { env, params } = context;
  const slug = String(params.slug || '').trim();

  if (!slug || !/^[a-zA-Z0-9_-]{1,64}$/.test(slug)) {
    return jsonResponse({ error: 'Not found' }, 404);
  }

  try {
    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?1')
      .bind(slug)
      .first();
    if (!site) {
      return jsonResponse({ error: 'Not found' }, 404);
    }

    const now = new Date().toISOString();
    const bump = env.DB.prepare(
      `UPDATE sites SET views = COALESCE(views, 0) + 1,
        first_opened_at = COALESCE(first_opened_at, ?1),
        last_opened_at = ?1 WHERE id = ?2`
    )
      .bind(now, site.id)
      .run()
      .catch(() =>
        env.DB.prepare('UPDATE sites SET views = COALESCE(views, 0) + 1 WHERE id = ?1')
          .bind(site.id)
          .run()
          .catch(() => {})
      );

    if (typeof context.waitUntil === 'function') context.waitUntil(bump);
    else await bump;

    const payload = parseSitePayload(site.payload);
    // Grandfathered sites have no expiresAt field and stay live permanently.
    if (payload.expiresAt && !payload.isForever) {
      const expMs = Date.parse(payload.expiresAt);
      if (Number.isFinite(expMs) && expMs < Date.now()) {
        return jsonResponse(
          {
            error: 'This WishSite hosting period has ended.',
            expired: true,
            slug: site.slug,
            recipientName: payload.recipientName || '',
            hostingLabel: payload.hostingLabel || '',
          },
          410
        );
      }
    }
    const hasPasscode = Boolean(payload.passcodeHash);
    const isFirstOpen = !site.first_opened_at && (Number(site.views) || 0) === 0;

    // Optional instant "Opened!" email alert via Resend (fires cleanly on first open when configured)
    const notifyEmail = payload.custom && payload.custom.notifyEmail;
    if (isFirstOpen && notifyEmail) {
      const baseUrl = getPublicBaseUrl(context.request, env);
      const alertTask = sendResendAlert(
        env,
        notifyEmail,
        `🎉 ${payload.recipientName || 'They'} just opened your WishSite!`,
        `<p>Your WishSite for <strong>${escapeHtml(payload.recipientName || 'them')}</strong> was just opened for the very first time!</p><p><a href="${escapeHtml(baseUrl)}/e/${escapeHtml(site.slug)}">Open live site</a></p><p><small>— WishSite by Rupraj (ruprajtech@gmail.com)</small></p>`
      );
      if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);
    }

    // When a wish is passcode-protected, redact private text/photos/audio until unlocked
    const publicPayload = hasPasscode
      ? {
          recipientName: payload.recipientName || 'Friend',
          occasion: site.occasion,
          template: site.template,
          language: payload.language === 'hi' ? 'hi' : 'en',
          palette: payload.palette || 'default',
          hasPasscode: true,
          locked: true,
          custom: { passcodeHint: (payload.custom && payload.custom.passcodeHint) || '' },
          photos: [],
          message: '',
        }
      : stripPrivatePayloadFields(payload);

    return jsonResponse({
      site: {
        slug: site.slug,
        occasion: site.occasion,
        template: site.template,
        createdAt: site.created_at,
        views: (Number(site.views) || 0) + 1,
        ...publicPayload,
      },
    });
  } catch (err) {
    console.error('Fetch site error:', err);
    return jsonResponse({ error: 'Database error' }, 500);
  }
}
