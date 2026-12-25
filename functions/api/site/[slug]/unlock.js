/**
 * Step 24 — functions/api/site/[slug]/unlock.js
 * POST /api/site/:slug/unlock — Verifies optional 4-8 char passcode and returns unlocked wish data.
 */

import {
  jsonResponse,
  parseSitePayload,
  sha256Hex,
  timingSafeEqualHex,
  stripPrivatePayloadFields,
} from '../../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{1,64}$/.test(slug)) {
    return jsonResponse({ error: 'Not found' }, 404);
  }

  try {
    const body = await request.json();
    const pin = String((body && body.passcode) || '').trim().toLowerCase();
    if (!pin) return jsonResponse({ error: 'Please enter the secret passcode.' }, 400);

    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ error: 'Wish not found' }, 404);

    const payload = parseSitePayload(site.payload);
    if (!payload.passcodeHash) {
      return jsonResponse({
        success: true,
        site: { slug: site.slug, occasion: site.occasion, template: site.template, ...stripPrivatePayloadFields(payload) },
      });
    }

    const attemptHash = await sha256Hex(`wishsite-pin-v1:${pin}`);
    if (!timingSafeEqualHex(attemptHash, payload.passcodeHash)) {
      return jsonResponse({ error: 'Incorrect passcode — try again!' }, 401);
    }

    return jsonResponse({
      success: true,
      site: {
        slug: site.slug,
        occasion: site.occasion,
        template: site.template,
        createdAt: site.created_at,
        ...stripPrivatePayloadFields(payload),
        locked: false,
      },
    });
  } catch (err) {
    console.error('Unlock error:', err);
    return jsonResponse({ error: 'Could not verify passcode' }, 500);
  }
}
