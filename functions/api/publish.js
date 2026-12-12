/**
 * Step 19 — functions/api/publish.js
 * POST /api/publish
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { draftId } = await request.json();

    if (!draftId) {
      return jsonResponse({ error: 'Missing draftId' }, 400);
    }

    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1').bind(draftId).first();
    if (!draft) {
      return jsonResponse({ error: 'Draft not found' }, 404);
    }

    // Generate slug (first 6 chars of UUID)
    const rawUuid = (typeof crypto.randomUUID === 'function') 
      ? crypto.randomUUID() 
      : Date.now().toString(36) + Math.random().toString(36).substring(2);
    const slug = rawUuid.split('-')[0].substring(0, 6);
    
    const now = new Date().toISOString();
    const siteId = rawUuid;

    await env.DB.prepare(
      'INSERT INTO sites (id, slug, occasion, template, payload, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(siteId, slug, draft.occasion, draft.template, draft.payload, now).run();

    return jsonResponse({ success: true, slug, url: `/e/${slug}` });
  } catch (err) {
    console.error('Publish error:', err);
    return jsonResponse({ error: 'Failed to publish', details: err.message }, 500);
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}