/**
 * WishSite v16 — functions/api/partners/forgot-pin.js
 * POST /api/partners/forgot-pin — Issues a short-lived hashed 6-digit PIN reset code
 * (15-min TTL) and emails it via Resend when configured (zero account enumeration).
 */
import {
  jsonResponse,
  normalizePartnerCode,
  checkRateLimit,
  sha256Hex,
  sendResendAlert,
  escapeHtml,
} from '../../../lib/server.js';

function randomSixDigitCode() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'partner_forgot', 5, 900, env))) {
    return jsonResponse({ error: 'Too many reset requests. Please wait 15 minutes.' }, 429);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const code = normalizePartnerCode(body.code);
    const email = String(body.email || '').trim().toLowerCase();

    if (!code || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'Please enter your Partner Code and registered Email.' }, 400);
    }

    let emailSent = false;
    const row = await env.DB.prepare('SELECT code, name, email FROM partners WHERE code = ?1')
      .bind(code)
      .first();

    if (row && String(row.email || '').toLowerCase() === email) {
      const resetCode = randomSixDigitCode();
      const hash = await sha256Hex(`wishsite-pt-reset-v1:${code}:${resetCode}`);
      const expiresAt = Math.floor(Date.now() / 1000) + 900; // 15 min

      await env.DB.prepare(
        'UPDATE partners SET reset_token_hash = ?1, reset_expires_at = ?2 WHERE code = ?3'
      )
        .bind(hash, expiresAt, code)
        .run();

      const origin = new URL(request.url).origin;
      const resetUrl = `${origin}/partner-dashboard?code=${encodeURIComponent(code)}&reset=${encodeURIComponent(resetCode)}`;

      const html = `
        <p>Hi <strong>${escapeHtml(row.name || code)}</strong>,</p>
        <p>Use this 6-digit code to reset your WishSite Partner Dashboard PIN (valid for 15 minutes):</p>
        <p style="font-size:28px;font-weight:800;letter-spacing:6px;color:#1b0e24">${escapeHtml(resetCode)}</p>
        <p><a href="${escapeHtml(resetUrl)}">Click here to reset your PIN directly →</a></p>
        <p><small>If you didn't request this, ignore this email — your current PIN stays unchanged.</small></p>
        <p><small>— WishSite by Rupraj (ruprajtech@gmail.com)</small></p>
      `;
      emailSent = await sendResendAlert(env, email, `Reset your WishSite Partner PIN (${code})`, html);
    }

    return jsonResponse({
      success: true,
      emailSent,
      message:
        'If your Partner Code and email match, a 6-digit reset code (valid 15 minutes) has been sent. Don’t see an email within 2 minutes? Email ruprajtech@gmail.com with your Partner Code.',
    });
  } catch (err) {
    console.error('Partner forgot-pin error:', err);
    return jsonResponse({ error: 'Could not start PIN reset right now.' }, 500);
  }
}
