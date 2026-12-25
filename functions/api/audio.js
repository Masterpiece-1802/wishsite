/**
 * WishSite v10 — functions/api/audio.js
 * POST /api/audio — Strictly validates audio MIME/extensions and stores aud_<uuid>.<ext> in R2.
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
  'audio/x-wav': 'wav',
};
const EXT_TO_CANONICAL_MIME = {
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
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
      return jsonResponse({ error: 'Audio file is empty' }, 400);
    }
    if (file.size > MAX_BYTES) {
      return jsonResponse({ error: 'Audio file must be under 5 MB' }, 413);
    }

    const mime = String(file.type || '').split(';')[0].trim().toLowerCase();
    const fname = String(file.name || '').toLowerCase();
    let ext = MIME_TO_EXT[mime] || '';
    if (!ext) {
      if (fname.endsWith('.mp3')) ext = 'mp3';
      else if (fname.endsWith('.m4a')) ext = 'm4a';
      else if (fname.endsWith('.ogg')) ext = 'ogg';
      else if (fname.endsWith('.wav')) ext = 'wav';
      else if (fname.endsWith('.webm')) ext = 'webm';
    }
    if (!ext || !EXT_TO_CANONICAL_MIME[ext]) {
      return jsonResponse({ error: 'Only MP3, M4A, WAV, OGG, or WebM audio files are allowed.' }, 415);
    }

    // Reject obviously spoofed non-audio uploads when MIME is explicitly declared as non-audio
    if (mime && mime !== 'application/octet-stream' && !MIME_TO_EXT[mime]) {
      return jsonResponse({ error: 'Unsupported audio MIME type.' }, 415);
    }

    const key = `aud_${crypto.randomUUID()}.${ext}`;
    const canonicalMime = EXT_TO_CANONICAL_MIME[ext];

    await env.wishsite_photos.put(key, file.stream(), {
      httpMetadata: {
        contentType: canonicalMime,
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
    return jsonResponse({ error: 'Could not upload audio file' }, 500);
  }
}
