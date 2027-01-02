/**
 * WishSite v19 — functions/api/partners/admin.js
 * POST /api/partners/admin — Strictly protected admin endpoint (ADMIN_API_KEY Bearer)
 * to list partners, manually register shops in person (auto-PIN & instant activation),
 * approve/deactivate codes, set/reset PINs, and mark payouts paid.
 */
import { jsonResponse, cleanText, normalizePartnerCode, sha256Hex, timingSafeEqualHex, checkRateLimit, parseSitePayload, extractMediaKeys } from '../../../lib/server.js';

const ALLOWED_TYPES = new Set(['cake-shop', 'florist', 'gift-hamper', 'planner', 'creator', 'other']);
const VALID_MAX_TIERS = new Set(['mini', 'signature', 'deluxe', 'grand']);

function generateSixDigitPin() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const adminKey = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!adminKey) return jsonResponse({ error: 'ADMIN_API_KEY is not configured.' }, 503);

  if (!(await checkRateLimit(request, 'admin_req', 60, 60, env))) {
    return jsonResponse({ error: 'Too many admin requests. Please wait a minute.' }, 429);
  }

  const auth = request.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!bearer || !timingSafeEqualHex(bearer, adminKey)) {
    if (!(await checkRateLimit(request, 'admin_auth_fail', 5, 600, env))) {
      return jsonResponse({ error: 'Too many failed attempts. Locked for 10 minutes.' }, 429);
    }
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body.action || '').trim();

    if (action === 'overview') {
      const nowMs = Date.now();
      const d7 = new Date(nowMs - 7 * 86400000).toISOString();
      const d30 = new Date(nowMs - 30 * 86400000).toISOString();
      const summary = await env.DB.prepare(
        `SELECT
           (SELECT COUNT(*) FROM sites) AS sites_count,
           (SELECT COUNT(*) FROM drafts) AS drafts_count,
           (SELECT COUNT(*) FROM partners WHERE active = 1) AS active_partners,
           (SELECT COUNT(*) FROM partners WHERE active = 0) AS pending_partners,
           COALESCE((SELECT value FROM site_counters WHERE key = 'visitors_total'), 0) AS visitors_total`
      ).first();
      let payStats = { paid_count: 0, total_paise: 0, paise_7d: 0, paise_30d: 0 };
      let recentPayments = [];
      try {
        payStats = (await env.DB.prepare(
          `SELECT
             COUNT(*) AS paid_count,
             COALESCE(SUM(amount), 0) AS total_paise,
             COALESCE(SUM(CASE WHEN updated_at >= ?1 THEN amount ELSE 0 END), 0) AS paise_7d,
             COALESCE(SUM(CASE WHEN updated_at >= ?2 THEN amount ELSE 0 END), 0) AS paise_30d
           FROM payments WHERE status = 'paid'`
        ).bind(d7, d30).first()) || payStats;
        const rp = await env.DB.prepare(
          'SELECT order_id, payment_id, amount, status, site_slug, created_at, updated_at FROM payments ORDER BY updated_at DESC LIMIT 40'
        ).all();
        recentPayments = (rp && rp.results) || [];
      } catch (_) {}
      const recentSitesRes = await env.DB.prepare(
        'SELECT id, slug, occasion, template, views, created_at, payload FROM sites ORDER BY created_at DESC LIMIT 40'
      ).all();
      const recentSites = ((recentSitesRes && recentSitesRes.results) || []).map((s) => {
        const p = parseSitePayload(s.payload);
        return {
          id: s.id,
          slug: s.slug,
          occasion: s.occasion,
          template: s.template,
          views: Number(s.views) || 0,
          recipientName: p.recipientName || '',
          isForever: Boolean(p.isForever || !p.expiresAt),
          expiresAt: p.expiresAt || '',
          created_at: s.created_at,
        };
      });
      const occRes = await env.DB.prepare(
        'SELECT occasion, COUNT(*) AS cnt FROM sites GROUP BY occasion ORDER BY cnt DESC LIMIT 10'
      ).all();
      let creditPacks = [];
      try {
        const cp = await env.DB.prepare(
          'SELECT code, owner_name, owner_email, total_credits, remaining_credits, max_tier, active, note, created_at FROM credit_packs ORDER BY created_at DESC LIMIT 100'
        ).all();
        creditPacks = (cp && cp.results) || [];
      } catch (_) {}
      return jsonResponse({
        success: true,
        summary,
        payStats,
        topOccasions: (occRes && occRes.results) || [],
        recentSites,
        recentPayments,
        creditPacks,
      });
    }

    if (action === 'delete_site' && body.siteId) {
      const site = await env.DB.prepare('SELECT id, slug, payload FROM sites WHERE id = ?1').bind(String(body.siteId)).first();
      if (!site) return jsonResponse({ error: 'Site not found.' }, 404);
      const keys = extractMediaKeys(parseSitePayload(site.payload));
      if (env.wishsite_photos && keys.length) {
        await Promise.allSettled(keys.map((k) => env.wishsite_photos.delete(k)));
      }
      try { await env.DB.prepare('DELETE FROM guestbook_entries WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
      try { await env.DB.prepare('DELETE FROM site_replies WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
      try { await env.DB.prepare('DELETE FROM chapter_dwell WHERE slug = ?1').bind(site.slug).run(); } catch (_) {}
      try { await env.DB.prepare('DELETE FROM tribute_contributions WHERE site_slug = ?1').bind(site.slug).run(); } catch (_) {}
      await env.DB.prepare('DELETE FROM sites WHERE id = ?1').bind(site.id).run();
      return jsonResponse({ success: true, deletedSlug: site.slug, deletedMedia: keys.length });
    }

    if (action === 'create_credit_pack') {
      const ownerName = cleanText(body.ownerName, 80);
      const ownerEmail = cleanText(body.ownerEmail, 120).toLowerCase();
      const note = cleanText(body.note, 160);
      const total = Math.min(500, Math.max(1, Number.parseInt(body.totalCredits, 10) || 5));
      const maxTier = VALID_MAX_TIERS.has(body.maxTier) ? body.maxTier : 'grand';
      const rawCode = normalizePartnerCode(body.code || `PACK${Math.random().toString(36).slice(2, 8)}`);
      if (!ownerName || !rawCode) return jsonResponse({ error: 'Owner name and pack code required.' }, 400);
      await env.DB.prepare(
        `INSERT INTO credit_packs (code, owner_name, owner_email, total_credits, remaining_credits, max_tier, active, note, created_at)
         VALUES (?1, ?2, ?3, ?4, ?4, ?5, 1, ?6, ?7)`
      )
        .bind(rawCode, ownerName, ownerEmail, total, maxTier, note, new Date().toISOString())
        .run();
      return jsonResponse({ success: true, code: rawCode, totalCredits: total, maxTier }, 201);
    }

    if (action === 'toggle_credit_pack' && body.code) {
      const pCode = normalizePartnerCode(body.code);
      const active = body.active ? 1 : 0;
      await env.DB.prepare('UPDATE credit_packs SET active = ?1 WHERE code = ?2').bind(active, pCode).run();
      return jsonResponse({ success: true, code: pCode, active: Boolean(active) });
    }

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
