/**
 * Step 23 — functions/sitemap.xml.js
 * Dynamic XML sitemap covering all public WishSite pages, occasions, and template demos.
 */

import { OCCASIONS, TEMPLATES } from '../public/assets/js/lib/registry.js';
import { escapeXml } from '../lib/server.js';

export async function onRequest(context) {
  const method = context.request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const base = 'https://wishsite.in';
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    { loc: `${base}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${base}/create/`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${base}/tools`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${base}/guides`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${base}/partners`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/pricing`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/faq`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/about`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${base}/contact`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${base}/privacy`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/terms`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/refund`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/shipping`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/whats-new`, priority: '0.65', changefreq: 'weekly' },
    { loc: `${base}/compare/wishsite-vs-paper-cards`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/compare/wishsite-vs-video-greetings`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/compare/multi-chapter-vs-single-page-gifts`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/wishes/birthday-website-for-best-friend`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/birthday-website-for-boyfriend`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/birthday-website-for-girlfriend`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/valentines-week-2027-surprise-website`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${base}/wishes/sorry-website-for-girlfriend`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/long-distance-anniversary-website`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/rakhi-surprise-website-for-brother`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/mothers-day-tribute-website`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/makar-sankranti-2027-wishes`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${base}/wishes/anniversary-website-for-husband`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/wishes/wedding-invite-website-india`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/proposal-website-runaway-no`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/holi-2027-digital-wish-website`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/diwali-interactive-wish-website`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/fathers-day-website-india`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/farewell-memory-website-for-friend`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/sister-birthday-website-india`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/brother-birthday-website-india`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/hinglish-sorry-website`, priority: '0.82', changefreq: 'monthly' },
    { loc: `${base}/wishes/anniversary-website-for-wife`, priority: '0.82', changefreq: 'monthly' },
  ];

  for (const occ of OCCASIONS) {
    urls.push({
      loc: `${base}/create/${occ.id}`,
      priority: '0.85',
      changefreq: 'weekly',
    });
  }

  for (const tpl of TEMPLATES) {
    if (tpl.status === 'live') {
      urls.push({
        loc: `${base}/e/demo-${tpl.id}`,
        priority: '0.7',
        changefreq: 'monthly',
      });
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  const byteLen = new TextEncoder().encode(body).byteLength;
  return new Response(method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Content-Length': String(byteLen),
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
