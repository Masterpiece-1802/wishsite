/**
 * WishSite v15 — functions/api/partners/me.js
 * GET /api/partners/me — Returns live balance, commission rate, recent orders & payout history
 * for the signed-in partner (zero buyer personal data exposed).
 */
import { jsonResponse } from '../../../lib/server.js';
import { verifyPartnerSession } from './login.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const code = await verifyPartnerSession(request, env);
  if (!code) return jsonResponse({ error: 'Not signed in.' }, 401);

  try {
    const partner = await env.DB.prepare(
      `SELECT code, name, business_type, email, commission_pct, total_orders, total_earned_paise,
              paid_out_paise, upi_id, active, created_at
       FROM partners WHERE code = ?1`
    )
      .bind(code)
      .first();

    if (!partner) return jsonResponse({ error: 'Partner account not found.' }, 404);

    let referrals = [];
    try {
      const r = await env.DB.prepare(
        `SELECT amount_paise, commission_paise, created_at
         FROM partner_referrals WHERE partner_code = ?1 ORDER BY created_at DESC LIMIT 50`
      )
        .bind(code)
        .all();
      referrals = r && Array.isArray(r.results) ? r.results : [];
    } catch (_) {}

    let payouts = [];
    let pendingPayoutPaise = 0;
    try {
      const p = await env.DB.prepare(
        `SELECT id, amount_paise, upi_id, status, created_at, paid_at
         FROM partner_payout_requests WHERE partner_code = ?1 ORDER BY created_at DESC LIMIT 20`
      )
        .bind(code)
        .all();
      payouts = p && Array.isArray(p.results) ? p.results : [];
      pendingPayoutPaise = payouts
        .filter((x) => x.status === 'pending')
        .reduce((acc, x) => acc + (Number(x.amount_paise) || 0), 0);
    } catch (_) {}

    const totalEarnedPaise = Number(partner.total_earned_paise) || 0;
    const paidOutPaise = Number(partner.paid_out_paise) || 0;
    const availablePaise = Math.max(0, totalEarnedPaise - paidOutPaise - pendingPayoutPaise);

    return jsonResponse({
      success: true,
      partner: {
        code: partner.code,
        name: partner.name,
        businessType: partner.business_type,
        commissionPct: Number(partner.commission_pct) || 20,
        active: Number(partner.active) === 1,
        upiId: partner.upi_id || '',
        totalOrders: Number(partner.total_orders) || 0,
        totalEarnedPaise,
        paidOutPaise,
        pendingPayoutPaise,
        availablePaise,
        minPayoutPaise: 20000,
        referralUrl: `https://wishsite.in/?ref=${encodeURIComponent(partner.code)}`,
        createdAt: partner.created_at,
      },
      referrals,
      payouts,
    });
  } catch (err) {
    console.error('Partner me error:', err);
    return jsonResponse({ error: 'Could not load partner stats.' }, 500);
  }
}
