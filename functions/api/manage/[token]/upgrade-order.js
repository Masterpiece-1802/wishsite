/**
 * WishSite v19.6 — functions/api/manage/[token]/upgrade-order.js
 * POST /api/manage/:token/upgrade-order — Creates a fixed ₹199 (19900 paise) Razorpay order
 * to upgrade an existing published wish to Keep Forever (no promo or partner discounts apply).
 */
import {
  jsonResponse,
  KEEP_FOREVER_PAISE,
  isRazorpayConfigured,
  parseSitePayload,
  checkRateLimit,
} from '../../../../lib/server.js';

const TOKEN_RE = /^[a-zA-Z0-9_-]{16,64}$/;

export async function onRequestPost(context) {
  const { request, env, params } = context;
  if (!(await checkRateLimit(request, 'keep_forever_order', 10, 60, env))) {
    return jsonResponse({ error: 'Too many upgrade attempts. Please wait a minute.' }, 429);
  }

  const token = String(params.token || '').trim();
  if (!TOKEN_RE.test(token)) return jsonResponse({ error: 'Invalid manage link' }, 400);
  if (!isRazorpayConfigured(env)) {
    return jsonResponse({ error: 'Payment gateway is not configured yet.' }, 503);
  }

  try {
    const site = await env.DB.prepare('SELECT id, slug, payload FROM sites WHERE manage_token = ?1')
      .bind(token)
      .first();
    if (!site) return jsonResponse({ error: 'Wish site not found for this manage link.' }, 404);

    const payload = parseSitePayload(site.payload);
    if (payload.isForever || !payload.expiresAt) {
      return jsonResponse({ error: 'This wish link is already preserved forever!' }, 409);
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
        amount: KEEP_FOREVER_PAISE,
        currency: 'INR',
        receipt: `kf_${site.slug}`.slice(0, 40),
        notes: {
          kind: 'keep_forever_upgrade',
          siteId: String(site.id),
          slug: site.slug,
          keepForever: '1',
          isForever: '1',
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const desc = (data.error && data.error.description) || 'Razorpay order error';
      return jsonResponse({ error: desc }, res.status === 401 ? 401 : 500);
    }

    const now = new Date().toISOString();
    try {
      await env.DB.prepare(
        `INSERT OR REPLACE INTO payments (order_id, draft_id, amount, currency, status, site_slug, created_at, updated_at)
         VALUES (?1, ?2, ?3, 'INR', 'created', ?4, ?5, ?5)`
      )
        .bind(data.id, `upgrade:${site.id}`, data.amount, site.slug, now)
        .run();
    } catch (_) {}

    return jsonResponse({
      success: true,
      orderId: data.id,
      amount: KEEP_FOREVER_PAISE,
      currency: 'INR',
      keyId,
      slug: site.slug,
      recipientName: payload.recipientName || '',
    });
  } catch (err) {
    console.error('Keep Forever upgrade order error:', err);
    return jsonResponse({ error: 'Could not start upgrade payment.' }, 500);
  }
}
