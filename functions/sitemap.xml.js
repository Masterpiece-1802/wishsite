/**
 * Step 23 — functions/sitemap.xml.js
 * Dynamic XML sitemap covering all public WishSite pages, occasions, and template demos.
 */

import { OCCASIONS, TEMPLATES } from '../public/assets/js/lib/registry.js';
import { escapeXml } from '../lib/server.js';

export async function onRequestGet() {
  const base = 'https://wishsite.in';
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    { loc: `${base}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${base}/create`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${base}/pricing`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${base}/faq`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${base}/about`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${base}/contact`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${base}/privacy`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/terms`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/refund`, priority: '0.4', changefreq: 'yearly' },
    { loc: `${base}/shipping`, priority: '0.4', changefreq: 'yearly' },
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

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
