/**
 * Step 23 — functions/manage/[token].js
 * Serves the owner Manage Dashboard shell (/shells/manage.html) for /manage/:token.
 */

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const shellUrl = new URL('/shells/manage.html', request.url);
  const res = await env.ASSETS.fetch(shellUrl.toString());
  if (!res.ok) {
    return new Response('Manage shell missing', { status: 500 });
  }

  return new Response(method === 'HEAD' ? null : res.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
