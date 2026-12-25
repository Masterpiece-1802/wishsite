/**
 * Step 23 — functions/api/drafts/[draftId].js
 * GET /api/drafts/:draftId — Fetch draft data and server-authoritative pricing for Preview.
 */

import {
  jsonResponse,
  getTemplatePricing,
  parseSitePayload,
  isDevBypassEnabled,
  isRazorpayConfigured,
  stripPrivatePayloadFields,
} from '../../../lib/server.js';

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const draftId = String(params.draftId || '').trim();

  if (!draftId || !/^[a-zA-Z0-9_-]{6,80}$/.test(draftId)) {
    return jsonResponse({ error: 'Invalid draft ID' }, 400);
  }

  try {
    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();

    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    const payloadData = parseSitePayload(draft.payload);
    const chCount = payloadData.custom && Array.isArray(payloadData.custom.storyChapters)
      ? payloadData.custom.storyChapters.length
      : 0;
    const pricing = getTemplatePricing(draft.template, '', chCount);

    return jsonResponse({
      draft: {
        id: draft.id,
        occasion: draft.occasion,
        template: draft.template,
        price: pricing.amount,
        priceFormatted: pricing.priceFormatted,
        tier: pricing.tier,
        maxPhotos: pricing.maxPhotos,
        ...stripPrivatePayloadFields(payloadData),
      },
      paymentConfig: {
        razorpayReady: isRazorpayConfigured(env),
        devBypassEnabled: isDevBypassEnabled(request, env),
        amount: pricing.amount,
        priceFormatted: pricing.priceFormatted,
        tier: pricing.tier,
      },
    });
  } catch (err) {
    console.error('Fetch draft error:', err);
    return jsonResponse({ error: 'Database error' }, 500);
  }
}
