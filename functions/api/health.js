/**
 * WishSite v20 — functions/api/health.js
 * GET /api/health — Lightweight uptime & binding health check (never exposes secret values).
 */
import { jsonResponse, isRazorpayConfigured } from '../../lib/server.js';

export async function onRequestGet(context) {
  const { env } = context;
  let dbOk = false;
  let r2Ok = false;
  let sitesCount = null;
  try {
    const row = await env.DB.prepare('SELECT COUNT(*) AS c FROM sites').first();
    dbOk = true;
    sitesCount = Number((row && row.c) || 0);
  } catch (_) {}
  r2Ok = Boolean(env && env.wishsite_photos && typeof env.wishsite_photos.get === 'function');

  const ok = dbOk && r2Ok;
  return jsonResponse(
    {
      ok,
      service: 'wishsite',
      dbOk,
      r2Ok,
      sitesCount,
      razorpayConfigured: isRazorpayConfigured(env),
      resendConfigured: Boolean(env && env.RESEND_API_KEY),
      adminConfigured: Boolean(env && env.ADMIN_API_KEY),
      turnstileConfigured: Boolean(env && env.TURNSTILE_SECRET_KEY),
      timestamp: new Date().toISOString(),
    },
    ok ? 200 : 503
  );
}
