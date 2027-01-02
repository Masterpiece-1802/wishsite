/**
 * WishSite v20.7 — public/assets/js/core/turnstile.js
 * Lazy optional Cloudflare Turnstile widget helper (no-op unless TURNSTILE_SITE_KEY is configured).
 * Uses interaction-only appearance with waitForToken() + reset() for zero-friction UX.
 */

let cfgPromise = null;
let scriptPromise = null;

export async function getPublicConfig() {
  if (!cfgPromise) {
    cfgPromise = fetch('/api/public-config')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return cfgPromise;
}

function loadTurnstileScript() {
  if (window.turnstile && typeof window.turnstile.render === 'function') return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export async function mountTurnstile(containerEl, onToken) {
  const noop = { getToken: () => '', waitForToken: async () => '', reset: () => {} };
  if (!containerEl) return noop;
  const cfg = await getPublicConfig();
  if (!cfg || !cfg.turnstileEnabled || !cfg.turnstileSiteKey) return noop;

  const loaded = await loadTurnstileScript();
  if (!loaded || !window.turnstile || typeof window.turnstile.render !== 'function') return noop;

  let token = '';
  let widgetId = null;
  let waiters = [];
  const notify = (val) => {
    token = val;
    if (onToken) onToken(val);
    if (val && waiters.length) {
      const pending = waiters;
      waiters = [];
      pending.forEach((fn) => fn(val));
    }
  };

  try {
    widgetId = window.turnstile.render(containerEl, {
      sitekey: cfg.turnstileSiteKey,
      appearance: 'interaction-only',
      theme: 'auto',
      callback: (t) => notify(t || ''),
      'expired-callback': () => notify(''),
      'error-callback': () => notify(''),
    });
  } catch (_) {
    return noop;
  }

  return {
    getToken: () => token,
    waitForToken: (timeoutMs = 7000) => {
      if (token) return Promise.resolve(token);
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          waiters = waiters.filter((fn) => fn !== done);
          resolve(token);
        }, timeoutMs);
        const done = (val) => {
          clearTimeout(timer);
          resolve(val);
        };
        waiters.push(done);
      });
    },
    reset: () => {
      token = '';
      if (widgetId !== null && window.turnstile && typeof window.turnstile.reset === 'function') {
        try { window.turnstile.reset(widgetId); } catch (_) {}
      }
    },
  };
}
