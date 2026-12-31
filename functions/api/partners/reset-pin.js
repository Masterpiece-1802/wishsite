/**
 * WishSite v16 — functions/api/partners/reset-pin.js
 * POST /api/partners/reset-pin — Verifies 15-min hashed 6-digit reset code (constant-time),
 * saves the new PIN hash, clears the reset token, and signs the partner in immediately.
 */
import {
  jsonResponse,
  normalizePartnerCode,
  checkRateLimit,
  sha256Hex,
  timingSafeEqualHex,
} from '../../../lib/server.js';
import { signPartnerSession } from './login.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'partner_reset', 8, 900, env))) {
    return jsonResponse({ error: 'Too many attempts. Please wait 15 minutes.' }, 429);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const code = normalizePartnerCode(body.code);
    const email = String(body.email || '').trim().toLowerCase();
    const resetCode = String(body.resetCode || '').trim();
    const newPin = String(body.newPin || '').trim().toLowerCase();

    if (!code || !email || !/^\d{6}$/.test(resetCode)) {
      return jsonResponse({ error: 'Please enter your Partner Code, Email, and 6-digit reset code.' }, 400);
    }
    if (!/^[a-z0-9]{4,8}$/.test(newPin)) {
      return jsonResponse({ error: 'New PIN must be 4 to 8 letters or numbers.' }, 400);
    }

    const row = await env.DB.prepare(
      'SELECT code, name, email, active, reset_token_hash, reset_expires_at FROM partners WHERE code = ?1'
    )
      .bind(code)
      .first();

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      !row ||
      String(row.email || '').toLowerCase() !== email ||
      !row.reset_token_hash ||
      Number(row.reset_expires_at || 0) < nowSec
    ) {
      return jsonResponse({ error: 'Reset code is invalid or expired. Please request a new code.' }, 400);
    }

    const expectedReset = await sha256Hex(`wishsite-pt-reset-v1:${code}:${resetCode}`);
    if (!timingSafeEqualHex(expectedReset, String(row.reset_token_hash))) {
      return jsonResponse({ error: 'Reset code is invalid or expired. Please request a new code.' }, 400);
    }

    const newPinHash = await sha256Hex(`wishsite-partner-v1:${code}:${newPin}`);
    await env.DB.prepare(
      "UPDATE partners SET access_pin_hash = ?1, reset_token_hash = '', reset_expires_at = 0 WHERE code = ?2"
    )
      .bind(newPinHash, code)
      .run();

    const token = await signPartnerSession(env, code);
    const headers = {};
    if (token) {
      const isHttps = new URL(request.url).protocol === 'https:';
      headers['Set-Cookie'] = `ws_partner_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}${isHttps ? '; Secure' : ''}`;
    }

    return jsonResponse(
      { success: true, code: row.code, signedIn: Boolean(token), message: 'PIN updated successfully!' },
      200,
      headers
    );
  } catch (err) {
    console.error('Partner reset-pin error:', err);
    return jsonResponse({ error: 'Could not reset PIN right now.' }, 500);
  }
}
