/**
 * WishSite v13 — public/assets/js/core/analytics.js
 * Zero-cookie privacy-first D1 analytics + session-deduplicated real visitor counter.
 */

export function trackEvent(event, label = 'default') {
  try {
    const payload = JSON.stringify({ event, label });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics/event', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/analytics/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
    }
  } catch (_) {}
}

export async function recordVisitOncePerSession() {
  const key = 'wishsite-visit-counted';
  try {
    if (sessionStorage.getItem(key) === '1') {
      const r = await fetch('/api/analytics/visitors');
      if (r.ok) return await r.json();
      return null;
    }
    sessionStorage.setItem(key, '1');
    const r = await fetch('/api/analytics/visit', { method: 'POST' });
    if (r.ok) return await r.json();
  } catch (_) {}
  return null;
}
