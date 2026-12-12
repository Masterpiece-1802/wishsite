/**
 * Step 19 — functions/api/images/[key].js
 * GET /api/images/:key
 * Serves an image from the R2 bucket.
 */

export async function onRequestGet(context) {
  const { env, params } = context;
  
  // The key might be passed as an array if it contains slashes (e.g., uploads/abc.jpg)
  const key = Array.isArray(params.key) ? params.key.join('/') : params.key;

  if (!key) {
    return new Response('Not Found', { status: 404 });
  }

  try {
    const object = await env.wishsite_photos.get(key);

    if (!object) {
      return new Response('Image Not Found', { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');

    return new Response(object.body, { headers });
  } catch (err) {
    return new Response('Error fetching image', { status: 500 });
  }
}