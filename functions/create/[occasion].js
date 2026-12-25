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
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${escapeHtml(canonical)}" />`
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
