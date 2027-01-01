/**
 * WishSite v19 — functions/api/partners/admin.js
 * POST /api/partners/admin — Strictly protected admin endpoint (ADMIN_API_KEY Bearer)
 * to list partners, manually register shops in person (auto-PIN & instant activation),
 * approve/deactivate codes, set/reset PINs, and mark payouts paid.
 */
import { jsonResponse, cleanText, normalizePartnerCode, sha256Hex, timingSafeEqualHex } from '../../../lib/server.js';

const ALLOWED_TYPES = new Set(['cake-shop', 'florist', 'gift-hamper', 'planner', 'creator', 'other']);

function generateSixDigitPin() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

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
      let partners;
      try {
        partners = await env.DB.prepare(
          `SELECT code, name, email, phone, business_type, commission_pct, active,
                  total_orders, total_earned_paise, paid_out_paise, upi_id, created_at,
                  CASE WHEN access_pin_hash != '' THEN 1 ELSE 0 END AS has_pin
           FROM partners ORDER BY created_at DESC LIMIT 200`
        ).all();
      } catch (_) {
        partners = await env.DB.prepare(
          'SELECT code, name, email, phone, business_type, commission_pct, active, total_orders, total_earned_paise, created_at FROM partners ORDER BY created_at DESC LIMIT 200'
        ).all();
      }
      let payouts = { results: [] };
      try {
        payouts = await env.DB.prepare(
          'SELECT id, partner_code, amount_paise, upi_id, status, created_at, paid_at FROM partner_payout_requests ORDER BY created_at DESC LIMIT 200'
        ).all();
      } catch (_) {}
      return jsonResponse({
        success: true,
        partners: (partners && partners.results) || [],
        payouts: (payouts && payouts.results) || [],
      });
    }

    if (action === 'create') {
      const name = cleanText(body.name, 80);
      const email = cleanText(body.email, 120).toLowerCase();
      const phone = cleanText(body.phone, 20);
      const upiId = cleanText(body.upiId, 80);
      const bType = ALLOWED_TYPES.has(body.businessType) ? body.businessType : 'gift-hamper';
      const rawCode = normalizePartnerCode(body.preferredCode || name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12));
      const pct = Math.min(50, Math.max(5, Number.parseInt(body.commissionPct, 10) || 20));
      const active = body.active === false ? 0 : 1;
      const suppliedPin = String(body.pin || '').trim().toLowerCase();
      const plainPin = suppliedPin || generateSixDigitPin();

      if (!name || !rawCode) {
        return jsonResponse({ error: 'Shop name and preferred code (3+ letters/numbers) are required.' }, 400);
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Please enter a valid email (or leave blank).' }, 400);
      }
      if (!/^[a-z0-9]{4,8}$/.test(plainPin)) {
        return jsonResponse({ error: 'PIN must be 4–8 letters or numbers (or leave blank to auto-generate).' }, 400);
      }

      const existing = await env.DB.prepare('SELECT code FROM partners WHERE code = ?1').bind(rawCode).first();
      const finalCode = existing ? `${rawCode.slice(0, 16)}${String(Math.floor(10 + Math.random() * 89))}` : rawCode;
      const now = new Date().toISOString();
      const pinHash = await sha256Hex(`wishsite-partner-v1:${finalCode}:${plainPin}`);

      try {
        await env.DB.prepare(
          `INSERT INTO partners (code, name, business_type, email, phone, commission_pct, active, access_pin_hash, upi_id, created_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
        )
          .bind(finalCode, name, bType, email, phone, pct, active, pinHash, upiId, now)
          .run();
      } catch (_) {
        await env.DB.prepare(
          `INSERT INTO partners (code, name, business_type, email, phone, commission_pct, active, created_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
          .bind(finalCode, name, bType, email, phone, pct, active, now)
          .run();
      }

      return jsonResponse({
        success: true,
        partner: {
          code: finalCode,
          name,
          business_type: bType,
          email,
          phone,
          upi_id: upiId,
          commission_pct: pct,
          active,
          total_orders: 0,
          total_earned_paise: 0,
          paid_out_paise: 0,
          has_pin: 1,
          referralUrl: `https://wishsite.in/?ref=${encodeURIComponent(finalCode)}`,
        },
        generatedPin: plainPin,
      }, 201);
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
