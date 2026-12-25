/**
 * Step 23 — functions/preview/[draftId].js
 * Serves the live template shell (/e/index.html) in Preview Mode with Razorpay checkout.js loaded.
 */

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const url = new URL(request.url);
  const assetUrl = new URL('/e/index.html', url.origin);
  const assetResponse = await env.ASSETS.fetch(assetUrl.toString());

  if (!assetResponse.ok) {
    return new Response('Theme shell missing (public/e/index.html)', { status: 500 });
  }

  let html = await assetResponse.text();
  // Inject Razorpay Checkout script ONLY in preview mode (keeps live /e/:slug fast)
  const rzpTag = '<script src="https://checkout.razorpay.com/v1/checkout.js" defer></script>';
  html = html.replace('</head>', `  ${rzpTag}\n  </head>`);
  html = html.replace(
    /<!--\s*WS_DYNAMIC_META_START\s*-->[\s\S]*?<!--\s*WS_DYNAMIC_META_END\s*-->/i,
    '<title>Preview your wish ✨ | WishSite</title>\n    <meta name="robots" content="noindex, nofollow" />'
  );

  return new Response(method === 'HEAD' ? null : html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
