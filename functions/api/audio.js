/**
 * WishSite v7 — functions/api/audio.js
 * POST /api/audio — Uploads short voice notes OR custom MP3/M4A songs (<= 5 MB) to R2 as flat aud_<uuid>.<ext>.
 */

import { jsonResponse, checkRateLimit } from '../../lib/server.js';

const MAX_BYTES = 5 * 1024 * 1024;
const MIME_TO_EXT = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
};

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'audio', 12, 60))) {
    return jsonResponse({ error: 'Too many audio uploads. Please wait a minute.' }, 429);
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return jsonResponse({ error: 'No audio file provided' }, 400);
    }
    if (file.size <= 0) {
      return jsonResponse({ error: 'Voice note is empty' }, 400);
    }
    if (file.size > MAX_BYTES) {
      return jsonResponse({ error: 'Audio file must be under 5 MB' }, 413);
    }

    const mime = String(file.type || '').split(';')[0].trim().toLowerCase();
    const fname = String(file.name || '').toLowerCase();
    const ext = MIME_TO_EXT[mime] || (fname.endsWith('.mp3') ? 'mp3' : fname.endsWith('.m4a') ? 'm4a' : fname.endsWith('.wav') ? 'wav' : 'webm');
    const key = `aud_${crypto.randomUUID()}.${ext}`;

    await env.wishsite_photos.put(key, file.stream(), {
      httpMetadata: {
        contentType: mime || 'audio/webm',
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });

    return jsonResponse({
      success: true,
      url: `/api/media/${key}`,
      key,
    });
  } catch (err) {
    console.error('Audio upload error:', err);
    return jsonResponse({ error: 'Could not upload voice note' }, 500);
  }
}
