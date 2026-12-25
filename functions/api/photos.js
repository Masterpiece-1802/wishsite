/**
 * Step 23 — functions/api/photos.js
 * POST /api/photos — Validates image upload and stores flat img_<uuid>.<ext> key in R2.
 */

import { jsonResponse, checkRateLimit } from '../../lib/server.js';

const MAX_BYTES = 5 * 1024 * 1024;
const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await checkRateLimit(request, 'photos', 25, 60))) {
    return jsonResponse({ error: 'Too many uploads. Please wait a minute.' }, 429);
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return jsonResponse({ error: 'No image file provided' }, 400);
    }

    if (file.size <= 0) {
      return jsonResponse({ error: 'Image file is empty' }, 400);
    }

    if (file.size > MAX_BYTES) {
      return jsonResponse({ error: 'Image must be smaller than 5 MB' }, 413);
    }

    const mime = String(file.type || '').toLowerCase();
    let ext = MIME_TO_EXT[mime];
    let contentType = mime;

    if (!ext) {
      const name = String(file.name || '').toLowerCase();
      if (name.endsWith('.png')) {
        ext = 'png';
        contentType = 'image/png';
      } else if (name.endsWith('.webp')) {
        ext = 'webp';
        contentType = 'image/webp';
      } else if (name.endsWith('.jpg') || name.endsWith('.jpeg')) {
        ext = 'jpg';
        contentType = 'image/jpeg';
      } else {
        return jsonResponse({ error: 'Only JPG, PNG, and WebP photos are allowed.' }, 415);
      }
    }

    // Flat R2 key so /api/images/[key] catches it cleanly
    const key = `img_${crypto.randomUUID()}.${ext}`;

    await env.wishsite_photos.put(key, file.stream(), {
      httpMetadata: {
        contentType: contentType || 'image/jpeg',
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });

    return jsonResponse({
      success: true,
      url: `/api/images/${key}`,
      key,
      contentType: contentType || 'image/jpeg',
    });
  } catch (err) {
    console.error('Upload error:', err);
    return jsonResponse({ error: 'Upload failed. Please retry.' }, 500);
  }
}
