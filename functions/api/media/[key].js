/**
 * Step 24 — functions/api/media/[key].js
 * GET /api/media/:key — Serves voice note audio files from R2 with proper headers.
 */

const VALID_AUDIO_KEY = /^aud_[a-zA-Z0-9-]+\.(webm|mp4|m4a|mp3|ogg|wav)$/;

export async function onRequestGet(context) {
  const { env, params } = context;
  const key = String(params.key || '').trim();
  if (!key || !VALID_AUDIO_KEY.test(key)) {
    return new Response('Not Found', { status: 404 });
  }

  try {
    const object = await env.wishsite_photos.get(key);
    if (!object) return new Response('Audio Not Found', { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.get('content-type')) {
      headers.set('Content-Type', key.endsWith('.mp3') ? 'audio/mpeg' : key.endsWith('.m4a') ? 'audio/mp4' : 'audio/webm');
    }
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('Accept-Ranges', 'bytes');
    headers.set('X-Content-Type-Options', 'nosniff');

    return new Response(object.body, { headers });
  } catch (err) {
    console.error('Media fetch error:', err);
    return new Response('Error fetching audio', { status: 500 });
  }
}
