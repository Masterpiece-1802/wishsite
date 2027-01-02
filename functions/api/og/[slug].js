/**
 * WishSite v20.5 — functions/api/og/[slug].js
 * Dynamic branded 1200x630 SVG social card poster for any live wish or demo slug.
 * Note: Raster JPG/WebP stays on og:image for WhatsApp compatibility; this powers crisp
 * share posters & social previews inside /manage and /thanks.
 */

import { getTemplateById } from '../../../public/assets/js/lib/registry.js';
import { escapeXml, parseSitePayload } from '../../../lib/server.js';

export async function onRequestGet(context) {
  const { env, params } = context;
  const slug = decodeURIComponent(String(params.slug || '')).trim().slice(0, 80);

  let recipient = 'Someone Special';
  let sender = '';
  let headline = 'An Interactive Multi-Chapter Celebration';
  let emoji = '✨';
  let chapters = 4;

  try {
    if (slug.startsWith('demo-')) {
      const tpl = getTemplateById(slug.slice(5)) || getTemplateById('blow-candle');
      recipient = tpl ? tpl.name.en : 'Live Demo';
      headline = tpl ? tpl.description.en.slice(0, 82) : headline;
      emoji = (tpl && tpl.emoji) || '✨';
    } else if (env && env.DB) {
      const row = await env.DB.prepare('SELECT template, payload FROM sites WHERE slug = ?1').bind(slug).first();
      if (row) {
        const p = parseSitePayload(row.payload);
        const tpl = getTemplateById(row.template);
        const locked = Boolean(p.passcodeHash);
        recipient = p.recipientName || recipient;
        sender = p.senderName || '';
        headline = locked ? 'Private Passcode-Protected Wish' : (p.title || `${recipient} — Open your surprise`).slice(0, 68);
        emoji = (tpl && tpl.emoji) || '✨';
        chapters = (p.custom && Array.isArray(p.custom.storyChapters) && p.custom.storyChapters.length) || 4;
      }
    }
  } catch (_) {}

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0614"/>
      <stop offset="50%" stop-color="#290d3a"/>
      <stop offset="100%" stop-color="#5e133b"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#f2c166" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#f2c166" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffe7a8"/>
      <stop offset="100%" stop-color="#f2c166"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="34" y="34" width="1132" height="562" rx="28" fill="none" stroke="url(#gold)" stroke-opacity="0.55" stroke-width="2.5"/>
  <rect x="48" y="48" width="1104" height="534" rx="20" fill="none" stroke="#ffe7a8" stroke-opacity="0.2" stroke-width="1"/>
  <text x="600" y="138" text-anchor="middle" font-size="78">${escapeXml(emoji)}</text>
  <text x="600" y="192" text-anchor="middle" fill="#ffe39f" font-family="system-ui,-apple-system,sans-serif" font-size="22" font-weight="800" letter-spacing="6">WISHSITE  ·  ${chapters}-CHAPTER STORY</text>
  <text x="600" y="310" text-anchor="middle" fill="#fff9f0" font-family="Georgia,serif" font-size="76" font-weight="700">${escapeXml(recipient.slice(0, 26))}</text>
  <rect x="500" y="344" width="200" height="3" rx="2" fill="url(#gold)"/>
  <text x="600" y="405" text-anchor="middle" fill="#f7e8d8" fill-opacity="0.92" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="500">${escapeXml(headline)}</text>
  ${sender ? `<text x="600" y="468" text-anchor="middle" fill="#fbcfe8" font-family="Georgia,serif" font-style="italic" font-size="32">— from ${escapeXml(sender.slice(0, 28))}</text>` : ''}
  <text x="600" y="546" text-anchor="middle" fill="#ffe39f" fill-opacity="0.82" font-family="system-ui,-apple-system,sans-serif" font-size="22" font-weight="700" letter-spacing="2">wishsite.in  •  Crafted by Rupraj</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
