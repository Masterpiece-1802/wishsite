/**
 * Step 24 — functions/api/pay/order.js
 * POST /api/pay/order — Creates Razorpay order (works identically with rzp_test_ AND rzp_live_ keys)
 * with server-authoritative pricing and optional promo code discounts.
 */

import {
  jsonResponse,
  getTemplatePricing,
  parseSitePayload,
  isRazorpayConfigured,
  checkRateLimit,
  normalizePartnerCode,
} from '../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'pay_order', 15, 60, env))) {
    return jsonResponse({ error: 'Too many checkout attempts. Please wait a minute.' }, 429);
  }

  try {
    const body = await request.json();
    const draftId = String((body && body.draftId) || '').trim();
    const promoCode = String((body && body.promoCode) || '').trim();
    const keepForever = Boolean(body && body.keepForever);
    const partnerCode = normalizePartnerCode((body && body.partnerCode) || '');
    if (!draftId) {
      return jsonResponse({ error: 'Missing draftId' }, 400);
    }

    if (!isRazorpayConfigured(env)) {
      return jsonResponse(
        {
          error: 'Razorpay credentials are not set yet. Check Cloudflare Variables & Secrets.',
          code: 'payments_not_configured',
        },
        503
      );
    }

    const draft = await env.DB.prepare('SELECT id, occasion, template, payload FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();
    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    // Only grant exclusive 15% Partner Discount when the partner code exists & is active
    let partnerVerified = false;
    if (partnerCode) {
      try {
        const pRow = await env.DB.prepare('SELECT code, active FROM partners WHERE code = ?1')
          .bind(partnerCode)
          .first();
        partnerVerified = Boolean(pRow && Number(pRow.active) === 1);
      } catch (_) {}
    }

    const payloadData = parseSitePayload(draft.payload);
    const chCount = payloadData.custom && Array.isArray(payloadData.custom.storyChapters)
      ? payloadData.custom.storyChapters.length
      : 0;
    const pricing = getTemplatePricing(draft.template, promoCode, chCount, { keepForever, partnerVerified });
    if (!Number.isInteger(pricing.amount) || pricing.amount < 100) {
      return jsonResponse({ error: 'Order amount must be at least 100 paise (₹1).' }, 400);
    }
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
          promo: pricing.appliedPromo || '',
          partnerCode: partnerVerified ? partnerCode : '',
          keepForever: keepForever ? '1' : '0',
          hostingDays: String(pricing.hosting.days),
          isForever: pricing.isForever ? '1' : '0',
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const desc = (data.error && data.error.description) || 'Razorpay order error';
      if (res.status === 401) {
        return jsonResponse({ error: 'Razorpay authentication failed. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.', code: 'razorpay_auth_failed' }, 401);
      }
      return jsonResponse({ error: desc, code: 'razorpay_order_failed' }, 500);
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
      /* payments table optional */
    }

    return jsonResponse({
      success: true,
      orderId: data.id,
      amount: data.amount,
      baseAmount: pricing.baseAmount,
      keepForeverPaise: pricing.keepForeverPaise,
      keepForever,
      discountPct: pricing.discountPct,
      appliedPromo: pricing.appliedPromo,
      partnerDiscountApplied: pricing.partnerDiscountApplied,
      hostingLabel: pricing.hostingLabel,
      isForever: pricing.isForever,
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
