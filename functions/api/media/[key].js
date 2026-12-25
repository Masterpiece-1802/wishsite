/**
 * WishSite v10 — functions/api/media/[key].js
 * GET /api/media/:key — Serves audio files from R2 with HTTP Range (206) support for iOS Safari.
 */

const VALID_AUDIO_KEY = /^aud_[a-zA-Z0-9-]+\.(webm|mp4|m4a|mp3|ogg|wav)$/;
const EXT_MIME = {
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  mp4: 'audio/mp4',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
};

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const key = String(params.key || '').trim();
  if (!key || !VALID_AUDIO_KEY.test(key)) {
    return new Response('Not Found', { status: 404 });
  }

  try {
    const ext = key.split('.').pop().toLowerCase();
    const fallbackMime = EXT_MIME[ext] || 'audio/webm';
    const rangeHeader = request.headers.get('range');

    if (rangeHeader) {
      const m = /^bytes=(\d+)-(\d*)$/i.exec(rangeHeader.trim());
      if (m) {
        const start = Number.parseInt(m[1], 10);
        const endReq = m[2] ? Number.parseInt(m[2], 10) : undefined;
        const headObj = await env.wishsite_photos.head(key);
        if (!headObj) return new Response('Audio Not Found', { status: 404 });
        const total = Number(headObj.size) || 0;
        const end = endReq !== undefined ? Math.min(endReq, total - 1) : total - 1;
        if (start >= total || start > end || start < 0) {
          return new Response(null, {
            status: 416,
            headers: { 'Content-Range': `bytes */${total}` },
          });
        }
        const length = end - start + 1;
        const ranged = await env.wishsite_photos.get(key, {
          range: { offset: start, length },
        });
        if (!ranged) return new Response('Audio Not Found', { status: 404 });
        const headers = new Headers();
        ranged.writeHttpMetadata(headers);
        headers.set('Content-Type', fallbackMime);
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        headers.set('Accept-Ranges', 'bytes');
        headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
        headers.set('Content-Length', String(length));
        headers.set('X-Content-Type-Options', 'nosniff');
        return new Response(ranged.body, { status: 206, headers });
      }
    }

    const object = await env.wishsite_photos.get(key);
    if (!object) return new Response('Audio Not Found', { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('Content-Type', fallbackMime);
    if (typeof object.size === 'number') headers.set('Content-Length', String(object.size));
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('Accept-Ranges', 'bytes');
    headers.set('X-Content-Type-Options', 'nosniff');

    return new Response(object.body, { status: 200, headers });
  } catch (err) {
    console.error('Media fetch error:', err);
    return new Response('Error fetching audio', { status: 500 });
  }
}

export async function onRequestHead(context) {
  const { env, params } = context;
  const key = String(params.key || '').trim();
  if (!key || !VALID_AUDIO_KEY.test(key)) return new Response(null, { status: 404 });
  const headObj = await env.wishsite_photos.head(key);
  if (!headObj) return new Response(null, { status: 404 });
  const ext = key.split('.').pop().toLowerCase();
  const headers = new Headers();
  headers.set('Content-Type', EXT_MIME[ext] || 'audio/webm');
  headers.set('Content-Length', String(Number(headObj.size) || 0));
  headers.set('Accept-Ranges', 'bytes');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(null, { status: 200, headers });
}
