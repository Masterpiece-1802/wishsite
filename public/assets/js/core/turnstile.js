/**
 * WishSite v20 — public/assets/js/core/turnstile.js
 * Lazy optional Cloudflare Turnstile widget helper (no-op unless TURNSTILE_SITE_KEY is configured).
 */

let cfgPromise = null;
let scriptLoaded = false;

export async function getPublicConfig() {
  if (!cfgPromise) {
    cfgPromise = fetch('/api/public-config')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return cfgPromise;
}

function loadTurnstileScript() {
  if (scriptLoaded || window.turnstile) return Promise.resolve();
  scriptLoaded = true;
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
}

export async function mountTurnstile(containerEl, onToken) {
  if (!containerEl) return { getToken: () => '' };
  const cfg = await getPublicConfig();
  if (!cfg || !cfg.turnstileEnabled || !cfg.turnstileSiteKey) {
    return { getToken: () => '' };
  }
  await loadTurnstileScript();
  let token = '';
  if (window.turnstile && typeof window.turnstile.render === 'function') {
    window.turnstile.render(containerEl, {
      sitekey: cfg.turnstileSiteKey,
      callback: (t) => { token = t; if (onToken) onToken(t); },
      'expired-callback': () => { token = ''; if (onToken) onToken(''); },
      theme: 'auto',
    });
  }
  return { getToken: () => token };
}
