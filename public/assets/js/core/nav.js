/**
 * WishSite v5 — public/assets/js/core/nav.js
 * Single universal navigation bar + mobile slide-down drawer across EVERY WishSite page.
 * Fixes disappearing mobile navigation and keeps EN/HI toggle & active links consistent.
 */

import I18n from '/assets/js/core/i18n.js?v=5.0';

const LINKS = [
  { href: '/', label: { en: 'Home', hi: 'होम' }, exact: true },
  { href: '/create', label: { en: 'Occasions', hi: 'अवसर' } },
  { href: '/create/new-year', label: { en: '🎆 NY 2027', hi: '🎆 नया साल 2027' }, accent: true },
  { href: '/#experiences', label: { en: 'Experiences', hi: 'कहानियाँ' } },
  { href: '/pricing', label: { en: 'Pricing', hi: 'कीमत' } },
  { href: '/faq', label: { en: 'FAQ', hi: 'सवाल' } },
];

function isActive(href, exact = false) {
  const path = window.location.pathname;
  if (href.startsWith('/#')) return false;
  if (exact) return path === href;
  if (href === '/create' && path === '/create') return true;
  if (href !== '/create' && path.startsWith(href)) return true;
  return false;
}

function renderNav() {
  const host = document.querySelector('header.ws-nav, header.site-header');
  if (!host) return;
  // Never replace the live wish celebration shell
  if (window.location.pathname.startsWith('/e/') || window.location.pathname.startsWith('/preview/')) return;

  const lang = (I18n && typeof I18n.getLang === 'function' ? I18n.getLang() : localStorage.getItem('wishsite-lang')) === 'hi' ? 'hi' : 'en';
  const createLabel = lang === 'hi' ? 'बनाएँ →' : 'Create →';
  const mobileCta = lang === 'hi' ? 'अपनी कहानी बनाएँ ✨' : 'Create a Story ✨';

  host.className = 'ws-nav';
  host.setAttribute('role', 'banner');
  host.innerHTML = `
    <div class="ws-nav__inner">
      <a href="/" class="ws-brand" aria-label="WishSite home">
        <img src="/assets/images/wishsite-mark.svg?v=6.0" alt="WishSite" width="34" height="34" />
        <span class="ws-brand-text">WishSite</span>
      </a>
      <nav class="ws-nav__links" aria-label="Primary navigation">
        ${LINKS.map((l) => `<a href="${l.href}" class="${l.accent ? 'ws-nav-ny' : ''}${isActive(l.href, l.exact) ? ' is-current' : ''}">${l.label[lang]}</a>`).join('')}
      </nav>
      <div class="ws-nav__right">
        <div class="ws-lang-pill" role="group" aria-label="Language">
          <button type="button" class="lang-btn" data-lang="en" aria-pressed="${lang === 'en'}">EN</button>
          <button type="button" class="lang-btn" data-lang="hi" aria-pressed="${lang === 'hi'}">हिं</button>
        </div>
        <a href="/create" class="ws-btn ws-btn--gold ws-btn--sm ws-nav-cta">${createLabel}</a>
        <button type="button" class="ws-burger" id="ws-burger-btn" aria-label="Open menu" aria-expanded="false" aria-controls="ws-mobile-drawer">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
    <div class="ws-drawer" id="ws-mobile-drawer" hidden>
      <nav class="ws-drawer__panel" aria-label="Mobile navigation">
        ${LINKS.map((l) => `<a href="${l.href}" class="ws-drawer__link${l.accent ? ' is-ny' : ''}${isActive(l.href, l.exact) ? ' is-current' : ''}">${l.href === '/' ? (lang === 'hi' ? '🏠 होम' : '🏠 Home') : l.label[lang]}</a>`).join('')}
        <div class="ws-drawer__sep"></div>
        <a href="/about" class="ws-drawer__sub">${lang === 'hi' ? 'हमारे बारे में' : 'About'}</a>
        <a href="/contact" class="ws-drawer__sub">${lang === 'hi' ? 'संपर्क करें' : 'Contact Support'}</a>
        <a href="/shipping" class="ws-drawer__sub">${lang === 'hi' ? 'डिलीवरी नीति' : 'Shipping & Delivery'}</a>
        <a href="/create" class="ws-btn ws-btn--rose ws-btn--full" style="margin-top:10px">${mobileCta}</a>
      </nav>
    </div>
  `;

  // Wire mobile drawer toggle
  const burger = host.querySelector('#ws-burger-btn');
  const drawer = host.querySelector('#ws-mobile-drawer');
  const closeDrawer = () => {
    drawer.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    burger.classList.remove('is-open');
  };
  burger.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.classList.toggle('is-open', open);
  });
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });

  // Wire unified EN/HI toggle
  host.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.lang;
      if (!next || next === I18n.getLang()) return;
      await I18n.setLang(next);
    });
  });
}

async function bootNav() {
  try {
    if (I18n && typeof I18n.init === 'function') await I18n.init();
  } catch (_) {}
  renderNav();
  if (I18n && typeof I18n.onChange === 'function') {
    I18n.onChange(() => renderNav());
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootNav, { once: true });
} else {
  bootNav();
}
