/**
 * Step 23 — functions/thanks.js
 * Serves /thanks.html at /thanks while preserving ?slug=...&token=... query params.
 */

export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);
  const assetUrl = new URL('/thanks.html', url.origin);
  assetUrl.search = url.search;
  const res = await env.ASSETS.fetch(assetUrl.toString());
  const headers = new Headers(res.headers);
  headers.set('Cache-Control', 'no-store, max-age=0');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(res.body, { status: res.status, headers });
}

export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
