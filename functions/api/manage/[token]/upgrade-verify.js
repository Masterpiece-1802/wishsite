/**
 * WishSite v19.6 — functions/api/manage/[token]/upgrade-verify.js
 * POST /api/manage/:token/upgrade-verify — Verifies Razorpay HMAC signature & authoritative
 * order notes/amount (>= 19900 paise) before upgrading the published wish to Keep Forever.
 */
import {
  jsonResponse,
  KEEP_FOREVER_PAISE,
  isRazorpayConfigured,
  hmacSha256Hex,
  timingSafeEqualHex,
  parseSitePayload,
  applyKeepForeverUpgrade,
  getPublicBaseUrl,
  sendResendAlert,
  escapeHtml,
} from '../../../../lib/server.js';

const TOKEN_RE = /^[a-zA-Z0-9_-]{16,64}$/;

export async function onRequestPost(context) {
  const { request, env, params } = context;
  const token = String(params.token || '').trim();
  if (!TOKEN_RE.test(token)) return jsonResponse({ error: 'Invalid manage link' }, 400);
  if (!isRazorpayConfigured(env)) return jsonResponse({ error: 'Payment gateway not configured.' }, 503);

  try {
    const body = await request.json().catch(() => ({}));
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return jsonResponse({ error: 'Missing payment verification fields.' }, 400);
    }

    const secret = String(env.RAZORPAY_KEY_SECRET).trim();
    const expected = await hmacSha256Hex(secret, `${razorpay_order_id}|${razorpay_payment_id}`);
    if (!timingSafeEqualHex(expected, String(razorpay_signature))) {
      return jsonResponse({ error: 'Invalid payment signature.' }, 400);
    }

    const site = await env.DB.prepare('SELECT id, slug, payload FROM sites WHERE manage_token = ?1')
      .bind(token)
      .first();
    if (!site) return jsonResponse({ error: 'Site not found.' }, 404);

    // Fetch authoritative order from Razorpay so a cheaper order cannot unlock Keep Forever
    const auth = btoa(`${String(env.RAZORPAY_KEY_ID).trim()}:${secret}`);
    const oRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!oRes.ok) return jsonResponse({ error: 'Could not verify order with Razorpay.' }, 502);
    const oJson = await oRes.json().catch(() => ({}));
    const notes = (oJson && oJson.notes) || {};
    if (
      notes.kind !== 'keep_forever_upgrade' ||
      String(notes.siteId) !== String(site.id) ||
      Number(oJson.amount) < KEEP_FOREVER_PAISE
    ) {
      return jsonResponse({ error: 'Order does not match this Keep Forever upgrade.' }, 400);
    }

    const upgraded = await applyKeepForeverUpgrade(env, site, {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });

    const baseUrl = getPublicBaseUrl(request, env);
    const liveUrl = `${baseUrl}/e/${site.slug}`;
    const notifyEmail = upgraded.custom && upgraded.custom.notifyEmail;
    const tasks = [
      sendResendAlert(
        env,
        'ruprajtech@gmail.com',
        `[WishSite] Keep Forever Upgrade (₹199) — ${site.slug}`,
        `<p>Wish <a href="${escapeHtml(liveUrl)}">${escapeHtml(site.slug)}</a> upgraded to <strong>Keep Forever</strong> (${escapeHtml(razorpay_order_id)}).</p>`
      ),
    ];
    if (notifyEmail) {
      tasks.push(
        sendResendAlert(
          env,
          notifyEmail,
          `♾️ Your WishSite for ${upgraded.recipientName || 'them'} is now Kept Forever!`,
          `<p>Great news! Your wish (<a href="${escapeHtml(liveUrl)}">${escapeHtml(liveUrl)}</a>) is now permanently archived and will never expire.</p><p>Receipt Order ID: <code>${escapeHtml(razorpay_order_id)}</code></p><p><small>— WishSite by Rupraj (ruprajtech@gmail.com)</small></p>`
        )
      );
    }
    if (typeof context.waitUntil === 'function') {
      context.waitUntil(Promise.allSettled(tasks));
    }

    return jsonResponse({
      success: true,
      slug: site.slug,
      isForever: true,
      hostingLabel: 'Forever',
      expiresAt: '',
    });
  } catch (err) {
    console.error('Keep Forever upgrade verify error:', err);
    return jsonResponse({ error: 'Upgrade verification failed.' }, 500);
  }
}
