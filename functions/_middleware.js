/**
 * WishSite v13 — functions/_middleware.js
 * Edge middleware: 301 redirects www.wishsite.in -> wishsite.in and serves
 * /.well-known/ard.json + /.well-known/ai-catalog.json cleanly for AI discovery.
 */

function buildArdManifest(origin) {
  return {
    specVersion: '1.0',
    name: 'WishSite',
    description:
      'Interactive multi-chapter celebration website builder (37 live chapters across 32 stories, 20 occasions, 16 original royalty-free tracks, EN + HI + regional languages, Designer QR, 10s Reel video & offline ZIP keepsake) by Rupraj.',
    url: origin,
    contact: {
      email: 'ruprajtech@gmail.com',
      url: `${origin}/contact`,
    },
    entries: [
      { id: 'llms-txt', name: 'LLMs Summary', type: 'text/markdown', url: `${origin}/llms.txt` },
      { id: 'sitemap', name: 'XML Sitemap', type: 'application/xml', url: `${origin}/sitemap.xml` },
      { id: 'create', name: 'Create a WishSite (20 Occasions)', type: 'text/html', url: `${origin}/create/` },
      { id: 'pricing', name: 'One-Time Pricing (₹49–₹199)', type: 'text/html', url: `${origin}/pricing` },
      { id: 'tools', name: 'Free Celebration Tools', type: 'text/html', url: `${origin}/tools` },
      { id: 'guides', name: 'Wishes & Celebration Guides', type: 'text/html', url: `${origin}/guides` },
      { id: 'partners', name: 'Partner & Affiliate Program', type: 'text/html', url: `${origin}/partners` },
    ],
    policies: {
      privacy: `${origin}/privacy`,
      terms: `${origin}/terms`,
      refund: `${origin}/refund`,
      delivery: `${origin}/shipping`,
    },
  };
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  // Canonical www -> apex redirect (GET/HEAD)
  if (url.hostname === 'www.wishsite.in' && (method === 'GET' || method === 'HEAD')) {
    url.hostname = 'wishsite.in';
    return Response.redirect(url.toString(), 301);
  }

  // Agentic Resource Discovery (ARD) manifests
  if (
    (url.pathname === '/.well-known/ard.json' || url.pathname === '/.well-known/ai-catalog.json') &&
    (method === 'GET' || method === 'HEAD')
  ) {
    const body = JSON.stringify(buildArdManifest('https://wishsite.in'), null, 2);
    return new Response(method === 'HEAD' ? null : body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': String(new TextEncoder().encode(body).byteLength),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  return context.next();
}
