/**
 * WishSite v13 — public/assets/js/core/search-palette.js
 * Cmd+K / Ctrl+K / "/" instant search palette across all 37 chapters, 32 stories,
 * 20 occasions, free tools, guides & quick actions (EN + HI + Hinglish keywords).
 */
import { OCCASIONS, TEMPLATES, formatPrice } from '/assets/js/lib/registry.js?v=20.0';
import { EXPERIENCES } from '/assets/js/lib/experiences.js?v=18.0';
import { trackEvent } from '/assets/js/core/analytics.js?v=20.0';

const HINGLISH_SYNONYMS = {
  janamdin: 'birthday',
  bday: 'birthday',
  shaadi: 'wedding',
  shadi: 'wedding',
  vivah: 'wedding',
  maafi: 'sorry',
  mafi: 'sorry',
  gussa: 'sorry',
  pyar: 'valentines',
  pyaar: 'valentines',
  prem: 'valentines',
  dost: 'friendship',
  dosti: 'friendship',
  yaar: 'friendship',
  saal: 'anniversary',
  salgirah: 'anniversary',
  maa: 'mothers-day',
  mummy: 'mothers-day',
  papa: 'fathers-day',
  dad: 'fathers-day',
  behen: 'siblings',
  bhai: 'siblings',
  rakhi: 'siblings',
  patang: 'makar-sankranti',
  kite: 'makar-sankranti',
  sankranti: 'makar-sankranti',
  uttarayan: 'makar-sankranti',
  diya: 'diwali-diyas',
  diwali: 'festivals',
  holi: 'holi-splash',
  ravan: 'dussehra-victory',
  dussehra: 'dussehra-victory',
  newspaper: 'parents-tribune',
  akhbar: 'parents-tribune',
  roast: 'roast',
  coupon: 'coupon-deck',
  shagun: 'coupon-deck',
  cake: 'blow-candle',
  letter: 'letter',
  khat: 'letter',
};

const QUICK_LINKS = [
  { group: 'Tools & Guides', emoji: '🧰', title: 'Free Celebration Tools (5 Tools)', sub: 'Wish writer, countdown PNG, QR maker, monogram', href: '/tools', kw: 'tools free qr monogram countdown calculator' },
  { group: 'Tools & Guides', emoji: '📖', title: 'Wishes & Celebration Guides', sub: '12 copy-ready English, Hindi & Hinglish guides', href: '/guides', kw: 'guides wishes shayari messages quotes' },
  { group: 'Tools & Guides', emoji: '🤝', title: 'Partner & Affiliate Program', sub: 'Earn 20% for cake shops, florists & creators', href: '/partners', kw: 'partner affiliate cake shop florist earn' },
  { group: 'Tools & Guides', emoji: '📊', title: 'Partner Balance Login', sub: 'Check live referral earnings & request UPI payout', href: '/partner-dashboard', kw: 'partner dashboard balance login payout upi' },
  { group: 'Tools & Guides', emoji: '💌', title: 'My Published Wishes', sub: 'Reopen your live links, receipts & Manage pages', href: '/my-wishes', kw: 'my wishes published saved receipt manage link' },
  { group: 'Tools & Guides', emoji: '💎', title: 'Pricing (₹49–₹199 One-Time)', sub: '30 days to 2 years + optional Keep Forever', href: '/pricing', kw: 'pricing cost money plans forever' },
  { group: 'Tools & Guides', emoji: '❓', title: 'FAQ & Support', sub: 'How it works, privacy & audio license', href: '/faq', kw: 'faq help support question' },
];

let overlayEl = null;
let inputEl = null;
let listEl = null;
let allItems = [];
let initialized = false;

const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function buildIndex() {
  const items = [];
  for (const exp of EXPERIENCES) {
    items.push({
      group: 'Stories',
      emoji: (TEMPLATES.find((t) => t.id === exp.primaryTemplate) || {}).emoji || '✨',
      title: exp.title.en,
      sub: `${exp.chapterCount} Ch · ${formatPrice(exp.price, 'en-IN')} · ${exp.title.hi}`,
      href: `/create/${encodeURIComponent(exp.occasions[0] || 'birthday')}/${encodeURIComponent(exp.primaryTemplate)}?exp=${encodeURIComponent(exp.id)}`,
      kw: `${exp.id} ${exp.title.en} ${exp.title.hi} ${exp.tagline.en} ${exp.occasions.join(' ')} ${exp.chapters.join(' ')}`.toLowerCase(),
    });
  }
  for (const occ of OCCASIONS) {
    items.push({
      group: 'Occasions',
      emoji: occ.emoji,
      title: occ.label.en,
      sub: `${occ.label.hi} · Browse stories`,
      href: `/create/${encodeURIComponent(occ.id)}`,
      kw: `${occ.id} ${occ.label.en} ${occ.label.hi}`.toLowerCase(),
    });
  }
  for (const tpl of TEMPLATES) {
    items.push({
      group: 'Chapter Demos',
      emoji: tpl.emoji,
      title: `${tpl.name.en} (Live Demo)`,
      sub: `${tpl.name.hi} · Try interactive preview`,
      href: `/e/demo-${encodeURIComponent(tpl.id)}`,
      kw: `${tpl.id} ${tpl.name.en} ${tpl.name.hi} ${tpl.description.en} demo`.toLowerCase(),
    });
  }
  return [...items, ...QUICK_LINKS];
}

function renderResults(query) {
  if (!listEl) return;
  const raw = String(query || '').trim().toLowerCase();
  const mapped = HINGLISH_SYNONYMS[raw] || raw;
  const hits = !raw
    ? allItems.slice(0, 12)
    : allItems.filter((it) => it.kw.includes(raw) || (mapped !== raw && it.kw.includes(mapped))).slice(0, 16);

  if (!hits.length) {
    listEl.innerHTML = `<div class="ws-sp-empty">No matches for “${esc(query)}”. Try “birthday”, “diwali”, “sankranti”, “valentines”, “sorry”, or “maafi”.</div>`;
    return;
  }

  listEl.innerHTML = hits.map((it) => `
    <a class="ws-sp-item" href="${esc(it.href)}">
      <span class="ws-sp-ico" aria-hidden="true">${esc(it.emoji)}</span>
      <span class="ws-sp-txt">
        <strong>${esc(it.title)}</strong>
        <small>${esc(it.sub)}</small>
      </span>
      <span class="ws-sp-tag">${esc(it.group)}</span>
    </a>
  `).join('');
}

function ensureDom() {
  if (overlayEl) return;
  overlayEl = document.createElement('div');
  overlayEl.className = 'ws-sp-backdrop';
  overlayEl.id = 'ws-search-palette';
  overlayEl.hidden = true;
  overlayEl.setAttribute('role', 'dialog');
  overlayEl.setAttribute('aria-modal', 'true');
  overlayEl.setAttribute('aria-label', 'Search WishSite');
  overlayEl.innerHTML = `
    <div class="ws-sp-modal">
      <div class="ws-sp-head">
        <span aria-hidden="true">🔍</span>
        <input type="search" id="ws-sp-input" placeholder="Search stories, demos, tools, Hinglish (shaadi, maafi, patang)…" autocomplete="off" />
        <button type="button" class="ws-sp-close" id="ws-sp-close" aria-label="Close search">ESC</button>
      </div>
      <div class="ws-sp-list" id="ws-sp-list"></div>
    </div>
  `;
  document.body.appendChild(overlayEl);
  inputEl = overlayEl.querySelector('#ws-sp-input');
  listEl = overlayEl.querySelector('#ws-sp-list');

  overlayEl.querySelector('#ws-sp-close').addEventListener('click', closeSearchPalette);
  overlayEl.addEventListener('click', (e) => { if (e.target === overlayEl) closeSearchPalette(); });
  inputEl.addEventListener('input', () => renderResults(inputEl.value));
}

export function openSearchPalette() {
  if (!allItems.length) allItems = buildIndex();
  ensureDom();
  overlayEl.hidden = false;
  document.body.style.overflow = 'hidden';
  renderResults(inputEl.value);
  setTimeout(() => inputEl && inputEl.focus(), 20);
  trackEvent('search_open', 'palette');
}

export function closeSearchPalette() {
  if (!overlayEl || overlayEl.hidden) return;
  overlayEl.hidden = true;
  document.body.style.overflow = '';
}

export function initSearchPalette() {
  if (initialized) return;
  initialized = true;
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlayEl && !overlayEl.hidden) closeSearchPalette();
      else openSearchPalette();
    } else if (e.key === '/' && !typing && !(overlayEl && !overlayEl.hidden)) {
      e.preventDefault();
      openSearchPalette();
    } else if (e.key === 'Escape' && overlayEl && !overlayEl.hidden) {
      closeSearchPalette();
    }
  });
}
