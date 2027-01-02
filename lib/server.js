/**
 * Step 24 — lib/server.js
 * Shared server helpers for WishSite (developed by Rupraj — rupraj.co.in).
 * Handles crypto, D1 publishing, coupons, passcode hashing, media validation & payload sanitization.
 */

import {
  getTemplateById,
  getOccasionById,
  formatPrice,
} from '../public/assets/js/lib/registry.js';

const SLUG_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const TOKEN_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ALLOWED_PHOTO_PREFIX = '/api/images/img_';
const ALLOWED_AUDIO_PREFIX = '/api/media/aud_';

// Public promo codes capped at 10% OFF so exclusive 15% Partner QR/links always win!
export const PROMO_CODES = {
  WISH5: 5,
  WISH10: 10,
  LOVE27: 10,
  SANKRANTI: 10,
  NY2027: 10,
  LOVE15: 10,
  AGAIN10: 10,
};
export const PARTNER_DISCOUNT_PCT = 15;
// Keep Forever add-on is fixed at ₹199 (19900 paise) — NO promo or partner discounts apply to it.
export const KEEP_FOREVER_PAISE = 19900;

export function getHostingMeta(chapterCount = 4, keepForever = false) {
  if (keepForever) {
    return { days: 0, isForever: true, label: 'Forever', labelHi: 'हमेशा के लिए', expiresAt: '' };
  }
  const count = Number.parseInt(chapterCount, 10) || 4;
  let days = 30;
  let label = '30 days';
  let labelHi = '30 दिन';
  if (count <= 4) { days = 30; label = '30 days'; labelHi = '30 दिन'; }
  else if (count <= 6) { days = 180; label = '6 months'; labelHi = '6 महीने'; }
  else if (count <= 8) { days = 365; label = '1 year'; labelHi = '1 साल'; }
  else { days = 730; label = '2 years'; labelHi = '2 साल'; }
  return {
    days,
    isForever: false,
    label,
    labelHi,
    expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
  };
}

const BOT_UA_RE =
  /bot|crawler|spider|headless|lighthouse|gtmetrix|bingpreview|slurp|duckduckbot|yandex|baiduspider|facebookexternalhit|whatsapp|telegrambot|uptime|pingdom|curl\/|wget\/|python-requests|go-http-client|node-fetch|axios\//i;

export function isBotUserAgent(ua) {
  if (!ua || String(ua).length < 12) return true;
  return BOT_UA_RE.test(String(ua));
}

export async function verifyTurnstileToken(env, token, remoteIp = '') {
  const secret = env && env.TURNSTILE_SECRET_KEY ? String(env.TURNSTILE_SECRET_KEY).trim() : '';
  if (!secret) return true; // Optional: no-op until TURNSTILE_SECRET_KEY is configured in Cloudflare
  if (!token || typeof token !== 'string') return false;
  try {
    const fd = new URLSearchParams();
    fd.set('secret', secret);
    fd.set('response', token.trim());
    if (remoteIp) fd.set('remoteip', remoteIp);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: fd,
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data && data.success === true);
  } catch (_) {
    return false;
  }
}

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

export function getTemplatePricing(templateId, promoCode = '', chapterCount = 0, opts = {}) {
  const tpl = getTemplateById(templateId);
  const count = Number.parseInt(chapterCount, 10) || 0;
  const keepForever = Boolean(opts && opts.keepForever);
  const partnerVerified = Boolean(opts && opts.partnerVerified);
  let baseAmount =
    tpl && Number.isInteger(tpl.price) && tpl.price >= 100 ? tpl.price : 4900;
  let tier = (tpl && tpl.tier) || 'basic';

  // Authoritative chapter-based pricing (more chapters = richer journey = higher tier, capped at ₹199)
  if (count > 0) {
    if (count <= 4) { baseAmount = 4900; tier = 'mini'; }
    else if (count <= 6) { baseAmount = 9900; tier = 'signature'; }
    else if (count <= 8) { baseAmount = 14900; tier = 'deluxe'; }
    else { baseAmount = 19900; tier = 'grand'; }
  }

  const maxPhotos = count >= 7 ? 12 : count >= 5 ? 10 :
    tpl && Number.isInteger(tpl.maxPhotos)
      ? tpl.maxPhotos
      : tpl && tpl.tier === 'basic'
        ? 5
        : tpl && tpl.tier === 'standard'
          ? 10
          : 12;

  const cleanCode = String(promoCode || '').trim().toUpperCase();
  const promoPct = PROMO_CODES[cleanCode] || 0;
  const usePartnerDiscount = partnerVerified && PARTNER_DISCOUNT_PCT > promoPct;
  const discountPct = usePartnerDiscount ? PARTNER_DISCOUNT_PCT : promoPct;
  const discountPaise = discountPct > 0 ? Math.floor((baseAmount * discountPct) / 100) : 0;
  const keepForeverPaise = keepForever ? KEEP_FOREVER_PAISE : 0;
  const storyAmount = Math.max(1900, baseAmount - discountPaise);
  const amount = storyAmount + keepForeverPaise;
  const hosting = getHostingMeta(count || 4, keepForever);

  return {
    template: tpl || null,
    chapterCount: count || 4,
    baseAmount,
    keepForeverPaise,
    storyAmount,
    amount,
    discountPct,
    discountPaise,
    appliedPromo: !usePartnerDiscount && promoPct > 0 ? cleanCode : '',
    partnerDiscountApplied: usePartnerDiscount,
    tier,
    maxPhotos,
    hosting,
    hostingLabel: hosting.label,
    isForever: hosting.isForever,
    priceFormatted: formatPrice(amount, 'en-IN'),
    basePriceFormatted: formatPrice(baseAmount + keepForeverPaise, 'en-IN'),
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

export async function sha256Hex(message) {
  const data = new TextEncoder().encode(String(message));
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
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
  if (/["'<>\\\s]/.test(trimmed)) return false;
  if (trimmed.startsWith(ALLOWED_PHOTO_PREFIX)) return true;
  if (/^https:\/\//i.test(trimmed)) return true;
  return false;
}

export function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 400 || /["'<>\\\s]/.test(trimmed)) return false;
  return /^https:\/\//i.test(trimmed);
}

export function extractMediaKeys(payload) {
  const keys = new Set();
  if (!payload || typeof payload !== 'object') return [];
  const photos = Array.isArray(payload.photos) ? payload.photos : [];
  for (const p of photos) {
    const u = typeof p === 'string' ? p : (p && p.url) || '';
    if (typeof u === 'string' && u.startsWith(ALLOWED_PHOTO_PREFIX)) {
      keys.add(u.replace('/api/images/', '').split('?')[0]);
    }
  }
  const c = payload.custom || {};
  for (const field of ['voiceNoteUrl', 'bgMusicUrl']) {
    const u = c[field];
    if (typeof u === 'string' && u.startsWith(ALLOWED_AUDIO_PREFIX)) {
      keys.add(u.replace('/api/media/', '').split('?')[0]);
    }
  }
  return Array.from(keys);
}

export function isSafeAudioUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith(ALLOWED_AUDIO_PREFIX) && /^\/api\/media\/aud_[a-zA-Z0-9-]+\.(webm|mp4|m4a|mp3|ogg|wav)$/.test(trimmed);
}

export function sanitizePhotos(rawPhotos, maxPhotos = 12) {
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

const VALID_PALETTES = new Set(['default', 'royal-rose', 'midnight-gold', 'emerald-dream', 'sunset-peach', 'lavender-sky']);
const VALID_MUSIC = new Set([
  'auto', 'none', 'romantic', 'music-box', 'lofi', 'festive', 'festive-glow',
  'newyear-countdown', 'birthday-sparkle', 'romantic-piano', 'violin-serenade',
  'candlelight-guitar', 'apology-rain', 'sitar-ambient', 'bansuri-flute',
  'shehnai-wedding', 'festive-dhol', 'temple-bells', 'friendship-upbeat',
  'celebratory-pop', 'dreamy-orchestral', 'nostalgic-musicbox', 'farewell-warm', 'lofi-chill',
]);
const VALID_RITUALS = new Set(['wax-seal', 'ribbon-box', 'pull-ribbon', 'tear-ticket', 'keypad-lock', 'mailbox', 'knock-door', 'cinema-curtain']);
const VALID_SHAADI_SKINS = new Set(['rajwada', 'phulkari', 'kanjivaram', 'paithani', 'nikah', 'alpona']);
const RESERVED_SLUGS = new Set(['demo', 'api', 'admin', 'preview', 'manage', 'create', 'thanks', 'pricing', 'faq', 'about', 'contact', 'privacy', 'terms', 'refund', 'shipping', 'sitemap', 'robots', 'shells', 'assets']);

export function normalizeCustomSlug(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 34);
  if (!clean || clean.length < 3) return '';
  if (clean.startsWith('demo-') || RESERVED_SLUGS.has(clean)) return '';
  return /^[a-z0-9][a-z0-9-]{1,32}[a-z0-9]$/.test(clean) ? clean : '';
}

export async function sendResendAlert(env, toEmail, subject, htmlBody) {
  try {
    const apiKey = env && env.RESEND_API_KEY ? String(env.RESEND_API_KEY).trim() : '';
    if (!apiKey || !toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) return false;
    const fromAddr = (env && env.RESEND_FROM) || 'WishSite <noreply@wishsite.in>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromAddr, to: [toEmail], subject, html: htmlBody }),
    });
    if (!res.ok) {
      console.warn('Resend alert non-2xx:', res.status, await res.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (_) {
    return false;
  }
}

// Global atomic D1 rate guard (CGNAT-safe, consistent across all edge PoPs) with Cache API fallback
export async function checkRateLimit(request, bucket = 'default', maxPerWindow = 30, windowSec = 60, env = null) {
  const ip = request.headers.get('cf-connecting-ip') || 'anon';
  const nowSec = Math.floor(Date.now() / 1000);
  const slot = Math.floor(nowSec / windowSec);
  const resetAt = (slot + 1) * windowSec;
  const rlKey = `${bucket}:${ip}:${slot}`;

  if (env && env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO rate_limits (rl_key, count, reset_at)
         VALUES (?1, 1, ?2)
         ON CONFLICT(rl_key) DO UPDATE SET count = count + 1`
      )
        .bind(rlKey, resetAt)
        .run();
      const row = await env.DB.prepare('SELECT count FROM rate_limits WHERE rl_key = ?1')
        .bind(rlKey)
        .first();
      return !row || Number(row.count) <= maxPerWindow;
    } catch (_) {
      /* fall through to Cache API until migration 006 is applied */
    }
  }

  try {
    const cache = typeof caches !== 'undefined' && caches.default;
    if (!cache) return true;
    const key = new Request(`https://rl.wishsite.internal/${bucket}/${ip}/${slot}`);
    const hit = await cache.match(key);
    const count = hit ? (Number.parseInt(await hit.text(), 10) || 0) : 0;
    if (count >= maxPerWindow) return false;
    await cache.put(key, new Response(String(count + 1), { headers: { 'Cache-Control': `max-age=${windowSec}` } }));
    return true;
  } catch (_) {
    return true;
  }
}

export function normalizePartnerCode(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  return clean.length >= 3 ? clean : '';
}

export function computePartnerCommissionBasePaise(paidPaise, keepForever = false) {
  const total = Math.max(0, Number(paidPaise) || 0);
  if (!keepForever) return total;
  return Math.max(0, total - KEEP_FOREVER_PAISE);
}

export async function recordPartnerReferral(env, { orderId, siteSlug, amountPaise, partnerCode, keepForever = false }) {
  const code = normalizePartnerCode(partnerCode);
  if (!code || !env || !env.DB || !orderId) return false;
  try {
    const partner = await env.DB.prepare(
      'SELECT code, commission_pct, active FROM partners WHERE code = ?1'
    )
      .bind(code)
      .first();
    if (!partner || Number(partner.active) !== 1) return false;
    const pct = Math.min(50, Math.max(5, Number(partner.commission_pct) || 20));
    // Exclude fixed ₹199 Keep Forever add-on from partner commission calculation (story tier only)
    const commBasePaise = computePartnerCommissionBasePaise(amountPaise, keepForever);
    if (commBasePaise <= 0) return false;
    const comm = Math.floor((commBasePaise * pct) / 100);
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `ref_${Date.now()}`;
    const now = new Date().toISOString();
    const res = await env.DB.prepare(
      `INSERT OR IGNORE INTO partner_referrals
         (id, partner_code, order_id, site_slug, amount_paise, commission_paise, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
      .bind(id, code, orderId, siteSlug || '', commBasePaise, comm, now)
      .run();
    if (res && res.meta && Number(res.meta.changes) > 0) {
      await env.DB.prepare(
        `UPDATE partners
         SET total_orders = total_orders + 1, total_earned_paise = total_earned_paise + ?1
         WHERE code = ?2`
      )
        .bind(comm, code)
        .run();
      return true;
    }
  } catch (_) {
    /* partner tables optional until migration 006 runs */
  }
  return false;
}

export function sanitizeCustom(rawCustom) {
  if (!rawCustom || typeof rawCustom !== 'object') return {};
  const out = {};

  if (Array.isArray(rawCustom.lines)) {
    out.lines = rawCustom.lines
      .map((line) => cleanText(line, 240))
      .filter(Boolean)
      .slice(0, 12);
  }

  if (Array.isArray(rawCustom.stats)) {
    out.stats = rawCustom.stats
      .filter((s) => s && typeof s === 'object')
      .map((s) => ({
        label: cleanText(s.label, 60),
        score: cleanText(s.score, 28),
      }))
      .filter((s) => s.label && s.score)
      .slice(0, 6);
  }

  const textKeys = [
    ['subtitle', 140],
    ['riddleQuestion', 180],
    ['riddleAnswer', 60],
    ['riddleHint', 120],
    ['question', 160],
    ['yesText', 40],
    ['noText', 40],
    ['specialDate', 24],
    ['showTitle', 80],
    ['sealText', 24],
    ['closingLine', 140],
    ['eventLabel', 80],
    ['bouquetStyle', 32],
    ['passcodeHint', 80],
  ];
  for (const [k, max] of textKeys) {
    if (rawCustom[k] !== undefined && rawCustom[k] !== '') {
      out[k] = cleanText(rawCustom[k], max);
    }
  }

  if (typeof rawCustom.voiceNoteUrl === 'string' && isSafeAudioUrl(rawCustom.voiceNoteUrl)) {
    out.voiceNoteUrl = rawCustom.voiceNoteUrl.trim();
  }
  if (typeof rawCustom.bgMusicUrl === 'string' && isSafeAudioUrl(rawCustom.bgMusicUrl)) {
    out.bgMusicUrl = rawCustom.bgMusicUrl.trim();
  }
  if (VALID_RITUALS.has(rawCustom.openingRitual)) {
    out.openingRitual = rawCustom.openingRitual;
  }
  if (typeof rawCustom.ritualCode === 'string' && /^[a-zA-Z0-9]{4,6}$/.test(rawCustom.ritualCode.trim())) {
    out.ritualCode = rawCustom.ritualCode.trim();
  }
  if (VALID_SHAADI_SKINS.has(rawCustom.shaadiSkin)) {
    out.shaadiSkin = rawCustom.shaadiSkin;
  }
  if (typeof rawCustom.venueMapUrl === 'string' && isSafeHttpUrl(rawCustom.venueMapUrl)) {
    out.venueMapUrl = rawCustom.venueMapUrl.trim();
  }
  if (Array.isArray(rawCustom.coupons)) {
    out.coupons = rawCustom.coupons
      .filter((cp) => cp && typeof cp === 'object')
      .map((cp) => ({
        title: cleanText(cp.title, 60),
        detail: cleanText(cp.detail, 140),
      }))
      .filter((cp) => cp.title)
      .slice(0, 6);
  }
  if (Array.isArray(rawCustom.branchChoices)) {
    out.branchChoices = rawCustom.branchChoices
      .filter((bc) => bc && typeof bc === 'object')
      .map((bc) => ({
        label: cleanText(bc.label, 60),
        outcome: cleanText(bc.outcome, 240),
      }))
      .filter((bc) => bc.label && bc.outcome)
      .slice(0, 2);
  }
  if (typeof rawCustom.customSlug === 'string') {
    const norm = normalizeCustomSlug(rawCustom.customSlug);
    if (norm) out.customSlug = norm;
  }
  if (typeof rawCustom.notifyEmail === 'string') {
    const em = rawCustom.notifyEmail.trim().slice(0, 120);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) out.notifyEmail = em;
  }

  // Multi-chapter Storyline sequence (up to 10 valid unique template IDs)
  if (Array.isArray(rawCustom.storyChapters)) {
    const seen = new Set();
    const chapters = [];
    for (const ch of rawCustom.storyChapters) {
      const id = cleanText(ch, 40);
      if (!id || seen.has(id) || !getTemplateById(id)) continue;
      seen.add(id);
      chapters.push(id);
      if (chapters.length >= 10) break;
    }
    if (chapters.length > 0) out.storyChapters = chapters;
  }

  if (rawCustom.singleMode === true) {
    out.singleMode = true;
  }
  if (rawCustom.mascot === 'panda' || rawCustom.mascot === 'none') {
    out.mascot = rawCustom.mascot;
  }
  if (typeof rawCustom.upiId === 'string') {
    const upi = rawCustom.upiId.trim().slice(0, 80);
    if (/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upi)) out.upiId = upi;
  }
  if (rawCustom.upiAmount !== undefined && rawCustom.upiAmount !== '') {
    const amt = String(rawCustom.upiAmount).replace(/[^\d]/g, '').slice(0, 6);
    if (amt && Number(amt) > 0) out.upiAmount = amt;
  }
  if (rawCustom.unlockAllDays === true) {
    out.unlockAllDays = true;
  }

  return out;
}

export async function sanitizePayload(raw, maxPhotos = 12, existingPasscodeHash = '') {
  const src = raw && typeof raw === 'object' ? raw : {};
  const candleRaw = Number.parseInt(src.candleCount, 10);
  const candleCount = Number.isNaN(candleRaw)
    ? 5
    : Math.min(12, Math.max(1, candleRaw));

  const revealDate = cleanText(src.revealDate || '', 32);
  const validReveal = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(revealDate)
    ? revealDate
    : '';

  const palette = VALID_PALETTES.has(src.palette) ? src.palette : 'default';
  const musicMood = VALID_MUSIC.has(src.musicMood) ? src.musicMood : 'romantic';

  // Passcode hashing: 4-8 digits/chars; empty string clears if explicitly removed
  let passcodeHash = existingPasscodeHash || '';
  if (typeof src.passcode === 'string') {
    const pin = src.passcode.trim();
    if (pin === '__clear__') {
      passcodeHash = '';
    } else if (/^[a-zA-Z0-9]{4,8}$/.test(pin)) {
      passcodeHash = await sha256Hex(`wishsite-pin-v1:${pin.toLowerCase()}`);
    }
  }

  const out = {
    recipientName: cleanText(src.recipientName || src.name || '', 80),
    senderName: cleanText(src.senderName || '', 80),
    title: cleanText(src.title || '', 120),
    relationship: cleanText(src.relationship || '', 40),
    message: cleanText(src.message || '', 3500),
    revealDate: validReveal,
    language: src.language === 'hi' ? 'hi' : 'en',
    candleCount,
    palette,
    musicMood,
    photos: sanitizePhotos(src.photos, maxPhotos),
    custom: sanitizeCustom(src.custom),
    hasPasscode: Boolean(passcodeHash),
  };

  if (passcodeHash) {
    out.passcodeHash = passcodeHash;
  }
  return out;
}

export function stripPrivatePayloadFields(payload, opts = {}) {
  const keepPrivateMeta = Boolean(opts && opts.keepPrivateMeta);
  const copy = { ...(payload || {}) };
  copy.hasPasscode = Boolean(copy.passcodeHash || copy.hasPasscode);
  delete copy.passcodeHash;
  delete copy.passcode;
  if (copy.custom && typeof copy.custom === 'object') {
    copy.custom = { ...copy.custom };
    if (copy.custom.ritualCode) {
      copy.custom.hasRitualCode = true;
      if (!keepPrivateMeta) delete copy.custom.ritualCode;
    }
    if (!keepPrivateMeta) delete copy.custom.notifyEmail;
  }
  return copy;
}

export function isPaymentAmountSufficient(paidPaise, templateId, chapterCount = 0, keepForever = false) {
  const pricing = getTemplatePricing(templateId, '', chapterCount, { partnerVerified: true, keepForever });
  return Number(paidPaise) >= pricing.amount;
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

  const parsed = parseSitePayload(draft.payload);
  const chCount = parsed && parsed.custom && Array.isArray(parsed.custom.storyChapters)
    ? parsed.custom.storyChapters.length
    : 4;
  const keepForever = Boolean(paymentMeta && paymentMeta.keepForever);
  const hosting = (paymentMeta && paymentMeta.hosting) || getHostingMeta(chCount, keepForever);
  parsed.isForever = Boolean(hosting.isForever);
  parsed.hostingLabel = hosting.label;
  parsed.expiresAt = hosting.isForever ? '' : hosting.expiresAt;
  const stampedPayload = JSON.stringify(parsed);

  const desiredSlug = parsed && parsed.custom ? normalizeCustomSlug(parsed.custom.customSlug) : '';
  let slug = '';
  if (desiredSlug) {
    const taken = await env.DB.prepare('SELECT id FROM sites WHERE slug = ?1').bind(desiredSlug).first();
    if (!taken) slug = desiredSlug;
  }
  if (!slug) slug = await generateUniqueSlug(env);
  const manageToken = generateManageToken();

  let hasManageToken = true;
  const insertOnce = async (candidateSlug) => {
    try {
      await env.DB.prepare(
        'INSERT INTO sites (id, slug, occasion, template, payload, manage_token, views, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7)'
      )
        .bind(siteId, candidateSlug, draft.occasion, draft.template, stampedPayload, manageToken, now)
        .run();
      return true;
    } catch (err) {
      const msg = String(err && err.message).toLowerCase();
      if (msg.includes('unique constraint') && msg.includes('slug')) return false;
      if (msg.includes('no such column')) {
        hasManageToken = false;
        await env.DB.prepare(
          'INSERT INTO sites (id, slug, occasion, template, payload, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
        )
          .bind(siteId, candidateSlug, draft.occasion, draft.template, stampedPayload, now)
          .run();
        return true;
      }
      throw err;
    }
  };

  if (!(await insertOnce(slug))) {
    slug = await generateUniqueSlug(env);
    await insertOnce(slug);
  }

  if (paymentMeta && paymentMeta.orderId) {
    try {
      await env.DB.prepare(
        `UPDATE payments SET status = 'paid', payment_id = ?1, site_slug = ?2, updated_at = ?3 WHERE order_id = ?4`
      )
        .bind(paymentMeta.paymentId || '', slug, now, paymentMeta.orderId)
        .run();
    } catch (_) {
      /* payments table optional */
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
    isForever: Boolean(hosting.isForever),
    hostingLabel: hosting.label,
    expiresAt: hosting.isForever ? '' : hosting.expiresAt,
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

export async function applyKeepForeverUpgrade(env, site, paymentMeta = {}) {
  const payload = parseSitePayload(site.payload);
  const now = new Date().toISOString();
  const upgraded = {
    ...payload,
    isForever: true,
    hostingLabel: 'Forever',
    expiresAt: '',
    upgradedForeverAt: payload.upgradedForeverAt || now,
  };
  await env.DB.prepare('UPDATE sites SET payload = ?1 WHERE id = ?2')
    .bind(JSON.stringify(upgraded), site.id)
    .run();

  if (paymentMeta && paymentMeta.orderId) {
    try {
      await env.DB.prepare(
        `UPDATE payments SET status = 'paid', payment_id = ?1, site_slug = ?2, updated_at = ?3 WHERE order_id = ?4`
      )
        .bind(paymentMeta.paymentId || '', site.slug, now, paymentMeta.orderId)
        .run();
    } catch (_) {}
  }
  return upgraded;
}
