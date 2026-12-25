/**
 * WishSite v7 — functions/api/slug-check.js
 * GET /api/slug-check?slug=happy-bday-ananya — Checks custom vanity slug availability in D1.
 */

import { jsonResponse, normalizeCustomSlug } from '../../lib/server.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const raw = new URL(request.url).searchParams.get('slug') || '';
  const clean = normalizeCustomSlug(raw);
  if (!clean) {
    return jsonResponse({ available: false, normalized: '', reason: 'Use 3–34 letters, numbers, or hyphens (reserved words blocked).' });
  }
  try {
    const existing = await env.DB.prepare('SELECT id FROM sites WHERE slug = ?1').bind(clean).first();
    return jsonResponse({
      available: !existing,
      normalized: clean,
      url: `/e/${clean}`,
      reason: existing ? 'Already taken — try adding a year like -2027!' : 'Available! Claim it free.',
    });
  } catch (err) {
    console.error('Slug check error:', err);
    return jsonResponse({ available: false, normalized: clean, reason: 'Could not check right now.' }, 500);
  }
}
