/**
 * WishSite v9 — public/assets/js/lib/theme-brand.js
 * Generates bespoke SVG favicons, mobile theme-colors & brand crest metadata dynamically
 * so every live WishSite tab/icon matches ALL 37 templates & color palettes.
 */

const PALETTE_SWATCHES = {
  default:         { c1: '#c8135b', c2: '#3b0b4f', ring: '#f2c166', bg: '#160d2b' },
  'royal-rose':    { c1: '#e11d48', c2: '#4c0519', ring: '#fda4af', bg: '#1f0710' },
  'midnight-gold': { c1: '#1e1b4b', c2: '#09090b', ring: '#facc15', bg: '#0b0a1f' },
  'emerald-dream': { c1: '#059669', c2: '#022c22', ring: '#a7f3d0', bg: '#051f19' },
  'sunset-peach':  { c1: '#ea580c', c2: '#9f1239', ring: '#fed7aa', bg: '#210c14' },
  'lavender-sky':  { c1: '#7c3aed', c2: '#0c4a6e', ring: '#bae6fd', bg: '#110c2b' },
};

const TEMPLATE_ACCENTS = {
  'blow-candle':         { c1: '#9b1c5a', c2: '#2a1050', ring: '#ffb74d', bg: '#160d2b' },
  'runaway-proposal':    { c1: '#e11d6b', c2: '#9f1239', ring: '#fef08a', bg: '#2a0918' },
  'digital-bouquet':     { c1: '#db2777', c2: '#166534', ring: '#fbcfe8', bg: '#1e0e1e' },
  'reasons-why':         { c1: '#be123c', c2: '#4c0519', ring: '#fda4af', bg: '#1d0710' },
  'pop-balloons':        { c1: '#ec4899', c2: '#5b21b6', ring: '#fde047', bg: '#1a0a2e' },
  'fortune-card':        { c1: '#6d28d9', c2: '#1e1b4b', ring: '#facc15', bg: '#120a2a' },
  letter:                { c1: '#b45309', c2: '#7c2d12', ring: '#fde68a', bg: '#241409' },
  'rain-apology':        { c1: '#334155', c2: '#0f172a', ring: '#93c5fd', bg: '#0f172a' },
  'photo-jigsaw':        { c1: '#0284c7', c2: '#312e81', ring: '#bae6fd', bg: '#0f1530' },
  'friendship-contract': { c1: '#0f766e', c2: '#134e4a', ring: '#fcd34d', bg: '#071f1d' },
  roast:                 { c1: '#ea580c', c2: '#7f1d1d', ring: '#fde047', bg: '#230b09' },
  'memory-lane':         { c1: '#92400e', c2: '#3b1d12', ring: '#f2c166', bg: '#1e110c' },
  'jar-of-firsts':       { c1: '#ca8a04', c2: '#78350f', ring: '#fef08a', bg: '#211508' },
  'balloon-release':     { c1: '#273264', c2: '#0b1636', ring: '#f59e0b', bg: '#0b1636' },
  loveflix:              { c1: '#dc2626', c2: '#09090b', ring: '#f87171', bg: '#09090b' },
  'celestial-moon':      { c1: '#312e81', c2: '#020617', ring: '#fde68a', bg: '#020617' },
  'our-wrapped':         { c1: '#15803d', c2: '#1e1b4b', ring: '#a3e635', bg: '#091420' },
  'neon-arcade':         { c1: '#0891b2', c2: '#4a044e', ring: '#f0abfc', bg: '#09031f' },
  'museum-of-us':        { c1: '#78350f', c2: '#18181b', ring: '#fcd34d', bg: '#18181b' },
  'mystery-box':         { c1: '#9d5014', c2: '#1a0f2e', ring: '#facc15', bg: '#1a0f2e' },
  'cinematic-trailer':   { c1: '#7f1d1d', c2: '#09090b', ring: '#f2c166', bg: '#0a070c' },
  'countdown-reveal':    { c1: '#7c1c5a', c2: '#090b1d', ring: '#fde047', bg: '#090b1d' },
  guestbook:             { c1: '#a21caf', c2: '#3b0764', ring: '#f5d0fe', bg: '#1c072d' },
  'puzzle-path':         { c1: '#4338ca', c2: '#1e1b4b', ring: '#a5b4fc', bg: '#0f0e2c' },
  'diwali-diyas':        { c1: '#c2410c', c2: '#36130b', ring: '#fde047', bg: '#210c1c' },
  'karwa-chauth-moon':   { c1: '#9f1239', c2: '#1c0a2a', ring: '#fde68a', bg: '#0d0a1f' },
  'rakhi-bond':          { c1: '#be123c', c2: '#7c2d12', ring: '#fcd34d', bg: '#260b16' },
  'shaadi-invite':       { c1: '#881337', c2: '#3f0c1d', ring: '#f2c166', bg: '#230812' },
  'holi-splash':         { c1: '#ec4899', c2: '#06b6d4', ring: '#fef08a', bg: '#160928' },
  'our-edition':         { c1: '#4c1d95', c2: '#160c1f', ring: '#f2c166', bg: '#160c1f' },
  'open-when':           { c1: '#b45309', c2: '#3f1d38', ring: '#fde68a', bg: '#1d0e22' },
  'darkroom-pact':       { c1: '#7f1d1d', c2: '#160506', ring: '#fbbf24', bg: '#160506' },
  'coupon-deck':         { c1: '#be123c', c2: '#581c87', ring: '#fde68a', bg: '#1c0a2e' },
  'dussehra-victory':    { c1: '#c2410c', c2: '#1b0614', ring: '#fde047', bg: '#1b0614' },
  'makar-sankranti':     { c1: '#0284c7', c2: '#c2410c', ring: '#fde047', bg: '#0c2340' },
  'valentines-week':     { c1: '#be123c', c2: '#4c0519', ring: '#fda4af', bg: '#220612' },
  'parents-tribune':     { c1: '#78350f', c2: '#292524', ring: '#f5e6c8', bg: '#f5ecd7' },
};

export function getThemeColors(templateId, paletteId = 'default') {
  if (paletteId && paletteId !== 'default' && PALETTE_SWATCHES[paletteId]) {
    return PALETTE_SWATCHES[paletteId];
  }
  return TEMPLATE_ACCENTS[templateId] || PALETTE_SWATCHES.default;
}

export function buildThemedFaviconDataUri(emoji = '✨', templateId = 'blow-candle', paletteId = 'default') {
  const { c1, c2, ring } = getThemeColors(templateId, paletteId);
  const safeEmoji = String(emoji || '✨').replace(/[<>&"']/g, '').slice(0, 4);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>` +
    `</linearGradient></defs>` +
    `<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#g)" stroke="${ring}" stroke-width="3"/>` +
    `<text x="32" y="34" font-size="34" text-anchor="middle" dominant-baseline="central">${safeEmoji}</text>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function applyDynamicBrand({ emoji, templateId, paletteId, themeColor, title }) {
  const colors = getThemeColors(templateId, paletteId);
  const uri = buildThemedFaviconDataUri(emoji, templateId, paletteId);
  const finalThemeColor = themeColor || colors.bg;

  // Swap favicon link(s) dynamically so tab matches the wish theme
  document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach((el) => el.remove());
  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.type = 'image/svg+xml';
  icon.href = uri;
  document.head.appendChild(icon);

  const apple = document.querySelector('link[rel="apple-touch-icon"]');
  if (apple) apple.href = uri;

  let metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  metaTheme.setAttribute('content', finalThemeColor);

  // Also update any themed loader crest inside the shell
  const crest = document.getElementById('ws-brand-crest');
  if (crest) {
    crest.style.background = `linear-gradient(135deg, ${colors.c1}, ${colors.c2})`;
    crest.style.borderColor = colors.ring;
    crest.textContent = emoji || '✨';
  }
  if (title) document.title = title;
  return { uri, colors };
}
