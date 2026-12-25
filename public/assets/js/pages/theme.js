/**
 * Step 24 — public/assets/js/pages/theme.js
 * WishSite v2 Template Engine Shell.
 * Powers all 24 live templates, passcode locks, reveal-date countdowns, ambient Web Audio music,
 * sender voice notes, color palettes, recipient reply/reactions & promo-enabled Razorpay checkout.
 */

import * as UI from '/assets/js/core/ui.js';
import * as FX from '/assets/js/core/fx.js';
import * as Ambient from '/assets/js/core/ambient.js';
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
    pinTitle: (name) => `Secret wish for ${name}`,
    pinBody: 'Enter the secret passcode to unlock this private page.',
    pinUnlock: 'Unlock ✨',
    voiceLabel: '🎙️ A voice note recorded just for you',
    replyTitle: 'How did this make you feel?',
    replySub: 'Send a reaction or reply straight to their private dashboard!',
    replySend: 'Send reaction 💝',
    replySent: 'Reaction sent! They will love reading this 💖',
    musicPlay: 'Music',
    musicOn: 'Playing',
    previewBanner: 'Free Preview • Pay once to keep permanently',
    promoPh: 'Promo code (try WISH20 or RUPRAJ)',
    payBtn: (price) => `Publish for ${price}`,
    paying: 'Opening checkout…',
    verifying: 'Confirming & publishing…',
    editBtn: 'Edit',
    mockPay: '⚡ Local Dev Bypass (skip Razorpay)',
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
    pinTitle: (name) => `${name} के लिए निजी विश`,
    pinBody: 'खोलने के लिए सीक्रेट पासकोड डालें।',
    pinUnlock: 'खोलें ✨',
    voiceLabel: '🎙️ आपके लिए रिकॉर्ड किया गया वॉइस नोट',
    replyTitle: 'यह सरप्राइज़ कैसा लगा?',
    replySub: 'अपना रिएक्शन या छोटा जवाब सीधे उनके पास भेजें!',
    replySend: 'रिएक्शन भेजें 💝',
    replySent: 'आपका जवाब भेज दिया गया! 💖',
    musicPlay: 'संगीत',
    musicOn: 'चल रहा है',
    previewBanner: 'मुफ़्त प्रीव्यू • एक बार भुगतान, हमेशा के लिए लिंक',
    promoPh: 'प्रोमो कोड (जैसे WISH20 / RUPRAJ)',
    payBtn: (price) => `${price} में पब्लिश करें`,
    paying: 'पेमेंट खुल रहा है…',
    verifying: 'पब्लिश हो रहा है…',
    editBtn: 'बदलें',
    mockPay: '⚡ लोकल डेव बायपास',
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
  musicActive: false,
  selectedReaction: '❤️',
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
  els.pinTitle = document.getElementById('pin-title');
  els.pinBody = document.getElementById('pin-body');
  els.pinForm = document.getElementById('pin-form');
  els.pinInput = document.getElementById('pin-input');
  els.pinErr = document.getElementById('pin-err');
  els.pinSubmit = document.getElementById('pin-submit');
  els.gateTitle = document.getElementById('gate-title');
  els.gateBody = document.getElementById('gate-body');
  els.gDays = document.getElementById('g-days');
  els.gHours = document.getElementById('g-hours');
  els.gMins = document.getElementById('g-mins');
  els.gSecs = document.getElementById('g-secs');
  els.btnGateSkip = document.getElementById('btn-gate-skip');
  els.voiceWrap = document.getElementById('ws-voice-wrap');
  els.voiceLabel = document.getElementById('ws-voice-label');
  els.voiceAudio = document.getElementById('ws-voice-audio');
  els.replyWrap = document.getElementById('ws-reply-wrap');
  els.viralWrap = document.getElementById('ws-viral-wrap');
  els.viralLink = document.getElementById('ws-viral-link');
  els.soundBtn = document.getElementById('ws-sound-btn');
  els.soundIco = document.getElementById('ws-sound-ico');
  els.soundTxt = document.getElementById('ws-sound-txt');
  els.lightbox = document.getElementById('lightbox');
  els.lightboxImg = document.getElementById('lightbox-img');
  els.lightboxCaption = document.getElementById('lightbox-caption');
  els.lightboxClose = document.getElementById('lightbox-close');
  els.lbPrev = document.getElementById('lb-prev');
  els.lbNext = document.getElementById('lb-next');
}

function setShellScreen(name) {
  els.screens.forEach((el) => { el.hidden = el.dataset.shellScreen !== name; });
  els.app.dataset.state = name;
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function bindShellUI() {
  els.btnRetry.addEventListener('click', () => load());
  els.lightboxClose.addEventListener('click', closeLightbox);
  els.lbPrev.addEventListener('click', () => stepLightbox(-1));
  els.lbNext.addEventListener('click', () => stepLightbox(1));
  els.lightbox.addEventListener('click', (e) => { if (e.target === els.lightbox) closeLightbox(); });
  FX.bindSwipe(els.lightbox, { onLeft: () => stepLightbox(1), onRight: () => stepLightbox(-1) });
  document.addEventListener('keydown', (e) => {
    if (!els.lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    }
  });

  els.soundBtn.addEventListener('click', () => {
    const mood = (state.site && state.site.musicMood) || 'romantic';
    if (!state.musicActive) {
      FX.setMuted(false);
      if (mood !== 'none') Ambient.startAmbient(mood);
      state.musicActive = true;
      els.soundIco.textContent = '🔊';
      els.soundTxt.textContent = t('musicOn');
    } else {
      Ambient.stopAmbient();
      FX.setMuted(true);
      state.musicActive = false;
      els.soundIco.textContent = '🔇';
      els.soundTxt.textContent = t('musicPlay');
    }
  });

  // Recipient reactions & reply
  document.querySelectorAll('#ws-reactions .ws-rx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedReaction = btn.dataset.rx || '❤️';
      document.querySelectorAll('#ws-reactions .ws-rx-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  document.getElementById('ws-reply-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('ws-reply-btn');
    const name = document.getElementById('ws-reply-name').value.trim();
    const message = document.getElementById('ws-reply-msg').value.trim();
    const website = document.getElementById('ws-reply-hp').value;

    if (state.isDemo || state.isPreview) {
      UI.toast(t('replySent'), 'success');
      FX.burstConfetti({ count: 35 });
      document.getElementById('ws-reply-form').reset();
      return;
    }

    btn.disabled = true;
    try {
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message, reaction: state.selectedReaction, website }),
      });
      if (!res.ok) throw new Error('Could not send reply');
      UI.toast(t('replySent'), 'success');
      FX.burstConfetti({ count: 40 });
      document.getElementById('ws-reply-form').reset();
      btn.textContent = 'Sent 💖';
    } catch (err) {
      UI.toast(err.message || 'Could not send reply', 'error');
      btn.disabled = false;
    }
  });

  els.pinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = els.pinInput.value.trim();
    if (!pin) return;
    els.pinSubmit.disabled = true;
    els.pinErr.textContent = '';
    try {
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pin }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Incorrect passcode');
      FX.playChime('fanfare');
      const unlocked = normalizeSite(data.site, state.slug);
      state.site = unlocked;
      state.photos = unlocked.photos;
      state.lang = unlocked.language;
      proceedAfterUnlock(unlocked);
    } catch (err) {
      els.pinErr.textContent = err.message || 'Incorrect passcode';
    } finally {
      els.pinSubmit.disabled = false;
    }
  });
}

function normalizeSite(raw, fallbackId) {
  const s = raw || {};
  const photos = (Array.isArray(s.photos) ? s.photos : [])
    .map((p) => (typeof p === 'string' ? { url: p, caption: '', year: '' } : { url: p.url || '', caption: p.caption || '', year: p.year || '' }))
    .filter((p) => p.url)
    .slice(0, 12);

  return {
    slug: s.slug || fallbackId || '',
    occasion: s.occasion || 'birthday',
    template: s.template || 'blow-candle',
    language: s.language === 'hi' ? 'hi' : 'en',
    palette: s.palette || 'default',
    musicMood: s.musicMood || 'romantic',
    recipientName: s.recipientName || s.name || (s.language === 'hi' ? 'दोस्त' : 'Friend'),
    senderName: s.senderName || '',
    title: s.title || '',
    message: s.message || '',
    revealDate: s.revealDate || '',
    candleCount: Math.min(12, Math.max(1, Number.parseInt(s.candleCount, 10) || 5)),
    photos,
    custom: s.custom && typeof s.custom === 'object' ? s.custom : {},
    hasPasscode: Boolean(s.hasPasscode),
    locked: Boolean(s.locked),
    price: s.price || 4900,
    priceFormatted: s.priceFormatted || '',
  };
}

function loadThemeCss(cssPath) {
  return new Promise((resolve) => {
    const link = document.getElementById('ws-theme-css');
    if (link && link.getAttribute('href') === cssPath) return resolve();
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.id = 'ws-theme-css';
    next.href = cssPath;
    next.onload = () => { if (link && link !== next) link.remove(); resolve(); };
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
  els.voiceLabel.textContent = t('voiceLabel');
  els.viralLink.textContent = t('madeWith');
  document.getElementById('ws-reply-title').textContent = t('replyTitle');
  document.getElementById('ws-reply-sub').textContent = t('replySub');
  document.getElementById('ws-reply-btn').textContent = t('replySend');
  els.soundTxt.textContent = state.musicActive ? t('musicOn') : t('musicPlay');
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
  photos.forEach((photo, i) => {
    const fig = document.createElement('figure');
    fig.className = 'ws-polaroid';
    fig.style.setProperty('--rot', `${i % 2 === 0 ? -1.8 : 2.1}deg`);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-polaroid__btn';
    const img = document.createElement('img');
    img.className = 'ws-polaroid__img';
    img.src = photo.url;
    img.alt = photo.caption || `Photo ${i + 1}`;
    img.loading = 'lazy';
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
  els.lightboxCaption.textContent = photo.year && photo.caption ? `${photo.year} — ${photo.caption}` : photo.caption || photo.year || '';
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
  if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus({ preventScroll: true });
}

function parseRevealTarget(dateStr) {
  if (!dateStr) return null;
  const iso = dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr;
  const ts = new Date(iso).getTime();
  return Number.isFinite(ts) ? ts : null;
}

function showRevealGate(site, targetMs, onUnlock) {
  els.gateTitle.textContent = t('gateTitle');
  els.gateBody.textContent = t('gateBody', site.recipientName);
  els.btnGateSkip.hidden = !state.isPreview;
  els.btnGateSkip.onclick = () => { clearInterval(state.gateTimerId); onUnlock(); };
  const paint = () => {
    const diff = Math.max(0, targetMs - Date.now());
    els.gDays.textContent = String(Math.floor(diff / 86400000));
    els.gHours.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    els.gMins.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    els.gSecs.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    if (diff <= 0) { clearInterval(state.gateTimerId); onUnlock(); }
  };
  paint();
  state.gateTimerId = window.setInterval(paint, 1000);
  setShellScreen('gate');
}

async function mountTemplate(site) {
  const tpl = getTemplateById(site.template) || getTemplateById('blow-candle');
  document.body.dataset.shellTheme = tpl.theme === 'light' ? 'light' : 'dark';
  document.body.dataset.template = tpl.id;
  document.body.dataset.palette = site.palette || 'default';
  document.title = `${site.title || tpl.name[state.lang] || site.recipientName} ✨ | WishSite`;

  await loadThemeCss(tpl.css);

  if (typeof state.cleanupTemplate === 'function') {
    try { state.cleanupTemplate(); } catch (_) {}
    state.cleanupTemplate = null;
  }

  FX.clearFx();
  els.stage.innerHTML = '';
  els.soundBtn.hidden = false;

  // Voice Note Player
  if (site.custom && site.custom.voiceNoteUrl) {
    els.voiceAudio.src = site.custom.voiceNoteUrl;
    els.voiceWrap.hidden = false;
  } else {
    els.voiceWrap.hidden = true;
  }

  // Reply box (hidden in preview mode so senders don't reply to themselves before publishing)
  els.replyWrap.hidden = state.isPreview;

  // Viral footer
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
    console.error('[theme] render error:', err);
    UI.toast('Could not load template visuals. Please refresh.', 'error');
    setShellScreen('error');
  }

  if (state.isPreview) injectPreviewBanner(site, tpl);
}

function redirectAfterPublish(data) {
  if (data && data.thanksUrl) {
    try {
      const target = new URL(data.thanksUrl, window.location.origin);
      window.location.href = `${target.pathname}${target.search}`;
      return;
    } catch (_) {}
  }
  const tok = data && data.manageToken ? `&token=${encodeURIComponent(data.manageToken)}` : '';
  window.location.href = data && data.slug ? `/thanks?slug=${encodeURIComponent(data.slug)}${tok}` : '/';
}

function injectPreviewBanner(site, tpl) {
  document.querySelector('.ws-preview-banner')?.remove();
  const payCfg = state.paymentConfig || {};
  const priceLabel = payCfg.priceFormatted || site.priceFormatted || formatPrice(tpl.price || 4900, state.lang);

  const banner = document.createElement('div');
  banner.className = 'ws-preview-banner';
  banner.innerHTML = `
    <div class="ws-preview-banner__top">${t('previewBanner')}</div>
    <div class="ws-preview-banner__promo">
      <input type="text" id="ws-promo-inp" placeholder="${t('promoPh')}" maxlength="24" />
    </div>
    <div class="ws-preview-banner__actions">
      <a class="ws-preview-banner__edit" href="/create/${encodeURIComponent(site.occasion)}/${encodeURIComponent(site.template)}?draft=${encodeURIComponent(state.draftId)}">← ${t('editBtn')}</a>
      <button type="button" class="ws-preview-banner__pay" id="ws-pay-btn">${t('payBtn', priceLabel)}</button>
    </div>
  `;

  if (payCfg.devBypassEnabled) {
    const mockBtn = document.createElement('button');
    mockBtn.type = 'button';
    mockBtn.className = 'ws-preview-banner__mock';
    mockBtn.textContent = t('mockPay');
    mockBtn.addEventListener('click', async () => {
      mockBtn.disabled = true;
      mockBtn.textContent = 'Publishing…';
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
        mockBtn.disabled = false;
        mockBtn.textContent = t('mockPay');
      }
    });
    banner.appendChild(mockBtn);
  }

  document.body.appendChild(banner);
  els.app.style.paddingBottom = payCfg.devBypassEnabled ? '195px' : '155px';

  const btnPay = banner.querySelector('#ws-pay-btn');
  btnPay.addEventListener('click', async () => {
    btnPay.disabled = true;
    btnPay.textContent = t('paying');
    const promoCode = banner.querySelector('#ws-promo-inp').value.trim();

    try {
      const orderRes = await fetch('/api/pay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId, promoCode }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Could not start checkout');
      if (orderData.appliedPromo) {
        UI.toast(`Promo ${orderData.appliedPromo} applied (-${orderData.discountPct}%)!`, 'success');
      }
      if (typeof window.Razorpay !== 'function') {
        throw new Error('Checkout script still loading — please wait 2 seconds and retry.');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'WishSite',
        description: `${tpl.name.en} — Permanent Wish Site`,
        image: `${window.location.origin}/logo.png`,
        order_id: orderData.orderId,
        theme: { color: '#c8135b' },
        modal: {
          ondismiss: () => {
            btnPay.disabled = false;
            btnPay.textContent = t('payBtn', priceLabel);
          },
        },
        handler: async (response) => {
          btnPay.textContent = t('verifying');
          try {
            const vRes = await fetch('/api/pay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...response, draftId: state.draftId }),
            });
            const vData = await vRes.json();
            if (!vRes.ok || !vData.success) throw new Error(vData.error || 'Verification failed');
            redirectAfterPublish(vData);
          } catch (vErr) {
            UI.toast(vErr.message || 'Verification failed', 'error');
            btnPay.disabled = false;
            btnPay.textContent = t('payBtn', priceLabel);
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        UI.toast((resp && resp.error && resp.error.description) || 'Payment failed', 'error');
        btnPay.disabled = false;
        btnPay.textContent = t('payBtn', priceLabel);
      });
      rzp.open();
    } catch (err) {
      UI.toast(err.message || 'Checkout unavailable', 'warning');
      btnPay.disabled = false;
      btnPay.textContent = t('payBtn', priceLabel);
    }
  });
}

function proceedAfterUnlock(site) {
  applyShellI18n();
  const targetMs = parseRevealTarget(site.revealDate);
  if (targetMs && targetMs > Date.now() && !state.isDemo && site.template !== 'countdown-reveal') {
    showRevealGate(site, targetMs, () => mountTemplate(site));
    return;
  }
  mountTemplate(site);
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
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}`);
      if (res.status === 404) throw new Error('not-found');
      if (!res.ok) throw new Error('http-' + res.status);
      const json = await res.json();
      site = normalizeSite(json.site || json, state.slug);
    }

    state.site = site;
    state.photos = site.photos;
    state.lang = site.language;

    if (site.locked && !state.isPreview && !state.isDemo) {
      const tpl = getTemplateById(site.template);
      document.body.dataset.shellTheme = tpl && tpl.theme === 'light' ? 'light' : 'dark';
      document.body.dataset.palette = site.palette || 'default';
      applyShellI18n();
      els.pinTitle.textContent = t('pinTitle', site.recipientName);
      els.pinBody.textContent = (site.custom && site.custom.passcodeHint)
        ? `Hint: ${site.custom.passcodeHint}`
        : t('pinBody');
      els.pinSubmit.textContent = t('pinUnlock');
      setShellScreen('passcode');
      return;
    }

    proceedAfterUnlock(site);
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

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();

window.WishSiteTheme = { state, openLightbox, closeLightbox, version: 'step-24-v2' };
