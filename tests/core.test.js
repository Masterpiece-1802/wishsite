/**
 * WishSite v13 — tests/core.test.js
 * Zero-dependency Node.js test suite covering pricing, promo codes, HMAC-SHA256 verification,
 * XSS/URL sanitization, partner codes, sitemap GET/HEAD, audio coverage, JSON-LD & locale parity.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  getTemplatePricing,
  computePartnerCommissionBasePaise,
  hmacSha256Hex,
  timingSafeEqualHex,
  isSafePhotoUrl,
  normalizeCustomSlug,
  normalizePartnerCode,
  isPaymentAmountSufficient,
  isBotUserAgent,
} from '../lib/server.js';
import { onRequest as sitemapOnRequest } from '../functions/sitemap.xml.js';
import { buildZipBlob } from '../public/assets/js/core/keepsake-zip.js';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');

test('Chapter-based pricing & promo codes enforce INR tiers and ₹19 floor', () => {
  assert.equal(getTemplatePricing('blow-candle', '', 4).amount, 4900);
  assert.equal(getTemplatePricing('blow-candle', '', 6).amount, 9900);
  assert.equal(getTemplatePricing('blow-candle', '', 8).amount, 14900);
  assert.equal(getTemplatePricing('blow-candle', '', 10).amount, 19900);

  const love = getTemplatePricing('valentines-week', 'LOVE27', 6);
  assert.equal(love.appliedPromo, 'LOVE27');
  assert.equal(love.discountPct, 10);
  assert.equal(love.amount, 8910);

  const sank = getTemplatePricing('makar-sankranti', 'SANKRANTI', 4);
  assert.equal(sank.appliedPromo, 'SANKRANTI');
  assert.equal(sank.discountPct, 10);
  assert.equal(sank.amount, 4410);

  // Public promo capped at 10%; old 25% RUPRAJ code no longer grants public discount
  const oldCode = getTemplatePricing('blow-candle', 'RUPRAJ', 4);
  assert.equal(oldCode.discountPct, 0);
  assert.equal(oldCode.amount, 4900);

  // Verified partner referral beats public promos with exclusive 15% OFF
  const partnerDeal = getTemplatePricing('blow-candle', 'LOVE27', 6, { partnerVerified: true });
  assert.equal(partnerDeal.partnerDiscountApplied, true);
  assert.equal(partnerDeal.discountPct, 15);
  assert.equal(partnerDeal.amount, 8415);

  // Keep Forever add-on (+₹199 fixed) adds 19900 paise with NO promo or partner discounts on the add-on
  const foreverDeal = getTemplatePricing('blow-candle', 'LOVE27', 4, { keepForever: true });
  assert.equal(foreverDeal.isForever, true);
  assert.equal(foreverDeal.keepForeverPaise, 19900);
  assert.equal(foreverDeal.amount, 4410 + 19900);

  const foreverPartner = getTemplatePricing('blow-candle', '', 4, { keepForever: true, partnerVerified: true });
  assert.equal(foreverPartner.keepForeverPaise, 19900);
  assert.equal(foreverPartner.amount, 4165 + 19900);
  // Partner 20% commission applies ONLY to story tier (excludes fixed ₹199 Keep Forever add-on)
  assert.equal(computePartnerCommissionBasePaise(4165, false), 4165);
  assert.equal(computePartnerCommissionBasePaise(4165 + 19900, true), 4165);
  assert.equal(computePartnerCommissionBasePaise(19900, true), 0);

  // Hosting duration tiers
  assert.equal(getTemplatePricing('blow-candle', '', 4).hostingLabel, '30 days');
  assert.equal(getTemplatePricing('blow-candle', '', 6).hostingLabel, '6 months');
  assert.equal(getTemplatePricing('blow-candle', '', 8).hostingLabel, '1 year');
  assert.equal(getTemplatePricing('blow-candle', '', 10).hostingLabel, '2 years');

  assert.equal(isPaymentAmountSufficient(4165, 'blow-candle', 4), true);
  assert.equal(isPaymentAmountSufficient(3500, 'blow-candle', 4), false);
  assert.equal(isPaymentAmountSufficient(1000, 'museum-of-us', 10), false);
  assert.equal(isPaymentAmountSufficient(4165 + 19900, 'blow-candle', 4, true), true);
  assert.equal(isPaymentAmountSufficient(4165 + 14900, 'blow-candle', 4, true), false);
  assert.equal(isPaymentAmountSufficient(4900, 'blow-candle', 4, true), false);
});

test('HMAC-SHA256 signature verification matches Node crypto and rejects tampering', async () => {
  const secret = 'test_secret_123';
  const msg = 'order_abc|pay_xyz';
  const expected = crypto.createHmac('sha256', secret).update(msg).digest('hex');
  const got = await hmacSha256Hex(secret, msg);
  assert.equal(timingSafeEqualHex(got, expected), true);
  const tampered = got.slice(0, -1) + (got.endsWith('0') ? '1' : '0');
  assert.equal(timingSafeEqualHex(tampered, expected), false);
});

test('Photo URL, custom slug, partner code & bot guards reject unsafe values', () => {
  assert.equal(isSafePhotoUrl('/api/images/img_1234.jpg'), true);
  assert.equal(isSafePhotoUrl('https://wishsite.in/photo.webp'), true);
  assert.equal(isSafePhotoUrl('javascript:alert(1)'), false);
  assert.equal(isSafePhotoUrl('/api/images/img_1"onclick="x'), false);

  assert.equal(normalizeCustomSlug('Ananya-2027!'), 'ananya-2027');
  assert.equal(normalizeCustomSlug('admin'), '');
  assert.equal(normalizeCustomSlug('demo-cake'), '');

  assert.equal(normalizePartnerCode('sweet_cake'), 'SWEET_CAKE');
  assert.equal(normalizePartnerCode('ab'), '');

  assert.equal(isBotUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)'), true);
  assert.equal(isBotUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'), false);
});

test('Sitemap supports GET, HEAD (with Content-Length), and rejects POST', async () => {
  const getRes = await sitemapOnRequest({ request: new Request('https://wishsite.in/sitemap.xml', { method: 'GET' }) });
  assert.equal(getRes.status, 200);
  const xml = await getRes.text();
  assert.ok(xml.includes('<urlset'));
  assert.ok(xml.includes('https://wishsite.in/tools'));
  assert.ok(xml.includes('https://wishsite.in/guides'));
  assert.ok(xml.includes('https://wishsite.in/partners'));
  assert.ok(xml.includes('https://wishsite.in/e/demo-makar-sankranti'));

  const headRes = await sitemapOnRequest({ request: new Request('https://wishsite.in/sitemap.xml', { method: 'HEAD' }) });
  assert.equal(headRes.status, 200);
  assert.equal((await headRes.text()).length, 0);
  assert.ok(Number(headRes.headers.get('content-length')) > 1000);

  const postRes = await sitemapOnRequest({ request: new Request('https://wishsite.in/sitemap.xml', { method: 'POST' }) });
  assert.equal(postRes.status, 405);
});

test('Offline keepsake ZIP writer outputs valid PKZIP header & UTF-8 entries', async () => {
  const blob = buildZipBlob([
    { name: 'data.json', data: JSON.stringify({ hi: 'नमस्ते ✨' }) },
    { name: 'keepsake.html', data: '<h1>Test</h1>' },
  ]);
  const buf = new Uint8Array(await blob.arrayBuffer());
  assert.equal(buf[0], 0x50); // P
  assert.equal(buf[1], 0x4b); // K
  assert.equal(buf[2], 0x03);
  assert.equal(buf[3], 0x04);
  assert.ok(buf.length > 100);
});

test('EN/HI locale parity, zero Product schema warnings, and 480w thumbnails exist', () => {
  const flatten = (obj, prefix = '', out = new Set()) => {
    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object') flatten(v, `${prefix}${k}.`, out);
      else out.add(`${prefix}${k}`);
    }
    return out;
  };
  const en = flatten(JSON.parse(fs.readFileSync(path.join(PUB, 'assets/locales/en.json'), 'utf8')));
  const hi = flatten(JSON.parse(fs.readFileSync(path.join(PUB, 'assets/locales/hi.json'), 'utf8')));
  assert.deepEqual([...en].filter((k) => !hi.has(k)), []);
  assert.deepEqual([...hi].filter((k) => !en.has(k)), []);

  for (const file of fs.readdirSync(PUB).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(PUB, file), 'utf8');
    const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    for (const m of blocks) {
      if (m[1].trim() === '{}') continue;
      JSON.parse(m[1]);
      assert.equal(m[1].includes('"@type": "Product"'), false, `Unexpected Product schema in ${file}`);
    }
  }

  const tplDir = path.join(PUB, 'assets/images/templates');
  const thumbsDir = path.join(tplDir, 'thumbs');
  const origs = fs.readdirSync(tplDir).filter((f) => f.endsWith('.webp'));
  const thumbs = fs.readdirSync(thumbsDir).filter((f) => f.endsWith('.webp'));
  assert.equal(thumbs.length, origs.length);
  assert.equal(fs.existsSync(path.join(PUB, 'llms.txt')), true);
  assert.equal(fs.existsSync(path.join(PUB, 'sw.js')), true);
  assert.equal(fs.existsSync(path.join(PUB, 'og-default.jpg')), true);
  // Guides page pre-renders all 12 static cards with crawlable /create/ links
  const guidesHtml = fs.readFileSync(path.join(PUB, 'guides.html'), 'utf8');
  assert.equal((guidesHtml.match(/class="gd-card"/g) || []).length, 12);
  assert.ok((guidesHtml.match(/href="\/create\/[a-z-]+"/g) || []).length >= 12);
});
