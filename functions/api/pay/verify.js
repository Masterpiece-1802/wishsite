/**
 * Step 23 — functions/api/pay/verify.js
 * POST /api/pay/verify — Verifies Razorpay HMAC signature (constant-time) and publishes idempotently.
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  isRazorpayConfigured,
  hmacSha256Hex,
  timingSafeEqualHex,
  parseSitePayload,
  getHostingMeta,
  isPaymentAmountSufficient,
  publishDraft,
  recordPartnerReferral,
} from '../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, draftId } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !draftId) {
      return jsonResponse({ error: 'Missing payment fields' }, 400);
    }

    if (!isRazorpayConfigured(env)) {
      return jsonResponse({ error: 'Payment gateway not configured' }, 503);
    }

    const secret = String(env.RAZORPAY_KEY_SECRET).trim();
    const expected = await hmacSha256Hex(secret, `${razorpay_order_id}|${razorpay_payment_id}`);

    if (!timingSafeEqualHex(expected, String(razorpay_signature))) {
      return jsonResponse({ error: 'Invalid payment signature' }, 400);
    }

    const baseUrl = getPublicBaseUrl(request, env);

    // Check if this order was already verified/published (prevents duplicates on double-click or webhook race)
    let recordedAmount = null;
    try {
      const paymentRow = await env.DB.prepare(
        'SELECT order_id, draft_id, amount, status, site_slug FROM payments WHERE order_id = ?1'
      )
        .bind(razorpay_order_id)
        .first();

      if (paymentRow) {
        recordedAmount = Number(paymentRow.amount) || null;
        if (paymentRow.draft_id && paymentRow.draft_id !== draftId) {
          return jsonResponse({ error: 'Order does not match this draft' }, 400);
        }
        if (paymentRow.status === 'paid' && paymentRow.site_slug) {
          let manageToken = '';
          try {
            const existingSite = await env.DB.prepare(
              'SELECT manage_token FROM sites WHERE slug = ?1'
            )
              .bind(paymentRow.site_slug)
              .first();
            manageToken = (existingSite && existingSite.manage_token) || '';
          } catch (_) {
            /* legacy schema */
          }
          const slug = paymentRow.site_slug;
          const url = `${baseUrl}/e/${slug}`;
          const manageUrl = manageToken ? `${baseUrl}/manage/${manageToken}` : '';
          const thanksUrl = manageToken
            ? `${baseUrl}/thanks?slug=${encodeURIComponent(slug)}&token=${encodeURIComponent(manageToken)}`
            : `${baseUrl}/thanks?slug=${encodeURIComponent(slug)}`;
          return jsonResponse({ success: true, slug, url, manageToken, manageUrl, thanksUrl });
        }
      }
    } catch (_) {
      /* payments table optional until migration 003 runs */
    }

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1')
      .bind(draftId)
      .first();
    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    const dPayload = parseSitePayload(draft.payload);
    const chCount = dPayload.custom && Array.isArray(dPayload.custom.storyChapters)
      ? dPayload.custom.storyChapters.length
      : 4;

    // Pull authoritative order notes directly from Razorpay so keepForever & partnerCode cannot be forged
    let keepForever = Boolean(body && body.keepForever);
    let authoritativePartner = (body && body.partnerCode) || '';
    try {
      const auth = btoa(`${String(env.RAZORPAY_KEY_ID).trim()}:${secret}`);
      const oRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
        headers: { Authorization: `Basic ${auth}` },
      });
      if (oRes.ok) {
        const oJson = await oRes.json();
        const notes = (oJson && oJson.notes) || {};
        keepForever = notes.keepForever === '1' || notes.isForever === '1';
        if (notes.partnerCode) authoritativePartner = notes.partnerCode;
      }
    } catch (_) {}

    if (recordedAmount !== null && !isPaymentAmountSufficient(recordedAmount, draft.template, chCount, keepForever)) {
      return jsonResponse(
        { error: 'Draft chapters were upgraded after checkout started. Please start a fresh payment.' },
        409
      );
    }

    const hosting = getHostingMeta(chCount, keepForever);
    const result = await publishDraft(env, draft, baseUrl, {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      keepForever,
      hosting,
    });

    if (authoritativePartner) {
      await recordPartnerReferral(env, {
        orderId: razorpay_order_id,
        siteSlug: result.slug,
        amountPaise: recordedAmount || 0,
        partnerCode: authoritativePartner,
        keepForever,
      });
    }

    return jsonResponse(result);
  } catch (err) {
    console.error('Verify error:', err);
    return jsonResponse({ error: 'Payment verification failed' }, 500);
  }
}
