/**
 * Step 19 — functions/api/drafts.js
 * POST /api/drafts
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { draftId, occasion, template, data } = body;

    if (!occasion || !template || !data) {
      return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const now = new Date().toISOString();
    const payloadString = JSON.stringify(data);

    if (draftId) {
      // Update existing draft
      await env.DB.prepare(
        'UPDATE drafts SET occasion = ?1, template = ?2, payload = ?3, updated_at = ?4 WHERE id = ?5'
      ).bind(occasion, template, payloadString, now, draftId).run();
      
      return jsonResponse({ success: true, draftId });
    } else {
      // Create new draft
      const newId = (typeof crypto.randomUUID === 'function') 
        ? crypto.randomUUID() 
        : Date.now().toString(36) + Math.random().toString(36).substring(2);
        
      await env.DB.prepare(
        'INSERT INTO drafts (id, occasion, template, payload, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)'
      ).bind(newId, occasion, template, payloadString, now).run();

      return jsonResponse({ success: true, draftId: newId });
    }
  } catch (err) {
    console.error('Draft save error:', err);
    // 👇 WE ADDED DETAILS HERE TO SEE THE REAL ERROR
    return jsonResponse({ error: 'Database error', details: err.message }, 500);
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}