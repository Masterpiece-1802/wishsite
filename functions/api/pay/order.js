/**
 * Step 23 — functions/api/pay/order.js
 * POST /api/pay/order — Creates a Razorpay order using server-authoritative template price.
 */

import {
  jsonResponse,
  getTemplatePricing,
  isRazorpayConfigured,
} from '../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const draftId = String((body && body.draftId) || '').trim();
    if (!draftId) {
      return jsonResponse({ error: 'Missing draftId' }, 400);
    }

    if (!isRazorpayConfigured(env)) {
      return jsonResponse(
        {
          error: 'Online payments are being activated soon. Please try again shortly.',
          code: 'payments_not_configured',
        },
        503
      );
    }

    const draft = await env.DB.prepare('SELECT id, occasion, template FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();
    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    const pricing = getTemplatePricing(draft.template);
    const keyId = String(env.RAZORPAY_KEY_ID).trim();
    const keySecret = String(env.RAZORPAY_KEY_SECRET).trim();
    const authString = btoa(`${keyId}:${keySecret}`);

    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authString}`,
      },
      body: JSON.stringify({
        amount: pricing.amount,
        currency: 'INR',
        receipt: draft.id.slice(0, 40),
        notes: {
          draftId: draft.id,
          template: draft.template,
          occasion: draft.occasion,
          tier: pricing.tier,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error((data.error && data.error.description) || 'Razorpay order error');
    }

    const now = new Date().toISOString();
    try {
      await env.DB.prepare(
        `INSERT OR REPLACE INTO payments (order_id, draft_id, amount, currency, status, created_at, updated_at)
         VALUES (?1, ?2, ?3, 'INR', 'created', ?4, ?4)`
      )
        .bind(data.id, draft.id, data.amount, now)
        .run();
    } catch (_) {
      /* payments table optional until migration 003 runs */
    }

    return jsonResponse({
      success: true,
      orderId: data.id,
      amount: data.amount,
      currency: 'INR',
      keyId,
      tier: pricing.tier,
      priceFormatted: pricing.priceFormatted,
    });
  } catch (err) {
    console.error('Order error:', err);
    return jsonResponse({ error: err.message || 'Could not start payment.' }, 500);
  }
}
