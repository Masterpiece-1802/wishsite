/**
 * Step 21 Update — functions/api/images/[key].js
 * Serves the image from R2.
 */

export async function onRequestGet(context) {
  const { env, params } = context;
  const key = params.key;

  if (!key) return new Response('Not Found', { status: 404 });

  try {
    const object = await env.wishsite_photos.get(key);

    if (!object) return new Response('Image Not Found', { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');

    return new Response(object.body, { headers });
  } catch (err) {
    return new Response('Error fetching image', { status: 500 });
  }
}