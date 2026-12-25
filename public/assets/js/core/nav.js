/**
 * WishSite v9 — public/assets/js/core/nav.js
 * Single universal dark-velvet navigation bar, mobile drawer & rich bilingual 4-column
 * luxury footer across EVERY WishSite page (except live /e/ and /preview/ wishes).
 */

import I18n from '/assets/js/core/i18n.js?v=10.0';
import { applySecondaryPageLang } from '/assets/js/core/page-i18n.js?v=10.0';

const LINKS = [
  { href: '/', label: { en: 'Home', hi: 'होम' }, exact: true },
  { href: '/create', label: { en: 'Occasions', hi: 'अवसर' } },
  { href: '/create/new-year', label: { en: '🎆 NY 2027', hi: '🎆 नया साल 2027' }, accent: true },
  { href: '/#experiences', label: { en: 'Experiences', hi: 'कहानियाँ' } },
  { href: '/pricing', label: { en: 'Pricing', hi: 'कीमत' } },
  { href: '/faq', label: { en: 'FAQ', hi: 'सवाल' } },
];

function isLiveWishRoute() {
  const p = window.location.pathname;
  return p.startsWith('/e/') || p.startsWith('/preview/');
}

function isBuilderRoute() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[0] === 'create' && parts.length >= 3;
}

function isActive(href, exact = false) {
  const path = window.location.pathname;
  if (href.startsWith('/#')) return false;
  if (exact) return path === href;
  if (href === '/create' && path === '/create') return true;
  if (href !== '/create' && path.startsWith(href)) return true;
  return false;
}

function activeLang() {
  const cur = I18n && typeof I18n.getLang === 'function' ? I18n.getLang() : localStorage.getItem('wishsite-lang');
  return cur === 'hi' ? 'hi' : 'en';
}

function renderNav() {
  const host = document.querySelector('header.ws-nav, header.site-header');
  if (!host || isLiveWishRoute()) return;

  const lang = activeLang();
  const createLabel = lang === 'hi' ? 'बनाएँ →' : 'Create →';
  const mobileCta = lang === 'hi' ? 'अपनी कहानी बनाएँ ✨' : 'Create a Story ✨';

  host.className = 'ws-nav';
  host.setAttribute('role', 'banner');
  host.innerHTML = `
    <div class="ws-nav__inner">
      <a href="/" class="ws-brand" aria-label="WishSite home">
        <img src="/assets/images/wishsite-mark.svg?v=10.0" alt="WishSite" width="34" height="34" />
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
        <div class="ws-drawer__head">
          <span>${lang === 'hi' ? 'मेनू' : 'Menu'}</span>
          <button type="button" class="ws-drawer__close" id="ws-drawer-close" aria-label="${lang === 'hi' ? 'मेनू बंद करें' : 'Close menu'}">✕</button>
        </div>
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
  const closeBtn = drawer.querySelector('#ws-drawer-close');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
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

function renderFooter() {
  if (isLiveWishRoute()) return;

  const year = new Date().getFullYear();
  const lang = activeLang();
  const hi = lang === 'hi';
  let footer = document.querySelector('footer.ws-footer, footer.site-footer');

  if (!footer) {
    footer = document.createElement('footer');
    document.body.appendChild(footer);
  }

  footer.setAttribute('role', 'contentinfo');

  // Compact luxury footer inside the interactive Builder workspace
  if (isBuilderRoute()) {
    footer.className = 'ws-footer ws-footer--compact';
    footer.innerHTML = `
      <div class="ws-container ws-footer__bottom">
        <span>© ${year} WishSite · ${hi ? 'निर्माता' : 'Developed by'} <a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></span>
        <span class="ws-footer__meta">
          <a href="/pricing">${hi ? 'कीमत' : 'Pricing'}</a>
          <a href="/faq">${hi ? 'सवाल' : 'FAQ'}</a>
          <a href="/contact">${hi ? 'सहायता' : 'Support'}</a>
          <a href="/privacy">${hi ? 'गोपनीयता' : 'Privacy'}</a>
        </span>
      </div>
    `;
    return;
  }

  footer.className = 'ws-footer';
  const showCtaBand = window.location.pathname !== '/create' && window.location.pathname !== '/thanks';
  footer.innerHTML = `
    <div class="ws-container">
      ${showCtaBand ? `
      <div class="ws-footer__cta">
        <div>
          <strong>${hi ? 'अगले ख़ास पल के लिए तैयार?' : 'Ready to craft their unforgettable link?'}</strong>
          <span>${hi ? '29 मल्टी-चैप्टर कहानियाँ · मुफ़्त प्रीव्यू · ₹49 से स्थायी लिंक' : '29 multi-chapter stories · Free preview · Permanent link from ₹49'}</span>
        </div>
        <a href="/create" class="ws-btn ws-btn--gold ws-btn--sm">${hi ? 'कहानी बनाएँ ✨' : 'Create a WishSite →'}</a>
      </div>` : ''}
      <div class="ws-footer__grid">
        <div class="ws-footer__brand">
          <a href="/" class="ws-brand" aria-label="WishSite home">
            <img src="/assets/images/wishsite-mark.svg?v=10.0" alt="WishSite" width="36" height="36" />
            <span class="ws-brand-text">WishSite</span>
          </a>
          <p>${hi
            ? 'अपने ख़ास लोगों के साथ जश्न मनाने का नया तरीका। 4–10 अध्यायों की इंटरैक्टिव वेबसाइट — निर्माता '
            : 'A new way to celebrate with your important ones. Multi-chapter interactive celebration websites developed by '}<a href="https://rupraj.co.in" target="_blank" rel="noopener" class="rupraj-link">Rupraj (rupraj.co.in)</a>.</p>
          <div class="ws-footer__trust">
            <span class="ws-footer__chip">🔒 ${hi ? 'सुरक्षित Razorpay' : 'Razorpay Secured'}</span>
            <span class="ws-footer__chip">♾️ ${hi ? 'स्थायी लिंक' : 'Permanent Links'}</span>
            <span class="ws-footer__chip">🇮🇳 ${hi ? 'भारत में निर्मित' : 'Made in India'}</span>
          </div>
        </div>

        <div class="ws-footer__col">
          <h4>${hi ? 'एक्सप्लोर करें' : 'Explore'}</h4>
          <ul>
            <li><a href="/create">${hi ? 'नया विश बनाएँ' : 'Create a wish'}</a></li>
            <li><a href="/create/new-year" class="is-ny">${hi ? '🎆 नया साल 2027' : '🎆 New Year 2027'}</a></li>
            <li><a href="/#experiences">${hi ? '34 अध्याय · 29 कहानियाँ' : '34 Chapters · 29 Stories'}</a></li>
            <li><a href="/pricing">${hi ? 'कीमतें' : 'Pricing'}</a></li>
            <li><a href="/faq">${hi ? 'सवाल-जवाब' : 'FAQ'}</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h4>${hi ? 'लोकप्रिय अवसर' : 'Occasions'}</h4>
          <ul>
            <li><a href="/create/birthday">${hi ? '🎂 जन्मदिन' : '🎂 Birthday'}</a></li>
            <li><a href="/create/anniversary">${hi ? '💑 सालगिरह' : '💑 Anniversary'}</a></li>
            <li><a href="/create/wedding">${hi ? '💒 शादी' : '💒 Wedding'}</a></li>
            <li><a href="/create/festivals">${hi ? '🪔 त्योहार (दिवाली/राखी)' : '🪔 Festivals &amp; Diwali'}</a></li>
            <li><a href="/create/sorry">${hi ? '🌧️ माफ़ी' : '🌧️ Apology'}</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h4>${hi ? 'कंपनी व सहायता' : 'Company'}</h4>
          <ul>
            <li><a href="/about">${hi ? 'हमारे बारे में' : 'About WishSite'}</a></li>
            <li><a href="/contact">${hi ? 'संपर्क व सहायता' : 'Contact support'}</a></li>
            <li><a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></li>
            <li><a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h4>${hi ? 'नीतियाँ व क़ानूनी' : 'Policies & Legal'}</h4>
          <ul>
            <li><a href="/privacy">${hi ? 'गोपनीयता नीति' : 'Privacy Policy'}</a></li>
            <li><a href="/terms">${hi ? 'नियम व शर्तें' : 'Terms & Conditions'}</a></li>
            <li><a href="/refund">${hi ? 'रिफ़ंड व रद्दीकरण' : 'Refund & Cancellation'}</a></li>
            <li><a href="/shipping">${hi ? 'शिपिंग व डिलीवरी' : 'Shipping & Delivery'}</a></li>
          </ul>
        </div>
      </div>

      <div class="ws-footer__bottom">
        <span>© ${year} WishSite · ${hi ? 'निर्माता' : 'Developed by'} <a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></span>
        <span class="ws-footer__meta">
          <span>${hi ? 'प्यार से भारत में निर्मित 🇮🇳' : 'Made with care in India 🇮🇳'}</span>
          <button type="button" class="ws-footer__top" id="ws-back-to-top" aria-label="${hi ? 'ऊपर जाएँ' : 'Back to top'}">↑ ${hi ? 'ऊपर' : 'Top'}</button>
        </span>
      </div>
    </div>
  `;

  const topBtn = footer.querySelector('#ws-back-to-top');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function renderSavedDraftBar() {
  if (isLiveWishRoute() || isBuilderRoute()) return;
  if (sessionStorage.getItem('ws-draft-bar-dismissed') === '1') return;
  document.getElementById('ws-draft-bar')?.remove();
  try {
    let best = null;
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i) || '';
      if (!k.startsWith('wishsite:v1:draft:') && !k.includes('builder:v2:')) continue;
      const raw = JSON.parse(localStorage.getItem(k) || 'null');
      const d = raw && (raw.data || raw.value || raw);
      if (!d || typeof d !== 'object' || (!d.name && !d.message)) continue;
      const ts = Number((raw && (raw.updatedAt || raw.savedAt)) || d.savedAt || 0) || 0;
      if (!best || ts >= best.ts) best = { d, ts };
    }
    if (!best || !best.d.occasion || !best.d.template) return;
    const hi = activeLang() === 'hi';
    const name = String(best.d.name || (hi ? 'आपका सरप्राइज़' : 'your surprise')).slice(0, 28);
    const bar = document.createElement('div');
    bar.id = 'ws-draft-bar';
    bar.className = 'ws-draft-bar';
    const link = document.createElement('a');
    link.href = `/create/${encodeURIComponent(best.d.occasion)}/${encodeURIComponent(best.d.template)}`;
    link.className = 'ws-draft-bar__link';
    link.textContent = hi
      ? `💌 ${name} के लिए आपका ड्राफ़्ट सेव है — जारी रखें →`
      : `💌 Continue your surprise for ${name} →`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-draft-bar__close';
    btn.setAttribute('aria-label', hi ? 'बंद करें' : 'Dismiss');
    btn.textContent = '✕';
    btn.addEventListener('click', () => {
      sessionStorage.setItem('ws-draft-bar-dismissed', '1');
      bar.remove();
    });
    bar.appendChild(link);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  } catch (_) {}
}

async function bootChrome() {
  try {
    if (I18n && typeof I18n.init === 'function') await I18n.init();
  } catch (_) {}
  renderNav();
  renderFooter();
  renderSavedDraftBar();
  applySecondaryPageLang(activeLang());
  if (I18n && typeof I18n.onChange === 'function') {
    I18n.onChange(() => {
      renderNav();
      renderFooter();
      renderSavedDraftBar();
      applySecondaryPageLang(activeLang());
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootChrome, { once: true });
} else {
  bootChrome();
}
