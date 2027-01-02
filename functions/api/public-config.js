/**
 * WishSite v20 — functions/api/public-config.js
 * GET /api/public-config — Returns safe public client feature flags (e.g. Turnstile site key).
 */
import { jsonResponse } from '../../lib/server.js';

export async function onRequestGet(context) {
  const { env } = context;
  const turnstileSiteKey = env && env.TURNSTILE_SITE_KEY ? String(env.TURNSTILE_SITE_KEY).trim() : '';
  return jsonResponse(
    {
      turnstileSiteKey,
      turnstileEnabled: Boolean(turnstileSiteKey && env && env.TURNSTILE_SECRET_KEY),
    },
    200,
    { 'Cache-Control': 'public, max-age=300' }
  );
}
