// functions/create/[occasion].js
// ✅ Bulletproof routing for /create/:occasion

export async function onRequest(context) {
  const { request, env, params } = context;
  const occasion = params.occasion; // e.g., "birthday", "anniversary"

  // Define the path to your HTML template.
  // We'll use a single template file that the browser will hydrate.
  const templateUrl = new URL('/create/[occasion]/index.html', request.url);

  // Fetch the static HTML file from Cloudflare's asset storage.
  const response = await env.ASSETS.fetch(templateUrl);

  // If the template file is missing, return a 404.
  if (!response.ok) {
    return new Response('Template not found', { status: 404 });
  }

  // Clone the response so we can add a custom header.
  const newResponse = new Response(response.body, response);

  // (Optional) Pass the occasion name to the client via a header or query param.
  // Your template.js already reads it from the pathname, so this is just for safety.
  newResponse.headers.set('X-Occasion-Id', occasion);

  return newResponse;
}