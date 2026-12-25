/**
 * Step 24 — functions/api/drafts.js
 * POST /api/drafts — Create or update wish draft in D1 with passcode hashing, voice note & palette.
 */

import {
  jsonResponse,
  getTemplatePricing,
  validateOccasionAndTemplate,
  sanitizePayload,
  parseSitePayload,
  stripPrivatePayloadFields,
  checkRateLimit,
} from '../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'drafts', 20, 60))) {
    return jsonResponse({ error: 'Too many save requests. Please wait a minute.' }, 429);
  }

  try {
    const body = await request.json();
    const { draftId, occasion, template, data } = body || {};

    if (!template || !data) {
      return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const valid = validateOccasionAndTemplate(occasion, template);
    if (!valid.ok) return jsonResponse({ error: valid.error }, 400);

    const chCount =
      data && data.custom && Array.isArray(data.custom.storyChapters)
        ? data.custom.storyChapters.length
        : 0;
    const pricing = getTemplatePricing(valid.template, '', chCount);
    const now = new Date().toISOString();

    if (draftId && typeof draftId === 'string' && /^[a-zA-Z0-9_-]{6,80}$/.test(draftId)) {
      const existing = await env.DB.prepare('SELECT id, payload FROM drafts WHERE id = ?1')
        .bind(draftId)
        .first();
      if (existing) {
        const oldPayload = parseSitePayload(existing.payload);
        const cleanData = await sanitizePayload(data, pricing.maxPhotos, oldPayload.passcodeHash || '');
        await env.DB.prepare(
          'UPDATE drafts SET occasion = ?1, template = ?2, payload = ?3, updated_at = ?4 WHERE id = ?5'
        )
          .bind(valid.occasion, valid.template, JSON.stringify(cleanData), now, draftId)
          .run();

        return jsonResponse({
          success: true,
          draftId,
          price: pricing.amount,
          tier: pricing.tier,
          maxPhotos: pricing.maxPhotos,
          data: stripPrivatePayloadFields(cleanData),
        });
      }
    }

    const cleanData = await sanitizePayload(data, pricing.maxPhotos, '');
    const newId =
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

    await env.DB.prepare(
      'INSERT INTO drafts (id, occasion, template, payload, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)'
    )
      .bind(newId, valid.occasion, valid.template, JSON.stringify(cleanData), now)
      .run();

    return jsonResponse({
      success: true,
      draftId: newId,
      price: pricing.amount,
      tier: pricing.tier,
      maxPhotos: pricing.maxPhotos,
      data: stripPrivatePayloadFields(cleanData),
    });
  } catch (err) {
    console.error('Draft save error:', err);
    return jsonResponse({ error: 'Could not save draft. Please retry.' }, 500);
  }
}
