/**
 * Step 23 — functions/e/[slug].js
 * Serves /e/:slug with real HTTP 404 for unknown slugs and server-side OG meta injection
 * so WhatsApp / Instagram / Facebook previews show the recipient's name & cover photo.
 */

import { getTemplateById } from '../../public/assets/js/lib/registry.js';
import { buildThemedFaviconDataUri, getThemeColors } from '../../public/assets/js/lib/theme-brand.js';
import { escapeHtml, getPublicBaseUrl, parseSitePayload } from '../../lib/server.js';

function injectMeta(html, meta) {
  const faviconTag = meta.faviconUri
    ? `<link rel="icon" type="image/svg+xml" href="${escapeHtml(meta.faviconUri)}" />\n    <link rel="apple-touch-icon" href="${escapeHtml(meta.faviconUri)}" />`
    : '';
  const jsonLdTag = meta.jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots || 'noindex, nofollow')}" />`,
    `<meta name="theme-color" content="${escapeHtml(meta.themeColor || '#160d2b')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="WishSite" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:locale:alternate" content="hi_IN" />`,
    `<meta property="og:title" content="${escapeHtml(meta.ogTitle || meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogTitle || meta.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.ogTitle || meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
    jsonLdTag,
    faviconTag,
  ].filter(Boolean).join('\n    ');

  let out = html;
  if (meta.faviconUri) {
    // Remove static favicon links so browser picks the themed SVG crest immediately
    out = out.replace(/<link\s+rel="(?:icon|apple-touch-icon)"[^>]*>\s*/gi, '');
  }
  return out.replace(/<!--\s*WS_DYNAMIC_META_START\s*-->[\s\S]*?<!--\s*WS_DYNAMIC_META_END\s*-->/i, tags);
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const method = request.method.toUpperCase();

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  try {
    const slug = decodeURIComponent(String(params.slug || '')).trim();
    const url = new URL(request.url);
    const baseUrl = getPublicBaseUrl(request, env);
    const isEmbed = slug === 'embed' || url.searchParams.get('embed') === '1';
    const isDemo =
      !isEmbed && (
        slug === 'demo' ||
        slug.startsWith('demo-') ||
        url.searchParams.get('demo') === '1'
      );

    let meta = {
      title: isEmbed ? 'WishSite Live Preview' : 'A wish for you ✨ | WishSite',
      ogTitle: 'Someone made you a wish! ✨',
      description: 'Open this interactive celebration site made just for you.',
      url: `${baseUrl}/e/${encodeURIComponent(slug)}`,
      image: `${baseUrl}/og-default.jpg`,
      themeColor: '#160d2b',
      robots: isDemo ? 'index, follow' : 'noindex, nofollow',
    };

    if (isEmbed) {
      meta.themeColor = '#0a0612';
    } else if (isDemo) {
      const tplId = slug.startsWith('demo-') ? slug.slice(5) : 'blow-candle';
      const tpl = getTemplateById(tplId);
      if (!tpl) {
        const notFoundUrl = new URL('/404.html', url.origin);
        const nfRes = await env.ASSETS.fetch(notFoundUrl.toString());
        return new Response(method === 'HEAD' ? null : nfRes.body, {
          status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }
      const colors = getThemeColors(tpl.id, 'default');
      const demoFile = tpl.id === 'karwa-chauth-moon' ? 'karwa-chauth' : tpl.id;
      meta.title = `${tpl.name.en} — Story Demo | WishSite`;
      meta.ogTitle = `${tpl.emoji} ${tpl.name.en} — Interactive Story Demo`;
      meta.description = tpl.description.en;
      meta.image = `${baseUrl}/assets/images/templates/${demoFile}.webp?v=20.6`;
      meta.themeColor = colors.bg;
      meta.faviconUri = buildThemedFaviconDataUri(tpl.emoji, tpl.id, 'default');
      meta.jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CreativeWork',
            name: `${tpl.name.en} — Interactive Demo`,
            description: tpl.description.en,
            url: meta.url,
            image: meta.image,
            inLanguage: ['en-IN', 'hi-IN'],
            provider: { '@type': 'Organization', name: 'WishSite', url: baseUrl },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Create', item: `${baseUrl}/create/` },
              { '@type': 'ListItem', position: 3, name: tpl.name.en, item: meta.url },
            ],
          },
        ],
      };
    } else {
      const site = await env.DB.prepare(
        'SELECT slug, occasion, template, payload FROM sites WHERE slug = ?1'
      )
        .bind(slug)
        .first();

      if (!site) {
        const notFoundUrl = new URL('/404.html', url.origin);
        const nfRes = await env.ASSETS.fetch(notFoundUrl.toString());
        return new Response(method === 'HEAD' ? null : nfRes.body, {
          status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }

      const payload = parseSitePayload(site.payload);
      const tpl = getTemplateById(site.template);
      const recipient = payload.recipientName || 'you';
      const isLocked = Boolean(payload.passcodeHash);
      const headline = isLocked
        ? `🔒 Private Wish for ${recipient}`
        : (payload.title || `A special wish for ${recipient} ✨`);
      const snippet = isLocked
        ? 'This interactive wish is passcode-protected. Tap to unlock your private surprise.'
        : (payload.message || `Open this interactive wish made for ${recipient}.`)
            .replace(/\s+/g, ' ')
            .slice(0, 155);

      const firstPhoto =
        !isLocked && Array.isArray(payload.photos) && payload.photos[0] && payload.photos[0].url
          ? payload.photos[0].url
          : '';
      const absolutePhoto = firstPhoto
        ? firstPhoto.startsWith('http')
          ? firstPhoto
          : `${baseUrl}${firstPhoto.startsWith('/') ? '' : '/'}${firstPhoto}`
        : `${baseUrl}/og-default.jpg`;

      const colors = getThemeColors(site.template, payload.palette || 'default');
      meta = {
        title: `${headline} | WishSite`,
        ogTitle: headline,
        description: snippet,
        url: `${baseUrl}/e/${encodeURIComponent(site.slug)}`,
        image: absolutePhoto,
        themeColor: tpl && tpl.theme === 'light' ? '#fffaf7' : colors.bg,
        faviconUri: buildThemedFaviconDataUri((tpl && tpl.emoji) || '✨', site.template, payload.palette || 'default'),
        robots: 'noindex, nofollow',
      };
    }

    const assetUrl = new URL('/e/index.html', url.origin);
    const assetResponse = await env.ASSETS.fetch(assetUrl.toString());
    if (!assetResponse.ok) {
      return new Response('Theme shell missing (public/e/index.html)', { status: 500 });
    }

    const html = injectMeta(await assetResponse.text(), meta);
    return new Response(method === 'HEAD' ? null : html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': isDemo ? 'public, max-age=300' : 'public, max-age=0, must-revalidate',
      },
    });
  } catch (err) {
    console.error('Theme router error:', err);
    return new Response('Could not load this wish right now. Please retry.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
