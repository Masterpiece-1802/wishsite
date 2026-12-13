/**
 * Step 21 Update — functions/api/photos.js
 * Uploads to R2 without a subfolder so routing works.
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return jsonResponse({ error: 'No file provided' }, 400);
    }

    // Ensure we have a proper extension (default to .jpg)
    let ext = 'jpg';
    if (file.name && file.name.includes('.')) {
      ext = file.name.split('.').pop();
    }

    // Unique filename directly in the root of the bucket
    const key = `img_${crypto.randomUUID()}.${ext}`;

    await env.wishsite_photos.put(key, file.stream(), {
      httpMetadata: { contentType: file.type || 'image/jpeg' },
    });

    const url = `/api/images/${key}`;

    return jsonResponse({ success: true, url, key });
  } catch (err) {
    console.error('Upload error:', err);
    return jsonResponse({ error: 'Upload failed' }, 500);
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}