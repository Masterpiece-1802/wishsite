/**
 * WishSite v14 — public/assets/js/core/analytics.js
 * Zero-cookie privacy-first aggregate analytics + session-deduplicated real visitor counter.
 * Only marks session as counted after a confirmed write (avoids lost counts during cold starts/migrations).
 */

export function trackEvent(event, label = 'default', extra = {}) {
  try {
    // Push clean GA4 / GTM dataLayer event (public pages & funnel)
    if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event, event_label: label, ...extra });
    }
    const payload = JSON.stringify({ event, label });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics/event', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/analytics/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
    }
  } catch (_) {}
}

export async function recordVisitOncePerSession() {
  const key = 'wishsite-visit-counted-v14';
  try {
    if (sessionStorage.getItem(key) === '1') {
      const r = await fetch('/api/analytics/visitors');
      if (r.ok) return await r.json();
      return null;
    }
    const r = await fetch('/api/analytics/visit', { method: 'POST' });
    if (!r.ok) return null;
    const data = await r.json();
    if (data && data.ok && !data.pendingMigration && !data.skipped) {
      sessionStorage.setItem(key, '1');
    }
    return data;
  } catch (_) {}
  return null;
}
