/**
 * Step 21 — functions/api/pay/order.js
 * POST /api/pay/order
 * Creates a Razorpay order.
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { draftId } = await request.json();
    if (!draftId) return jsonResponse({ error: 'Missing draftId' }, 400);

    // Replace these with your actual Razorpay keys in Cloudflare Dashboard later
    const RAZORPAY_KEY_ID = env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY';
    const RAZORPAY_KEY_SECRET = env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET';
    
    const authString = btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`);

    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authString}`
      },
      body: JSON.stringify({
        amount: 4900, // ₹49 in paise
        currency: 'INR',
        receipt: draftId
      })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error?.description || 'Razorpay error');

    return jsonResponse({
      success: true,
      orderId: data.id,
      amount: data.amount,
      keyId: RAZORPAY_KEY_ID
    });
  } catch (err) {
    console.error('Order error:', err);
    return jsonResponse({ error: err.message }, 500);
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}