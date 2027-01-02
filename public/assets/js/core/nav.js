/**
 * WishSite v14 — public/assets/js/core/nav.js
 * Universal dark-velvet nav bar, Cmd+K search, mobile drawer, authentic 8-language switcher,
 * My Wishes vault link, 30-day partner referral attribution, offline SW & visitor counter.
 */

import I18n from '/assets/js/core/i18n.js?v=18.0';
import { applySecondaryPageLang } from '/assets/js/core/page-i18n.js?v=19.3';
import { initSearchPalette, openSearchPalette } from '/assets/js/core/search-palette.js?v=20.7.1';
import { initScrollUtilities } from '/assets/js/core/scroll-rail.js?v=18.0';
import { recordVisitOncePerSession, trackEvent } from '/assets/js/core/analytics.js?v=20.0';
import { REGIONAL_LANGS, getActiveRegionalCode, setRegionalCode, applyRegionalOverlay, restoreRegionalOverlay } from '/assets/js/core/regional-langs.js?v=20.5';
import { getMyWishes } from '/assets/js/core/my-wishes.js?v=18.0';

let chromeEventsBound = false;

const LINKS = [
  { href: '/', label: { en: 'Home', hi: 'होम' }, exact: true },
  { href: '/create/', label: { en: 'Occasions', hi: 'अवसर' } },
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
  if ((href === '/create' || href === '/create/') && (path === '/create' || path === '/create/')) return true;
  if (href !== '/create' && href !== '/create/' && path.startsWith(href)) return true;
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
  const hi = lang === 'hi';
  const curReg = getActiveRegionalCode();
  const activePack = REGIONAL_LANGS.find((l) => l.code === curReg) || REGIONAL_LANGS[0];
  const createLabel = hi ? 'बनाएँ →' : 'Create →';
  const wishCount = getMyWishes().length;

  host.className = 'ws-nav';
  host.setAttribute('role', 'banner');
  host.innerHTML = `
    <div class="ws-nav__inner">
      <a href="/" class="ws-brand" aria-label="WishSite home">
        <img src="/assets/images/wishsite-mark.svg?v=18.0" alt="WishSite" width="34" height="34" />
        <span class="ws-brand-text">WishSite</span>
      </a>
      <nav class="ws-nav__links" aria-label="Primary navigation">
        ${LINKS.map((l) => `<a href="${l.href}" class="${l.accent ? 'ws-nav-ny' : ''}${isActive(l.href, l.exact) ? ' is-current' : ''}">${l.label[lang]}</a>`).join('')}
      </nav>
      <div class="ws-nav__right">
        <button type="button" class="ws-nav-search" id="ws-nav-search-btn" aria-label="Search (Cmd+K)" title="Search (⌘K)">🔍</button>
        <div class="ws-lang-dd" id="ws-lang-dd">
          <button type="button" class="ws-lang-trigger" id="ws-lang-btn" aria-haspopup="true" aria-expanded="false" aria-controls="ws-lang-menu">
            <span aria-hidden="true">🌐</span>
            <span>${activePack.native}</span>
            <span aria-hidden="true" style="font-size:0.62rem;opacity:0.78">▾</span>
          </button>
          <div class="ws-lang-menu" id="ws-lang-menu" role="menu" hidden>
            ${REGIONAL_LANGS.map((rl) => `
              <button type="button" role="menuitem" class="ws-lang-opt${activePack.code === rl.code ? ' is-active' : ''}" data-lang-pick="${rl.code}">
                <span>${rl.native}</span>
                <small>${rl.label}</small>
              </button>
            `).join('')}
          </div>
        </div>
        <a href="/create/" class="ws-btn ws-btn--gold ws-btn--sm ws-nav-cta">${createLabel}</a>
      </div>
    </div>
    <div class="ws-drawer" id="ws-mobile-drawer" hidden>
      <nav class="ws-drawer__panel" aria-label="More navigation">
        <div class="ws-drawer__head">
          <span>${hi ? 'सभी पेज व विकल्प' : 'Explore WishSite'}</span>
          <button type="button" class="ws-drawer__close" id="ws-drawer-close" aria-label="${hi ? 'बंद करें' : 'Close menu'}">✕</button>
        </div>
        <div class="ws-drawer__grid">
          <a href="/tools" class="ws-drawer__link${isActive('/tools') ? ' is-current' : ''}">🧰 ${hi ? 'मुफ़्त टूल्स' : 'Tools'}</a>
          <a href="/guides" class="ws-drawer__link${isActive('/guides') ? ' is-current' : ''}">📖 ${hi ? 'गाइड' : 'Guides'}</a>
          <a href="/pricing" class="ws-drawer__link${isActive('/pricing') ? ' is-current' : ''}">💎 ${hi ? 'कीमतें' : 'Pricing'}</a>
          <a href="/faq" class="ws-drawer__link${isActive('/faq') ? ' is-current' : ''}">❓ ${hi ? 'सवाल' : 'FAQ'}</a>
        </div>
        <div class="ws-drawer__sep"></div>
        <a href="/partners" class="ws-drawer__sub">🤝 ${hi ? 'पार्टनर प्रोग्राम (20% कमाएँ)' : 'Partner Program (Earn 20%)'}</a>
        <a href="/partner-dashboard" class="ws-drawer__sub">📊 ${hi ? 'पार्टनर बैलेंस लॉगिन' : 'Partner Login & Balance'}</a>
        <a href="/my-wishes" class="ws-drawer__sub">💌 ${hi ? `मेरे विशेज़${wishCount ? ` (${wishCount})` : ''}` : `My Published Wishes${wishCount ? ` (${wishCount})` : ''}`}</a>
        <div class="ws-drawer__sep"></div>
        <a href="/about" class="ws-drawer__sub">${hi ? 'हमारे बारे में' : 'About WishSite'}</a>
        <a href="/contact" class="ws-drawer__sub">${hi ? 'संपर्क व सहायता' : 'Contact Support'}</a>
        <a href="/shipping" class="ws-drawer__sub">${hi ? 'डिलीवरी व रिफ़ंड नीति' : 'Shipping & Delivery'}</a>
        <a href="/privacy" class="ws-drawer__sub">${hi ? 'गोपनीयता व शर्तें' : 'Privacy & Terms'}</a>
      </nav>
    </div>
  `;

  const sBtn = host.querySelector('#ws-nav-search-btn');
  if (sBtn) sBtn.addEventListener('click', openSearchPalette);

  // Wire 8-Language Globe Dropdown right in the top Navbar!
  const langBtn = host.querySelector('#ws-lang-btn');
  const langMenu = host.querySelector('#ws-lang-menu');
  const closeLang = () => {
    langMenu.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
  };
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', String(open));
  });
  langMenu.querySelectorAll('[data-lang-pick]').forEach((opt) => {
    opt.addEventListener('click', async () => {
      const code = opt.dataset.langPick;
      closeLang();
      if (!code) return;
      const prevReg = getActiveRegionalCode();
      setRegionalCode(code);
      if (code === 'en' || code === 'hi') {
        const needsRestore = prevReg && prevReg !== 'en' && prevReg !== 'hi';
        if (needsRestore) restoreRegionalOverlay();
        await I18n.setLang(code, { force: needsRestore || code !== I18n.getLang() });
        // Always ensure html[lang] and dir match the chosen language after all listeners settle
        setRegionalCode(code);
        renderNav();
        renderFooter();
        renderBottomTabBar();
      } else {
        await I18n.setLang('hi', { force: false });
        setRegionalCode(code);
        renderNav();
        renderFooter();
        renderBottomTabBar();
        applyRegionalOverlay(code);
      }
      trackEvent('lang_switch', code);
    });
  });
  if (!chromeEventsBound) {
    chromeEventsBound = true;
    document.addEventListener('click', (e) => {
      const m = document.getElementById('ws-lang-menu');
      const dd = document.getElementById('ws-lang-dd');
      const b = document.getElementById('ws-lang-btn');
      if (m && !m.hidden && dd && !dd.contains(e.target)) {
        m.hidden = true;
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const d = document.getElementById('ws-mobile-drawer');
      const mt = document.getElementById('ws-tab-more');
      if (d && !d.hidden) { d.hidden = true; if (mt) mt.setAttribute('aria-expanded', 'false'); }
      const m = document.getElementById('ws-lang-menu');
      const b = document.getElementById('ws-lang-btn');
      if (m && !m.hidden) { m.hidden = true; if (b) b.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Wire More Bottom Sheet
  const drawer = host.querySelector('#ws-mobile-drawer');
  const closeDrawer = () => {
    drawer.hidden = true;
    const moreTab = document.getElementById('ws-tab-more');
    if (moreTab) moreTab.setAttribute('aria-expanded', 'false');
  };
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
  const closeBtn = drawer.querySelector('#ws-drawer-close');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
}

function renderBottomTabBar() {
  document.getElementById('ws-tabbar')?.remove();
  if (isLiveWishRoute() || isBuilderRoute()) return;

  const lang = activeLang();
  const hi = lang === 'hi';
  const wishCount = getMyWishes().length;
  const bar = document.createElement('nav');
  bar.id = 'ws-tabbar';
  bar.className = 'ws-tabbar';
  bar.setAttribute('aria-label', hi ? 'मोबाइल नेविगेशन' : 'Mobile navigation');
  bar.innerHTML = `
    <a href="/" class="ws-tab${isActive('/', true) ? ' is-active' : ''}"><span class="ico" aria-hidden="true">🏠</span><span>${hi ? 'होम' : 'Home'}</span></a>
    <a href="/create/" class="ws-tab${isActive('/create') ? ' is-active' : ''}"><span class="ico" aria-hidden="true">🎉</span><span>${hi ? 'अवसर' : 'Occasions'}</span></a>
    <a href="/create/" class="ws-tab ws-tab--create"><span class="ico" aria-hidden="true">✨</span><span>${hi ? 'बनाएँ' : 'Create'}</span></a>
    <a href="/my-wishes" class="ws-tab${isActive('/my-wishes') ? ' is-active' : ''}"><span class="ico" aria-hidden="true">💌</span><span>${hi ? 'विशेज़' : 'Wishes'}</span>${wishCount ? `<span class="ws-tab-badge">${wishCount > 9 ? '9+' : wishCount}</span>` : ''}</a>
    <button type="button" class="ws-tab" id="ws-tab-more" aria-expanded="false" aria-controls="ws-mobile-drawer"><span class="ico" aria-hidden="true">⋯</span><span>${hi ? 'और' : 'More'}</span></button>
  `;
  const moreBtn = bar.querySelector('#ws-tab-more');
  moreBtn.addEventListener('click', () => {
    const drawer = document.getElementById('ws-mobile-drawer');
    if (!drawer) return;
    const open = drawer.hidden;
    drawer.hidden = !open;
    moreBtn.setAttribute('aria-expanded', String(open));
  });
  document.body.appendChild(bar);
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
  const showCtaBand = window.location.pathname !== '/create' && window.location.pathname !== '/create/' && window.location.pathname !== '/thanks';
  footer.innerHTML = `
    <div class="ws-container">
      ${showCtaBand ? `
      <div class="ws-footer__cta">
        <div>
          <strong>${hi ? 'अगले ख़ास पल के लिए तैयार?' : 'Ready to craft their unforgettable link?'}</strong>
          <span>${hi ? '32 मल्टी-चैप्टर कहानियाँ · मुफ़्त प्रीव्यू · ₹49 से (Keep Forever विकल्प सहित)' : '32 multi-chapter stories · Free preview · From ₹49 (optional Keep Forever add-on)'}</span>
        </div>
        <a href="/create/" class="ws-btn ws-btn--gold ws-btn--sm">${hi ? 'कहानी बनाएँ ✨' : 'Create a WishSite →'}</a>
      </div>` : ''}
      <div class="ws-footer__grid">
        <div class="ws-footer__brand">
          <a href="/" class="ws-brand" aria-label="WishSite home">
            <img src="/assets/images/wishsite-mark.svg?v=18.0" alt="WishSite" width="36" height="36" />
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
          <h2>${hi ? 'एक्सप्लोर करें' : 'Explore'}</h2>
          <ul>
            <li><a href="/create/">${hi ? 'नया विश बनाएँ' : 'Create a wish'}</a></li>
            <li><a href="/my-wishes">${hi ? '💌 मेरे विशेज़' : '💌 My Wishes'}</a></li>
            <li><a href="/partners">${hi ? '🤝 पार्टनर प्रोग्राम (20%)' : '🤝 Partner Program (20%)'}</a></li>
            <li><a href="/partner-dashboard">${hi ? '📊 पार्टनर बैलेंस लॉगिन' : '📊 Partner Balance Login'}</a></li>
            <li><a href="/tools">${hi ? '🧰 मुफ़्त टूल्स' : '🧰 Free Tools'}</a></li>
            <li><a href="/guides">${hi ? '📖 विशेज़ गाइड' : '📖 Wishes Guides'}</a></li>
            <li><a href="/pricing">${hi ? 'कीमतें' : 'Pricing'}</a></li>
            <li><a href="/faq">${hi ? 'सवाल-जवाब' : 'FAQ'}</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h2>${hi ? 'लोकप्रिय अवसर' : 'Occasions'}</h2>
          <ul>
            <li><a href="/create/birthday">${hi ? '🎂 जन्मदिन' : '🎂 Birthday'}</a></li>
            <li><a href="/create/anniversary">${hi ? '💑 सालगिरह' : '💑 Anniversary'}</a></li>
            <li><a href="/create/wedding">${hi ? '💒 शादी' : '💒 Wedding'}</a></li>
            <li><a href="/create/festivals">${hi ? '🪔 त्योहार (दिवाली/राखी)' : '🪔 Festivals &amp; Diwali'}</a></li>
            <li><a href="/create/sorry">${hi ? '🌧️ माफ़ी' : '🌧️ Apology'}</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h2>${hi ? 'कंपनी व सहायता' : 'Company'}</h2>
          <ul>
            <li><a href="/about">${hi ? 'हमारे बारे में' : 'About WishSite'}</a></li>
            <li><a href="/contact">${hi ? 'संपर्क व सहायता' : 'Contact support'}</a></li>
            <li><a href="https://rupraj.co.in" target="_blank" rel="noopener">Rupraj</a></li>
            <li><a href="mailto:ruprajtech@gmail.com">ruprajtech@gmail.com</a></li>
          </ul>
        </div>

        <div class="ws-footer__col">
          <h2>${hi ? 'नीतियाँ व क़ानूनी' : 'Policies & Legal'}</h2>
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
      const prevReg = getActiveRegionalCode();
      setRegionalCode(code);
      if (code === 'en' || code === 'hi') {
        const needsRestore = prevReg && prevReg !== 'en' && prevReg !== 'hi';
        if (needsRestore) restoreRegionalOverlay();
        await I18n.setLang(code, { force: needsRestore || code !== I18n.getLang() });
        setRegionalCode(code);
        renderNav();
        renderFooter();
        renderBottomTabBar();
      } else {
        await I18n.setLang('hi', { force: false });
        setRegionalCode(code);
        renderNav();
        renderFooter();
        renderBottomTabBar();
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
  renderBottomTabBar();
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
    const runAnalytics = () => {
      trackEvent('page_view', window.location.pathname.slice(0, 40) || '/');
      hydrateVisitorCounter();
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(runAnalytics, { timeout: 2000 });
    else setTimeout(runAnalytics, 1200);
  }
  if (I18n && typeof I18n.onChange === 'function') {
    I18n.onChange(() => {
      renderNav();
      renderBottomTabBar();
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
