/**
 * WishSite v6 — functions/api/receipt/[slug].js
 * GET /api/receipt/:slug?token=<manageToken>
 * Returns an official printable digital payment receipt for completed WishSite orders.
 * Protects buyer payment IDs by requiring matching manage_token when the site has one.
 */

import {
  jsonResponse,
  getPublicBaseUrl,
  getTemplatePricing,
  parseSitePayload,
  sha256Hex,
  timingSafeEqualHex,
} from '../../../lib/server.js';
import { getOccasionById, getTemplateById } from '../../../public/assets/js/lib/registry.js';

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || '').trim();
  if (!slug || !/^[a-zA-Z0-9_-]{3,40}$/.test(slug)) {
    return jsonResponse({ error: 'Invalid slug' }, 400);
  }

  try {
    const url = new URL(request.url);
    const token = String(url.searchParams.get('token') || '').trim();

    let site = null;
    try {
      site = await env.DB.prepare(
        'SELECT slug, occasion, template, payload, manage_token, created_at FROM sites WHERE slug = ?1'
      )
        .bind(slug)
        .first();
    } catch (_) {
      site = await env.DB.prepare(
        'SELECT slug, occasion, template, payload, created_at FROM sites WHERE slug = ?1'
      )
        .bind(slug)
        .first();
    }

    if (!site) {
      return jsonResponse({ error: 'Order not found' }, 404);
    }

    if (site.manage_token) {
      const [hIn, hDb] = await Promise.all([
        sha256Hex(`tok:${token}`),
        sha256Hex(`tok:${site.manage_token}`),
      ]);
      if (!timingSafeEqualHex(hIn, hDb)) {
        return jsonResponse({ error: 'Valid manage token required to view full receipt.' }, 403);
      }
    }

    const payload = parseSitePayload(site.payload);
    const occ = getOccasionById(site.occasion);
    const tpl = getTemplateById(site.template);
    const chCount =
      payload.custom && Array.isArray(payload.custom.storyChapters) && payload.custom.storyChapters.length
        ? payload.custom.storyChapters.length
        : 4;
    const pricing = getTemplatePricing(site.template, '', chCount);

    let payment = null;
    try {
      payment = await env.DB.prepare(
        `SELECT order_id, payment_id, amount, currency, status, updated_at
         FROM payments WHERE site_slug = ?1 ORDER BY updated_at DESC LIMIT 1`
      )
        .bind(slug)
        .first();
    } catch (_) {
      /* payments table optional until migration 003 */
    }

    const amountPaise = payment && payment.amount ? Number(payment.amount) : pricing.amount;
    const baseUrl = getPublicBaseUrl(request, env);
    const issuedAt = (payment && payment.updated_at) || site.created_at || new Date().toISOString();
    const receiptNo = `WS-${issuedAt.slice(0, 10).replace(/-/g, '')}-${slug.toUpperCase()}`;

    return jsonResponse({
      success: true,
      receipt: {
        receiptNo,
        issuedAt,
        siteSlug: site.slug,
        liveUrl: `${baseUrl}/e/${site.slug}`,
        recipientName: payload.recipientName || 'Recipient',
        occasion: occ ? occ.label.en : site.occasion,
        itemName: `${occ ? occ.label.en : 'WishSite'} Story (${chCount} Chapters · ${pricing.tier.toUpperCase()})`,
        templateName: tpl ? tpl.name.en : site.template,
        chapterCount: chCount,
        amountPaise,
        amountFormatted: `₹${(amountPaise / 100).toFixed(2)}`,
        currency: (payment && payment.currency) || 'INR',
        orderId: (payment && payment.order_id) || 'DEV-LOCAL-ORDER',
        paymentId: (payment && payment.payment_id) || (payment ? 'PENDING' : 'LOCAL-BYPASS'),
        status: payment ? String(payment.status || 'PAID').toUpperCase() : 'TEST_PUBLISHED',
        deliveryMethod: 'Instant Digital Delivery (₹0 Shipping — No Physical Goods)',
        merchantName: 'Rupraj — WishSite',
        merchantUrl: 'https://rupraj.co.in',
        merchantEmail: 'ruprajtech@gmail.com',
        note: 'This is a computer-generated receipt for digital celebration services provided by Rupraj (wishsite.in). Permanent hosting, zero recurring fees.',
      },
    });
  } catch (err) {
    console.error('Receipt error:', err);
    return jsonResponse({ error: 'Could not load receipt' }, 500);
  }
}
