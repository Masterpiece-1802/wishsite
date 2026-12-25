/**
 * Step 23 — functions/create/[occasion]/[template].js
 * Serves the clean Builder shell (/shells/builder.html) for /create/:occasion/:template.
 */

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const shellUrl = new URL('/shells/builder.html', request.url);
  const res = await env.ASSETS.fetch(shellUrl.toString());
  if (!res.ok) {
    return new Response('Builder shell missing', { status: 500 });
  }

  const headers = new Headers(res.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'no-store, max-age=0');

  return new Response(method === 'HEAD' ? null : res.body, {
    status: 200,
    headers,
  });
}
