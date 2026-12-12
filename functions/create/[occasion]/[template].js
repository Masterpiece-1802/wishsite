// functions/create/[occasion]/[template].js
// ✅ Router for the Builder SPA (/create/birthday/blow-candle)

export async function onRequest(context) {
  const { request, env, params } = context;
  const templateUrl = new URL('/create/[occasion]/[template]/index.html', request.url);

  const response = await env.ASSETS.fetch(templateUrl);

  if (!response.ok) {
    return new Response('Builder template not found', { status: 404 });
  }

  const newResponse = new Response(response.body, response);
  // Prevent caching for the builder so users always get the latest version
  newResponse.headers.set('Cache-Control', 'no-store, max-age=0');
  return newResponse;
}