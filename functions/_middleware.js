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
      'Interactive multi-chapter celebration website builder (40 live chapters across 32 stories, 20 occasions, 16 original royalty-free tracks, EN + HI + regional languages, Designer QR, 10s Reel video & offline ZIP keepsake) by Rupraj.',
    url: origin,
    contact: {
      email: 'ruprajtech@gmail.com',
      url: `${origin}/contact`,
    },
    entries: [
      {
        identifier: 'urn:air:wishsite.in:docs:llms-txt',
        displayName: 'WishSite LLMs Summary',
        description: 'Plain-text product overview, pricing (₹49–₹199), occasions, and links for AI assistants.',
        type: 'text/markdown',
        url: `${origin}/llms.txt`,
        representativeQueries: [
          'What is WishSite and how much does it cost?',
          'Overview of interactive wish websites in India',
          'WishSite features, chapters, and pricing summary',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:index:sitemap',
        displayName: 'WishSite XML Sitemap',
        description: 'Complete list of indexable WishSite pages, occasion choosers, demos, and guides.',
        type: 'application/xml',
        url: `${origin}/sitemap.xml`,
        representativeQueries: [
          'List all pages on wishsite.in',
          'Find WishSite occasion and guide URLs',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:pages:create',
        displayName: 'Create a WishSite (20 Occasions)',
        description: 'Interactive builder entry for birthday, anniversary, proposal, wedding, Rakhi, Diwali & festival wish sites.',
        type: 'text/html',
        url: `${origin}/create/`,
        representativeQueries: [
          'Create a personalized birthday wish website in India',
          'Make an interactive proposal or anniversary website',
          'Build a Diwali, Rakhi, or Shaadi digital wish link',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:pages:pricing',
        displayName: 'One-Time Pricing (₹49–₹199)',
        description: 'Transparent INR one-time pricing tiers (4 to 10 chapters) plus optional ₹199 Keep Forever archive.',
        type: 'text/html',
        url: `${origin}/pricing`,
        representativeQueries: [
          'How much does a WishSite website cost in INR?',
          'WishSite chapter tiers and Keep Forever pricing',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:pages:tools',
        displayName: 'Free Celebration Tools',
        description: 'Free wish generator, Hinglish/Hindi love notes, QR card tools, and celebration helpers.',
        type: 'text/html',
        url: `${origin}/tools`,
        representativeQueries: [
          'Free birthday or anniversary wish message generator',
          'Generate Hinglish or Hindi wishes online',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:pages:guides',
        displayName: 'Wishes & Celebration Guides',
        description: 'Curated celebration guides and digital gifting ideas for India.',
        type: 'text/html',
        url: `${origin}/guides`,
        representativeQueries: [
          'Creative digital gift ideas in India',
          'How to surprise a partner, friend, or parent online',
        ],
      },
      {
        identifier: 'urn:air:wishsite.in:pages:partners',
        displayName: 'Partner & Affiliate Program',
        description: 'Commission-based referral program for bakeries, florists, gift shops, and creators.',
        type: 'text/html',
        url: `${origin}/partners`,
        representativeQueries: [
          'Join WishSite partner or affiliate program',
          'Gift shop referral commission program in India',
        ],
      },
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
