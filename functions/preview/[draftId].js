/**
 * Step 21 Fix — functions/preview/[draftId].js
 * Serves the actual cake theme for previewing before payment.
 */

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  
  // Serve the same index.html used by the live theme
  const assetUrl = new URL('/e/index.html', url.origin);
  const assetResponse = await env.ASSETS.fetch(assetUrl.toString());
  
  if (!assetResponse.ok) {
    return new Response('Theme missing (public/e/index.html)', { status: 500 });
  }

  const headers = new Headers(assetResponse.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(assetResponse.body, { status: 200, headers });
}