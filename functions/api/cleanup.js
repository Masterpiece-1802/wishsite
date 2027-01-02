/**
 * WishSite v19.5 — functions/api/cleanup.js
 * POST /api/cleanup — Admin-key guarded daily maintenance endpoint (triggered by GitHub Actions cron):
 * 1) Prunes abandoned unpaid drafts (>30 days) & expired rate_limits rows.
 * 2) Sends once-only 7-day expiry reminder emails (RoyalInvite pattern, deduped via site_counters).
 * NEVER deletes or modifies paid live sites.
 */
import {
  jsonResponse,
  getPublicBaseUrl,
  parseSitePayload,
  sendResendAlert,
  escapeHtml,
  timingSafeEqualHex,
} from '../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const key = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!key) return jsonResponse({ error: 'ADMIN_API_KEY not configured' }, 503);

  const auth = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!timingSafeEqualHex(auth, key)) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);
    const cutoffIso = new Date(nowMs - 30 * 86400000).toISOString();
    const weekAheadMs = nowMs + 7 * 86400000;
    const baseUrl = getPublicBaseUrl(request, env);

    // 1. Prune abandoned unpaid drafts (>30 days)
    const draftDel = await env.DB.prepare(
      `DELETE FROM drafts
       WHERE updated_at < ?1
         AND id NOT IN (SELECT draft_id FROM payments WHERE status = 'paid')`
    )
      .bind(cutoffIso)
      .run();

    // 2. Prune expired rate_limits buckets
    let rlDeleted = 0;
    try {
      const rlDel = await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?1')
        .bind(nowSec)
        .run();
      rlDeleted = Number((rlDel && rlDel.meta && rlDel.meta.changes) || 0);
    } catch (_) {}

    // 3. Send once-only 7-day expiry reminder emails for non-forever paid sites (RoyalInvite pattern)
    let expiryRemindersSent = 0;
    if (env && env.RESEND_API_KEY) {
      try {
        const rows = await env.DB.prepare(
          'SELECT id, slug, manage_token, payload FROM sites ORDER BY created_at DESC LIMIT 200'
        ).all();
        const list = rows && Array.isArray(rows.results) ? rows.results : [];

        for (const site of list) {
          const payload = parseSitePayload(site.payload);
          if (payload.isForever || !payload.expiresAt) continue;
          const notifyEmail = payload.custom && payload.custom.notifyEmail;
          if (!notifyEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notifyEmail)) continue;

          const expMs = Date.parse(payload.expiresAt);
          if (!Number.isFinite(expMs) || expMs <= nowMs || expMs > weekAheadMs) continue;

          const dedupeKey = `expiry_reminded:${site.id}:${payload.expiresAt.slice(0, 10)}`;
          const already = await env.DB.prepare('SELECT key FROM site_counters WHERE key = ?1')
            .bind(dedupeKey)
            .first();
          if (already) continue;

          const expDate = new Intl.DateTimeFormat('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Kolkata',
          }).format(new Date(expMs));
          const recipient = payload.recipientName || 'your loved one';
          const liveUrl = `${baseUrl}/e/${site.slug}`;
          const manageUrl = site.manage_token ? `${baseUrl}/manage/${site.manage_token}` : `${baseUrl}/my-wishes`;

          const html = `
            <p>Namaste,</p>
            <p>Your WishSite for <strong>${escapeHtml(recipient)}</strong> (<a href="${escapeHtml(liveUrl)}">${escapeHtml(liveUrl)}</a>) is scheduled to expire on <strong>${escapeHtml(expDate)}</strong>.</p>
            <p>Want to save your photos, messages, or keep the link live permanently? Open your Manage page to download your offline keepsake ZIP or tap <strong>Keep Forever — ₹199</strong> (one-time upgrade):</p>
            <p><a href="${escapeHtml(manageUrl)}">${escapeHtml(manageUrl)}</a></p>
            <p style="color:#666;font-size:13px">Questions? Reply anytime to <a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a>.<br/>— WishSite by Rupraj (rupraj.co.in)</p>
          `;

          const sent = await sendResendAlert(
            env,
            notifyEmail,
            `[WishSite] Your wish for ${recipient} expires on ${expDate}`,
            html
          );
          if (sent) {
            await env.DB.prepare(
              'INSERT OR IGNORE INTO site_counters (key, value, updated_at) VALUES (?1, 1, ?2)'
            )
              .bind(dedupeKey, nowSec)
              .run();
            expiryRemindersSent += 1;
          }
          if (expiryRemindersSent >= 25) break;
        }
      } catch (remErr) {
        console.warn('Expiry reminder scan warning:', remErr);
      }
    }

    return jsonResponse({
      ok: true,
      draftsPruned: Number((draftDel && draftDel.meta && draftDel.meta.changes) || 0),
      rateLimitsPruned: rlDeleted,
      expiryRemindersSent,
      note: 'Paid live sites are never deleted. Once-only 7-day expiry reminders sent for non-forever wishes with notifyEmail.',
    });
  } catch (err) {
    console.error('Cleanup error:', err);
    return jsonResponse({ error: 'Cleanup failed' }, 500);
  }
}
