/**
 * Step 23 — functions/api/webhook/razorpay.js
 * POST /api/webhook/razorpay — Safety-net webhook so paid drafts publish even if browser closes.
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  hmacSha256Hex,
  timingSafeEqualHex,
  parseSitePayload,
  isPaymentAmountSufficient,
  publishDraft,
} from '../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;

  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET
    ? String(env.RAZORPAY_WEBHOOK_SECRET).trim()
    : '';
  if (!webhookSecret) {
    return jsonResponse({ error: 'Webhook secret not configured' }, 503);
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';
    const expected = await hmacSha256Hex(webhookSecret, rawBody);

    if (!timingSafeEqualHex(expected, signature)) {
      return jsonResponse({ error: 'Invalid webhook signature' }, 400);
    }

    const event = JSON.parse(rawBody);
    const eventType = event && event.event;

    if (eventType !== 'payment.captured' && eventType !== 'order.paid') {
      return jsonResponse({ received: true, ignored: true });
    }

    const paymentEntity =
      event.payload && event.payload.payment && event.payload.payment.entity;
    const orderEntity =
      event.payload && event.payload.order && event.payload.order.entity;

    const orderId = (paymentEntity && paymentEntity.order_id) || (orderEntity && orderEntity.id) || '';
    const paymentId = (paymentEntity && paymentEntity.id) || '';
    const draftIdFromNotes =
      (paymentEntity && paymentEntity.notes && paymentEntity.notes.draftId) ||
      (orderEntity && orderEntity.notes && orderEntity.notes.draftId) ||
      '';

    if (!orderId) {
      return jsonResponse({ received: true, ignored: true });
    }

    let draftId = draftIdFromNotes;
    let recordedAmount = paymentEntity && paymentEntity.amount ? Number(paymentEntity.amount) : null;
    try {
      const paymentRow = await env.DB.prepare(
        'SELECT order_id, draft_id, amount, status, site_slug FROM payments WHERE order_id = ?1'
      )
        .bind(orderId)
        .first();
      if (paymentRow && paymentRow.status === 'paid' && paymentRow.site_slug) {
        return jsonResponse({ received: true, alreadyPublished: true, slug: paymentRow.site_slug });
      }
      if (paymentRow && paymentRow.amount) recordedAmount = Number(paymentRow.amount);
      if (!draftId && paymentRow && paymentRow.draft_id) {
        draftId = paymentRow.draft_id;
      }
    } catch (_) {
      /* payments table optional */
    }

    if (!draftId) {
      return jsonResponse({ received: true, missingDraft: true });
    }

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();
    if (!draft) {
      return jsonResponse({ received: true, draftNotFound: true });
    }

    const dPayload = parseSitePayload(draft.payload);
    const chCount = dPayload.custom && Array.isArray(dPayload.custom.storyChapters)
      ? dPayload.custom.storyChapters.length
      : 0;
    if (recordedAmount !== null && !isPaymentAmountSufficient(recordedAmount, draft.template, chCount)) {
      return jsonResponse({ received: true, skipped: 'amount_mismatch' }, 200);
    }

    const result = await publishDraft(env, draft, getPublicBaseUrl(request, env), {
      orderId,
      paymentId,
    });
    return jsonResponse({ received: true, published: true, slug: result.slug });
  } catch (err) {
    console.error('Webhook error:', err);
    return jsonResponse({ error: 'Webhook processing failed' }, 500);
  }
}
