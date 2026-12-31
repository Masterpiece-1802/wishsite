/**
 * WishSite v15 — functions/api/partners/logout.js
 * POST /api/partners/logout — Clears partner session cookie.
 */
import { jsonResponse } from '../../../lib/server.js';

export async function onRequestPost(context) {
  const isHttps = new URL(context.request.url).protocol === 'https:';
  const cookie = `ws_partner_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttps ? '; Secure' : ''}`;
  return jsonResponse({ success: true }, 200, { 'Set-Cookie': cookie });
}
