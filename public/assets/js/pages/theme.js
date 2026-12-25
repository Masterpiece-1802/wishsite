/**
 * Step 23 — public/assets/js/pages/theme.js
 * Modular WishSite Template Engine shell.
 * Loads any of the 12 interactive templates dynamically, enforces reveal-date gating,
 * manages shared lightbox, sound toggle, viral link, and Preview Mode checkout banner.
 */

import * as UI from '/assets/js/core/ui.js';
import * as FX from '/assets/js/core/fx.js';
import { getTemplateById, formatPrice } from '/assets/js/lib/registry.js';

const SHELL_I18N = {
  en: {
    loading: 'Preparing your celebration…',
    errTitle: 'This wish isn’t here',
    errBody: 'The link may be wrong, or this wish hasn’t been published yet.',
    retry: 'Try again',
    demo: 'See a demo',
    home: 'Go to WishSite',
    close: 'Close',
    prev: 'Previous photo',
    next: 'Next photo',
    photos: 'Memories',
    from: 'With love,',
    madeWith: '✨ Made with WishSite — create yours from ₹49',
    gateTitle: 'A surprise is waiting for you…',
    gateBody: (name) => `This wish for ${name} unlocks when the countdown reaches zero.`,
    gateDays: 'Days',
    gateHours: 'Hrs',
    gateMins: 'Min',
    gateSecs: 'Sec',
    gatePreviewSkip: 'Preview now (sender only)',
    previewBanner: 'Free Preview • Pay once to publish forever',
    payBtn: (price) => `Publish for ${price}`,
    paying: 'Opening checkout…',
    verifying: 'Confirming & publishing…',
    editBtn: 'Edit',
    mockPay: '⚡ Local Dev Bypass (skip Razorpay)',
    bypassing: 'Publishing…',
    soundMute: 'Mute sound',
    soundUnmute: 'Turn sound on',
  },
  hi: {
    loading: 'आपका जश्न तैयार हो रहा है…',
    errTitle: 'यह विश यहाँ नहीं है',
    errBody: 'लिंक गलत हो सकता है, या यह विश अभी पब्लिश नहीं हुआ है।',
    retry: 'फिर कोशिश करें',
    demo: 'डेमो देखें',
    home: 'WishSite पर जाएँ',
    close: 'बंद करें',
    prev: 'पिछली फ़ोटो',
    next: 'अगली फ़ोटो',
    photos: 'यादें',
    from: 'प्यार के साथ,',
    madeWith: '✨ WishSite से बनाया — अपना ₹49 से बनाएँ',
    gateTitle: 'आपके लिए एक सरप्राइज़ इंतज़ार कर रहा है…',
    gateBody: (name) => `${name} के लिए यह विश काउंटडाउन पूरा होने पर खुलेगा।`,
    gateDays: 'दिन',
    gateHours: 'घंटे',
    gateMins: 'मिनट',
    gateSecs: 'सेकंड',
    gatePreviewSkip: 'अभी प्रीव्यू देखें',
    previewBanner: 'मुफ़्त प्रीव्यू • एक बार भुगतान, हमेशा के लिए लिंक',
    payBtn: (price) => `${price} में पब्लिश करें`,
    paying: 'पेमेंट खुल रहा है…',
    verifying: 'पब्लिश हो रहा है…',
    editBtn: 'बदलें',
    mockPay: '⚡ लोकल डेव बायपास (पेमेंट स्किप करें)',
    bypassing: 'पब्लिश हो रहा है…',
    soundMute: 'आवाज़ बंद करें',
    soundUnmute: 'आवाज़ चालू करें',
  },
};

const state = {
  slug: '',
  draftId: '',
  isPreview: false,
  isDemo: false,
  lang: 'en',
  site: null,
  paymentConfig: null,
  photos: [],
  lightboxIndex: 0,
  lastFocus: null,
  gateTimerId: 0,
  cleanupTemplate: null,
};

const els = {};

const t = (key, ...args) => {
  const dict = SHELL_I18N[state.lang] || SHELL_I18N.en;
  const val = dict[key] !== undefined ? dict[key] : SHELL_I18N.en[key];
  return typeof val === 'function' ? val(...args) : val;
};

function getRouteInfo() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'preview' && parts[1]) {
    return { isPreview: true, isDemo: false, id: decodeURIComponent(parts[1]), demoTemplate: '' };
  }
  const slug = decodeURIComponent(parts[parts.length - 1] || '');
  const qs = new URLSearchParams(window.location.search);
  if (slug === 'demo' || slug.startsWith('demo-') || qs.get('demo') === '1') {
    const demoTpl = slug.startsWith('demo-') ? slug.slice(5) : qs.get('template') || 'blow-candle';
    return { isPreview: false, isDemo: true, id: slug, demoTemplate: demoTpl };
  }
  return { isPreview: false, isDemo: false, id: slug, demoTemplate: '' };
}

function cacheEls() {
  els.app = document.getElementById('app');
  els.screens = Array.from(document.querySelectorAll('[data-shell-screen]'));
  els.stage = document.getElementById('stage');
  els.loadingText = document.getElementById('loading-text');
  els.errTitle = document.getElementById('err-title');
  els.errBody = document.getElementById('err-body');
  els.btnRetry = document.getElementById('btn-retry');
  els.btnDemo = document.getElementById('btn-demo');
  els.btnHome = document.getElementById('btn-home');
  els.gateTitle = document.getElementById('gate-title');
  els.gateBody = document.getElementById('gate-body');
  els.gDays = document.getElementById('g-days');
  els.gHours = document.getElementById('g-hours');
  els.gMins = document.getElementById('g-mins');
  els.gSecs = document.getElementById('g-secs');
  els.glDays = document.getElementById('gl-days');
  els.glHours = document.getElementById('gl-hours');
  els.glMins = document.getElementById('gl-mins');
  els.glSecs = document.getElementById('gl-secs');
  els.btnGateSkip = document.getElementById('btn-gate-skip');
  els.viralWrap = document.getElementById('ws-viral-wrap');
  els.viralLink = document.getElementById('ws-viral-link');
  els.soundBtn = document.getElementById('ws-sound-btn');
  els.lightbox = document.getElementById('lightbox');
  els.lightboxImg = document.getElementById('lightbox-img');
  els.lightboxCaption = document.getElementById('lightbox-caption');
  els.lightboxClose = document.getElementById('lightbox-close');
  els.lbPrev = document.getElementById('lb-prev');
  els.lbNext = document.getElementById('lb-next');
}

function setShellScreen(name) {
  els.screens.forEach((el) => {
    el.hidden = el.dataset.shellScreen !== name;
  });
  els.app.dataset.state = name;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function bindShellUI() {
  els.btnRetry.addEventListener('click', () => load());
  els.lightboxClose.addEventListener('click', closeLightbox);
  els.lbPrev.addEventListener('click', () => stepLightbox(-1));
  els.lbNext.addEventListener('click', () => stepLightbox(1));
  els.lightbox.addEventListener('click', (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });
  FX.bindSwipe(els.lightbox, {
    onLeft: () => stepLightbox(1),
    onRight: () => stepLightbox(-1),
  });
  document.addEventListener('keydown', (e) => {
    if (!els.lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    }
  });
  els.soundBtn.addEventListener('click', () => {
    const next = !FX.isMuted();
    FX.setMuted(next);
    els.soundBtn.textContent = next ? '🔇' : '🔊';
    els.soundBtn.setAttribute('aria-label', next ? t('soundUnmute') : t('soundMute'));
  });
}

function normalizeSite(raw, fallbackId) {
  const s = raw || {};
  const photos = (Array.isArray(s.photos) ? s.photos : [])
    .map((p) => {
      if (typeof p === 'string') return { url: p, caption: '', year: '' };
      return {
        url: p.url || p.src || '',
        caption: p.caption || p.alt || '',
        year: p.year || '',
      };
    })
    .filter((p) => p.url)
    .slice(0, 10);

  const count = Math.min(12, Math.max(1, Number.parseInt(s.candleCount, 10) || 5));

  return {
    slug: s.slug || fallbackId || '',
    occasion: s.occasion || 'birthday',
    template: s.template || 'blow-candle',
    language: s.language === 'hi' ? 'hi' : 'en',
    recipientName: s.recipientName || s.name || (s.language === 'hi' ? 'दोस्त' : 'Friend'),
    senderName: s.senderName || '',
    title: s.title || '',
    relationship: s.relationship || '',
    message: s.message || '',
    revealDate: s.revealDate || '',
    candleCount: count,
    photos,
    custom: s.custom && typeof s.custom === 'object' ? s.custom : {},
    price: s.price || 4900,
    priceFormatted: s.priceFormatted || '',
    views: s.views || 0,
  };
}

function loadThemeCss(cssPath) {
  return new Promise((resolve) => {
    const link = document.getElementById('ws-theme-css');
    if (link && link.getAttribute('href') === cssPath) {
      resolve();
      return;
    }
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.id = 'ws-theme-css';
    next.href = cssPath;
    next.onload = () => {
      if (link && link !== next) link.remove();
      resolve();
    };
    next.onerror = () => resolve();
    document.head.appendChild(next);
  });
}

function applyShellI18n() {
  document.documentElement.lang = state.lang;
  els.loadingText.textContent = t('loading');
  els.errTitle.textContent = t('errTitle');
  els.errBody.textContent = t('errBody');
  els.btnRetry.textContent = t('retry');
  els.btnDemo.textContent = t('demo');
  els.btnHome.textContent = t('home');
  els.viralLink.textContent = t('madeWith');
  els.lightboxClose.setAttribute('aria-label', t('close'));
  els.lbPrev.setAttribute('aria-label', t('prev'));
  els.lbNext.setAttribute('aria-label', t('next'));
  els.soundBtn.setAttribute('aria-label', FX.isMuted() ? t('soundUnmute') : t('soundMute'));
}

function renderGalleryHTML(photos, heading) {
  if (!photos || photos.length === 0) return null;
  const wrap = document.createElement('div');
  wrap.className = 'ws-gallery-block';

  const title = document.createElement('h2');
  title.className = 'ws-gallery-heading';
  title.textContent = heading || t('photos');
  wrap.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'ws-gallery';
  grid.setAttribute('aria-label', heading || t('photos'));

  photos.forEach((photo, i) => {
    const fig = document.createElement('figure');
    fig.className = 'ws-polaroid';
    fig.style.setProperty('--rot', `${i % 2 === 0 ? -1.8 : 2.1}deg`);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-polaroid__btn';
    btn.setAttribute('aria-label', photo.caption || `Photo ${i + 1}`);

    const img = document.createElement('img');
    img.className = 'ws-polaroid__img';
    img.src = photo.url;
    img.alt = photo.caption || `Photo ${i + 1}`;
    img.loading = 'lazy';
    img.decoding = 'async';

    btn.appendChild(img);
    btn.addEventListener('click', () => openLightbox(i));
    fig.appendChild(btn);

    if (photo.caption || photo.year) {
      const cap = document.createElement('figcaption');
      cap.className = 'ws-polaroid__cap';
      cap.textContent = photo.year ? `${photo.year} — ${photo.caption}` : photo.caption;
      fig.appendChild(cap);
    }

    grid.appendChild(fig);
  });

  wrap.appendChild(grid);
  return wrap;
}

function openLightbox(index) {
  if (!state.photos.length) return;
  state.lastFocus = document.activeElement;
  state.lightboxIndex = Math.max(0, Math.min(state.photos.length - 1, index));
  paintLightbox();
  els.lightbox.hidden = false;
  document.body.classList.add('is-locked');
  els.lightboxClose.focus({ preventScroll: true });
}

function paintLightbox() {
  const photo = state.photos[state.lightboxIndex];
  if (!photo) return;
  els.lightboxImg.src = photo.url;
  els.lightboxImg.alt = photo.caption || `Photo ${state.lightboxIndex + 1}`;
  els.lightboxCaption.textContent = photo.year && photo.caption
    ? `${photo.year} — ${photo.caption}`
    : photo.caption || photo.year || '';
  const many = state.photos.length > 1;
  els.lbPrev.hidden = !many;
  els.lbNext.hidden = !many;
}

function stepLightbox(delta) {
  if (state.photos.length < 2) return;
  state.lightboxIndex = (state.lightboxIndex + delta + state.photos.length) % state.photos.length;
  paintLightbox();
}

function closeLightbox() {
  els.lightbox.hidden = true;
  document.body.classList.remove('is-locked');
  els.lightboxImg.removeAttribute('src');
  if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus({ preventScroll: true });
  }
  state.lastFocus = null;
}

function parseRevealTarget(dateStr) {
  if (!dateStr) return null;
  // Treat YYYY-MM-DD as local midnight at start of that date
  const iso = dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr;
  const ts = new Date(iso).getTime();
  return Number.isFinite(ts) ? ts : null;
}

function showRevealGate(site, targetMs, onUnlock) {
  els.gateTitle.textContent = t('gateTitle');
  els.gateBody.textContent = t('gateBody', site.recipientName);
  els.glDays.textContent = t('gateDays');
  els.glHours.textContent = t('gateHours');
  els.glMins.textContent = t('gateMins');
  els.glSecs.textContent = t('gateSecs');
  els.btnGateSkip.hidden = !state.isPreview;
  els.btnGateSkip.textContent = t('gatePreviewSkip');
  els.btnGateSkip.onclick = () => {
    clearInterval(state.gateTimerId);
    onUnlock();
  };

  const paint = () => {
    const diff = Math.max(0, targetMs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    els.gDays.textContent = String(d);
    els.gHours.textContent = String(h).padStart(2, '0');
    els.gMins.textContent = String(m).padStart(2, '0');
    els.gSecs.textContent = String(s).padStart(2, '0');
    if (diff <= 0) {
      clearInterval(state.gateTimerId);
      onUnlock();
    }
  };
  paint();
  state.gateTimerId = window.setInterval(paint, 1000);
  setShellScreen('gate');
}

async function mountTemplate(site) {
  const tpl = getTemplateById(site.template) || getTemplateById('blow-candle');
  document.body.dataset.shellTheme = tpl.theme === 'light' ? 'light' : 'dark';
  document.body.dataset.template = tpl.id;
  document.title = `${site.title || tpl.name[state.lang] || site.recipientName} ✨ | WishSite`;

  await loadThemeCss(tpl.css);

  if (typeof state.cleanupTemplate === 'function') {
    try { state.cleanupTemplate(); } catch (_) {}
    state.cleanupTemplate = null;
  }

  FX.clearFx();
  els.stage.innerHTML = '';
  els.soundBtn.hidden = false;

  const ref = state.slug || site.slug || '';
  els.viralLink.href = ref && !state.isDemo ? `/?ref=${encodeURIComponent(ref)}` : '/create';
  els.viralWrap.hidden = state.isPreview;

  setShellScreen('stage');

  try {
    const mod = await import(tpl.module);
    const api = {
      lang: state.lang,
      isPreview: state.isPreview,
      isDemo: state.isDemo,
      slug: state.slug,
      fromLabel: t('from'),
      photosLabel: t('photos'),
      openLightbox,
      createGallery: (heading) => renderGalleryHTML(state.photos, heading || t('photos')),
      fx: FX,
      toast: UI.toast,
    };
    const cleanup = await mod.render(els.stage, site, api);
    if (typeof cleanup === 'function') state.cleanupTemplate = cleanup;
  } catch (err) {
    console.error('[theme] template render error:', err);
    UI.toast('Could not load template visuals. Please refresh.', 'error');
    setShellScreen('error');
  }

  if (state.isPreview) {
    injectPreviewBanner(site, tpl);
  }
}

function redirectAfterPublish(data) {
  if (data && data.thanksUrl) {
    try {
      const target = new URL(data.thanksUrl, window.location.origin);
      window.location.href = `${target.pathname}${target.search}`;
      return;
    } catch (_) {}
  }
  if (data && data.slug) {
    const tok = data.manageToken ? `&token=${encodeURIComponent(data.manageToken)}` : '';
    window.location.href = `/thanks?slug=${encodeURIComponent(data.slug)}${tok}`;
    return;
  }
  window.location.href = '/';
}

function injectPreviewBanner(site, tpl) {
  const existing = document.querySelector('.ws-preview-banner');
  if (existing) existing.remove();

  const payCfg = state.paymentConfig || {};
  const priceLabel = payCfg.priceFormatted || site.priceFormatted || formatPrice(tpl.price || 4900, state.lang);

  const banner = document.createElement('div');
  banner.className = 'ws-preview-banner';

  const top = document.createElement('div');
  top.className = 'ws-preview-banner__top';
  top.textContent = t('previewBanner');

  const actions = document.createElement('div');
  actions.className = 'ws-preview-banner__actions';

  const btnEdit = document.createElement('a');
  btnEdit.className = 'ws-preview-banner__edit';
  btnEdit.href = `/create/${encodeURIComponent(site.occasion)}/${encodeURIComponent(site.template)}?draft=${encodeURIComponent(state.draftId)}`;
  btnEdit.textContent = `← ${t('editBtn')}`;

  const btnPay = document.createElement('button');
  btnPay.type = 'button';
  btnPay.className = 'ws-preview-banner__pay';
  btnPay.textContent = t('payBtn', priceLabel);

  actions.appendChild(btnEdit);
  actions.appendChild(btnPay);
  banner.appendChild(top);
  banner.appendChild(actions);

  // Only show Dev Bypass when server explicitly enables it (localhost / dev env)
  if (payCfg.devBypassEnabled) {
    const btnMock = document.createElement('button');
    btnMock.type = 'button';
    btnMock.className = 'ws-preview-banner__mock';
    btnMock.textContent = t('mockPay');
    btnMock.addEventListener('click', async () => {
      btnMock.disabled = true;
      btnMock.textContent = t('bypassing');
      try {
        const res = await fetch('/api/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ draftId: state.draftId }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Publish failed');
        redirectAfterPublish(data);
      } catch (err) {
        UI.toast(err.message || 'Publish failed', 'error');
        btnMock.disabled = false;
        btnMock.textContent = t('mockPay');
      }
    });
    banner.appendChild(btnMock);
  }

  document.body.appendChild(banner);
  els.app.style.paddingBottom = payCfg.devBypassEnabled ? '155px' : '115px';

  btnPay.addEventListener('click', async () => {
    btnPay.disabled = true;
    btnPay.textContent = t('paying');
    try {
      const orderRes = await fetch('/api/pay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Payments are activating soon.');
      }
      if (typeof window.Razorpay !== 'function') {
        throw new Error('Checkout script failed to load. Please refresh and retry.');
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'WishSite',
        description: `${tpl.name.en} — Permanent Wish Site`,
        image: `${window.location.origin}/logo.png`,
        order_id: orderData.orderId,
        theme: { color: '#d61663' },
        modal: {
          ondismiss: () => {
            btnPay.disabled = false;
            btnPay.textContent = t('payBtn', priceLabel);
          },
        },
        handler: async (response) => {
          btnPay.textContent = t('verifying');
          try {
            const verifyRes = await fetch('/api/pay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                draftId: state.draftId,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.error || 'Verification failed');
            }
            redirectAfterPublish(verifyData);
          } catch (vErr) {
            UI.toast(vErr.message || 'Verification failed — contact support with your payment ID.', 'error');
            btnPay.disabled = false;
            btnPay.textContent = t('payBtn', priceLabel);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const msg = (resp && resp.error && resp.error.description) || 'Payment failed — no money deducted.';
        UI.toast(msg, 'error');
        btnPay.disabled = false;
        btnPay.textContent = t('payBtn', priceLabel);
      });
      rzp.open();
    } catch (err) {
      UI.toast(err.message || 'Could not start checkout.', 'warning');
      btnPay.disabled = false;
      btnPay.textContent = t('payBtn', priceLabel);
    }
  });
}

async function load() {
  setShellScreen('loading');
  try {
    const route = getRouteInfo();
    state.isPreview = route.isPreview;
    state.isDemo = route.isDemo;
    state.draftId = route.isPreview ? route.id : '';
    state.slug = route.isPreview ? '' : route.id;

    let site;
    if (route.isDemo) {
      const mod = await import('/assets/js/pages/demo.js');
      const savedLang = localStorage.getItem('wishsite-lang') === 'hi' ? 'hi' : 'en';
      site = normalizeSite(mod.getDemoSite(route.demoTemplate, savedLang), route.id);
    } else if (route.isPreview) {
      const res = await fetch(`/api/drafts/${encodeURIComponent(state.draftId)}`);
      if (!res.ok) throw new Error('Draft not found');
      const json = await res.json();
      state.paymentConfig = json.paymentConfig || null;
      site = normalizeSite(json.draft, state.draftId);
    } else {
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}`, {
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) throw new Error('not-found');
      if (!res.ok) throw new Error('http-' + res.status);
      const json = await res.json();
      site = normalizeSite(json.site || json, state.slug);
    }

    state.site = site;
    state.photos = site.photos;
    state.lang = site.language;
    applyShellI18n();

    // Countdown template handles its own reveal timer dramatically;
    // all other templates respect the optional revealDate lock screen.
    const targetMs = parseRevealTarget(site.revealDate);
    if (targetMs && targetMs > Date.now() && !state.isDemo && site.template !== 'countdown-reveal') {
      showRevealGate(site, targetMs, () => mountTemplate(site));
      return;
    }

    await mountTemplate(site);
  } catch (err) {
    console.warn('[theme] load failed:', err);
    setShellScreen('error');
  }
}

function boot() {
  cacheEls();
  bindShellUI();
  load();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

window.WishSiteTheme = {
  state,
  openLightbox,
  closeLightbox,
  version: 'step-23-engine',
};
