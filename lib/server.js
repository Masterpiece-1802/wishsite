/**
 * Step 23 — lib/server.js
 * Shared server-side helpers for Cloudflare Pages Functions (crypto, D1 publishing, validation).
 */

import {
  getTemplateById,
  getOccasionById,
  formatPrice,
} from '../public/assets/js/lib/registry.js';

const SLUG_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const TOKEN_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ALLOWED_PHOTO_PREFIX = '/api/images/img_';

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function getPublicBaseUrl(request, env) {
  const configured = env && env.PUBLIC_BASE_URL ? String(env.PUBLIC_BASE_URL).trim() : '';
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return new URL(request.url).origin.replace(/\/+$/, '');
}

/**
 * Dev Bypass is ONLY permitted in local development or when explicitly opted in via env.
 * Prevents accidental free publishing on wishsite.in or public *.pages.dev deployments.
 */
export function isDevBypassEnabled(request, env) {
  if (env && String(env.ALLOW_DEV_BYPASS || '').toLowerCase() === 'true') {
    return true;
  }
  const hostname = new URL(request.url).hostname.toLowerCase();
  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.local');
  if (isLocal) return true;
  if (env && env.ENVIRONMENT === 'development' && !hostname.endsWith('wishsite.in')) {
    return true;
  }
  return false;
}

export function isRazorpayConfigured(env) {
  const keyId = env && env.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
  const secret = env && env.RAZORPAY_KEY_SECRET ? String(env.RAZORPAY_KEY_SECRET).trim() : '';
  return (
    Boolean(keyId && secret) &&
    !keyId.includes('YOUR_KEY') &&
    !keyId.includes('xxxxxxxx') &&
    !secret.includes('YOUR_SECRET') &&
    !secret.includes('xxxxxxxx')
  );
}

export function getTemplatePricing(templateId) {
  const tpl = getTemplateById(templateId);
  if (!tpl) {
    return {
      template: null,
      amount: 4900,
      tier: 'basic',
      maxPhotos: 5,
      priceFormatted: '₹49',
    };
  }
  const amount = Number.isInteger(tpl.price) && tpl.price >= 100 ? tpl.price : 4900;
  const maxPhotos = Number.isInteger(tpl.maxPhotos)
    ? tpl.maxPhotos
    : tpl.tier === 'basic'
      ? 5
      : 10;
  return {
    template: tpl,
    amount,
    tier: tpl.tier || 'basic',
    maxPhotos,
    priceFormatted: formatPrice(amount, 'en-IN'),
  };
}

export function randomFromAlphabet(alphabet, length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function generateManageToken() {
  return randomFromAlphabet(TOKEN_ALPHABET, 32);
}

export async function generateUniqueSlug(env) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = randomFromAlphabet(SLUG_ALPHABET, attempt < 5 ? 7 : 9);
    const existing = await env.DB.prepare('SELECT id FROM sites WHERE slug = ?1')
      .bind(candidate)
      .first();
    if (!existing) return candidate;
  }
  return randomFromAlphabet(SLUG_ALPHABET, 10) + Date.now().toString(36).slice(-2);
}

export async function hmacSha256Hex(secret, message) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x.length !== y.length || x.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i += 1) {
    diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  }
  return diff === 0;
}

export function cleanText(value, maxLen = 200) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export function isSafePhotoUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith(ALLOWED_PHOTO_PREFIX)) return true;
  if (/^https:\/\//i.test(trimmed)) return true;
  return false;
}

export function sanitizePhotos(rawPhotos, maxPhotos = 10) {
  if (!Array.isArray(rawPhotos)) return [];
  const out = [];
  for (const item of rawPhotos) {
    if (out.length >= maxPhotos) break;
    if (typeof item === 'string') {
      if (isSafePhotoUrl(item)) out.push({ url: item.trim(), caption: '', year: '' });
    } else if (item && typeof item === 'object') {
      const url = typeof item.url === 'string' ? item.url.trim() : '';
      if (!isSafePhotoUrl(url)) continue;
      out.push({
        url,
        caption: cleanText(item.caption || item.alt || '', 140),
        year: cleanText(item.year || '', 24),
      });
    }
  }
  return out;
}

export function sanitizeCustom(rawCustom) {
  if (!rawCustom || typeof rawCustom !== 'object') return {};
  const out = {};

  if (Array.isArray(rawCustom.lines)) {
    out.lines = rawCustom.lines
      .map((line) => cleanText(line, 220))
      .filter(Boolean)
      .slice(0, 8);
  }

  if (Array.isArray(rawCustom.stats)) {
    out.stats = rawCustom.stats
      .filter((s) => s && typeof s === 'object')
      .map((s) => ({
        label: cleanText(s.label, 60),
        score: cleanText(s.score, 24),
      }))
      .filter((s) => s.label && s.score)
      .slice(0, 6);
  }

  const textKeys = [
    ['subtitle', 120],
    ['riddleQuestion', 180],
    ['riddleAnswer', 60],
    ['riddleHint', 120],
    ['secretCode', 24],
    ['musicMood', 32],
    ['palette', 32],
    ['sealText', 24],
    ['closingLine', 140],
    ['eventLabel', 80],
  ];
  for (const [k, max] of textKeys) {
    if (rawCustom[k] !== undefined && rawCustom[k] !== '') {
      out[k] = cleanText(rawCustom[k], max);
    }
  }

  return out;
}

export function sanitizePayload(raw, maxPhotos = 10) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const candleRaw = Number.parseInt(src.candleCount, 10);
  const candleCount = Number.isNaN(candleRaw)
    ? 5
    : Math.min(12, Math.max(1, candleRaw));

  const revealDate = cleanText(src.revealDate || '', 32);
  const validReveal = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(revealDate)
    ? revealDate
    : '';

  return {
    recipientName: cleanText(src.recipientName || src.name || '', 80),
    senderName: cleanText(src.senderName || '', 80),
    title: cleanText(src.title || '', 120),
    relationship: cleanText(src.relationship || '', 40),
    message: cleanText(src.message || '', 3500),
    revealDate: validReveal,
    language: src.language === 'hi' ? 'hi' : 'en',
    candleCount,
    photos: sanitizePhotos(src.photos, maxPhotos),
    custom: sanitizeCustom(src.custom),
  };
}

export function validateOccasionAndTemplate(occasionId, templateId) {
  const tpl = getTemplateById(templateId);
  const occ = getOccasionById(occasionId);
  if (!tpl) return { ok: false, error: 'Unknown template' };
  const resolvedOccasion = occ ? occ.id : tpl.occasion[0] || 'birthday';
  return { ok: true, occasion: resolvedOccasion, template: tpl.id, templateObj: tpl };
}

export async function publishDraft(env, draft, baseUrl, paymentMeta = null) {
  const now = new Date().toISOString();
  const siteId =
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${randomFromAlphabet(SLUG_ALPHABET, 12)}`;

  const slug = await generateUniqueSlug(env);
  const manageToken = generateManageToken();

  let hasManageToken = true;
  try {
    await env.DB.prepare(
      'INSERT INTO sites (id, slug, occasion, template, payload, manage_token, views, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7)'
    )
      .bind(siteId, slug, draft.occasion, draft.template, draft.payload, manageToken, now)
      .run();
  } catch (err) {
    // Graceful compatibility if migration 002 hasn't been executed on remote D1 yet
    if (String(err && err.message).toLowerCase().includes('no such column')) {
      hasManageToken = false;
      await env.DB.prepare(
        'INSERT INTO sites (id, slug, occasion, template, payload, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
      )
        .bind(siteId, slug, draft.occasion, draft.template, draft.payload, now)
        .run();
    } else {
      throw err;
    }
  }

  if (paymentMeta && paymentMeta.orderId) {
    try {
      await env.DB.prepare(
        `UPDATE payments SET status = 'paid', payment_id = ?1, site_slug = ?2, updated_at = ?3 WHERE order_id = ?4`
      )
        .bind(paymentMeta.paymentId || '', slug, now, paymentMeta.orderId)
        .run();
    } catch (_) {
      /* payments table optional until migration 003 runs */
    }
  }

  const url = `${baseUrl}/e/${slug}`;
  const tokenOut = hasManageToken ? manageToken : '';
  const manageUrl = tokenOut ? `${baseUrl}/manage/${tokenOut}` : '';
  const thanksUrl = tokenOut
    ? `${baseUrl}/thanks?slug=${encodeURIComponent(slug)}&token=${encodeURIComponent(tokenOut)}`
    : `${baseUrl}/thanks?slug=${encodeURIComponent(slug)}`;

  return {
    success: true,
    slug,
    url,
    manageToken: tokenOut,
    manageUrl,
    thanksUrl,
  };
}

export function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(str) {
  return escapeHtml(str);
}

export function parseSitePayload(raw) {
  try {
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}
