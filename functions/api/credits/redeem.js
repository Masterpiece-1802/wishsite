/**
 * WishSite v20 — functions/api/credits/redeem.js
 * POST /api/credits/redeem — Atomically redeems 1 prepaid bundle credit to publish a draft
 * (zero double-spend via conditional UPDATE remaining_credits > 0).
 */
import {
  jsonResponse,
  getPublicBaseUrl,
  parseSitePayload,
  getHostingMeta,
  normalizePartnerCode,
  publishDraft,
  checkRateLimit,
} from '../../../lib/server.js';

const TIER_RANK = { mini: 1, signature: 2, deluxe: 3, grand: 4 };

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'credit_redeem', 12, 300, env))) {
    return jsonResponse({ error: 'Too many attempts. Please wait a few minutes.' }, 429);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const draftId = String((body && body.draftId) || '').trim();
    const code = normalizePartnerCode((body && body.creditCode) || '');
    if (!draftId || !code) return jsonResponse({ error: 'Draft ID and credit code are required.' }, 400);

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1').bind(draftId).first();
    if (!draft) return jsonResponse({ error: 'Draft not found.' }, 404);

    const dPayload = parseSitePayload(draft.payload);
    const chCount = dPayload.custom && Array.isArray(dPayload.custom.storyChapters)
      ? dPayload.custom.storyChapters.length
      : 4;
    const neededTier = chCount <= 4 ? 'mini' : chCount <= 6 ? 'signature' : chCount <= 8 ? 'deluxe' : 'grand';

    const pack = await env.DB.prepare('SELECT code, remaining_credits, max_tier, active FROM credit_packs WHERE code = ?1')
      .bind(code)
      .first();
    if (!pack || Number(pack.active) !== 1) return jsonResponse({ error: 'Credit code not found or paused.' }, 404);
    if ((TIER_RANK[pack.max_tier] || 4) < TIER_RANK[neededTier]) {
      return jsonResponse({ error: `This credit pack covers up to ${pack.max_tier.toUpperCase()} tier (your draft is ${neededTier.toUpperCase()}).` }, 400);
    }

    const upd = await env.DB.prepare(
      'UPDATE credit_packs SET remaining_credits = remaining_credits - 1 WHERE code = ?1 AND active = 1 AND remaining_credits > 0'
    )
      .bind(code)
      .run();
    if (!upd || !upd.meta || Number(upd.meta.changes) !== 1) {
      return jsonResponse({ error: 'No remaining credits on this pack.' }, 409);
    }

    const orderId = `credit_${code}_${Date.now().toString(36)}`;
    const hosting = getHostingMeta(chCount, false);
    const result = await publishDraft(env, draft, getPublicBaseUrl(request, env), {
      orderId,
      paymentId: `CREDIT:${code}`,
      keepForever: false,
      hosting,
    });

    const now = new Date().toISOString();
    try {
      await env.DB.prepare(
        `INSERT OR REPLACE INTO payments (order_id, draft_id, amount, currency, status, payment_id, site_slug, created_at, updated_at)
         VALUES (?1, ?2, 0, 'INR', 'paid', ?3, ?4, ?5, ?5)`
      )
        .bind(orderId, draft.id, `CREDIT:${code}`, result.slug, now)
        .run();
    } catch (_) {}

    return jsonResponse({
      ...result,
      creditCode: code,
      remainingCredits: Math.max(0, Number(pack.remaining_credits) - 1),
    });
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ error: 'Credit packs are not enabled yet.' }, 503);
    }
    console.error('Credit redeem error:', err);
    return jsonResponse({ error: 'Could not redeem credit code.' }, 500);
  }
}
