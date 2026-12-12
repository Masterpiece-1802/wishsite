/**
 * Step 18 — functions/e/[slug].js
 * Intercepts /e/:slug and serves the static theme shell.
 */

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  try {
    const url = new URL(request.url);
    const assetUrl = new URL('/e/index.html', url.origin);

    // Directly fetch the static asset
    const assetResponse = await env.ASSETS.fetch(assetUrl.toString());

    if (!assetResponse.ok) {
      return new Response(
        'Theme shell missing. Please verify that the file exists at: public/e/index.html',
        { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    }

    const headers = new Headers(assetResponse.headers);
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    
    return new Response(method === 'HEAD' ? null : assetResponse.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    const msg = err && err.message ? err.message : 'unknown error';
    return new Response('Theme router error: ' + msg, {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}