/**
 * WishSite v10 — functions/api/site/[slug]/unlock.js
 * POST /api/site/:slug/unlock — Constant-time verification for BOTH page passcodes & keypad-lock ritualCodes.
 */

import {
  jsonResponse,
  parseSitePayload,
  sha256Hex,
  timingSafeEqualHex,
  stripPrivatePayloadFields,
  checkRateLimit,
} from '../../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'unlock', 20, 60))) {
    return jsonResponse({ error: 'Too many attempts. Please wait a minute.' }, 429);
  }
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{1,64}$/.test(slug)) {
    return jsonResponse({ error: 'Not found' }, 404);
  }

  try {
    const body = await request.json();
    const ritualCodeAttempt = String((body && body.ritualCode) || '').trim().toLowerCase();
    const pin = String((body && body.passcode) || '').trim().toLowerCase();

    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug = ?1').bind(slug).first();
    if (!site) return jsonResponse({ error: 'Wish not found' }, 404);

    const payload = parseSitePayload(site.payload);

    // Keypad opening ritual check (never exposes ritualCode to client JSON)
    if (ritualCodeAttempt) {
      const expectedCode = String((payload.custom && payload.custom.ritualCode) || '1402').trim().toLowerCase();
      const [hAttempt, hExpected] = await Promise.all([
        sha256Hex(`wishsite-ritual-v1:${ritualCodeAttempt}`),
        sha256Hex(`wishsite-ritual-v1:${expectedCode}`),
      ]);
      if (!timingSafeEqualHex(hAttempt, hExpected)) {
        return jsonResponse({ error: 'Incorrect secret code — try again!' }, 401);
      }
      return jsonResponse({ success: true, ritualUnlocked: true });
    }

    if (!pin) return jsonResponse({ error: 'Please enter the secret passcode.' }, 400);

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
