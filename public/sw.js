/* WishSite v20.6.0 — Offline-Ready Read-Only PWA Service Worker */
const STATIC_CACHE = 'ws-static-v20.6.0';
const PAGE_CACHE = 'ws-pages-v20.6.0';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(['/manifest.webmanifest', '/favicon.svg', '/assets/images/wishsite-mark.svg']).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // NEVER cache private, billing, admin, webhook, draft, or mutable API routes
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/preview/') ||
    url.pathname.startsWith('/manage/') ||
    url.pathname.startsWith('/thanks')
  ) {
    return;
  }

  // Fonts, images, audio & static bundles: cache-first
  if (
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/assets/images/') ||
    url.pathname.startsWith('/assets/audio/') ||
    url.pathname.startsWith('/assets/css/') ||
    url.pathname.startsWith('/assets/js/') ||
    url.pathname.startsWith('/assets/themes/')
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.ok && res.status === 200) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // Live wish pages & public marketing/guides/tools pages: network-first with offline fallback
  if (
    url.pathname === '/' ||
    url.pathname.startsWith('/e/') ||
    url.pathname.startsWith('/tools') ||
    url.pathname.startsWith('/guides') ||
    url.pathname.startsWith('/create')
  ) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(req, copy).catch(() => {}));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) =>
            hit || new Response('Offline — please reconnect to view this WishSite.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          )
        )
    );
  }
});
