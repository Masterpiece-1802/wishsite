/**
 * WishSite v20 — functions/api/cleanup.js
 * POST /api/cleanup — Admin-key guarded daily maintenance endpoint (rate-limited):
 * 1) Prunes abandoned unpaid drafts (>30d) AND deletes their orphan R2 photos/audio.
 * 2) Prunes expired rate_limits rows.
 * 3) Sends once-only 24h opt-in abandoned-draft recovery emails (deduped via site_counters).
 * 4) Sends once-only 7-day expiry reminder emails for non-forever paid sites (RoyalInvite pattern).
 * NEVER deletes or modifies paid live sites.
 */
import {
  jsonResponse,
  getPublicBaseUrl,
  parseSitePayload,
  extractMediaKeys,
  sendResendAlert,
  escapeHtml,
  timingSafeEqualHex,
  checkRateLimit,
} from '../../lib/server.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'cleanup_api', 12, 300, env))) {
    return jsonResponse({ error: 'Too many cleanup attempts.' }, 429);
  }
  const key = env && env.ADMIN_API_KEY ? String(env.ADMIN_API_KEY).trim() : '';
  if (!key) return jsonResponse({ error: 'ADMIN_API_KEY not configured' }, 503);

  const auth = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!timingSafeEqualHex(auth, key)) return jsonResponse({ error: 'Unauthorized' }, 401);

  try {
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);
    const cutoffIso = new Date(nowMs - 30 * 86400000).toISOString();
    const draftMinIso = new Date(nowMs - 14 * 86400000).toISOString();
    const draftMaxIso = new Date(nowMs - 24 * 3600000).toISOString();
    const weekAheadMs = nowMs + 7 * 86400000;
    const baseUrl = getPublicBaseUrl(request, env);

    // 1. Collect orphan R2 media keys from expired unpaid drafts (>30 days) BEFORE deleting rows
    let r2OrphansDeleted = 0;
    let draftsPruned = 0;
    const staleRows = await env.DB.prepare(
      `SELECT id, payload FROM drafts
       WHERE updated_at < ?1
         AND id NOT IN (SELECT draft_id FROM payments WHERE status = 'paid')
       LIMIT 100`
    )
      .bind(cutoffIso)
      .all();
    const staleList = staleRows && Array.isArray(staleRows.results) ? staleRows.results : [];

    // Protect any media key still referenced by a published site
    const liveMedia = new Set();
    if (staleList.length > 0 && env.wishsite_photos) {
      const sitesRes = await env.DB.prepare('SELECT payload FROM sites LIMIT 500').all();
      for (const s of (sitesRes && sitesRes.results) || []) {
        for (const k of extractMediaKeys(parseSitePayload(s.payload))) liveMedia.add(k);
      }
    }

    for (const d of staleList) {
      const keys = extractMediaKeys(parseSitePayload(d.payload)).filter((k) => !liveMedia.has(k));
      if (env.wishsite_photos && keys.length) {
        const res = await Promise.allSettled(keys.map((k) => env.wishsite_photos.delete(k)));
        r2OrphansDeleted += res.filter((x) => x.status === 'fulfilled').length;
      }
      await env.DB.prepare('DELETE FROM drafts WHERE id = ?1').bind(d.id).run();
      draftsPruned += 1;
    }

    // 2. Prune expired rate_limits buckets
    let rlDeleted = 0;
    try {
      const rlDel = await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?1')
        .bind(nowSec)
        .run();
      rlDeleted = Number((rlDel && rlDel.meta && rlDel.meta.changes) || 0);
    } catch (_) {}

    // 3. Opt-in 24h abandoned-draft recovery email (once per draft, requires notifyEmail)
    let draftRemindersSent = 0;
    if (env && env.RESEND_API_KEY) {
      try {
        const recRows = await env.DB.prepare(
          `SELECT id, occasion, payload, updated_at FROM drafts
           WHERE updated_at <= ?1 AND updated_at >= ?2
             AND id NOT IN (SELECT draft_id FROM payments WHERE status = 'paid')
           ORDER BY updated_at DESC LIMIT 60`
        )
          .bind(draftMaxIso, draftMinIso)
          .all();
        for (const d of (recRows && recRows.results) || []) {
          const payload = parseSitePayload(d.payload);
          const notifyEmail = payload.custom && payload.custom.notifyEmail;
          if (!notifyEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notifyEmail)) continue;

          const dedupeKey = `draft_reminded:${d.id}`;
          const seen = await env.DB.prepare('SELECT key FROM site_counters WHERE key = ?1').bind(dedupeKey).first();
          if (seen) continue;

          const recipient = payload.recipientName || 'your loved one';
          const previewUrl = `${baseUrl}/preview/${encodeURIComponent(d.id)}`;
          const sent = await sendResendAlert(
            env,
            notifyEmail,
            `Your WishSite surprise for ${recipient} is waiting ✨`,
            `<p>Namaste,</p><p>You started crafting an interactive WishSite for <strong>${escapeHtml(recipient)}</strong> — your preview is still saved and ready whenever you want to publish it:</p><p><a href="${escapeHtml(previewUrl)}">${escapeHtml(previewUrl)}</a></p><p>Tip: use code <strong>LOVE27</strong> at checkout for <strong>10% OFF</strong> your story!</p><p style="color:#666;font-size:13px">— WishSite by Rupraj (ruprajtech@gmail.com)</p>`
          );
          if (sent) {
            await env.DB.prepare('INSERT OR IGNORE INTO site_counters (key, value, updated_at) VALUES (?1, 1, ?2)')
              .bind(dedupeKey, nowSec)
              .run();
            draftRemindersSent += 1;
          }
          if (draftRemindersSent >= 15) break;
        }
      } catch (drErr) {
        console.warn('Draft reminder scan warning:', drErr);
      }
    }

    // 4. Once-only 7-day expiry reminder emails for non-forever paid sites (RoyalInvite pattern)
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
      draftsPruned,
      r2OrphansDeleted,
      rateLimitsPruned: rlDeleted,
      draftRemindersSent,
      expiryRemindersSent,
      note: 'Paid live sites are never deleted. Unpaid drafts >30d & their orphan R2 media are pruned; opt-in 24h draft & 7d expiry reminders sent once.',
    });
  } catch (err) {
    console.error('Cleanup error:', err);
    return jsonResponse({ error: 'Cleanup failed' }, 500);
  }
}
