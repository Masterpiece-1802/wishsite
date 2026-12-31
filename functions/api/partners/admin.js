/**
 * WishSite v15 — functions/api/partners/admin.js
 * POST /api/partners/admin — Strictly protected admin endpoint (ADMIN_API_KEY Bearer)
 * to list partners, approve/deactivate codes, set/reset PINs, and mark payouts paid.
 */
import { jsonResponse, normalizePartnerCode, sha256Hex, timingSafeEqualHex } from '../../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminKey = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!adminKey) return jsonResponse({ error: 'ADMIN_API_KEY is not configured.' }, 503);

  const auth = request.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!bearer || !timingSafeEqualHex(bearer, adminKey)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || '').trim();

    if (action === 'list') {
      const partners = await env.DB.prepare(
        'SELECT code, name, email, business_type, active, total_orders, total_earned_paise, paid_out_paise, upi_id, created_at FROM partners ORDER BY created_at DESC LIMIT 100'
      ).all();
      const payouts = await env.DB.prepare(
        'SELECT id, partner_code, amount_paise, upi_id, status, created_at, paid_at FROM partner_payout_requests ORDER BY created_at DESC LIMIT 100'
      ).all();
      return jsonResponse({
        success: true,
        partners: (partners && partners.results) || [],
        payouts: (payouts && payouts.results) || [],
      });
    }

    const code = normalizePartnerCode(body.code);
    if (action === 'approve' && code) {
      await env.DB.prepare('UPDATE partners SET active = 1 WHERE code = ?1').bind(code).run();
      return jsonResponse({ success: true, code, active: true });
    }
    if (action === 'deactivate' && code) {
      await env.DB.prepare('UPDATE partners SET active = 0 WHERE code = ?1').bind(code).run();
      return jsonResponse({ success: true, code, active: false });
    }
    if (action === 'set_pin' && code) {
      const pin = String(body.pin || '').trim().toLowerCase();
      if (!/^[a-z0-9]{4,8}$/.test(pin)) return jsonResponse({ error: 'PIN must be 4-8 alphanumeric chars.' }, 400);
      const hash = await sha256Hex(`wishsite-partner-v1:${code}:${pin}`);
      await env.DB.prepare('UPDATE partners SET access_pin_hash = ?1 WHERE code = ?2').bind(hash, code).run();
      return jsonResponse({ success: true, code, pinUpdated: true });
    }
    if (action === 'mark_paid' && body.payoutId) {
      const reqRow = await env.DB.prepare('SELECT id, partner_code, amount_paise, status FROM partner_payout_requests WHERE id = ?1')
        .bind(String(body.payoutId))
        .first();
      if (!reqRow || reqRow.status !== 'pending') return jsonResponse({ error: 'Pending payout not found.' }, 404);
      const now = new Date().toISOString();
      await env.DB.prepare("UPDATE partner_payout_requests SET status = 'paid', paid_at = ?1 WHERE id = ?2")
        .bind(now, reqRow.id)
        .run();
      await env.DB.prepare('UPDATE partners SET paid_out_paise = paid_out_paise + ?1 WHERE code = ?2')
        .bind(Number(reqRow.amount_paise) || 0, reqRow.partner_code)
        .run();
      return jsonResponse({ success: true, payoutId: reqRow.id, status: 'paid' });
    }

    return jsonResponse({ error: 'Unknown action or missing fields.' }, 400);
  } catch (err) {
    console.error('Partner admin error:', err);
    return jsonResponse({ error: 'Admin action failed.' }, 500);
  }
}
