/**
 * Step 21 Fix — functions/api/drafts/[draftId].js
 * GET /api/drafts/:draftId
 * Fetches draft data for the Preview page.
 */

export async function onRequestGet(context) {
  const { env, params } = context;
  const { draftId } = params;

  try {
    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1').bind(draftId).first();

    if (!draft) {
      return new Response(JSON.stringify({ error: 'Draft not found' }), { 
        status: 404, headers: { 'Content-Type': 'application/json' }
      });
    }

    let payloadData = {};
    try { payloadData = JSON.parse(draft.payload); } catch (e) {}

    return new Response(JSON.stringify({
      draft: {
        id: draft.id,
        occasion: draft.occasion,
        template: draft.template,
        ...payloadData
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Database error' }), { 
      status: 500, headers: { 'Content-Type': 'application/json' }
    });
  }
}