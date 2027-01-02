/**
 * WishSite v13 — functions/api/webhook/razorpay.js
 * Hardened Razorpay webhook: constant-time HMAC-SHA256 verification, D1 webhook_events
 * idempotency, payment.captured / order.paid / payment.failed / refund.processed handling,
 * partner referral attribution, and optional Resend admin email alerts.
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  hmacSha256Hex,
  timingSafeEqualHex,
  parseSitePayload,
  getHostingMeta,
  isPaymentAmountSufficient,
  publishDraft,
  applyKeepForeverUpgrade,
  KEEP_FOREVER_PAISE,
  sendResendAlert,
  recordPartnerReferral,
  escapeHtml,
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
    const eventId = (request.headers.get('x-razorpay-event-id') || '').trim() || `evt_${Date.now()}`;
    const expected = await hmacSha256Hex(webhookSecret, rawBody);

    if (!timingSafeEqualHex(expected, signature)) {
      console.error(JSON.stringify({ message: 'razorpay_webhook_invalid_sig', eventId }));
      return jsonResponse({ error: 'Invalid webhook signature' }, 401);
    }

    const event = JSON.parse(rawBody);
    const eventType = String((event && event.event) || 'unknown');
    const paymentEntity = event.payload && event.payload.payment && event.payload.payment.entity;
    const orderEntity = event.payload && event.payload.order && event.payload.order.entity;
    const refundEntity = event.payload && event.payload.refund && event.payload.refund.entity;

    const orderId = (paymentEntity && paymentEntity.order_id) || (orderEntity && orderEntity.id) || '';
    const paymentId = (paymentEntity && paymentEntity.id) || (refundEntity && refundEntity.payment_id) || '';

    // Exact D1 event idempotency (prevents double-processing retries)
    try {
      const seen = await env.DB.prepare('SELECT event_id FROM webhook_events WHERE event_id = ?1')
        .bind(eventId)
        .first();
      if (seen) {
        return jsonResponse({ received: true, duplicate: true });
      }
      await env.DB.prepare(
        'INSERT OR IGNORE INTO webhook_events (event_id, event_type, summary, processed_at) VALUES (?1, ?2, ?3, ?4)'
      )
        .bind(eventId, eventType, JSON.stringify({ orderId, paymentId }), new Date().toISOString())
        .run();
    } catch (_) {
      /* webhook_events optional until migration 006 runs */
    }

    if (eventType === 'payment.failed') {
      if (orderId) {
        try {
          await env.DB.prepare(
            "UPDATE payments SET status = 'failed', updated_at = ?1 WHERE order_id = ?2 AND status = 'created'"
          )
            .bind(new Date().toISOString(), orderId)
            .run();
        } catch (_) {}
      }
      return jsonResponse({ received: true, status: 'marked_failed' });
    }

    if (eventType === 'refund.processed') {
      if (paymentId) {
        try {
          await env.DB.prepare(
            "UPDATE payments SET status = 'refunded', updated_at = ?1 WHERE payment_id = ?2"
          )
            .bind(new Date().toISOString(), paymentId)
            .run();
        } catch (_) {}
      }
      return jsonResponse({ received: true, status: 'marked_refunded' });
    }

    if (eventType !== 'payment.captured' && eventType !== 'order.paid') {
      return jsonResponse({ received: true, ignored: true });
    }

    const draftIdFromNotes =
      (paymentEntity && paymentEntity.notes && paymentEntity.notes.draftId) ||
      (orderEntity && orderEntity.notes && orderEntity.notes.draftId) ||
      '';
    const partnerCodeFromNotes =
      (paymentEntity && paymentEntity.notes && paymentEntity.notes.partnerCode) ||
      (orderEntity && orderEntity.notes && orderEntity.notes.partnerCode) ||
      '';
    const keepForeverFromNotes =
      (paymentEntity && paymentEntity.notes && (paymentEntity.notes.keepForever === '1' || paymentEntity.notes.isForever === '1')) ||
      (orderEntity && orderEntity.notes && (orderEntity.notes.keepForever === '1' || orderEntity.notes.isForever === '1')) ||
      false;

    if (!orderId) return jsonResponse({ received: true, ignored: true });

    // Handle post-purchase Keep Forever (+₹199) upgrades initiated from /manage/:token
    const orderKind =
      (paymentEntity && paymentEntity.notes && paymentEntity.notes.kind) ||
      (orderEntity && orderEntity.notes && orderEntity.notes.kind) ||
      '';
    const upgradeSiteId =
      (paymentEntity && paymentEntity.notes && paymentEntity.notes.siteId) ||
      (orderEntity && orderEntity.notes && orderEntity.notes.siteId) ||
      '';
    if (orderKind === 'keep_forever_upgrade' && upgradeSiteId) {
      const paidAmt = Number((paymentEntity && paymentEntity.amount) || (orderEntity && orderEntity.amount) || 0);
      if (paidAmt < KEEP_FOREVER_PAISE) {
        return jsonResponse({ received: true, skipped: 'upgrade_amount_low' }, 200);
      }
      const site = await env.DB.prepare('SELECT id, slug, payload FROM sites WHERE id = ?1')
        .bind(String(upgradeSiteId))
        .first();
      if (!site) return jsonResponse({ received: true, siteNotFound: true });
      await applyKeepForeverUpgrade(env, site, { orderId, paymentId });
      const alertTask = sendResendAlert(
        env,
        'ruprajtech@gmail.com',
        `[WishSite] Keep Forever Upgrade Captured (${site.slug})`,
        `<p>Order <code>${escapeHtml(orderId)}</code> upgraded <a href="${escapeHtml(getPublicBaseUrl(request, env))}/e/${escapeHtml(site.slug)}">${escapeHtml(site.slug)}</a> to Keep Forever (₹199).</p>`
      );
      if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);
      return jsonResponse({ received: true, upgraded: true, slug: site.slug });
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
      if (!draftId && paymentRow && paymentRow.draft_id) draftId = paymentRow.draft_id;
    } catch (_) {}

    if (!draftId) return jsonResponse({ received: true, missingDraft: true });

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1').bind(draftId).first();
    if (!draft) return jsonResponse({ received: true, draftNotFound: true });

    const dPayload = parseSitePayload(draft.payload);
    const chCount = dPayload.custom && Array.isArray(dPayload.custom.storyChapters)
      ? dPayload.custom.storyChapters.length
      : 4;
    if (recordedAmount !== null && !isPaymentAmountSufficient(recordedAmount, draft.template, chCount, Boolean(keepForeverFromNotes))) {
      return jsonResponse({ received: true, skipped: 'amount_mismatch' }, 200);
    }

    const hosting = getHostingMeta(chCount, Boolean(keepForeverFromNotes));
    const result = await publishDraft(env, draft, getPublicBaseUrl(request, env), {
      orderId,
      paymentId,
      keepForever: Boolean(keepForeverFromNotes),
      hosting,
    });

    if (partnerCodeFromNotes) {
      await recordPartnerReferral(env, {
        orderId,
        siteSlug: result.slug,
        amountPaise: recordedAmount || 0,
        partnerCode: partnerCodeFromNotes,
        keepForever: Boolean(keepForeverFromNotes),
      });
    }

    const alertTask = sendResendAlert(
      env,
      'ruprajtech@gmail.com',
      `[WishSite] Payment Captured (${orderId})`,
      `<p>Live slug: <a href="${escapeHtml(result.url)}">${escapeHtml(result.slug)}</a></p><p>Amount: ₹${Math.round((recordedAmount || 0) / 100)}</p><p>Order: ${escapeHtml(orderId)}</p>`
    );
    if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);

    return jsonResponse({ received: true, published: true, slug: result.slug });
  } catch (err) {
    console.error('Webhook error:', err);
    return jsonResponse({ error: 'Webhook processing failed' }, 500);
  }
}
