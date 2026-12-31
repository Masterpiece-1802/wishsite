/**
 * WishSite v15 — functions/api/partners/payout.js
 * POST /api/partners/payout — Lets a signed-in partner request a UPI payout (₹200 minimum).
 */
import { jsonResponse, cleanText, sendResendAlert, escapeHtml, checkRateLimit } from '../../../lib/server.js';
import { verifyPartnerSession } from './login.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'partner_payout', 5, 300, env))) {
    return jsonResponse({ error: 'Too many requests. Please wait a few minutes.' }, 429);
  }

  const code = await verifyPartnerSession(request, env);
  if (!code) return jsonResponse({ error: 'Please sign in first.' }, 401);

  try {
    const body = await request.json().catch(() => ({}));
    const upiId = cleanText(body.upiId, 80);
    if (!upiId || !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      return jsonResponse({ error: 'Please enter a valid UPI ID (e.g. yourshop@upi).' }, 400);
    }

    const partner = await env.DB.prepare(
      'SELECT code, name, email, total_earned_paise, paid_out_paise, active FROM partners WHERE code = ?1'
    )
      .bind(code)
      .first();
    if (!partner) return jsonResponse({ error: 'Partner not found.' }, 404);
    if (Number(partner.active) !== 1) {
      return jsonResponse({ error: 'Your partner account must be active before withdrawing.' }, 403);
    }

    const pendingRow = await env.DB.prepare(
      "SELECT COALESCE(SUM(amount_paise), 0) AS s FROM partner_payout_requests WHERE partner_code = ?1 AND status = 'pending'"
    )
      .bind(code)
      .first();
    const pendingPaise = Number((pendingRow && pendingRow.s) || 0);
    const availablePaise = Math.max(
      0,
      (Number(partner.total_earned_paise) || 0) - (Number(partner.paid_out_paise) || 0) - pendingPaise
    );

    if (availablePaise < 20000) {
      return jsonResponse({ error: 'Minimum payout balance is ₹200.' }, 400);
    }

    const id = `payreq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO partner_payout_requests (id, partner_code, amount_paise, upi_id, status, created_at)
       VALUES (?1, ?2, ?3, ?4, 'pending', ?5)`
    )
      .bind(id, code, availablePaise, upiId, now)
      .run();

    await env.DB.prepare('UPDATE partners SET upi_id = ?1 WHERE code = ?2')
      .bind(upiId, code)
      .run();

    const alertTask = sendResendAlert(
      env,
      'ruprajtech@gmail.com',
      `[WishSite Payout Request] ${code} — ₹${(availablePaise / 100).toFixed(2)}`,
      `<p>Partner <strong>${escapeHtml(partner.name)}</strong> (<code>${escapeHtml(code)}</code>) requested <strong>₹${(availablePaise / 100).toFixed(2)}</strong> to UPI <code>${escapeHtml(upiId)}</code>.</p>`
    );
    if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);

    return jsonResponse({ success: true, payoutId: id, amountPaise: availablePaise, status: 'pending' }, 201);
  } catch (err) {
    console.error('Partner payout error:', err);
    return jsonResponse({ error: 'Could not create payout request.' }, 500);
  }
}
