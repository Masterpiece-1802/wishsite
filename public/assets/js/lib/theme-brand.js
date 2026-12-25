/**
 * WishSite v4 — public/assets/js/lib/theme-brand.js
 * Generates bespoke SVG favicons, mobile theme-colors & brand crest metadata dynamically
 * so every live WishSite tab/icon matches the chosen template & color palette!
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
  loveflix:          { c1: '#dc2626', c2: '#09090b', ring: '#f87171', bg: '#09090b' },
  'celestial-moon':  { c1: '#312e81', c2: '#020617', ring: '#fde68a', bg: '#020617' },
  'rain-apology':    { c1: '#334155', c2: '#0f172a', ring: '#93c5fd', bg: '#0f172a' },
  'neon-arcade':     { c1: '#0891b2', c2: '#4a044e', ring: '#f0abfc', bg: '#09031f' },
  'museum-of-us':    { c1: '#78350f', c2: '#18181b', ring: '#fcd34d', bg: '#18181b' },
  'mystery-box':     { c1: '#9d5014', c2: '#1a0f2e', ring: '#facc15', bg: '#1a0f2e' },
  'balloon-release': { c1: '#273264', c2: '#0b1636', ring: '#f59e0b', bg: '#0b1636' },
  'countdown-reveal':{ c1: '#7c1c5a', c2: '#090b1d', ring: '#fde047', bg: '#090b1d' },
  letter:            { c1: '#b45309', c2: '#7c2d12', ring: '#fde68a', bg: '#fbf4ea' },
  'digital-bouquet': { c1: '#db2777', c2: '#166534', ring: '#fbcfe8', bg: '#fdf2f8' },
  'runaway-proposal':{ c1: '#e11d6b', c2: '#9f1239', ring: '#fef08a', bg: '#ffe4ec' },
  'blow-candle':     { c1: '#9b1c5a', c2: '#2a1050', ring: '#ffb74d', bg: '#160d2b' },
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
