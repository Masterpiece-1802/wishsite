/**
 * Step 23 — functions/create/[occasion].js
 * Serves the template chooser shell (/shells/chooser.html) for /create/:occasion.
 * Fixes the previous [occasions].js plural typo and literal bracket asset URL.
 */

import { getOccasionById } from '../../public/assets/js/lib/registry.js';
import { escapeHtml, getPublicBaseUrl } from '../../lib/server.js';

export async function onRequest(context) {
  const { request, env, params } = context;
  const occasionId = String(params.occasion || '').trim().toLowerCase();
  const occasion = getOccasionById(occasionId);

  const shellUrl = new URL('/shells/chooser.html', request.url);
  const res = await env.ASSETS.fetch(shellUrl.toString());
  if (!res.ok) {
    return new Response('Template chooser shell missing', { status: 500 });
  }

  let html = await res.text();
  const baseUrl = getPublicBaseUrl(request, env);

  if (occasion) {
    const title = `${occasion.label.en} Wish Templates — WishSite`;
    const desc = `Pick an interactive ${occasion.label.en} template on WishSite. Free preview, English & Hindi, permanent shareable link from ₹49.`;
    const canonical = `${baseUrl}/create/${occasion.id}`;

    const OCC_COVERS = {
      birthday: '/assets/images/templates/blow-candle.webp',
      valentines: '/assets/images/templates/valentines-week.webp',
      anniversary: '/assets/images/templates/museum-of-us.webp',
      proposal: '/assets/images/templates/runaway-proposal.webp',
      festivals: '/assets/images/templates/makar-sankranti.webp',
      sorry: '/assets/images/templates/rain-apology.webp',
      friendship: '/assets/images/templates/friendship-contract.webp',
      wedding: '/assets/images/templates/shaadi-invite.webp?v=20.6',
      'miss-you': '/assets/images/templates/celestial-moon.webp',
      'mothers-day': '/assets/images/templates/parents-tribune.webp',
      'fathers-day': '/assets/images/templates/parents-tribune.webp',
      siblings: '/assets/images/templates/rakhi-bond.webp?v=20.6',
      graduation: '/assets/images/templates/our-wrapped.webp',
      farewell: '/assets/images/templates/memory-lane.webp',
      'thank-you': '/assets/images/templates/digital-bouquet.webp',
      'get-well': '/assets/images/templates/open-when.webp?v=20.6',
      milestones: '/assets/images/templates/jar-of-firsts.webp',
      'teachers-day': '/assets/images/templates/letter.webp',
      'just-because': '/assets/images/templates/coupon-deck.webp?v=20.6',
      'new-year': '/assets/images/templates/countdown-reveal.webp',
    };
    const ogImg = `${baseUrl}${OCC_COVERS[occasion.id] || '/og-default.jpg'}`;
    const breadcrumb = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Create', item: `${baseUrl}/create/` },
        { '@type': 'ListItem', position: 3, name: occasion.label.en, item: canonical },
      ],
    });

    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(desc)}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${escapeHtml(canonical)}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(title)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(desc)}" />`
      )
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${escapeHtml(ogImg)}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${escapeHtml(canonical)}" />`
      )
      .replace(
        /<script\s+type="application\/ld\+json"\s+id="breadcrumb-jsonld">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json" id="breadcrumb-jsonld">${breadcrumb}</script>`
      );
  }

  return new Response(request.method.toUpperCase() === 'HEAD' ? null : html, {
    status: occasion ? 200 : 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'X-Occasion-Id': occasionId,
    },
  });
}
