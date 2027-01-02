/**
 * WishSite v14 — public/assets/js/pages/theme.js
 * Multi-Chapter Storyline Engine Shell for all 40 interactive templates.
 * Handles curated story sequences, dynamic theme favicons/logos, Keep Forever add-on,
 * 30-day Partner referral attribution, My Wishes vault saving & expired state handling.
 */

import * as UI from '/assets/js/core/ui.js?v=18.0';
import * as FX from '/assets/js/core/fx.js?v=18.0';
import * as Ambient from '/assets/js/core/ambient.js?v=20.0';
import { TEMPLATES, getTemplateById, formatPrice } from '/assets/js/lib/registry.js?v=20.0';
import { getExperienceById } from '/assets/js/lib/experiences.js?v=20.6';
import { resolveActiveStoryline } from '/assets/js/lib/storylines.js?v=20.0';
import { applyDynamicBrand } from '/assets/js/lib/theme-brand.js?v=18.0';
import { savePublishedWish } from '/assets/js/core/my-wishes.js?v=18.0';
import { mountMascot, repositionMascot } from '/assets/js/core/mascot.js?v=20.6';

const SHELL_I18N = {
  en: {
    loading: 'Preparing your story…',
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
    madeWith: '✨ Made with WishSite — create your story from ₹49 (Code: AGAIN10 for 10% OFF)',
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
    previewBanner: 'Free Preview • Multi-Chapter Story',
    promoPh: 'Promo code (e.g. WISH10)',
    payBtn: (price) => `Publish Story for ${price}`,
    paying: 'Opening checkout…',
    verifying: 'Confirming & publishing…',
    editBtn: 'Edit Story',
    mockPay: '⚡ Local Dev Bypass (skip Razorpay)',
    chLabel: (i, total, name) => `Ch ${i}/${total} · ${name}`,
    chPrev: '← Prev',
    chNext: (emoji, name) => `Next: ${emoji} ${name} →`,
    chHint: (left, hasVoice) => hasVoice && left > 0
      ? `✨ ${left} more chapter${left === 1 ? '' : 's'} + a voice note waiting ahead!`
      : `✨ ${left} more interactive chapter${left === 1 ? '' : 's'} left in this story`,
    chFinaleHint: '🎉 Final Chapter — replay any chapter or send a reply below!',
    chReplay: '↺ Start Story Over',
    ritualEyebrow: 'A private interactive story',
    ritualFrom: (s) => s ? `with love, from ${s}` : 'made just for you',
    ritualHint: 'Press & hold the seal (or tap) to open',
    ritualMeta: (n) => `${n} interactive chapters · sound on`,
    sendBack: (s) => s ? `💌 Send a wish back to ${s}` : '💌 Send a wish back',
    saveCard: '📸 Save 9:16 Story Card',
    saveVideo: '🎬 Save 10s Share Video',
  },
  hi: {
    loading: 'आपकी कहानी तैयार हो रही है…',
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
    madeWith: '✨ WishSite से बनाया — अपनी कहानी ₹49 से बनाएँ (कोड: AGAIN10 पर 10% छूट)',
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
    previewBanner: 'मुफ़्त प्रीव्यू • मल्टी-चैप्टर स्टोरी',
    promoPh: 'प्रोमो कोड (जैसे WISH10)',
    payBtn: (price) => `${price} में स्टोरी पब्लिश करें`,
    paying: 'पेमेंट खुल रहा है…',
    verifying: 'पब्लिश हो रहा है…',
    editBtn: 'स्टोरी बदलें',
    mockPay: '⚡ लोकल डेव बायपास',
    chLabel: (i, total, name) => `अध्याय ${i}/${total} · ${name}`,
    chPrev: '← पिछला',
    chNext: (emoji, name) => `आगे: ${emoji} ${name} →`,
    chHint: (left) => `✨ आगे ${left} और इंटरैक्टिव अध्याय बाकी हैं`,
    chFinaleHint: '🎉 आख़िरी अध्याय — कोई भी अध्याय दोबारा देखें या नीचे जवाब भेजें!',
    chReplay: '↺ शुरू से देखें',
    ritualEyebrow: 'आपके लिए एक ख़ास इंटरैक्टिव कहानी',
    ritualFrom: (s) => s ? `प्यार के साथ, ${s} की तरफ़ से` : 'सिर्फ़ आपके लिए बनाया गया',
    ritualHint: 'मुहर दबाकर रखें (या टैप करें) और खोलें',
    ritualMeta: (n) => `${n} इंटरैक्टिव अध्याय · संगीत के साथ`,
    sendBack: (s) => s ? `💌 ${s} को भी एक विश भेजें` : '💌 वापस एक विश भेजें',
    saveCard: '📸 9:16 स्टोरी कार्ड सेव करें',
    saveVideo: '🎬 10s शेयर वीडियो सेव करें',
  },
};

const state = {
  slug: '',
  draftId: '',
  isPreview: false,
  isDemo: false,
  isEmbed: false,
  embedView: 'chapter',
  lang: 'en',
  site: null,
  chapters: [],
  chapterIndex: 0,
  paymentConfig: null,
  photos: [],
  lightboxIndex: 0,
  lastFocus: null,
  gateTimerId: 0,
  cleanupTemplate: null,
  musicActive: false,
  selectedReaction: '❤️',
  chapterEnteredAt: 0,
  currentChapterId: '',
  dwellSent: false,
};

const els = {};
const t = (key, ...args) => {
  const dict = SHELL_I18N[state.lang] || SHELL_I18N.en;
  const val = dict[key] !== undefined ? dict[key] : SHELL_I18N.en[key];
  return typeof val === 'function' ? val(...args) : val;
};

function getRouteInfo() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  const qs = new URLSearchParams(window.location.search);
  if (parts[0] === 'e' && parts[1] === 'embed' || qs.get('embed') === '1') {
    return { isPreview: false, isDemo: true, isEmbed: true, id: 'embed', demoTemplate: qs.get('tpl') || 'blow-candle' };
  }
  if (parts[0] === 'preview' && parts[1]) {
    return { isPreview: true, isDemo: false, isEmbed: false, id: decodeURIComponent(parts[1]), demoTemplate: '' };
  }
  const slug = decodeURIComponent(parts[parts.length - 1] || '');
  if (slug === 'demo' || slug.startsWith('demo-') || qs.get('demo') === '1') {
    const demoTpl = slug.startsWith('demo-') ? slug.slice(5) : qs.get('template') || 'blow-candle';
    return { isPreview: false, isDemo: true, isEmbed: false, id: slug, demoTemplate: demoTpl };
  }
  return { isPreview: false, isDemo: false, isEmbed: false, id: slug, demoTemplate: '' };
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
  els.ritualEyebrow = document.getElementById('ritual-eyebrow');
  els.ritualTitle = document.getElementById('ritual-title');
  els.ritualFrom = document.getElementById('ritual-from');
  els.ritualHint = document.getElementById('ritual-hint');
  els.ritualMeta = document.getElementById('ritual-meta');
  els.sealBtn = document.getElementById('ws-seal-btn');
  els.sealProg = document.getElementById('ws-seal-prog');
  els.sealMono = document.getElementById('ws-seal-mono');
  els.saveCardBtn = document.getElementById('ws-save-card');
  els.saveVideoBtn = document.getElementById('ws-save-video');
  els.sendBackLink = document.getElementById('ws-send-back');
  els.storyTop = document.getElementById('ws-story-top');
  els.storyBars = document.getElementById('ws-story-bars');
  els.storyLabel = document.getElementById('ws-story-label');
  els.storyNav = document.getElementById('ws-story-nav');
  els.storyHint = document.getElementById('ws-story-hint');
  els.chPrev = document.getElementById('ws-ch-prev');
  els.chNext = document.getElementById('ws-ch-next');
  els.storyDots = document.getElementById('ws-story-dots');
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
    const curTplId = state.currentChapterId || (state.site && state.site.template) || 'blow-candle';
    const rawMood = (state.site && state.site.musicMood) || 'auto';
    const customUrl = (state.site && state.site.custom && state.site.custom.bgMusicUrl) || '';
    const activeMood = (state.isDemo || rawMood === 'auto') ? Ambient.getTrackForTemplate(curTplId, rawMood) : rawMood;
    if (!state.musicActive) {
      FX.setMuted(false);
      if (customUrl || rawMood !== 'none') Ambient.startAmbient(activeMood, customUrl, curTplId);
      state.musicActive = true;
      els.soundIco.textContent = '🔊';
      els.soundTxt.textContent = customUrl ? t('musicOn') : Ambient.getTrackLabel(activeMood, state.lang);
    } else {
      Ambient.stopAmbient();
      FX.setMuted(true);
      state.musicActive = false;
      els.soundIco.textContent = '🔇';
      els.soundTxt.textContent = t('musicPlay');
    }
  });

  els.chPrev.addEventListener('click', () => goToChapter(state.chapterIndex - 1));
  if (els.saveCardBtn) els.saveCardBtn.addEventListener('click', downloadKeepsakeCard);
  if (els.saveVideoBtn) els.saveVideoBtn.addEventListener('click', handleSaveShareVideo);
  els.chNext.addEventListener('click', () => {
    if (state.chapterIndex < state.chapters.length - 1) {
      FX.playChime('pop');
      goToChapter(state.chapterIndex + 1);
    } else {
      goToChapter(0);
    }
  });

  document.querySelectorAll('#ws-reactions .ws-rx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedReaction = btn.dataset.rx || '❤️';
      document.querySelectorAll('#ws-reactions .ws-rx-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  let replyTsPromise = null;
  const ensureReplyTurnstile = () => {
    if (state.isDemo || state.isPreview) return Promise.resolve(null);
    if (!replyTsPromise) {
      replyTsPromise = import('/assets/js/core/turnstile.js?v=20.7')
        .then((m) => m.mountTurnstile(document.getElementById('ws-reply-turnstile')))
        .catch(() => null);
    }
    return replyTsPromise;
  };
  document.getElementById('ws-reply-form').addEventListener('focusin', ensureReplyTurnstile, { once: true });
  document.getElementById('ws-reply-wrap')?.addEventListener('pointerdown', ensureReplyTurnstile, { once: true });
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
    const ts = await ensureReplyTurnstile();
    try {
      const turnstileToken = ts ? await ts.waitForToken() : '';
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message, reaction: state.selectedReaction, website, turnstileToken }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Could not send reply');
      }
      UI.toast(t('replySent'), 'success');
      FX.burstConfetti({ count: 40 });
      document.getElementById('ws-reply-form').reset();
      btn.textContent = 'Sent 💖';
    } catch (err) {
      if (ts && typeof ts.reset === 'function') ts.reset();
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
    musicMood: s.musicMood || 'auto',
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
    const versioned = `${cssPath}?v=20.6.2`;
    const link = document.getElementById('ws-theme-css');
    if (link && link.getAttribute('href') === versioned) return resolve();
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.href = versioned;
    const finish = () => {
      if (link && link !== next) link.remove();
      next.id = 'ws-theme-css';
      resolve();
    };
    next.onload = finish;
    next.onerror = finish;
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

function renderStoryChrome() {
  if (state.isEmbed) {
    document.body.classList.remove('has-story');
    els.storyTop.hidden = true;
    els.storyNav.hidden = true;
    return;
  }
  const total = state.chapters.length;
  const isStory = total > 1;
  document.body.classList.toggle('has-story', isStory);
  els.storyTop.hidden = !isStory;
  els.storyNav.hidden = !isStory;
  if (!isStory) return;

  const idx = state.chapterIndex;
  const curTpl = getTemplateById(state.chapters[idx]) || getTemplateById('blow-candle');
  const curName = curTpl.name[state.lang] || curTpl.name.en;
  els.storyLabel.textContent = t('chLabel', idx + 1, total, curName);

  // Top progress bars
  els.storyBars.innerHTML = '';
  state.chapters.forEach((id, i) => {
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = `ws-story-bar${i < idx ? ' is-done' : ''}${i === idx ? ' is-active' : ''}`;
    const chTpl = getTemplateById(id);
    bar.setAttribute('aria-label', `Chapter ${i + 1}: ${chTpl ? chTpl.name.en : id}`);
    bar.addEventListener('click', () => goToChapter(i));
    els.storyBars.appendChild(bar);
  });

  // Bottom navigation card
  const isLast = idx === total - 1;
  const left = total - 1 - idx;
  const hasVoice = Boolean(state.site && state.site.custom && state.site.custom.voiceNoteUrl);
  els.storyHint.textContent = isLast ? t('chFinaleHint') : t('chHint', left, hasVoice);
  els.chPrev.textContent = t('chPrev');
  els.chPrev.hidden = idx === 0;
  if (isLast) {
    els.chNext.textContent = t('chReplay');
    els.chNext.className = 'shell-btn shell-btn--ghost';
  } else {
    const nextTpl = getTemplateById(state.chapters[idx + 1]);
    els.chNext.textContent = t('chNext', (nextTpl && nextTpl.emoji) || '✨', nextTpl ? nextTpl.name[state.lang] || nextTpl.name.en : 'Next');
    els.chNext.className = 'shell-btn shell-btn--primary ws-story-next-btn';
  }

  // Clickable chapter jump pills
  els.storyDots.innerHTML = '';
  state.chapters.forEach((id, i) => {
    const chTpl = getTemplateById(id);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `ws-story-dot${i === idx ? ' is-active' : ''}`;
    dot.textContent = `${i + 1}. ${(chTpl && chTpl.emoji) || '✨'}`;
    dot.title = chTpl ? chTpl.name[state.lang] || chTpl.name.en : id;
    dot.addEventListener('click', () => goToChapter(i));
    els.storyDots.appendChild(dot);
  });
}

async function renderLiveTributes(slug, lang) {
  try {
    const res = await fetch(`/api/tribute/${encodeURIComponent(slug)}`);
    if (!res.ok) return;
    const json = await res.json();
    const items = Array.isArray(json.items) ? json.items : [];
    document.getElementById('ws-tribute-section')?.remove();
    if (items.length === 0) return;

    const hi = lang === 'hi';
    const sec = document.createElement('section');
    sec.id = 'ws-tribute-section';
    sec.style.cssText = 'max-width:640px;margin:28px auto 12px;padding:18px;border-radius:20px;background:rgba(255,255,255,0.08);border:1px solid rgba(242,193,102,0.28);backdrop-filter:blur(10px)';
    const h = document.createElement('h2');
    h.style.cssText = 'font-family:Georgia,serif;font-size:1.25rem;margin:0 0 12px;text-align:center';
    h.textContent = hi ? `💐 दोस्तों और परिवार के संदेश (${items.length})` : `💐 Notes from Friends & Family (${items.length})`;
    sec.appendChild(h);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;gap:10px';
    items.slice(0, 30).forEach((it) => {
      const card = document.createElement('div');
      card.style.cssText = 'padding:12px 14px;border-radius:14px;background:rgba(255,255,255,0.92);color:#1b0e24;text-align:left';
      const top = document.createElement('strong');
      top.style.cssText = 'display:block;font-size:0.88rem;color:#9f1239;margin-bottom:4px';
      top.textContent = `${it.emoji || '💖'} ${it.name || 'Friend'}`;
      const p = document.createElement('p');
      p.style.cssText = 'margin:0;font-size:0.9rem;line-height:1.5;white-space:pre-line';
      p.textContent = it.message || '';
      card.appendChild(top);
      card.appendChild(p);
      if (it.photo_url) {
        const img = document.createElement('img');
        img.src = it.photo_url;
        img.alt = it.name || 'Tribute photo';
        img.loading = 'lazy';
        img.style.cssText = 'margin-top:8px;width:100%;max-height:220px;object-fit:cover;border-radius:10px';
        card.appendChild(img);
      }
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    const anchor = els.replyWrap && els.replyWrap.parentNode ? els.replyWrap : els.stage;
    anchor.parentNode.insertBefore(sec, anchor);
  } catch (_) {}
}

function goToChapter(nextIndex) {
  const safe = Math.max(0, Math.min(state.chapters.length - 1, nextIndex));
  if (safe === state.chapterIndex && els.stage.childElementCount > 0) return;
  state.chapterIndex = safe;
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (_) { window.scrollTo(0, 0); }
  mountChapter(state.site, state.chapters[safe], safe === state.chapters.length - 1);
  if (state.isEmbed && window.parent && window.parent !== window) {
    const chTpl = getTemplateById(state.chapters[safe]);
    window.parent.postMessage({
      type: 'ws:chapter-changed',
      index: safe,
      total: state.chapters.length,
      chapterId: state.chapters[safe],
      title: chTpl ? (chTpl.name[state.lang] || chTpl.name.en) : state.chapters[safe],
    }, window.location.origin);
  }
}

function flushChapterDwell(isExit = false) {
  if (state.isDemo || state.isPreview || !state.slug || !state.currentChapterId || !state.chapterEnteredAt) return;
  const elapsed = Math.round((Date.now() - state.chapterEnteredAt) / 1000);
  if (elapsed < 1 && !isExit) return;
  const secs = Math.min(600, Math.max(1, elapsed));
  const payload = JSON.stringify({ chapterId: state.currentChapterId, seconds: secs, isView: false });
  state.chapterEnteredAt = Date.now();
  try {
    const url = `/api/site/${encodeURIComponent(state.slug)}/track`;
    if (isExit && navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([payload], { type: 'application/json' }));
    } else {
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
    }
  } catch (_) {}
}

function renderStoryRail() {
  let rail = document.getElementById('ws-story-rail');
  if (state.isEmbed || state.chapters.length < 2) {
    if (rail) rail.remove();
    return;
  }
  if (!rail) {
    rail = document.createElement('nav');
    rail.id = 'ws-story-rail';
    rail.className = 'ws-story-rail';
    rail.setAttribute('aria-label', 'Story chapter rail');
    document.body.appendChild(rail);
  }
  rail.innerHTML = '';
  state.chapters.forEach((id, i) => {
    const chTpl = getTemplateById(id);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `ws-rail-dot${i < state.chapterIndex ? ' is-done' : ''}${i === state.chapterIndex ? ' is-active' : ''}`;
    dot.title = `${i + 1}. ${(chTpl && chTpl.name[state.lang]) || id}`;
    dot.setAttribute('aria-label', dot.title);
    dot.addEventListener('click', () => goToChapter(i));
    rail.appendChild(dot);
  });
}

function injectDemoBar(site) {
  if (!state.isDemo || state.isEmbed || document.getElementById('ws-demo-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'ws-demo-bar';
  bar.className = 'ws-demo-bar';
  const hi = state.lang === 'hi';
  const createHref = `/create/${encodeURIComponent(site.occasion || 'birthday')}/${encodeURIComponent(site.template || 'blow-candle')}`;
  const opts = TEMPLATES.map((tpl) =>
    `<option value="${tpl.id}"${tpl.id === site.template ? ' selected' : ''}>${tpl.emoji} ${tpl.name[hi ? 'hi' : 'en'] || tpl.name.en}</option>`
  ).join('');
  bar.innerHTML = `
    <a href="/" class="ws-demo-back">← ${hi ? 'वापस' : 'WishSite'}</a>
    <select class="ws-demo-switch" id="ws-demo-switch" aria-label="Switch live demo theme">${opts}</select>
    <a href="${createHref}" class="ws-demo-cta">${hi ? 'बनाएँ →' : 'Make this →'}</a>
  `;
  const sel = bar.querySelector('#ws-demo-switch');
  if (sel) sel.addEventListener('change', () => { window.location.href = `/e/demo-${encodeURIComponent(sel.value)}`; });
  document.body.appendChild(bar);
  els.app.style.paddingBottom = '74px';
}

async function mountChapter(site, templateId, isFinale) {
  flushChapterDwell(false);
  const tpl = getTemplateById(templateId) || getTemplateById('blow-candle');
  state.currentChapterId = tpl.id;
  state.chapterEnteredAt = Date.now();
  if (!state.isDemo && !state.isPreview && state.slug) {
    fetch(`/api/site/${encodeURIComponent(state.slug)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chapterId: tpl.id, seconds: 1, isView: true }),
    }).catch(() => {});
  }
  document.body.dataset.shellTheme = tpl.theme === 'light' ? 'light' : 'dark';
  document.body.dataset.template = tpl.id;
  document.body.dataset.palette = site.palette || 'default';

  const tabTitle = state.chapters.length > 1
    ? `${tpl.emoji} (${state.chapterIndex + 1}/${state.chapters.length}) ${site.title || site.recipientName} | WishSite`
    : `${site.title || tpl.name[state.lang] || site.recipientName} ✨ | WishSite`;

  applyDynamicBrand({
    emoji: tpl.emoji || '✨',
    templateId: tpl.id,
    paletteId: site.palette || 'default',
    themeColor: tpl.theme === 'light' ? '#fffaf7' : undefined,
    title: tabTitle,
  });

  await loadThemeCss(tpl.css);

  if (typeof state.cleanupTemplate === 'function') {
    try { state.cleanupTemplate(); } catch (_) {}
    state.cleanupTemplate = null;
  }

  FX.clearFx();
  els.stage.innerHTML = '';
  els.stage.classList.remove('ws-chapter-enter');
  void els.stage.offsetWidth;
  els.stage.classList.add('ws-chapter-enter');
  els.soundBtn.hidden = false;

  // Smoothly crossfade to the chapter's theme-matched soundtrack in auto/demo mode
  if (state.musicActive) {
    const rawMood = site.musicMood || 'auto';
    const customUrl = (site.custom && site.custom.bgMusicUrl) || '';
    if (!customUrl && (state.isDemo || rawMood === 'auto')) {
      const chTrack = Ambient.getTrackForTemplate(tpl.id, rawMood);
      Ambient.startAmbient(chTrack, '', tpl.id);
      els.soundTxt.textContent = Ambient.getTrackLabel(chTrack, state.lang);
    }
  }

  // Voice Note & Reply box appear on the Finale chapter — ALWAYS pause audio when leaving finale!
  const hasVoice = Boolean(site.custom && site.custom.voiceNoteUrl);
  if (hasVoice && isFinale) {
    els.voiceAudio.src = site.custom.voiceNoteUrl;
    els.voiceWrap.hidden = false;
  } else {
    try { els.voiceAudio.pause(); els.voiceAudio.currentTime = 0; } catch (_) {}
    els.voiceWrap.hidden = true;
  }

  els.replyWrap.hidden = state.isPreview || state.isEmbed || !isFinale;
  const ref = state.slug || site.slug || '';
  els.viralLink.href = ref && !state.isDemo ? `/?ref=${encodeURIComponent(ref)}` : '/create';
  if (els.sendBackLink) {
    els.sendBackLink.href = site.senderName ? `/create?name=${encodeURIComponent(site.senderName)}` : '/create';
    els.sendBackLink.textContent = t('sendBack', site.senderName || '');
  }
  if (els.saveCardBtn) els.saveCardBtn.textContent = t('saveCard');
  if (els.saveVideoBtn) els.saveVideoBtn.textContent = t('saveVideo');
  const rep = document.getElementById('ws-report-link');
  if (rep) rep.href = `mailto:ruprajtech@gmail.com?subject=${encodeURIComponent(`Report WishSite: ${state.slug || 'demo'}`)}`;
  els.viralWrap.hidden = state.isPreview || state.isEmbed || !isFinale;

  renderStoryChrome();
  renderStoryRail();
  setShellScreen('stage');

  // Cultural Pushpa Varsha (marigold & rose petal shower) on wedding / festival finales
  const culturalSet = new Set(['shaadi-invite', 'diwali-diyas', 'dussehra-victory', 'karwa-chauth-moon', 'makar-sankranti', 'parents-tribune', 'valentines-week']);
  if (isFinale && culturalSet.has(tpl.id) && !FX.prefersReduced()) {
    setTimeout(() => {
      FX.burstConfetti({ count: 42, colors: ['#f59e0b', '#fbbf24', '#fb7185', '#fef3c7', '#be123c'] });
    }, 600);
  }

  // Optional Mini Panda companion (compact hide in embed frame so phone preview stays spotless)
  if (!state.isEmbed) mountMascot(site, tpl.id);
  else document.getElementById('ws-panda-mascot')?.remove();

  // Collaborative Group Tribute Notes (loaded lazily on finale of live wishes)
  if (isFinale && !state.isDemo && !state.isPreview && state.slug) {
    renderLiveTributes(state.slug, state.lang);
  } else {
    document.getElementById('ws-tribute-section')?.remove();
  }

  try {
    const chapterSite = { ...site, template: tpl.id };
    // Avoid injecting chapter headlines or generic titles into secondary chapters' "for <Name>" slots
    if (state.chapterIndex > 0) {
      chapterSite.title = '';
    }
    const mod = await import(`${tpl.module}?v=20.7`);
    const wrappedFx = {
      ...FX,
      burstConfetti: (...args) => {
        const res = FX.burstConfetti(...args);
        if (!state.isEmbed) window.WishSiteMascot?.cheer(tpl.id, site);
        return res;
      },
      playChime: (kind, ...rest) => {
        const res = FX.playChime(kind, ...rest);
        if (!state.isEmbed && kind === 'fanfare') window.WishSiteMascot?.cheer(tpl.id, site);
        return res;
      },
    };
    const api = {
      lang: state.lang,
      isPreview: state.isPreview,
      isDemo: state.isDemo,
      slug: state.slug,
      chapterIndex: state.chapterIndex,
      chapterCount: state.chapters.length,
      fromLabel: t('from'),
      photosLabel: t('photos'),
      openLightbox,
      createGallery: (heading) => renderGalleryHTML(state.photos, heading || t('photos')),
      nextChapter: () => {
        if (state.chapterIndex < state.chapters.length - 1) goToChapter(state.chapterIndex + 1);
      },
      fx: wrappedFx,
      toast: UI.toast,
    };
    const cleanup = await mod.render(els.stage, chapterSite, api);
    if (typeof cleanup === 'function') state.cleanupTemplate = cleanup;
    if (!state.isEmbed && tpl.id === 'celestial-moon') {
      setTimeout(() => { if (state.currentChapterId === 'celestial-moon') window.WishSiteMascot?.cheer('celestial-moon', site); }, 1800);
    }
  } catch (err) {
    console.error('[theme] chapter render error:', err);
    UI.toast('Could not load chapter visuals. Please refresh.', 'error');
    setShellScreen('error');
  }

  if (state.isPreview && !document.querySelector('.ws-preview-banner')) {
    injectPreviewBanner(site, getTemplateById(site.template) || tpl);
  }
  if (state.isDemo) injectDemoBar(site);
  repositionMascot();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
}

function getActivePartnerCode() {
  try {
    const raw = localStorage.getItem('wishsite:partnerRef');
    if (!raw) return '';
    if (raw.startsWith('{')) {
      const obj = JSON.parse(raw);
      const age = Date.now() - Number(obj.savedAt || 0);
      if (!obj.code || age > 30 * 86400000) {
        localStorage.removeItem('wishsite:partnerRef');
        return '';
      }
      return String(obj.code).trim().toUpperCase();
    }
    return raw.trim().toUpperCase();
  } catch (_) {
    return '';
  }
}

function getIncludedDurationLabel(chCount, hi) {
  if (chCount <= 4) return hi ? '30 दिन लाइव' : 'Live 30 days';
  if (chCount <= 6) return hi ? '6 महीने लाइव' : 'Live 6 months';
  if (chCount <= 8) return hi ? '1 साल लाइव' : 'Live 1 year';
  return hi ? '2 साल लाइव' : 'Live 2 years';
}

function redirectAfterPublish(data) {
  if (data && data.slug && state.site) {
    savePublishedWish({
      slug: data.slug,
      manageToken: data.manageToken || '',
      recipientName: state.site.recipientName || '',
      title: state.site.title || '',
      occasion: state.site.occasion || '',
      template: state.site.template || '',
      isForever: Boolean(data.isForever),
      hostingLabel: data.hostingLabel || '',
      expiresAt: data.expiresAt || '',
    });
  }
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
  const hi = state.lang === 'hi';
  const chCount = state.chapters.length || 4;
  const durLabel = getIncludedDurationLabel(chCount, hi);
  const priceLabel = payCfg.priceFormatted || site.priceFormatted || formatPrice(tpl.price || 4900, state.lang);
  const partnerCode = getActivePartnerCode();

  const banner = document.createElement('div');
  banner.className = 'ws-preview-banner';
  banner.innerHTML = `
    <div class="ws-preview-banner__top">${t('previewBanner')} (${chCount} ${hi ? 'अध्याय' : 'chapters'} · <span id="ws-host-lbl">${durLabel}</span>)</div>
    <label style="display:flex;align-items:center;justify-content:center;gap:7px;font-size:0.78rem;color:#ffe39f;margin:4px 0 6px;cursor:pointer;font-weight:700">
      <input type="checkbox" id="ws-keep-forever" style="width:15px;height:15px;accent-color:#f2c166" />
      <span>${hi ? '♾️ Keep Forever (+₹199 एक बार · कोई कूपन लागू नहीं)' : '♾️ Keep Forever (+₹199 one-time · fixed, no discounts)'}</span>
    </label>
    ${partnerCode ? `<div style="font-size:0.72rem;color:#bbf7d0;text-align:center;margin-bottom:4px;font-weight:700">🤝 ${hi ? `पार्टनर लिंक सक्रिय (${partnerCode}) — सत्यापित होने पर 15% ख़ास छूट!` : `Partner link active (${partnerCode}) — exclusive 15% OFF if verified`}</div>` : ''}
    <div class="ws-preview-banner__promo">
      <input type="text" id="ws-promo-inp" placeholder="${t('promoPh')}" maxlength="24" />
    </div>
    <div style="font-size:0.68rem;color:rgba(255,240,220,0.72);text-align:center;margin:2px 0 4px">${hi ? '💡 प्रोमो कोड (LOVE27 / SANKRANTI / AGAIN10) = 10% छूट · पार्टनर लिंक = 15% ख़ास छूट' : '💡 Promo codes (LOVE27 / SANKRANTI / AGAIN10) = 10% OFF · Partner link = 15% OFF'}</div>
    <div class="ws-preview-banner__actions">
      <a class="ws-preview-banner__edit" href="/create/${encodeURIComponent(site.occasion)}/${encodeURIComponent(site.template)}?draft=${encodeURIComponent(state.draftId)}">← ${t('editBtn')}</a>
      <button type="button" class="ws-preview-banner__pay" id="ws-pay-btn">${t('payBtn', priceLabel)}</button>
    </div>
    <details style="width:100%;max-width:440px;margin-top:6px;text-align:center">
      <summary style="font-size:0.72rem;color:#ffe39f;cursor:pointer;font-weight:700;list-style:none;opacity:0.9">${hi ? '🏢 बल्क क्रेडिट पैक कोड है? (जानें यह क्या है) ▾' : '🏢 Have a bulk Credit Pack code? (What is this?) ▾'}</summary>
      <p style="margin:6px 0;font-size:0.69rem;line-height:1.45;color:rgba(255,244,224,0.82)">
        ${hi
          ? 'प्रीपेड क्रेडिट पैक बेकरी, फ्लोरिस्ट, इवेंट प्लानर और टीमों के लिए होते हैं ताकि वे बार-बार पेमेंट किए बिना कई विश पब्लिश कर सकें। सामान्य यूज़र ऊपर प्रोमो कोड इस्तेमाल करें। पैक लेने हेतु <a href="/partners" style="color:#ffe39f;text-decoration:underline">/partners</a> देखें या <a href="mailto:ruprajtech@gmail.com" style="color:#ffe39f;text-decoration:underline">ruprajtech@gmail.com</a> पर लिखें।'
          : 'Prepaid Credit Packs are for cake shops, florists, planners &amp; HR teams who publish many wishes in bulk without paying each time. Regular buyers can use the promo code above. Want a pack? Visit <a href="/partners" style="color:#ffe39f;text-decoration:underline">/partners</a> or email <a href="mailto:ruprajtech@gmail.com" style="color:#ffe39f;text-decoration:underline">ruprajtech@gmail.com</a>.'}
      </p>
      <div style="display:flex;gap:6px;align-items:center;justify-content:center">
        <input type="text" id="ws-credit-inp" placeholder="${hi ? 'क्रेडिट पैक कोड (जैसे PACK10)' : 'Credit pack code (e.g. PACK10)'}" maxlength="24" style="flex:1;max-width:210px;padding:6px 10px;border-radius:10px;border:1px solid rgba(242,193,102,0.45);background:rgba(255,255,255,0.08);color:#fff;font-size:0.74rem;text-transform:uppercase" />
        <button type="button" id="ws-credit-btn" style="padding:6px 12px;border-radius:10px;border:1px solid rgba(242,193,102,0.6);background:rgba(242,193,102,0.18);color:#ffe39f;font-size:0.74rem;font-weight:800;cursor:pointer">${hi ? 'रिडीम' : 'Redeem'}</button>
      </div>
    </details>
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
        const keepForever = Boolean(banner.querySelector('#ws-keep-forever')?.checked);
        const res = await fetch('/api/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ draftId: state.draftId, keepForever }),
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

  const creditBtn = banner.querySelector('#ws-credit-btn');
  const creditInp = banner.querySelector('#ws-credit-inp');
  if (creditBtn && creditInp) {
    creditBtn.addEventListener('click', async () => {
      const code = creditInp.value.trim().toUpperCase();
      if (!code) { UI.toast(hi ? 'क्रेडिट कोड लिखें' : 'Enter a credit pack code', 'warning'); return; }
      creditBtn.disabled = true;
      creditBtn.textContent = '…';
      try {
        const res = await fetch('/api/credits/redeem', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ draftId: state.draftId, creditCode: code }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.error || 'Could not redeem code');
        UI.toast(hi ? '🎉 क्रेडिट लागू! आपका विश लाइव हो रहा है…' : `🎉 Credit applied! (${data.remainingCredits} left)`, 'success');
        redirectAfterPublish(data);
      } catch (err) {
        UI.toast(err.message || 'Invalid credit code', 'error');
        creditBtn.disabled = false;
        creditBtn.textContent = hi ? 'रिडीम' : 'Redeem';
      }
    });
  }

  document.body.appendChild(banner);
  els.app.style.paddingBottom = payCfg.devBypassEnabled ? '280px' : '235px';

  // Auto-fill promo code won on the Spin & Win wheel!
  try {
    const savedPromo = localStorage.getItem('wishsite:promo');
    const promoInp = banner.querySelector('#ws-promo-inp');
    if (savedPromo && promoInp && !promoInp.value) promoInp.value = savedPromo;
  } catch (_) {}

  const btnPay = banner.querySelector('#ws-pay-btn');
  const promoInpEl = banner.querySelector('#ws-promo-inp');
  const foreverCb = banner.querySelector('#ws-keep-forever');
  const hostLbl = banner.querySelector('#ws-host-lbl');
  const PROMO_MAP = { WISH5: 5, WISH10: 10, LOVE27: 10, SANKRANTI: 10, NY2027: 10, LOVE15: 10 };
  const baseAmtPaise = payCfg.amount || tpl.price || 4900;
  if (site.occasion === 'valentines' && promoInpEl) {
    promoInpEl.placeholder = hi ? 'प्रोमो कोड (जैसे LOVE27 — 10%)' : 'Promo code (try LOVE27 — 10%)';
  } else if (site.occasion === 'festivals' && promoInpEl) {
    promoInpEl.placeholder = hi ? 'प्रोमो कोड (जैसे SANKRANTI — 10%)' : 'Promo code (try SANKRANTI — 10%)';
  }
  const syncPromoPrice = () => {
    const keepForever = Boolean(foreverCb && foreverCb.checked);
    const addon = keepForever ? 19900 : 0;
    const code = (promoInpEl && promoInpEl.value || '').trim().toUpperCase();
    const pct = PROMO_MAP[code] || 0;
    const storyPaise = pct > 0 ? Math.max(1900, baseAmtPaise - Math.floor((baseAmtPaise * pct) / 100)) : baseAmtPaise;
    const finalPaise = storyPaise + addon;
    const lbl = formatPrice(finalPaise, state.lang);
    if (hostLbl) hostLbl.textContent = keepForever ? (hi ? 'हमेशा के लिए' : 'Forever') : durLabel;
    btnPay.textContent = pct > 0 ? `${t('payBtn', lbl)} (-${pct}%)` : t('payBtn', lbl);
  };
  if (promoInpEl) promoInpEl.addEventListener('input', syncPromoPrice);
  if (foreverCb) foreverCb.addEventListener('change', syncPromoPrice);
  syncPromoPrice();

  btnPay.addEventListener('click', async () => {
    btnPay.disabled = true;
    btnPay.textContent = t('paying');
    const promoCode = banner.querySelector('#ws-promo-inp').value.trim();
    const keepForever = Boolean(foreverCb && foreverCb.checked);

    try {
      const orderRes = await fetch('/api/pay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId, promoCode, partnerCode, keepForever }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Could not start checkout');
      if (orderData.partnerDiscountApplied) {
        UI.toast(hi ? `पार्टनर ख़ास छूट (-${orderData.discountPct}%) लागू!` : `Exclusive Partner Discount (-${orderData.discountPct}%) applied!`, 'success');
      } else if (orderData.appliedPromo) {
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
        description: `${tpl.name.en} (${chCount}-Ch Story${keepForever ? ' + Forever' : ''})`,
        image: `${window.location.origin}/logo.png`,
        order_id: orderData.orderId,
        theme: { color: '#c8135b' },
        modal: {
          ondismiss: () => {
            btnPay.disabled = false;
            syncPromoPrice();
            UI.toast(hi ? 'पेमेंट रद्द किया गया। आप कभी भी फिर कोशिश कर सकते हैं।' : 'Payment cancelled. You can retry anytime.', 'info');
          },
        },
        handler: async (response) => {
          btnPay.textContent = t('verifying');
          try {
            const vRes = await fetch('/api/pay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...response, draftId: state.draftId, partnerCode, keepForever }),
            });
            const vData = await vRes.json();
            if (!vRes.ok || !vData.success) throw new Error(vData.error || 'Verification failed');
            redirectAfterPublish(vData);
          } catch (vErr) {
            UI.toast(vErr.message || 'Verification failed', 'error');
            btnPay.disabled = false;
            syncPromoPrice();
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        UI.toast((resp && resp.error && resp.error.description) || 'Payment failed', 'error');
        btnPay.disabled = false;
        syncPromoPrice();
      });
      rzp.open();
    } catch (err) {
      UI.toast(err.message || 'Checkout unavailable', 'warning');
      btnPay.disabled = false;
      syncPromoPrice();
    }
  });
}

async function handleSaveShareVideo() {
  const site = state.site;
  if (!site || !els.saveVideoBtn) return;
  const tpl = getTemplateById(site.template) || getTemplateById('blow-candle');
  const btn = els.saveVideoBtn;
  const hi = state.lang === 'hi';
  btn.disabled = true;
  btn.textContent = hi ? '⏳ लोड हो रहा है…' : '⏳ Loading…';
  try {
    const { downloadStoryReelVideo } = await import('/assets/js/core/story-video.js?v=18.0');
    const shareUrl = state.slug && !state.isDemo ? `${window.location.origin}/e/${state.slug}` : window.location.href;
    const res = await downloadStoryReelVideo({
      url: shareUrl,
      recipientName: site.recipientName || (hi ? 'आप' : 'You'),
      senderName: site.senderName || '',
      message: site.message || '',
      photoUrl: (state.photos[0] && state.photos[0].url) || '',
      emoji: (tpl && tpl.emoji) || '✨',
      chapterCount: state.chapters.length || 4,
      lang: state.lang,
      onProgress: (p) => { btn.textContent = hi ? `⏳ वीडियो ${p}%` : `⏳ Reel ${p}%`; },
    });
    if (res && res.ok) {
      UI.toast(res.fallback
        ? (hi ? '9:16 स्टोरी कार्ड PNG सेव हुआ!' : '9:16 Story Card PNG saved!')
        : (hi ? `10s शेयर वीडियो (.${res.format}) डाउनलोड हुआ!` : `10s Share Video (.${res.format}) saved! ✨`), 'success');
    }
  } catch (err) {
    UI.toast(err.message || 'Video generation failed', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = t('saveVideo');
  }
}

async function downloadKeepsakeCard() {
  const { renderQRSvg } = await import('/assets/js/core/qr.js?v=18.0');
  const site = state.site;
  if (!site) return;
  const tpl = getTemplateById(site.template) || getTemplateById('blow-candle');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Dark velvet gradient backdrop
  const g = ctx.createLinearGradient(0, 0, 1080, 1920);
  g.addColorStop(0, '#0b0614');
  g.addColorStop(0.45, '#2b0d38');
  g.addColorStop(1, '#5a1236');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle radial glow
  const glow = ctx.createRadialGradient(540, 620, 60, 540, 620, 560);
  glow.addColorStop(0, 'rgba(242,193,102,0.28)');
  glow.addColorStop(1, 'rgba(242,193,102,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  // Gold-foil outer frame
  ctx.strokeStyle = 'rgba(242,193,102,0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, 952, 1792);
  ctx.strokeStyle = 'rgba(242,193,102,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 86, 908, 1748);

  // Crest emoji
  ctx.textAlign = 'center';
  ctx.font = '180px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
  ctx.fillText((tpl && tpl.emoji) || '✨', 540, 480);

  // Eyebrow
  ctx.fillStyle = '#ffe39f';
  ctx.font = '700 32px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('A WISHSITE KEEPSAKE', 540, 620);

  // Recipient Name (supports Hindi Devanagari!)
  ctx.fillStyle = '#fff9f0';
  ctx.font = '700 96px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText(String(site.recipientName || 'You').slice(0, 20), 540, 770);

  // Divider line
  ctx.fillStyle = '#f2c166';
  ctx.fillRect(420, 835, 240, 4);

  // Wrapped message snippet (Devanagari safe)
  const snippet = String(site.message || '').replace(/\s+/g, ' ').slice(0, 165);
  ctx.fillStyle = 'rgba(255,244,225,0.92)';
  ctx.font = 'italic 44px "Noto Sans Devanagari", Georgia, serif';
  const words = snippet.split(' ');
  let line = '';
  let y = 960;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 760) {
      ctx.fillText(line, 540, y);
      line = w;
      y += 68;
      if (y > 1300) break;
    } else {
      line = test;
    }
  }
  if (line && y <= 1300) ctx.fillText(line + (String(site.message || '').length > 165 ? '…' : ''), 540, y);

  // Chapters pill
  ctx.fillStyle = '#ffe39f';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${state.chapters.length}-CHAPTER INTERACTIVE STORY`, 540, 1410);

  if (site.senderName) {
    ctx.fillStyle = '#fbcfe8';
    ctx.font = '600 42px "Noto Sans Devanagari", Georgia, serif';
    ctx.fillText(`— ${site.senderName}`, 540, 1490);
  }

  // Embed real scannable QR code badge at bottom!
  const finalizeExport = () => {
    ctx.fillStyle = 'rgba(255,240,220,0.72)';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('wishsite.in  •  Scan to replay forever', 540, 1805);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wishsite-${String(site.recipientName || 'keepsake').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      UI.toast('9:16 Story Card + QR saved! Share on Instagram or WhatsApp Status ✨', 'success');
    }, 'image/png');
  };

  try {
    const shareUrl = state.slug && !state.isDemo ? `${window.location.origin}/e/${state.slug}` : window.location.href;
    const svgStr = renderQRSvg(shareUrl, { size: 170 });
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(445, 1555, 190, 190);
      ctx.drawImage(qrImg, 455, 1565, 170, 170);
      finalizeExport();
    };
    qrImg.onerror = finalizeExport;
    qrImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  } catch (_) {
    finalizeExport();
  }
}

function showOpeningRitual(site, onOpen) {
  const ritualType = (site.custom && site.custom.openingRitual) || 'wax-seal';
  const ritualCode = String((site.custom && site.custom.ritualCode) || '1402').toLowerCase();
  const extraSlot = document.getElementById('ws-ritual-extra');
  if (extraSlot) extraSlot.innerHTML = '';

  els.ritualEyebrow.textContent = t('ritualEyebrow');
  els.ritualTitle.textContent = site.recipientName || 'You';
  els.ritualFrom.textContent = t('ritualFrom', site.senderName || '');
  els.ritualMeta.textContent = t('ritualMeta', state.chapters.length);
  const rInit = (site.recipientName || 'W').trim().charAt(0).toUpperCase();
  const sInit = (site.senderName || '').trim().charAt(0).toUpperCase();

  const hi = state.lang === 'hi';
  const RITUAL_COPY = {
    'wax-seal':       { icon: sInit ? `${sInit}+${rInit}` : rInit, hint: hi ? 'मोहर को दबाकर रखें (या टैप करें) और खोलें' : 'Press & hold the wax seal (or tap) to open', cls: '' },
    'ribbon-box':     { icon: '🎁', hint: hi ? 'सुनहरा रिबन खोलने के लिए टैप करें!' : 'Tap to untie the golden ribbon & lift the lid!', cls: 'is-ribbon' },
    'pull-ribbon':    { icon: '🎀', hint: hi ? 'रिबन खींचें या टैप कर तोहफ़ा खोलें!' : 'Swipe/pull the ribbon (or tap) to unwrap!', cls: 'is-ribbon' },
    'tear-ticket':    { icon: '🎟️', hint: hi ? 'एंट्री टिकट फाड़ने के लिए स्वाइप या टैप करें!' : 'Tear the ticket stub (swipe or tap) to enter!', cls: 'is-ticket' },
    'keypad-lock':    { icon: '🔐', hint: (site.custom && site.custom.passcodeHint) || (hi ? 'मिला हुआ सीक्रेट कोड डालें' : 'Enter the secret code shared with you'), cls: 'is-keypad' },
    'mailbox':        { icon: '📬', hint: hi ? 'चिट्ठी निकालने के लिए मेलबॉक्स टैप करें' : 'Tap the mailbox to slide out your letter', cls: 'is-mailbox' },
    'knock-door':     { icon: '🚪', hint: hi ? 'दरवाज़े पर 3 बार दस्तक दें! (0 / 3)' : 'Knock 3 times on the door! (0 / 3)', cls: 'is-door' },
    'cinema-curtain': { icon: '🎭', hint: hi ? 'लाल मखमली पर्दा उठाने के लिए टैप करें!' : 'Tap to raise the red velvet curtains!', cls: 'is-curtain' },
  };
  const cfg = RITUAL_COPY[ritualType] || RITUAL_COPY['wax-seal'];
  // Use occasion crest instead of romantic P+A initials on Diwali/Wedding/Festivals!
  const nonCoupleOcc = new Set(['festivals', 'new-year', 'graduation', 'farewell', 'teachers-day', 'thank-you']);
  const firstTpl = getTemplateById(state.chapters[0]);
  els.sealMono.textContent = (ritualType === 'wax-seal' && nonCoupleOcc.has(site.occasion) && firstTpl)
    ? firstTpl.emoji
    : cfg.icon;
  els.ritualHint.textContent = cfg.hint;
  els.sealBtn.className = `ws-seal-btn ${cfg.cls}`;
  els.sealBtn.hidden = ritualType === 'keypad-lock';

  // PRELOAD Chapter 1 CSS + JS immediately while user views the Opening Ritual -> ZERO blank flash!
  if (firstTpl) {
    loadThemeCss(firstTpl.css);
    import(`${firstTpl.module}?v=20.7`).catch(() => {});
  }

  let opened = false;
  let raf = 0;
  let startTs = 0;
  let knocks = 0;
  const CIRC = 339.29;
  const HOLD_MS = 650;

  const finish = () => {
    if (opened) return;
    opened = true;
    cancelAnimationFrame(raf);
    els.sealProg.style.strokeDashoffset = '0';
    // Auto-start studio soundtrack (theme-matched per chapter on auto/demo) or custom uploaded MP3!
    const firstId = state.chapters[0] || site.template || 'blow-candle';
    const rawMood = site.musicMood || 'auto';
    const customUrl = (site.custom && site.custom.bgMusicUrl) || '';
    const activeMood = (state.isDemo || rawMood === 'auto') ? Ambient.getTrackForTemplate(firstId, rawMood) : rawMood;
    if ((customUrl || rawMood !== 'none') && !state.musicActive) {
      try {
        FX.setMuted(false);
        Ambient.startAmbient(activeMood, customUrl, firstId);
        state.musicActive = true;
        els.soundIco.textContent = '🔊';
        els.soundTxt.textContent = customUrl ? t('musicOn') : Ambient.getTrackLabel(activeMood, state.lang);
      } catch (_) {}
    }
    FX.playChime('fanfare');
    FX.vibrate(24);
    FX.burstConfetti({ count: 70 });
    onOpen();
  };

  if (ritualType === 'keypad-lock' && extraSlot) {
    const safeHint = state.isDemo
      ? (hi ? `डेमो कोड: ${ritualCode}` : `Demo code: ${ritualCode}`)
      : ((site.custom && site.custom.passcodeHint) || (hi ? 'सीक्रेट कोड भेजने वाले से पूछें।' : 'Ask the sender for the secret code.'));
    extraSlot.innerHTML = `<form id="rt-kp-form" style="display:grid;gap:10px;width:100%;max-width:240px;margin:8px auto 0"><input id="rt-kp-inp" class="pin-input" maxlength="6" placeholder="••••" autocomplete="off" /><small id="rt-kp-hint" style="opacity:0.78"></small><button type="submit" class="shell-btn shell-btn--primary">${hi ? 'कहानी खोलें 🔓' : 'Unlock Story 🔓'}</button></form>`;
    extraSlot.querySelector('#rt-kp-hint').textContent = safeHint;
    extraSlot.querySelector('#rt-kp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = extraSlot.querySelector('#rt-kp-inp').value.trim().toLowerCase();
      if (!v) return;
      if (state.isDemo || state.isPreview) {
        if (v === ritualCode) finish();
        else UI.toast(hi ? `गलत कोड — डेमो कोड ${ritualCode} है` : `Incorrect code — demo code is ${ritualCode}`, 'warning');
        return;
      }
      try {
        const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}/unlock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ritualCode: v }),
        });
        const j = await res.json();
        if (res.ok && j.success) finish();
        else UI.toast(j.error || (hi ? 'गलत सीक्रेट कोड!' : 'Incorrect secret code — try again!'), 'warning');
      } catch (_) {
        UI.toast(hi ? 'अभी जाँचा नहीं जा सका, फिर कोशिश करें।' : 'Could not verify code right now.', 'error');
      }
    });
  } else if (ritualType === 'pull-ribbon' || ritualType === 'tear-ticket') {
    els.sealBtn.onpointerdown = null;
    els.sealBtn.onpointerup = null;
    els.sealBtn.onclick = () => finish();
    FX.bindSwipe(els.sealBtn, { onLeft: () => finish(), onRight: () => finish() });
  } else if (ritualType === 'knock-door') {
    els.sealBtn.onpointerdown = null;
    els.sealBtn.onpointerup = null;
    els.sealBtn.onclick = () => {
      knocks += 1;
      FX.playChime('pop');
      FX.vibrate(30);
      els.sealBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.88)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 180 });
      els.ritualHint.textContent = knocks < 3 ? `Knock! Tap again (${knocks} / 3)` : 'Come in! Opening… ✨';
      if (knocks >= 3) setTimeout(finish, 240);
    };
  } else {
    const holdStart = (e) => {
      if (opened) return;
      if (e.type === 'pointerdown') e.preventDefault();
      startTs = performance.now();
      els.sealBtn.classList.add('is-holding');
      const tick = (now) => {
        const p = Math.min(1, (now - startTs) / HOLD_MS);
        els.sealProg.style.strokeDashoffset = String(CIRC * (1 - p));
        if (p >= 1) finish();
        else raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const holdEnd = () => {
      if (opened) return;
      cancelAnimationFrame(raf);
      els.sealBtn.classList.remove('is-holding');
      const heldMs = startTs ? performance.now() - startTs : 0;
      if (heldMs > 0 && heldMs < HOLD_MS) finish();
      else els.sealProg.style.strokeDashoffset = String(CIRC);
    };
    els.sealBtn.onpointerdown = holdStart;
    els.sealBtn.onpointerup = holdEnd;
    els.sealBtn.onpointerleave = () => { if (!opened) { cancelAnimationFrame(raf); els.sealBtn.classList.remove('is-holding'); els.sealProg.style.strokeDashoffset = String(CIRC); } };
    els.sealBtn.onclick = () => finish();
  }

  setShellScreen('ritual');
}

function proceedAfterUnlock(site) {
  applyShellI18n();
  state.chapters = resolveActiveStoryline(site);
  state.chapterIndex = 0;

  const launch = () => {
    // Open with tactile Wax-Seal ritual on live & demo multi-chapter stories (skip in preview for fast edits)
    if (!state.isPreview && state.chapters.length > 1) {
      injectDemoBar(site);
      showOpeningRitual(site, () => mountChapter(site, state.chapters[0], false));
      return;
    }
    mountChapter(site, state.chapters[0], state.chapters.length === 1);
  };

  const targetMs = parseRevealTarget(site.revealDate);
  if (targetMs && targetMs > Date.now() && !state.isDemo && site.template !== 'countdown-reveal') {
    showRevealGate(site, targetMs, launch);
    return;
  }
  launch();
}

async function load() {
  setShellScreen('loading');
  try {
    const route = getRouteInfo();
    state.isPreview = route.isPreview;
    state.isDemo = route.isDemo;
    state.isEmbed = Boolean(route.isEmbed);
    state.draftId = route.isPreview ? route.id : '';
    state.slug = route.isPreview ? '' : route.id;

    if (state.isEmbed) {
      document.body.classList.add('is-embed');
      els.soundBtn.hidden = true;
      const qs = new URLSearchParams(window.location.search);
      const qLang = qs.get('lang') === 'hi' ? 'hi' : (localStorage.getItem('wishsite-lang') === 'hi' ? 'hi' : 'en');
      const qTpl = qs.get('tpl') || 'blow-candle';
      const qName = (qs.get('name') || '').trim();
      const qView = qs.get('view') === 'ritual' ? 'ritual' : 'chapter';
      const mod = await import('/assets/js/pages/demo.js?v=20.6');
      const rawDemo = mod.getDemoSite(qTpl, qLang);
      if (qName) {
        rawDemo.recipientName = qName;
        rawDemo.title = qLang === 'hi' ? `${qName} के लिए एक ख़ास सरप्राइज़!` : rawDemo.title.replace(/Aarav|आरव/g, qName);
      }
      const initialSite = normalizeSite(rawDemo, 'embed');
      state.site = initialSite;
      state.photos = initialSite.photos;
      state.lang = initialSite.language;
      state.chapters = resolveActiveStoryline(initialSite);
      state.chapterIndex = 0;
      state.embedView = qView;
      applyShellI18n();
      bindEmbedListener();
      if (qs.get('wait') === '1') {
        setShellScreen('loading');
      } else if (qView === 'ritual') {
        showOpeningRitual(initialSite, () => {
          state.embedView = 'chapter';
          mountChapter(initialSite, state.chapters[0], false);
        });
      } else {
        await mountChapter(initialSite, state.chapters[0], state.chapters.length === 1);
      }
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ws:embed-ready' }, window.location.origin);
      }
      return;
    }

    let site;
    if (route.isDemo) {
      const mod = await import('/assets/js/pages/demo.js?v=20.6');
      const savedLang = localStorage.getItem('wishsite-lang') === 'hi' ? 'hi' : 'en';
      const expId = new URLSearchParams(window.location.search).get('exp');
      const exp = expId ? getExperienceById(expId) : null;
      const rawDemo = mod.getDemoSite(exp ? exp.primaryTemplate : route.demoTemplate, savedLang);
      if (exp) {
        rawDemo.occasion = exp.occasions[0] || rawDemo.occasion;
        rawDemo.musicMood = exp.musicMood || rawDemo.musicMood;
        rawDemo.palette = exp.palette || rawDemo.palette;
        rawDemo.title = exp.title[savedLang] || exp.title.en;
        rawDemo.custom = { ...(rawDemo.custom || {}), storyChapters: exp.chapters.slice() };
      }
      site = normalizeSite(rawDemo, route.id);
    } else if (route.isPreview) {
      const res = await fetch(`/api/drafts/${encodeURIComponent(state.draftId)}`);
      if (!res.ok) throw new Error('Draft not found');
      const json = await res.json();
      state.paymentConfig = json.paymentConfig || null;
      site = normalizeSite(json.draft, state.draftId);
    } else {
      const res = await fetch(`/api/site/${encodeURIComponent(state.slug)}`);
      if (res.status === 410) {
        const expData = await res.json().catch(() => ({}));
        els.errTitle.textContent = state.lang === 'hi' ? 'इस लिंक की अवधि पूरी हो गई' : 'This WishSite link has ended';
        els.errBody.textContent = expData.recipientName
          ? `The hosting period for ${expData.recipientName}’s WishSite has ended. Want to create a fresh interactive story?`
          : 'This WishSite hosting period has ended. You can create a new story anytime!';
        els.btnRetry.hidden = true;
        setShellScreen('error');
        return;
      }
      if (res.status === 404) throw new Error('not-found');
      if (!res.ok) throw new Error('http-' + res.status);
      const json = await res.json();
      site = normalizeSite(json.site || json, state.slug);
    }

    state.site = site;
    state.photos = site.photos;
    state.lang = site.language;

    // Immediately show themed crest on loading/PIN screens
    const primaryTpl = getTemplateById(site.template);
    const crest = document.getElementById('shell-loader-crest');
    if (crest && primaryTpl) crest.textContent = primaryTpl.emoji || '✨';
    applyDynamicBrand({
      emoji: (primaryTpl && primaryTpl.emoji) || '✨',
      templateId: site.template,
      paletteId: site.palette || 'default',
    });

    if (site.locked && !state.isPreview && !state.isDemo) {
      document.body.dataset.shellTheme = primaryTpl && primaryTpl.theme === 'light' ? 'light' : 'dark';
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

function bindEmbedListener() {
  if (window._wsEmbedBound) return;
  window._wsEmbedBound = true;
  let embedSeq = 0;
  window.addEventListener('message', async (e) => {
    if (e.origin !== window.location.origin) return;
    const msg = e.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'ws:preview-update' && msg.site) {
      const seq = ++embedSeq;
      const incoming = msg.site;
      const norm = normalizeSite(incoming, 'embed');
      const fallbackDemo = !norm.message && msg.fillDemoDefaults;
      if (fallbackDemo) {
        const mod = await import('/assets/js/pages/demo.js?v=20.6');
        const d = mod.getDemoSite(norm.template, norm.language);
        if (!norm.message) norm.message = d.message;
        if (!norm.photos.length) norm.photos = d.photos;
      }
      if (seq !== embedSeq) return;
      state.site = norm;
      state.photos = norm.photos;
      state.lang = norm.language;
      state.chapters = resolveActiveStoryline(norm);
      const reqIdx = Number.parseInt(msg.chapterIndex, 10);
      state.chapterIndex = Number.isFinite(reqIdx)
        ? Math.max(0, Math.min(state.chapters.length - 1, reqIdx))
        : Math.max(0, Math.min(state.chapters.length - 1, state.chapterIndex));
      state.embedView = msg.viewMode === 'ritual' ? 'ritual' : (msg.viewMode === 'gate' ? 'gate' : 'chapter');
      applyShellI18n();

      if (state.embedView === 'gate') {
        clearInterval(state.gateTimerId);
        const targetMs = parseRevealTarget(norm.revealDate) || (Date.now() + 3 * 86400000 + 5 * 3600000);
        showRevealGate(norm, targetMs, () => {
          state.embedView = 'chapter';
          mountChapter(norm, state.chapters[state.chapterIndex], state.chapterIndex === state.chapters.length - 1);
        });
      } else if (state.embedView === 'ritual') {
        showOpeningRitual(norm, () => {
          state.embedView = 'chapter';
          mountChapter(norm, state.chapters[state.chapterIndex], state.chapterIndex === state.chapters.length - 1);
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'ws:view-changed', viewMode: 'chapter', index: state.chapterIndex }, window.location.origin);
          }
        });
      } else {
        const chId = state.chapters[state.chapterIndex] || norm.template;
        await mountChapter(norm, chId, state.chapterIndex === state.chapters.length - 1);
      }
      els.soundBtn.hidden = true;
    } else if (msg.type === 'ws:preview-jump') {
      if (msg.viewMode === 'ritual' && state.site) {
        state.embedView = 'ritual';
        showOpeningRitual(state.site, () => {
          state.embedView = 'chapter';
          mountChapter(state.site, state.chapters[state.chapterIndex], state.chapterIndex === state.chapters.length - 1);
        });
      } else if (Number.isFinite(Number(msg.index)) && state.site) {
        state.embedView = 'chapter';
        goToChapter(Number(msg.index));
      }
    }
  });
}

function boot() {
  cacheEls();
  bindShellUI();
  window.addEventListener('pagehide', () => flushChapterDwell(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushChapterDwell(true);
  });
  load();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();

window.WishSiteTheme = { state, goToChapter, openLightbox, closeLightbox, version: 'v4-storyline' };
