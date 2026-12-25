/**
 * Step 23 — functions/api/site/[slug].js
 * GET /api/site/:slug — Returns public site data (never exposes manage_token) & increments view count.
 */

import { jsonResponse, parseSitePayload } from '../../../lib/server.js';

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

    // Increment view counter asynchronously so response stays snappy
    const bumpViews = env.DB.prepare('UPDATE sites SET views = COALESCE(views, 0) + 1 WHERE id = ?1')
      .bind(site.id)
      .run()
      .catch(() => {});

    if (typeof context.waitUntil === 'function') {
      context.waitUntil(bumpViews);
    } else {
      await bumpViews;
    }

    const payloadData = parseSitePayload(site.payload);

    return jsonResponse({
      site: {
        slug: site.slug,
        occasion: site.occasion,
        template: site.template,
        createdAt: site.created_at,
        views: (Number(site.views) || 0) + 1,
        ...payloadData,
      },
    });
  } catch (err) {
    console.error('Fetch site error:', err);
    return jsonResponse({ error: 'Database error' }, 500);
  }
}
