/**
 * Step 19 — functions/api/photos.js
 * POST /api/photos
 * Accepts multipart/form-data, uploads to R2 bucket "wishsite_photos".
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return jsonResponse({ error: 'No file provided' }, 400);
    }

    // Generate a unique filename
    const ext = file.name.split('.').pop() || 'jpg';
    const key = `uploads/${crypto.randomUUID()}.${ext}`;

    // Upload to R2 (Binding is env.wishsite_photos)
    await env.wishsite_photos.put(key, file.stream(), {
      httpMetadata: { contentType: file.type || 'image/jpeg' },
    });

    // Return the URL where we can fetch it (we build a route for this in File 2)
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