/**
 * WishSite v13 — functions/api/partners/apply.js
 * POST /api/partners/apply — Partner / Affiliate application for cake shops, florists & creators.
 */
import {
  jsonResponse,
  cleanText,
  normalizePartnerCode,
  checkRateLimit,
  verifyTurnstileToken,
  sendResendAlert,
  sha256Hex,
  escapeHtml,
} from '../../../lib/server.js';

const ALLOWED_TYPES = new Set(['cake-shop', 'florist', 'gift-hamper', 'planner', 'creator', 'other']);

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'partner_apply', 6, 300, env))) {
    return jsonResponse({ error: 'Too many requests. Please try again in a few minutes.' }, 429);
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body && body.website) return jsonResponse({ success: true, ignored: true });

    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!(await verifyTurnstileToken(env, body.turnstileToken, ip))) {
      return jsonResponse({ error: 'Security check failed. Please retry.' }, 403);
    }

    const name = cleanText(body.name, 80);
    const email = cleanText(body.email, 120).toLowerCase();
    const phone = cleanText(body.phone, 20);
    const upiId = cleanText(body.upiId, 80);
    const pin = String(body.pin || '').trim();
    const bType = ALLOWED_TYPES.has(body.businessType) ? body.businessType : 'creator';
    const rawCode = normalizePartnerCode(body.preferredCode || name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10));

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !rawCode) {
      return jsonResponse({ error: 'Please provide your name, valid email, and preferred referral code (3+ letters/numbers).' }, 400);
    }
    if (pin && !/^[a-zA-Z0-9]{4,8}$/.test(pin)) {
      return jsonResponse({ error: 'Dashboard PIN must be 4 to 8 letters or numbers.' }, 400);
    }

    const existing = await env.DB.prepare('SELECT code FROM partners WHERE code = ?1').bind(rawCode).first();
    const finalCode = existing ? `${rawCode.slice(0, 16)}${String(Math.floor(10 + Math.random() * 89))}` : rawCode;
    const now = new Date().toISOString();
    const pinHash = pin ? await sha256Hex(`wishsite-partner-v1:${finalCode}:${pin.toLowerCase()}`) : '';

    try {
      await env.DB.prepare(
        `INSERT INTO partners (code, name, business_type, email, phone, commission_pct, active, access_pin_hash, upi_id, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 20, 0, ?6, ?7, ?8)`
      )
        .bind(finalCode, name, bType, email, phone, pinHash, upiId, now)
        .run();
    } catch (_) {
      await env.DB.prepare(
        `INSERT INTO partners (code, name, business_type, email, phone, commission_pct, active, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 20, 0, ?6)`
      )
        .bind(finalCode, name, bType, email, phone, now)
        .run();
    }

    const alertTask = sendResendAlert(
      env,
      'ruprajtech@gmail.com',
      `[WishSite Partner] New application: ${name} (${finalCode})`,
      `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(bType)}) applied with code <code>${escapeHtml(finalCode)}</code>.</p><p>Email: ${escapeHtml(email)} · Phone: ${escapeHtml(phone)} · UPI: ${escapeHtml(upiId || '—')}</p>`
    );
    if (typeof context.waitUntil === 'function') context.waitUntil(alertTask);

    return jsonResponse({
      success: true,
      code: finalCode,
      hasPin: Boolean(pinHash),
      message: 'Application received! Save your code & PIN — we will review and activate your partner account within 24 hours.',
    }, 201);
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes('no such table')) {
      return jsonResponse({ error: 'Partner applications are opening shortly. Please email ruprajtech@gmail.com.' }, 503);
    }
    console.error('Partner apply error:', err);
    return jsonResponse({ error: 'Could not submit application right now.' }, 500);
  }
}
