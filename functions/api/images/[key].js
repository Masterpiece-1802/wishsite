/**
 * Step 23 — functions/api/images/[key].js
 * GET /api/images/:key — Serves validated flat image keys from R2 with immutable caching.
 */

const VALID_KEY = /^img_[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/;

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const key = String(params.key || '').trim();

  if (!key || !VALID_KEY.test(key)) {
    return new Response('Not Found', { status: 404 });
  }

  try {
    const object = await env.wishsite_photos.get(key);
    if (!object) return new Response('Image Not Found', { status: 404 });

    const ifNoneMatch = request.headers.get('if-none-match');
    if (ifNoneMatch && object.httpEtag && ifNoneMatch === object.httpEtag) {
      return new Response(null, { status: 304 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.get('content-type')) {
      headers.set('Content-Type', key.endsWith('.webp') ? 'image/webp' : key.endsWith('.png') ? 'image/png' : 'image/jpeg');
    }
    if (object.httpEtag) headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');

    return new Response(object.body, { headers });
  } catch (err) {
    console.error('Image fetch error:', err);
    return new Response('Error fetching image', { status: 500 });
  }
}
