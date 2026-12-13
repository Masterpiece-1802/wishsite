/**
 * Step 21 — functions/api/pay/verify.js
 * POST /api/pay/verify
 * Verifies Razorpay signature and publishes the site.
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, draftId } = await request.json();
    
    const secret = env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET';
    
    // 1. Verify Signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
    const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0')).join('');

    if (expectedSignature !== razorpay_signature) {
      return jsonResponse({ error: 'Invalid payment signature' }, 400);
    }

    // 2. Fetch Draft & Publish
    const draft = await env.DB.prepare('SELECT * FROM drafts WHERE id = ?1').bind(draftId).first();
    if (!draft) return jsonResponse({ error: 'Draft not found' }, 404);

    const slug = crypto.randomUUID().split('-')[0];
    const now = new Date().toISOString();
    const siteId = crypto.randomUUID();

    await env.DB.prepare(
      'INSERT INTO sites (id, slug, occasion, template, payload, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(siteId, slug, draft.occasion, draft.template, draft.payload, now).run();

    // Optionally mark draft as paid/deleted here

    return jsonResponse({ success: true, slug, url: `/e/${slug}` });
  } catch (err) {
    console.error('Verify error:', err);
    return jsonResponse({ error: 'Verification failed' }, 500);
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}