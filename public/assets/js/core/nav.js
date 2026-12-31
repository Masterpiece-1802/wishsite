/**
 * WishSite v14 — public/assets/js/core/nav.js
 * Universal dark-velvet nav bar, Cmd+K search, mobile drawer, authentic 8-language switcher,
 * My Wishes vault link, 30-day partner referral attribution, offline SW & visitor counter.
 */

import I18n from '/assets/js/core/i18n.js?v=14.0';
import { applySecondaryPageLang } from '/assets/js/core/page-i18n.js?v=14.0';
import { initSearchPalette, openSearchPalette } from '/assets/js/core/search-palette.js?v=14.0';
import { initScrollUtilities } from '/assets/js/core/scroll-rail.js?v=14.0';
import { recordVisitOncePerSession, trackEvent } from '/assets/js/core/analytics.js?v=14.0';
import { REGIONAL_LANGS, getActiveRegionalCode, setRegionalCode, applyRegionalOverlay } from '/assets/js/core/regional-langs.js?v=14.0';
import { getMyWishes } from '/assets/js/core/my-wishes.js?v=14.0';

const LINKS = [
  { href: '/', label: { en: 'Home', hi: 'होम' }, exact: true },
  { href: '/create', label: { en: 'Occasions', hi: 'अवसर' } },
  { href: '/tools', label: { en: 'Tools', hi: 'टूल्स' } },
  { href: '/guides', label: { en: 'Guides', hi: 'गाइड' } },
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
  const wishCount = getMyWishes().length;

  host.className = 'ws-nav';
  host.setAttribute('role', 'banner');
  host.innerHTML = `
    <div class="ws-nav__inner">
      <a href="/" class="ws-brand" aria-label="WishSite home">
        <img src="/assets/images/wishsite-mark.svg?v=14.0" alt="WishSite" width="34" height="34" />
        <span class="ws-brand-text">WishSite</span>
      </a>
      <nav class="ws-nav__links" aria-label="Primary navigation">
        ${LINKS.map((l) => `<a href="${l.href}" class="${l.accent ? 'ws-nav-ny' : ''}${isActive(l.href, l.exact) ? ' is-current' : ''}">${l.label[lang]}</a>`).join('')}
      </nav>
      <div class="ws-nav__right">
        <button type="button" class="ws-nav-search" id="ws-nav-search-btn" aria-label="Search (Cmd+K)" title="Search (⌘K)">🔍</button>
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
        <a href="/my-wishes" class="ws-drawer__sub">${lang === 'hi' ? `💌 मेरे विशेज़${wishCount ? ` (${wishCount})` : ''}` : `💌 My Wishes${wishCount ? ` (${wishCount})` : ''}`}</a>
        <a href="/partners" class="ws-drawer__sub">${lang === 'hi' ? '🤝 पार्टनर प्रोग्राम (20% कमाएँ)' : '🤝 Partner Program (Earn 20%)'}</a>
        <a href="/about" class="ws-drawer__sub">${lang === 'hi' ? 'हमारे बारे में' : 'About'}</a>
        <a href="/contact" class="ws-drawer__sub">${lang === 'hi' ? 'संपर्क करें' : 'Contact Support'}</a>
        <a href="/shipping" class="ws-drawer__sub">${lang === 'hi' ? 'डिलीवरी नीति' : 'Shipping & Delivery'}</a>
        <a href="/create" class="ws-btn ws-btn--rose ws-btn--full" style="margin-top:10px">${mobileCta}</a>
      </nav>
    </div>
  `;

  const sBtn = host.querySelector('#ws-nav-search-btn');
  if (sBtn) sBtn.addEventListener('click', openSearchPalette);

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

  // Wire unified EN/HI toggle (clears any regional override & restores LTR)
  host.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.lang;
      if (!next) return;
      setRegionalCode(next);
      if (next === I18n.getLang()) {
        renderNav();
        renderFooter();
        if (window.location.pathname === '/') window.location.reload();
        return;
      }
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
          <span>${hi ? '32 मल्टी-चैप्टर कहानियाँ · मुफ़्त प्रीव्यू · ₹49 से (Keep Forever विकल्प सहित)' : '32 multi-chapter stories · Free preview · From ₹49 (optional Keep Forever add-on)'}</span>
        </div>
        <a href="/create" class="ws-btn ws-btn--gold ws-btn--sm">${hi ? 'कहानी बनाएँ ✨' : 'Create a WishSite →'}</a>
      </div>` : ''}
      <div class="ws-footer__grid">
        <div class="ws-footer__brand">
          <a href="/" class="ws-brand" aria-label="WishSite home">
            <img src="/assets/images/wishsite-mark.svg?v=14.0" alt="WishSite" width="36" height="36" />
            <span class="ws-brand-text">WishSite</span>
          </a>
          <p>${hi
            ? 'अपने ख़ास लोगों के साथ जश्न मनाने का नया तरीका। 4–10 अध्यायों की इंटरैक्टिव वेबसाइट — निर्माता '
            : 'A new way to celebrate with your important ones. Multi-chapter interactive celebration websites developed by '}<a href="https://rupraj.co.in" target="_blank" rel="noopener" class="rupraj-link">Rupraj (rupraj.co.in)</a>.</p>
          <div class="ws-footer__trust">
            <span class="ws-footer__chip">🔒 ${hi ? 'सुरक्षित Razorpay' : 'Razorpay Secured'}</span>
            <span class="ws-footer__chip">⚡ ${hi ? 'तुरंत डिजिटल डिलीवरी' : 'Instant Delivery'}</span>
            <span class="ws-footer__chip">♾️ ${hi ? 'Keep Forever विकल्प' : 'Keep-Forever Add-On'}</span>
          </div>
        </div>

        <div class="ws-footer__col">
          <h4>${hi ? 'एक्सप्लोर करें' : 'Explore'}</h4>
          <ul>
            <li><a href="/create">${hi ? 'नया विश बनाएँ' : 'Create a wish'}</a></li>
            <li><a href="/my-wishes">${hi ? '💌 मेरे विशेज़' : '💌 My Wishes'}</a></li>
            <li><a href="/partners">${hi ? '🤝 पार्टनर प्रोग्राम (20%)' : '🤝 Partner Program (20%)'}</a></li>
            <li><a href="/tools">${hi ? '🧰 मुफ़्त टूल्स' : '🧰 Free Tools'}</a></li>
            <li><a href="/guides">${hi ? '📖 विशेज़ गाइड' : '📖 Wishes Guides'}</a></li>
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

      <div class="ws-footer__langs" aria-label="Regional language quick switcher">
        <span class="ws-footer__lang-lbl">${hi ? 'क्षेत्रीय भाषा:' : 'Region:'}</span>
        ${REGIONAL_LANGS.map((rl) => `<button type="button" class="ws-reg-pill${getActiveRegionalCode() === rl.code ? ' is-active' : ''}" data-reg="${rl.code}">${rl.native}</button>`).join('')}
      </div>

      <div class="ws-footer__bottom">
        <span>© ${year} WishSite · ${hi ? 'निर्माता' : 'Developed by'} <a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></span>
        <span class="ws-footer__meta">
          <span id="ws-visitor-pill" class="ws-visitor-pill" hidden></span>
          <span>${hi ? 'प्यार से भारत में निर्मित 🇮🇳' : 'Made with care in India 🇮🇳'}</span>
          <button type="button" class="ws-footer__top" id="ws-back-to-top" aria-label="${hi ? 'ऊपर जाएँ' : 'Back to top'}">↑ ${hi ? 'ऊपर' : 'Top'}</button>
        </span>
      </div>
    </div>
  `;

  footer.querySelectorAll('[data-reg]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.reg;
      setRegionalCode(code);
      if (code === 'en' || code === 'hi') {
        if (I18n.getLang() !== code) await I18n.setLang(code);
        else { renderNav(); renderFooter(); }
      } else {
        if (I18n.getLang() !== 'hi') await I18n.setLang('hi');
        applyRegionalOverlay(code);
      }
      trackEvent('lang_switch', code);
    });
  });

  const topBtn = footer.querySelector('#ws-back-to-top');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

async function hydrateVisitorCounter() {
  const res = await recordVisitOncePerSession();
  const pill = document.getElementById('ws-visitor-pill');
  if (pill && res && res.visible && Number(res.count) >= 500) {
    pill.textContent = `👁 ${Number(res.count).toLocaleString('en-IN')} visits`;
    pill.hidden = false;
  }
}

function capturePartnerRef() {
  try {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref && /^[a-zA-Z0-9_-]{3,24}$/.test(ref.trim())) {
      const payload = JSON.stringify({ code: ref.trim().toUpperCase(), savedAt: Date.now() });
      localStorage.setItem('wishsite:partnerRef', payload);
    }
  } catch (_) {}
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }, { once: true });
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
  capturePartnerRef();
  registerServiceWorker();
  renderNav();
  renderFooter();
  renderSavedDraftBar();
  initSearchPalette();
  initScrollUtilities();
  applySecondaryPageLang(activeLang());
  const reg = getActiveRegionalCode();
  if (reg && reg !== 'en' && reg !== 'hi') {
    setRegionalCode(reg);
    applyRegionalOverlay(reg);
  }
  if (!isLiveWishRoute()) {
    trackEvent('page_view', window.location.pathname.slice(0, 40) || '/');
    hydrateVisitorCounter();
  }
  if (I18n && typeof I18n.onChange === 'function') {
    I18n.onChange(() => {
      renderNav();
      renderFooter();
      renderSavedDraftBar();
      applySecondaryPageLang(activeLang());
      const curReg = getActiveRegionalCode();
      if (curReg && curReg !== 'en' && curReg !== 'hi') {
        setRegionalCode(curReg);
        applyRegionalOverlay(curReg);
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootChrome, { once: true });
} else {
  bootChrome();
}
