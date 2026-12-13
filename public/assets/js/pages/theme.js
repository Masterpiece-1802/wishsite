/**
 * Step 21 Fix — public/assets/js/pages/theme.js
 * Now supports Preview Mode with a Sticky Pay Banner.
 */

const MAX_CANDLES = 12;
const DEFAULT_CANDLES = 5;
const TYPE_SPEED_MS = 22;
const BLOW_MIN_MS = 110;
const BLOW_STAGGER_MS = 150;
const MIC_WARMUP_MS = 700;

const I18N = {
  en: {
    loading: 'Warming up the candles…',
    eyebrow: 'A little something for',
    hintMic: 'Blow into your mic to blow out the candles 🎤',
    hintTap: 'Or tap the candles to blow them out 👆',
    enableMic: '🎤 Enable microphone',
    listening: 'Listening… now blow! 🌬️',
    tapBlow: '🌬️ Blow them out',
    micDenied: 'Microphone blocked — no problem, just tap the candles.',
    micUnsupported: 'This browser can’t use the microphone here. Tap the candles instead.',
    micError: 'Couldn’t start the mic. Tap the candles instead.',
    allOut: 'All candles out! 🎉',
    from: 'With love,',
    madeWith: '✨ Made with WishSite — create yours from ₹49',
    errTitle: 'This wish isn’t here',
    errBody: 'The link may be wrong, or this wish hasn’t been published yet.',
    retry: 'Try again',
    demo: 'See a demo',
    home: 'Go to WishSite',
    close: 'Close',
    prev: 'Previous photo',
    next: 'Next photo',
    photos: 'Photos',
    candleLit: (n) => `Candle ${n}, lit`,
    candleOut: (n) => `Candle ${n}, blown out`,
    previewBanner: 'Preview Mode',
    payBtn: 'Pay ₹49 & Publish',
    paying: 'Processing...',
    mockPay: '⚡ Dev Bypass (Skip Payment)',
  },
  hi: {
    loading: 'मोमबत्तियाँ तैयार हो रही हैं…',
    eyebrow: 'यह छोटी सी चीज़ है',
    hintMic: 'मोमबत्तियाँ बुझाने के लिए माइक में फूँक मारें 🎤',
    hintTap: 'या मोमबत्तियों को टैप करके बुझाएँ 👆',
    enableMic: '🎤 माइक चालू करें',
    listening: 'सुन रहे हैं… अब फूँक मारें! 🌬️',
    tapBlow: '🌬️ सब बुझाएँ',
    micDenied: 'माइक बंद है — कोई बात नहीं, मोमबत्तियों को टैप करें।',
    micUnsupported: 'यह ब्राउज़र माइक नहीं दे सकता। मोमबत्तियों को टैप करें।',
    micError: 'माइक शुरू नहीं हो सका। मोमबत्तियों को टैप करें।',
    allOut: 'सारी मोमबत्तियाँ बुझ गईं! 🎉',
    from: 'प्यार के साथ,',
    madeWith: '✨ WishSite से बनाया — अपना ₹49 से बनाएँ',
    errTitle: 'यह विश यहाँ नहीं है',
    errBody: 'लिंक गलत हो सकता है, या यह विश अभी पब्लिश नहीं हुआ है।',
    retry: 'फिर कोशिश करें',
    demo: 'डेमो देखें',
    home: 'WishSite पर जाएँ',
    close: 'बंद करें',
    prev: 'पिछली फ़ोटो',
    next: 'अगली फ़ोटो',
    photos: 'फ़ोटो',
    candleLit: (n) => `मोमबत्ती ${n}, जल रही है`,
    candleOut: (n) => `मोमबत्ती ${n}, बुझ गई`,
    previewBanner: 'प्रीव्यू मोड',
    payBtn: '₹49 चुकाएँ और पब्लिश करें',
    paying: 'प्रोसेस हो रहा है...',
    mockPay: '⚡ डेव बायपास (पेमेंट स्किप करें)',
  },
};

const state = {
  slug: '',
  draftId: '',
  isPreview: false,
  lang: 'en',
  site: null,
  photos: [],
  candles: [],
  litCount: 0,
  finished: false,
  micStarted: false,
  typeTimer: 0,
  lightboxIndex: 0,
  lastFocus: null,
  audio: {
    ctx: null, stream: null, analyser: null, data: null, raf: 0,
    noiseFloor: 0.01, startedAt: 0, blowStart: 0, blowMs: 0, lastOut: 0, frame: 0,
  },
};

const els = {};

function prefersReduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function t(key, ...args) {
  const dict = I18N[state.lang] || I18N.en;
  const value = dict[key] !== undefined ? dict[key] : I18N.en[key];
  return typeof value === 'function' ? value(...args) : value;
}
function clampInt(value, min, max) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function getRouteInfo() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'preview' && parts[1]) {
    return { isPreview: true, id: parts[1] };
  }
  const last = parts[parts.length - 1] || '';
  return { isPreview: false, id: decodeURIComponent(last) };
}

function setMeta(attr, name, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

function boot() {
  cacheEls();
  bindUI();
  const route = getRouteInfo();
  state.isPreview = route.isPreview;
  state.draftId = route.isPreview ? route.id : '';
  state.slug = route.isPreview ? '' : route.id;
  
  load();
}

function cacheEls() {
  els.screens = Array.from(document.querySelectorAll('[data-screen]'));
  els.loadingText = document.getElementById('loading-text');
  els.errTitle = document.getElementById('err-title');
  els.errBody = document.getElementById('err-body');
  els.btnRetry = document.getElementById('btn-retry');
  els.btnDemo = document.getElementById('btn-demo');
  els.btnHome = document.getElementById('btn-home');
  els.cakeEyebrow = document.getElementById('cake-eyebrow');
  els.cakeTitle = document.getElementById('cake-title');
  els.cakeStage = document.getElementById('cake-stage');
  els.cakeLight = document.getElementById('cake-light');
  els.candles = document.getElementById('candles');
  els.cakeHint = document.getElementById('cake-hint');
  els.btnMic = document.getElementById('btn-mic');
  els.btnTap = document.getElementById('btn-tap');
  els.micMeter = document.getElementById('mic-meter');
  els.micMeterBar = document.getElementById('mic-meter-bar');
  els.status = document.getElementById('status');
  els.revealEyebrow = document.getElementById('reveal-eyebrow');
  els.revealTitle = document.getElementById('reveal-title');
  els.message = document.getElementById('message');
  els.revealFrom = document.getElementById('reveal-from');
  els.galleryTitle = document.getElementById('gallery-title');
  els.gallery = document.getElementById('gallery');
  els.viralLink = document.getElementById('viral-link');
  els.lightbox = document.getElementById('lightbox');
  els.lightboxImg = document.getElementById('lightbox-img');
  els.lightboxCaption = document.getElementById('lightbox-caption');
  els.lightboxClose = document.getElementById('lightbox-close');
  els.lbPrev = document.getElementById('lb-prev');
  els.lbNext = document.getElementById('lb-next');
}

function bindUI() {
  els.btnRetry.addEventListener('click', () => load());
  els.btnTap.addEventListener('click', () => blowOutAll());
  els.btnMic.addEventListener('click', () => startMic());
  els.lightboxClose.addEventListener('click', closeLightbox);
  els.lbPrev.addEventListener('click', () => stepLightbox(-1));
  els.lbNext.addEventListener('click', () => stepLightbox(1));
  els.lightbox.addEventListener('click', (e) => { if (e.target === els.lightbox) closeLightbox(); });
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('pagehide', stopMic);
}

function onKeydown(e) {
  if (!els.lightbox.hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
  }
}

async function load() {
  setScreen('loading');
  try {
    let site;
    const isDemo = state.slug === 'demo' || new URLSearchParams(window.location.search).get('demo') === '1';

    if (isDemo) {
      const mod = await import('./demo.js');
      site = normalizeSite(mod.default || mod.demoSite || {}, state.slug);
    } else if (state.isPreview) {
      site = await fetchDraft(state.draftId);
    } else {
      site = await fetchSite(state.slug);
    }
    start(site);
  } catch (err) {
    console.warn('[theme] load failed:', err);
    showError(err);
  }
}

async function fetchDraft(id) {
  const res = await fetch(`/api/drafts/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('Failed to fetch draft');
  const json = await res.json();
  return normalizeSite(json.draft, id);
}

async function fetchSite(slug) {
  const res = await fetch(`/api/site/${encodeURIComponent(slug)}`, { headers: { Accept: 'application/json' } });
  if (res.status === 404) { const e = new Error('not-found'); e.code = 'not-found'; throw e; }
  if (!res.ok) throw new Error('http-' + res.status);
  const json = await res.json();
  return normalizeSite(json.site || json.data || json, slug);
}

function normalizeSite(raw, id) {
  const s = raw || {};
  const rawPhotos = Array.isArray(s.photos) ? s.photos : [];
  const photos = rawPhotos.map(p => {
    if (typeof p === 'string') return { url: p, caption: '' };
    return { url: p.url || p.src || p.href || '', caption: p.caption || p.alt || '' };
  }).filter(p => p && p.url).slice(0, 10);

  const count = clampInt(s.candleCount !== undefined ? s.candleCount : s.candle_count, DEFAULT_CANDLES, MAX_CANDLES);

  return {
    slug: s.slug || id || '',
    occasion: s.occasion || 'birthday',
    template: s.template || 'blow-candle',
    language: s.language === 'hi' ? 'hi' : 'en',
    recipientName: s.recipientName || s.recipient_name || s.name || 'Friend',
    senderName: s.senderName || s.sender_name || s.from || '',
    title: s.title || s.headline || '',
    message: s.message || s.letter || '',
    candleCount: count,
    photos,
  };
}

function start(site) {
  state.site = site;
  state.photos = site.photos;
  state.lang = site.language;
  state.finished = false;

  document.documentElement.lang = state.lang;
  applyLanguage();
  applyMeta(site);
  renderCake(site);
  renderReveal(site);
  setScreen('cake');

  if (state.isPreview) {
    injectPreviewBanner();
  }
}

function applyLanguage() {
  els.loadingText.textContent = t('loading');
  els.cakeHint.textContent = t('hintTap');
  els.btnMic.textContent = t('enableMic');
  els.btnTap.textContent = t('tapBlow');
  els.errTitle.textContent = t('errTitle');
  els.errBody.textContent = t('errBody');
  els.btnRetry.textContent = t('retry');
  els.btnDemo.textContent = t('demo');
  els.btnHome.textContent = t('home');
  els.galleryTitle.textContent = t('photos');
  els.viralLink.textContent = t('madeWith');
  els.lightboxClose.setAttribute('aria-label', t('close'));
  els.lbPrev.setAttribute('aria-label', t('prev'));
  els.lbNext.setAttribute('aria-label', t('next'));
}

function applyMeta(site) {
  const name = site.recipientName || 'you';
  const title = site.title || `A wish for ${name}`;
  const desc = (site.message || `A little celebration for ${name}.`).slice(0, 155);
  const canonical = `https://wishsite.in/e/${encodeURIComponent(state.slug || state.draftId)}`;
  const image = site.photos[0] ? site.photos[0].url : '';

  document.title = `${title} ✨ | WishSite`;
  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', canonical);
  if (image && image.startsWith('http')) { setMeta('property', 'og:image', image); }
}

function setScreen(name) {
  els.screens.forEach(el => {
    const active = el.dataset.screen === name;
    el.hidden = !active;
    if (active) { el.classList.remove('is-enter'); void el.offsetWidth; el.classList.add('is-enter'); }
  });
  document.getElementById('app').dataset.state = name;
  window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
}

function showError(err) {
  setScreen('error');
  if (err && err.code === 'not-found') els.errTitle.textContent = t('errTitle');
}

function renderCake(site) {
  els.cakeEyebrow.textContent = t('eyebrow');
  els.cakeTitle.textContent = site.title || site.recipientName;
  els.candles.innerHTML = '';
  state.candles = [];
  state.litCount = site.candleCount;

  for (let i = 0; i < site.candleCount; i += 1) {
    const n = i + 1;
    const candle = document.createElement('div');
    candle.className = 'candle';
    candle.dataset.lit = '1';
    candle.dataset.index = String(i);
    candle.setAttribute('role', 'button');
    candle.setAttribute('tabindex', '0');
    candle.setAttribute('aria-label', t('candleLit', n));
    candle.innerHTML = '<span class="candle__flame" aria-hidden="true"><i></i></span><span class="candle__smoke" aria-hidden="true"></span><span class="candle__body" aria-hidden="true"></span>';

    candle.addEventListener('click', () => blowOut(i));
    candle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowOut(i); }
    });

    els.candles.appendChild(candle);
    state.candles.push(candle);
  }
  updateLight();
  els.status.textContent = '';
}

function updateLight() {
  const total = state.candles.length || 1;
  els.cakeLight.style.opacity = String(0.15 + 0.85 * (state.litCount / total));
}

function blowOut(index) {
  const candle = state.candles[index];
  if (!candle || candle.dataset.lit !== '1' || state.finished) return false;
  candle.dataset.lit = '0';
  candle.classList.add('is-out');
  candle.setAttribute('tabindex', '-1');
  candle.setAttribute('aria-label', t('candleOut', index + 1));
  candle.style.pointerEvents = 'none';
  state.litCount = Math.max(0, state.litCount - 1);
  updateLight();
  if (navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} }
  if (state.litCount === 0) finish();
  else els.status.textContent = t('allOut').replace('! 🎉', '…');
  return true;
}

function blowOutAll() {
  if (state.finished) return;
  const stagger = prefersReduced() ? 0 : 160;
  state.candles.forEach((candle, i) => {
    if (candle.dataset.lit !== '1') return;
    window.setTimeout(() => blowOut(i), i * stagger);
  });
}

function finish() {
  if (state.finished) return;
  state.finished = true;
  els.status.textContent = t('allOut');
  stopMic();
  window.setTimeout(() => {
    setScreen('reveal');
    startTypewriter();
    if (els.revealTitle) els.revealTitle.focus({ preventScroll: true });
  }, prefersReduced() ? 200 : 900);
}

function renderReveal(site) {
  els.revealEyebrow.textContent = t('eyebrow');
  els.revealTitle.textContent = site.title || site.recipientName;
  els.message.textContent = site.message || '';
  els.revealFrom.textContent = site.senderName ? `${t('from')} ${site.senderName}` : '';
  
  const ref = state.slug || site.slug || '';
  els.viralLink.href = ref ? `/?ref=${encodeURIComponent(ref)}` : '/';
  els.viralLink.style.display = state.isPreview ? 'none' : 'inline-block'; // Hide viral link in preview

  els.gallery.innerHTML = '';
  state.photos.forEach((photo, i) => {
    const figure = document.createElement('figure');
    figure.className = 'polaroid';
    figure.style.setProperty('--rot', `${i % 2 === 0 ? -1.4 : 1.6}deg`);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'polaroid__btn';
    btn.setAttribute('aria-label', photo.caption || `Photo ${i + 1}`);
    const img = document.createElement('img');
    img.className = 'polaroid__img';
    img.src = photo.url;
    img.alt = photo.caption || `Photo ${i + 1}`;
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.addEventListener('click', () => openLightbox(i));
    figure.appendChild(btn);
    if (photo.caption) {
      const cap = document.createElement('figcaption');
      cap.className = 'polaroid__cap';
      cap.textContent = photo.caption;
      figure.appendChild(cap);
    }
    els.gallery.appendChild(figure);
  });
  els.gallery.hidden = state.photos.length === 0;
  els.galleryTitle.hidden = state.photos.length === 0;
}

function startTypewriter() {
  const full = (state.site && state.site.message) || '';
  if (!full) { els.message.textContent = ''; return; }
  if (prefersReduced() || full.length > 900) {
    els.message.textContent = full;
    els.message.classList.add('is-done');
    return;
  }
  els.message.textContent = '';
  els.message.classList.add('is-typing');
  let i = 0;
  const step = () => {
    i += 1;
    els.message.textContent = full.slice(0, i);
    if (i < full.length) state.typeTimer = window.setTimeout(step, TYPE_SPEED_MS);
    else { els.message.classList.remove('is-typing'); els.message.classList.add('is-done'); }
  };
  state.typeTimer = window.setTimeout(step, 260);
}

function openLightbox(index) {
  if (!state.photos.length) return;
  state.lastFocus = document.activeElement;
  state.lightboxIndex = index;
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
  els.lightboxCaption.textContent = photo.caption || '';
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
  state.lastFocus = null;
}

async function startMic() {
  if (state.micStarted) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    els.status.textContent = t('micUnsupported');
    els.btnMic.hidden = true;
    return;
  }
  try {
    els.btnMic.disabled = true;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.2;
    source.connect(analyser);
    const audio = state.audio;
    audio.ctx = ctx; audio.stream = stream; audio.analyser = analyser;
    audio.data = new Float32Array(analyser.fftSize);
    audio.noiseFloor = 0.01; audio.startedAt = 0; audio.blowStart = 0; audio.blowMs = 0; audio.lastOut = 0; audio.frame = 0;
    state.micStarted = true;
    els.btnMic.hidden = true; els.micMeter.hidden = false;
    els.cakeHint.textContent = t('listening'); els.status.textContent = '';
    audio.raf = window.requestAnimationFrame(micLoop);
  } catch (err) {
    els.btnMic.disabled = false; els.btnMic.hidden = true;
    els.status.textContent = (err.name === 'NotAllowedError' || err.name === 'SecurityError') ? t('micDenied') : t('micError');
    els.cakeHint.textContent = t('hintTap');
  }
}

function micLoop(now) {
  const audio = state.audio;
  if (!audio.analyser || !audio.data) return;
  audio.analyser.getFloatTimeDomainData(audio.data);
  let sum = 0;
  for (let i = 0; i < audio.data.length; i += 1) { sum += audio.data[i] * audio.data[i]; }
  const rms = Math.sqrt(sum / audio.data.length);
  if (!audio.startedAt) audio.startedAt = now;
  const warmedUp = now - audio.startedAt > MIC_WARMUP_MS;
  if (rms < 0.03) audio.noiseFloor = audio.noiseFloor * 0.97 + rms * 0.03;
  const threshold = Math.max(0.085, audio.noiseFloor * 4.5);
  if (warmedUp && rms > threshold) {
    if (!audio.blowStart) audio.blowStart = now;
    audio.blowMs = now - audio.blowStart;
  } else { audio.blowStart = 0; audio.blowMs = 0; }
  audio.frame += 1;
  if (audio.frame % 3 === 0 && els.micMeterBar) els.micMeterBar.style.width = Math.min(100, Math.round((rms / 0.35) * 100)) + '%';
  if (!state.finished && audio.blowMs > BLOW_MIN_MS && now - audio.lastOut > BLOW_STAGGER_MS) {
    audio.lastOut = now;
    const idx = state.candles.findIndex(c => c.dataset.lit === '1');
    if (idx !== -1) blowOut(idx); else finish();
  }
  audio.raf = window.requestAnimationFrame(micLoop);
}

function stopMic() {
  const audio = state.audio;
  if (audio.raf) { window.cancelAnimationFrame(audio.raf); audio.raf = 0; }
  if (audio.stream) { audio.stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} }); audio.stream = null; }
  if (audio.ctx) { try { audio.ctx.close(); } catch (_) {} audio.ctx = null; }
  audio.analyser = null; audio.data = null;
  if (els.micMeter) els.micMeter.hidden = true;
  state.micStarted = false;
}

/* ------------------------------------------------------------------ */
/* Preview Banner & Payment                                            */
/* ------------------------------------------------------------------ */

function injectPreviewBanner() {
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 999;
    background: rgba(22, 13, 43, 0.95); backdrop-filter: blur(10px);
    border-top: 1px solid rgba(255,255,255,0.1); padding: 16px 20px;
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    box-shadow: 0 -10px 30px rgba(0,0,0,0.5);
  `;

  const label = document.createElement('div');
  label.textContent = t('previewBanner');
  label.style.cssText = 'font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #ffcf6b; font-weight: 700;';

  const btnPay = document.createElement('button');
  btnPay.textContent = t('payBtn');
  btnPay.style.cssText = `
    width: 100%; max-width: 300px; padding: 14px; border-radius: 999px;
    background: linear-gradient(180deg, #ffd97f, #ff9d2e); color: #2a1508;
    font-weight: 700; font-size: 16px; border: none; cursor: pointer;
  `;

  const btnMock = document.createElement('button');
  btnMock.textContent = t('mockPay');
  btnMock.style.cssText = `
    width: 100%; max-width: 300px; padding: 10px; border-radius: 999px;
    background: rgba(255,255,255,0.1); color: #fff; font-size: 13px;
    border: 1px solid rgba(255,255,255,0.2); cursor: pointer; margin-top: 4px;
  `;

  banner.appendChild(label);
  banner.appendChild(btnPay);
  banner.appendChild(btnMock);
  document.body.appendChild(banner);

  // Add padding to bottom of app so banner doesn't cover content
  document.getElementById('app').style.paddingBottom = '160px';

  // Real Razorpay Flow
  btnPay.addEventListener('click', async () => {
    btnPay.disabled = true;
    btnPay.textContent = t('paying');
    try {
      const orderRes = await fetch('/api/pay/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId })
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Order failed');

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: 'INR',
        name: 'WishSite',
        description: 'Wish Site Publishing',
        order_id: orderData.orderId,
        handler: async function (response) {
          btnPay.textContent = t('paying');
          const verifyRes = await fetch('/api/pay/verify', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              draftId: state.draftId
            })
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) window.location.href = verifyData.url;
          else { alert('Verification failed'); btnPay.disabled = false; btnPay.textContent = t('payBtn'); }
        },
        theme: { color: '#ffcf6b' }
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        alert(response.error.description);
        btnPay.disabled = false;
        btnPay.textContent = t('payBtn');
      });
      rzp.open();
    } catch (err) {
      alert(err.message);
      btnPay.disabled = false;
      btnPay.textContent = t('payBtn');
    }
  });

  // Mock Pay (Dev Bypass)
  btnMock.addEventListener('click', async () => {
    btnMock.disabled = true;
    btnMock.textContent = 'Bypassing...';
    try {
      // Re-use the publish API to directly publish
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId })
      });
      const data = await res.json();
      if (data.success) window.location.href = `/e/${data.slug}`;
      else throw new Error(data.error);
    } catch (err) {
      alert('Mock pay failed: ' + err.message);
      btnMock.disabled = false;
      btnMock.textContent = t('mockPay');
    }
  });
}

window.WishSiteTheme = { state, blowOut, blowOutAll, startMic, stopMic, openLightbox, closeLightbox, getLang: () => state.lang, version: 'step-21-fix' };