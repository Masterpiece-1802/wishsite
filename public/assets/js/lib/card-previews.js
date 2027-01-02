/**
 * WishSite v13 — public/assets/js/lib/card-previews.js
 * Shared cover photography map (480w responsive thumbs + 800w originals) for all 40 templates.
 */
import { getThumbUrl, getCoverSrcSet } from '/assets/js/lib/art-thumb.js?v=20.2';

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const COVER_IMAGES = {
  'blow-candle':         '/assets/images/templates/blow-candle.webp',
  'letter':              '/assets/images/templates/letter.webp',
  'digital-bouquet':     '/assets/images/templates/digital-bouquet.webp',
  'reasons-why':         '/assets/images/templates/reasons-why.webp',
  'fortune-card':        '/assets/images/templates/fortune-card.webp',
  'photo-jigsaw':        '/assets/images/templates/photo-jigsaw.webp',
  'friendship-contract': '/assets/images/templates/friendship-contract.webp',
  'roast':               '/assets/images/templates/roast.webp',
  'jar-of-firsts':       '/assets/images/templates/jar-of-firsts.webp',
  'our-wrapped':         '/assets/images/templates/our-wrapped.webp',
  'neon-arcade':         '/assets/images/templates/neon-arcade.webp',
  'cinematic-trailer':   '/assets/images/templates/cinematic-trailer.webp',
  'guestbook':           '/assets/images/templates/guestbook.webp',
  'puzzle-path':         '/assets/images/templates/puzzle-path.webp',
  'museum-of-us':        '/assets/images/templates/museum-of-us.webp',
  'memory-lane':         '/assets/images/templates/memory-lane.webp',
  'mystery-box':         '/assets/images/templates/mystery-box.webp?v=20.6',
  'balloon-release':     '/assets/images/templates/balloon-release.webp',
  'countdown-reveal':    '/assets/images/templates/countdown-reveal.webp',
  'rain-apology':        '/assets/images/templates/rain-apology.webp',
  'loveflix':            '/assets/images/templates/loveflix.webp',
  'celestial-moon':      '/assets/images/templates/celestial-moon.webp',
  'pop-balloons':        '/assets/images/templates/pop-balloons.webp',
  'runaway-proposal':    '/assets/images/templates/runaway-proposal.webp',
  'diwali-diyas':        '/assets/images/templates/diwali-diyas.webp?v=20.6',
  'karwa-chauth-moon':   '/assets/images/templates/karwa-chauth.webp?v=20.6',
  'rakhi-bond':          '/assets/images/templates/rakhi-bond.webp?v=20.6',
  'shaadi-invite':       '/assets/images/templates/shaadi-invite.webp?v=20.6',
  'holi-splash':         '/assets/images/templates/holi-splash.webp?v=20.6',
  'our-edition':         '/assets/images/templates/our-edition.webp',
  'open-when':           '/assets/images/templates/open-when.webp?v=20.6',
  'darkroom-pact':       '/assets/images/templates/darkroom-pact.webp?v=20.6',
  'coupon-deck':         '/assets/images/templates/coupon-deck.webp?v=20.6',
  'dussehra-victory':    '/assets/images/templates/dussehra-victory.webp?v=20.6',
  'makar-sankranti':     '/assets/images/templates/makar-sankranti.webp',
  'valentines-week':     '/assets/images/templates/valentines-week.webp',
  'parents-tribune':     '/assets/images/templates/parents-tribune.webp',
  'shagun-lifafa':       '/assets/images/templates/shagun-lifafa.webp?v=20.2',
  'cake-slice':          '/assets/images/templates/cake-slice.webp?v=20.2',
  'heart-catch':         '/assets/images/templates/heart-catch.webp?v=20.2',
};

export function buildMiniScene(tpl, escapedName) {
  const scenes = {
    'reasons-why': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper"><div class="hv-scene-hearts">💗 💖 💝</div><span class="hv-scene-tag" style="color:#be123c">12 REASONS</span><span class="hv-scene-script">“Your 2 AM laugh…”</span></div></div>`,
    'fortune-card': `<div class="hv-scene"><div style="display:flex;gap:10px;align-items:center"><div class="hv-scene-card" style="width:74px;padding:18px 6px;transform:rotate(-9deg)">🌙<br/><small style="font-size:0.56rem">LUCK</small></div><div class="hv-scene-card" style="width:86px;padding:22px 6px;border-color:#f2c166;z-index:2">🔮<br/><small style="font-size:0.58rem;color:#ffe39f">DESTINY</small></div><div class="hv-scene-card" style="width:74px;padding:18px 6px;transform:rotate(9deg)">✨<br/><small style="font-size:0.56rem">LOVE</small></div></div></div>`,
    'photo-jigsaw': `<div class="hv-scene"><div class="hv-scene-card"><div class="hv-scene-grid">${'<span class="hv-scene-tile"></span>'.repeat(9)}</div><span class="hv-scene-tag">3×3 REAL PHOTO PUZZLE</span></div></div>`,
    'friendship-contract': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper" style="text-align:left"><span class="hv-scene-tag" style="color:#92400e">OFFICIAL AGREEMENT</span><span class="hv-scene-title">Signed Forever ✓</span><span class="hv-scene-script" style="border-bottom:1.5px dashed #d97706;padding-bottom:2px;margin-top:4px;color:#92400e">Ananya &amp; Aarav</span></div></div>`,
    'roast': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper" style="transform:rotate(2deg)"><span style="display:inline-block;border:2px solid #dc2626;color:#dc2626;padding:2px 8px;border-radius:4px;font-size:0.62rem;font-weight:900;transform:rotate(-4deg);margin-bottom:6px">CONFIDENTIAL</span><span class="hv-scene-title">Human Review</span><small style="color:#c8135b;font-weight:800">Loyalty 10/10 • Time 2/10</small></div></div>`,
    'memory-lane': `<div class="hv-scene"><div style="display:flex;align-items:center"><div class="hv-scene-card hv-scene-card--paper" style="width:94px;padding:8px 8px 16px;transform:rotate(-9deg)"><div style="height:56px;border-radius:4px;background:linear-gradient(135deg,#fda4af,#c8135b)"></div><small style="font-family:var(--font-script);font-size:0.9rem">2023</small></div><div class="hv-scene-card hv-scene-card--paper" style="width:104px;padding:8px 8px 18px;transform:rotate(4deg);margin-left:-14px"><div style="height:64px;border-radius:4px;background:linear-gradient(135deg,#fcd34d,#ea580c)"></div><small style="font-family:var(--font-script);font-size:0.95rem">2026 ✨</small></div></div></div>`,
    'jar-of-firsts': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper" style="border-radius:24px"><span style="font-size:2.3rem;display:block">🫙</span><span class="hv-scene-title">Jar of Moments</span><span class="hv-scene-script">+ live doodle fridge</span></div></div>`,
    'our-wrapped': `<div class="hv-scene"><div class="hv-scene-card"><div class="hv-scene-bars"><span style="height:18px"></span><span style="height:34px"></span><span style="height:26px"></span><span style="height:42px"></span><span style="height:30px"></span></div><span class="hv-scene-title">Year Wrapped</span><small style="color:#fde68a;font-weight:700">1,095 Days • ∞ Laughs</small></div></div>`,
    'neon-arcade': `<div class="hv-scene"><div class="hv-scene-card" style="border-color:#22d3ee;box-shadow:0 0 26px rgba(34,211,238,0.35)"><span class="hv-scene-tag" style="color:#22d3ee">PLAYER 1 READY</span><span class="hv-scene-title" style="color:#f0abfc">LOVE METER 999%</span><div style="height:8px;border-radius:99px;background:linear-gradient(90deg,#22d3ee,#e879f9,#facc15);margin-top:8px"></div></div></div>`,
    'cinematic-trailer': `<div class="hv-scene"><div class="hv-scene-card" style="border-top:8px solid #000;border-bottom:8px solid #000;background:#120d16"><span class="hv-scene-tag" style="color:#f4c76c">NOW PREMIERING</span><span class="hv-scene-title" style="letter-spacing:0.08em">THE FILM</span><small style="opacity:0.75">▶ Ken Burns + Credits</small></div></div>`,
    'guestbook': `<div class="hv-scene"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:82%"><div class="hv-scene-card hv-scene-card--paper" style="width:100%;padding:10px;transform:rotate(-3deg);font-size:0.72rem"><b>🎉 Rohan</b><br/>Keep shining!</div><div class="hv-scene-card hv-scene-card--paper" style="width:100%;padding:10px;transform:rotate(3deg);font-size:0.72rem"><b>💝 Sneha</b><br/>Best human ever!</div></div></div>`,
    'puzzle-path': `<div class="hv-scene"><div class="hv-scene-card" style="border-color:#6ee7b7"><div style="display:flex;justify-content:center;gap:8px;margin-bottom:8px"><span style="width:28px;height:28px;border-radius:50%;background:#10b981;color:#052e16;font-weight:900;display:grid;place-items:center">1</span><span style="width:28px;height:28px;border-radius:50%;border:1.5px solid #6ee7b7;display:grid;place-items:center">2</span><span style="width:28px;height:28px;border-radius:50%;border:1.5px solid #6ee7b7;display:grid;place-items:center">🗝️</span></div><span class="hv-scene-title">Secret Vault</span></div></div>`,
    'diwali-diyas': `<div class="hv-scene"><div class="hv-scene-card" style="border-color:#fbbf24"><span style="font-size:2rem;display:block">🪔 🪔 🪔</span><span class="hv-scene-title" style="color:#fde68a">Rangoli Courtyard</span></div></div>`,
    'karwa-chauth-moon': `<div class="hv-scene"><div class="hv-scene-card" style="border-color:#fde68a"><span style="font-size:2.1rem;display:block">🌕✨</span><span class="hv-scene-title">Moon &amp; Chalni</span></div></div>`,
    'rakhi-bond': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper"><span style="font-size:1.8rem;display:block">🎀 🌼</span><span class="hv-scene-title">Shagun Voucher</span></div></div>`,
    'shaadi-invite': `<div class="hv-scene"><div class="hv-scene-card" style="border-color:#fcd34d;background:#3b0a14"><span class="hv-scene-tag" style="color:#fde68a">ROYAL INVITE</span><span class="hv-scene-title">Haldi • Sangeet • RSVP</span></div></div>`,
    'holi-splash': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper"><span style="font-size:1.8rem;display:block">🎨 💖 💛 💙</span><span class="hv-scene-title">Gulal Splash</span></div></div>`,
    'our-edition': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper" style="letter-spacing:0.06em"><span class="hv-scene-tag" style="color:#9f1239">ISSUE NO. 01</span><span class="hv-scene-title">OUR EDITION</span><small>Flipbook Magazine</small></div></div>`,
    'open-when': `<div class="hv-scene"><div class="hv-scene-card hv-scene-card--paper"><span style="font-size:1.8rem;display:block">✉️ 💌 ✉️</span><span class="hv-scene-title">Open When…</span></div></div>`,
  };
  return scenes[tpl.id] || `<div class="hv-scene"><div class="hv-scene-card"><span style="font-size:2.2rem">${esc(tpl.emoji)}</span><span class="hv-scene-title">${escapedName}</span></div></div>`;
}

export function renderCardMedia(tpl, escapedName) {
  const cover = COVER_IMAGES[tpl.id];
  if (cover) {
    const thumb = getThumbUrl(cover);
    const srcset = getCoverSrcSet(cover);
    return `<img src="${thumb}"${srcset ? ` srcset="${srcset}" sizes="(max-width: 639px) 50vw, 400px"` : ''} alt="${escapedName}" width="480" height="360" loading="lazy" decoding="async" />`;
  }
  return buildMiniScene(tpl, escapedName);
}
