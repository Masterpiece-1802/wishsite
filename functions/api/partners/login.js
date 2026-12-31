/**
 * WishSite v15 — functions/api/partners/login.js
 * POST /api/partners/login — Secure Partner Portal sign-in (Code + Email + PIN)
 * issuing an HMAC-signed HttpOnly session cookie (7-day expiry).
 */
import {
  jsonResponse,
  normalizePartnerCode,
  checkRateLimit,
  sha256Hex,
  hmacSha256Hex,
  timingSafeEqualHex,
} from '../../../lib/server.js';

function getSessionSecret(env) {
  return String((env && (env.PARTNER_SESSION_SECRET || env.RAZORPAY_KEY_SECRET || env.ADMIN_API_KEY)) || '').trim();
}

export async function signPartnerSession(env, code) {
  const secret = getSessionSecret(env);
  if (!secret) return '';
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400;
  const body = btoa(JSON.stringify({ c: code, e: exp })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = await hmacSha256Hex(secret, `ws-pt-v1:${body}`);
  return `${body}.${sig}`;
}

export async function verifyPartnerSession(request, env) {
  const secret = getSessionSecret(env);
  if (!secret) return '';
  const cookieHeader = request.headers.get('cookie') || '';
  const m = cookieHeader.match(/(?:^|;\s*)ws_partner_session=([^;]+)/);
  const raw = m ? decodeURIComponent(m[1]) : '';
  if (!raw || !raw.includes('.')) return '';
  const [body, sig] = raw.split('.');
  const expected = await hmacSha256Hex(secret, `ws-pt-v1:${body}`);
  if (!timingSafeEqualHex(expected, sig)) return '';
  try {
    const padded = body.replace(/-/g, '+').replace(/_/g, '/');
    const obj = JSON.parse(atob(padded));
    if (!obj || !obj.c || !obj.e || Number(obj.e) < Math.floor(Date.now() / 1000)) return '';
    return normalizePartnerCode(obj.c);
  } catch (_) {
    return '';
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'partner_login', 10, 300, env))) {
    return jsonResponse({ error: 'Too many sign-in attempts. Please wait 5 minutes.' }, 429);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const code = normalizePartnerCode(body.code);
    const email = String(body.email || '').trim().toLowerCase();
    const pin = String(body.pin || '').trim().toLowerCase();

    if (!code || !email || !pin) {
      return jsonResponse({ error: 'Please enter your Partner Code, Email, and PIN.' }, 400);
    }

    const row = await env.DB.prepare(
      'SELECT code, name, email, active, access_pin_hash FROM partners WHERE code = ?1'
    )
      .bind(code)
      .first();

    if (!row || String(row.email || '').toLowerCase() !== email) {
      return jsonResponse({ error: 'Invalid partner code, email, or PIN.' }, 401);
    }
    if (!row.access_pin_hash) {
      return jsonResponse({ error: 'No PIN is set for this partner yet. Email ruprajtech@gmail.com to activate your PIN.' }, 403);
    }

    const expectedHash = await sha256Hex(`wishsite-partner-v1:${code}:${pin}`);
    if (!timingSafeEqualHex(expectedHash, String(row.access_pin_hash))) {
      return jsonResponse({ error: 'Invalid partner code, email, or PIN.' }, 401);
    }

    const token = await signPartnerSession(env, code);
    if (!token) {
      return jsonResponse({ error: 'Partner login is temporarily unavailable.' }, 503);
    }

    const isHttps = new URL(request.url).protocol === 'https:';
    const cookie = `ws_partner_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}${isHttps ? '; Secure' : ''}`;

    return jsonResponse(
      { success: true, code: row.code, name: row.name, active: Number(row.active) === 1 },
      200,
      { 'Set-Cookie': cookie }
    );
  } catch (err) {
    console.error('Partner login error:', err);
    return jsonResponse({ error: 'Could not sign in right now.' }, 500);
  }
}
