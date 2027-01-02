/**
 * Step 24 — public/assets/js/pages/builder.js
 * WishSite v2 generic Builder SPA: Smart Wish Generator, R2 Voice Note recorder,
 * Color Palettes, Background Music selector, Passcode lock, per-photo captions & all 37 templates.
 */

import I18n from '/assets/js/core/i18n.js?v=18.0';
import * as UI from '/assets/js/core/ui.js?v=18.0';
import * as Storage from '/assets/js/core/storage.js?v=18.0';
import { generateWish } from '/assets/js/core/wish-ai.js?v=18.0';
import * as Ambient from '/assets/js/core/ambient.js?v=20.0';
import { compressImage, validateFile } from '/assets/js/photo/compress.js?v=18.0';
import { cropImage } from '/assets/js/photo/crop.js?v=18.0';
import { PHOTO_FILTERS, applyPhotoFilterToBlob } from '/assets/js/photo/filters.js?v=20.0';
import { trackEvent } from '/assets/js/core/analytics.js?v=20.0';
import {
  TEMPLATES,
  RELATIONSHIPS,
  PALETTES,
  MUSIC_MOODS,
  getTemplateById,
  getOccasionById,
  getTemplateMaxPhotos,
  getPriceByChapterCount,
  getRecommendedMusicForOccasion,
  formatPrice,
} from '/assets/js/lib/registry.js?v=20.0';
import { getExperienceById } from '/assets/js/lib/experiences.js?v=18.0';
import {
  MAX_STORY_CHAPTERS,
  getDefaultStoryline,
  getRandomCuratedStory,
  sanitizeStoryChapters,
} from '/assets/js/lib/storylines.js?v=20.0';
import { applyDynamicBrand } from '/assets/js/lib/theme-brand.js?v=18.0';

const LOCAL_KEY_PREFIX = 'builder:v2:';

let currentTpl = null;
let currentOcc = null;
let currentExp = null;
let maxPhotos = 10;
let saveTimeout = null;
let isSubmitting = false;
let selectedTone = 'heartfelt';
let mediaRecorder = null;
let recChunks = [];
let recStopTimer = 0;

let state = {
  draftId: null,
  occasion: 'birthday',
  template: 'blow-candle',
  name: '',
  senderName: '',
  title: '',
  relationship: '',
  message: '',
  revealDate: '',
  candleCount: 5,
  palette: 'default',
  musicMood: 'romantic-piano',
  passcode: '',
  clearPasscode: false,
  hasPasscode: false,
  photos: [],
  custom: {},
};

const HEADLINE_PLACEHOLDERS = {
  birthday: 'e.g. Happy 25th Birthday, Aarav!',
  anniversary: 'e.g. Happy 3rd Anniversary, Love!',
  proposal: 'e.g. Will You Be Mine, Ananya?',
  valentines: 'e.g. Forever Yours, Aarav',
  sorry: 'e.g. Please Forgive Me, Ananya',
  friendship: 'e.g. Cheers to 10 Years of Chaos!',
  'new-year': 'e.g. Cheers to 2027 Together!',
  wedding: 'e.g. Aarav & Priya — Shubh Vivah',
  festivals: 'e.g. Happy Diwali & Bright Blessings!',
  siblings: 'e.g. Happy Rakhi, Best Sibling!',
  graduation: 'e.g. So Proud of You, Graduate!',
  farewell: 'e.g. Until We Meet Again!',
};

const OCCASION_CHIPS = {
  birthday: [
    ['Tum ho, toh sab theek hai ✨', 'Tum ho, toh sab theek hai ✨'],
    ['Another year of being iconic 🎂', 'Another year older, still the main character! 🎂'],
    ['My safe place 🤍', 'Thank you for being my safe place through every storm 🤍'],
    ['Zero regrets 😂', 'Ten years of chaos, stolen fries, and zero regrets 😂'],
    ['Aaj sirf tumhara din!', 'Aaj cake bhi bada, aur khushiyan usse bhi badi! 🎉'],
  ],
  sorry: [
    ['Hinglish sorry 🥺', 'Meri ego se zyada zaroori tumhari muskaan hai. Maaf kar do 🥺'],
    ['Own my mistake 🤍', 'I messed up and you deserved gentler words. I am truly sorry.'],
    ['Ek aur mauka?', 'Chalo purani baat bhool kar ek nayi shuruaat karte hain 🙏'],
    ['You mean more ❤️', 'Winning an argument means nothing if I lose your smile.'],
  ],
  festivals: [
    ['Roshni & khushiyan 🪔', 'Aapka ghar aur dil hamesha khushiyon ke deep se jagmagata rahe! 🪔'],
    ['Warm festive blessings ✨', 'Wishing your family peace, laughter, and endless light this season.'],
    ['Sab khush rahein 🙏', 'Iss tyohaar par dher saara pyaar, sehat aur kamyabi mubarak ho!'],
    ['Together in spirit 💛', 'Distance fades when our blessings travel straight to your door.'],
  ],
  wedding: [
    ['Shubh Vivah 💒', 'Two hearts, one lifelong journey — wishing you endless bliss! 💒'],
    ['Family blessings 🙏', 'Aap dono ki jodi hamesha salamat aur muskurati rahe!'],
    ['Save the date ✨', 'Come celebrate Haldi, Sangeet, Pheras & happy chaos with us!'],
  ],
  anniversary: [
    ['Favourite notification 💬', 'Still my favourite notification every single day 💬'],
    ['Tum + Main = Ghar 🏡', 'Tumhare saath har sadharan din tyohaar jaisa lagta hai 🏡'],
    ['To a hundred more ✨', 'Thank you for choosing me in every season — happy anniversary!'],
  ],
  'new-year': [
    ['Hello 2027 🎆', 'Here is to bolder dreams, softer mornings & zero regrets in 2027! 🎆'],
    ['Naya saal, wahi pyaar', 'Saal badla hai, mera tumhare liye saath aur pyaar nahi ❤️'],
    ['Bigger wins ahead ✨', 'May 2027 surprise you with everything you quietly prayed for.'],
  ],
  default: [
    ['Tum ho, toh sab theek hai ✨', 'Tum ho, toh sab theek hai ✨'],
    ['Favourite notification 💬', 'Still my favourite notification every single day 💬'],
    ['My safe place 🤍', 'Thank you for being my safe place through every storm 🤍'],
    ['Zero regrets 😂', 'Years of laughs, late-night talks & zero regrets 😂'],
  ],
};

const copy = () => {
  const hi = I18n.getLang() === 'hi';
  return {
    change: hi ? 'बदलें' : 'Change',
    selectRel: hi ? 'रिश्ता चुनें…' : 'Select relationship…',
    saved: hi ? 'क्लाउड में सहेजा गया ☁️' : 'Saved to cloud ☁️',
    saving: hi ? 'सहेजा जा रहा है…' : 'Saving…',
    saveErr: hi ? 'सहेजने में दिक्कत — कृपया इंटरनेट जाँचें' : 'Cloud save failed — retrying next change',
    needBoth: hi ? 'कृपया उनका नाम और संदेश भरें।' : 'Please enter their name and your message first.',
    photosHint: (m) => hi ? `${m} फ़ोटो तक। अपने-आप क्रॉप और कंप्रेस होती हैं।` : `Up to ${m} photos. Automatically compressed & croppable. Add captions below!`,
    captionPh: hi ? 'फ़ोटो कैप्शन…' : 'Short caption…',
    yearPh: hi ? 'साल' : 'Year',
    summaryTitle: hi ? 'प्रीव्यू के लिए तैयार' : 'Ready to preview',
    summaryFree: hi ? 'प्रीव्यू बिल्कुल मुफ़्त है • प्रोमो कोड LOVE27 से 10% छूट (पार्टनर लिंक से 15% छूट!)' : 'Preview is 100% free • Use LOVE27 for 10% OFF (or 15% OFF via Partner links!)',
    uploading: hi ? 'फ़ोटो अपलोड हो रही है…' : 'Uploading photo…',
    maxReached: (m) => hi ? `अधिकतम ${m} फ़ोटो जुड़ती हैं।` : `This template supports up to ${m} photos.`,
    stepLabels: hi ? ['1. विवरण', '2. संदेश', '3. फ़ोटो', '4. जादू'] : ['1. Details', '2. Message', '3. Photos', '4. Magic'],
  };
};

const localDraftKey = () => `${LOCAL_KEY_PREFIX}${state.occasion}:${state.template}`;

document.addEventListener('DOMContentLoaded', async () => {
  await I18n.init();
  parseUrlParams();
  renderTemplateHeader();
  populateRelationships();
  populateMusicAndPalettes();
  wireLangToggle();
  await hydrateInitialDraft();
  ensureStoryChapters();
  renderCustomFields();
  renderStorylineComposer();
  wireStorylineComposer();
  renderLabels();
  wireNavigation();
  wireInputs();
  wireVoiceRecorder();
  wireV7Controls();
  wirePhotos();
  updatePhotoUI();
  updateSummary();
  updateLivePhonePreview();
});

function parseUrlParams() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts.length >= 3 && parts[0] === 'create') {
    state.occasion = decodeURIComponent(parts[1]);
    state.template = decodeURIComponent(parts[2]);
  }
  currentTpl = getTemplateById(state.template) || getTemplateById('blow-candle');
  currentOcc = getOccasionById(state.occasion) || getOccasionById(currentTpl.occasion[0] || 'birthday');
  state.template = currentTpl.id;
  state.occasion = currentOcc ? currentOcc.id : 'birthday';
  const expId = new URLSearchParams(window.location.search).get('exp');
  currentExp = expId ? getExperienceById(expId) : null;
  if (currentExp) {
    state.custom.storyChapters = currentExp.chapters.slice();
    state.custom.experienceId = currentExp.id;
    state.palette = currentExp.palette || state.palette;
    state.musicMood = currentExp.musicMood || getRecommendedMusicForOccasion(state.occasion);
  } else {
    state.musicMood = getRecommendedMusicForOccasion(state.occasion);
  }
  const MUSIC_ALIAS = { romantic: 'romantic-piano', 'festive-glow': 'sitar-ambient', lofi: 'friendship-upbeat', 'music-box': 'nostalgic-musicbox', festive: 'festive-dhol' };
  if (MUSIC_ALIAS[state.musicMood]) state.musicMood = MUSIC_ALIAS[state.musicMood];
  maxPhotos = currentExp && currentExp.chapterCount >= 7 ? 12 : getTemplateMaxPhotos(currentTpl);
}

function renderTemplateHeader() {
  const lang = I18n.getLang();
  const pricing = getPriceByChapterCount((state.custom.storyChapters && state.custom.storyChapters.length) || 4);
  document.getElementById('tpl-emoji').textContent = (currentExp && currentOcc && currentOcc.emoji) || currentTpl.emoji || '✨';
  document.getElementById('tpl-name').textContent = currentExp
    ? (currentExp.title[lang] || currentExp.title.en)
    : (currentTpl.name[lang] || currentTpl.name.en);
  document.getElementById('tpl-meta').textContent =
    `${currentOcc ? currentOcc.label[lang] || currentOcc.label.en : ''} • ${pricing.label} • ${formatPrice(pricing.amount, lang)}`;
  const changeEl = document.getElementById('tpl-change');
  changeEl.href = `/create/${encodeURIComponent(state.occasion)}`;
  changeEl.textContent = copy().change;
  applyDynamicBrand({
    emoji: currentTpl.emoji || '✨',
    templateId: currentTpl.id,
    paletteId: state.palette || 'default',
  });
}

function renderLabels() {
  const c = copy();
  const hi = I18n.getLang() === 'hi';
  document.getElementById('photos-hint').textContent = c.photosHint(maxPhotos);
  document.querySelectorAll('#step-labels .step-pill').forEach((btn, i) => {
    if (c.stepLabels[i]) btn.textContent = c.stepLabels[i];
  });
  const titleInp = document.getElementById('input-title');
  if (titleInp) {
    titleInp.placeholder = hi
      ? (state.occasion === 'festivals' ? 'जैसे: शुभ दीपावली!' : state.occasion === 'wedding' ? 'जैसे: शुभ विवाह!' : state.occasion === 'sorry' ? 'जैसे: मुझे माफ़ कर दो' : 'जैसे: ख़ास शुभकामना!')
      : (HEADLINE_PLACEHOLDERS[state.occasion] || 'e.g. A special surprise for you!');
  }
  const setTxt = (id, en, hiTxt) => { const el = document.getElementById(id); if (el) el.textContent = hi ? hiTxt : en; };
  setTxt('ai-title', '✨ Smart Wish Generator (Free)', '✨ स्मार्ट विश जेनरेटर (मुफ़्त)');
  setTxt('btn-ai-gen', 'Write a wish for me ✨', 'मेरे लिए विश लिखें ✨');
  setTxt('voice-lbl', '🎙️ Add a Voice Note (optional, up to 30s)', '🎙️ वॉइस नोट जोड़ें (वैकल्पिक, 30 सेकंड तक)');
  setTxt('extras-title', 'Final magic touches', 'आख़िरी जादुई सेटिंग्स');
  setTxt('story-title', '📖 Storyline Chapters (Multi-Page Journey)', '📖 स्टोरी अध्याय (मल्टी-पेज सफ़र)');
  setTxt('btn-story-shuffle', '🎲 Shuffle for Occasion', '🎲 अवसर के अनुसार बदलें');
  setTxt('btn-story-add', '+ Add Chapter', '+ अध्याय जोड़ें');
  setTxt('palette-lbl', '🎨 Color mood', '🎨 रंग थीम');
  setTxt('music-lbl', '🎵 Personalized Background Soundtrack (16 Studio Loops)', '🎵 ख़ास बैकग्राउंड संगीत (16 स्टूडियो धुनें)');
  setTxt('ritual-lbl', '🎁 Opening Ritual (how the story opens!)', '🎁 ओपनिंग रिचुअल (कहानी कैसे खुलेगी!)');
  setTxt('vanity-lbl', '🔗 Custom Vanity Link (Free!)', '🔗 अपना ख़ास लिंक बनाएँ (मुफ़्त!)');
  setTxt('email-lbl', '🔔 Instant "Opened!" Email Alert (optional, free)', '🔔 तुरंत "खुल गया!" ईमेल अलर्ट (मुफ़्त)');
  setTxt('pin-lbl', '🔒 Secret 4-digit Passcode (optional)', '🔒 सीक्रेट 4-अंकों का पासकोड (वैकल्पिक)');
  setTxt('label-sender', 'Your name (optional)', 'आपका नाम (वैकल्पिक)');
  setTxt('label-title', 'Custom headline (optional)', 'ख़ास हेडलाइन (वैकल्पिक)');

  // Populate occasion-matched Hinglish + English writer's-block chips
  const chipsWrap = document.getElementById('starter-chips');
  if (chipsWrap) {
    const set = OCCASION_CHIPS[state.occasion] || OCCASION_CHIPS.default;
    chipsWrap.innerHTML = '';
    set.forEach(([label, line]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = label;
      b.addEventListener('click', () => {
        const msgInp = document.getElementById('input-message');
        if (!msgInp) return;
        msgInp.value = msgInp.value.trim() ? `${msgInp.value.trim()}\n\n${line}` : line;
        msgInp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      chipsWrap.appendChild(b);
    });
  }
  const bpMeta = document.getElementById('bp-meta');
  if (bpMeta) bpMeta.textContent = hi ? 'लैपटॉप लाइव प्रीव्यू · टाइप करते ही बदलता है' : 'Laptop Live Preview · Updates as you type';
  const pinStatus = document.getElementById('pin-status');
  const pinClear = document.getElementById('btn-pin-clear');
  if (pinStatus && pinClear) {
    pinStatus.hidden = !state.hasPasscode;
    pinClear.hidden = !state.hasPasscode;
    pinStatus.textContent = hi ? '🔒 पासकोड अभी सेट है। बदलने के लिए नया लिखें या हटाएँ दबाएँ।' : '🔒 A passcode is currently set. Enter a new one to change, or click Remove lock.';
  }
  // Translate Builder Step 4 remaining hints, options & buttons
  const storyHint = document.getElementById('story-hint');
  if (storyHint) {
    storyHint.innerHTML = hi
      ? '<strong>4 से 10 इंटरैक्टिव अध्याय</strong> चुनें। ज़्यादा अध्याय = बड़ी कहानी (4 Ch ₹49 · 5–6 Ch ₹99 · 7–8 Ch ₹149 · 9–10 Ch ₹199)।'
      : 'Sequence <strong>4 to 10 interactive chapters</strong>. More chapters = richer journey &amp; tier (4 Ch ₹49 · 5–6 Ch ₹99 · 7–8 Ch ₹149 · 9–10 Ch ₹199).';
  }
  const singleLbl = document.querySelector('.story-toggle span');
  if (singleLbl) singleLbl.textContent = hi ? 'सिर्फ़ सिंगल-पेज मोड (अतिरिक्त अध्याय हटाएँ)' : 'Single-page mode only (skip extra chapters)';
  const checkVanity = document.getElementById('btn-check-vanity');
  if (checkVanity) checkVanity.textContent = hi ? 'जाँचें' : 'Check';
  const vanityStatus = document.getElementById('vanity-status');
  if (vanityStatus && /Leave blank|खाली/.test(vanityStatus.textContent)) {
    vanityStatus.textContent = hi ? 'खाली छोड़ें या अपना यादगार लिंक मुफ़्त चुनें।' : 'Leave blank for an instant short link, or claim a memorable name free.';
  }
  const musicBtn = document.getElementById('btn-music-preview');
  if (musicBtn && !Ambient.isAmbientPlaying()) musicBtn.textContent = hi ? '▶ सुनें' : '▶ Preview';
  const ritOpts = {
    'wax-seal': hi ? '💌 मोनोग्राम वैक्स सील (दबाकर रखें)' : '💌 Monogram Wax Seal (Press & hold)',
    'ribbon-box': hi ? '🎁 रिबन गिफ़्ट बॉक्स (टैप कर खोलें)' : '🎁 Ribbon-Pull Gift Box (Tap to untie)',
    'pull-ribbon': hi ? '🎀 सिल्क रिबन अनरैप (स्वाइप या टैप)' : '🎀 Silk Ribbon Unwrap (Swipe or tap)',
    'tear-ticket': hi ? '🎟️ एंट्री टिकट फाड़ें (स्वाइप करें)' : '🎟️ Tear-Strip Entry Ticket (Swipe to tear)',
    'keypad-lock': hi ? '🔐 सीक्रेट कीपैड लॉक (कोड डालें)' : '🔐 Secret Keypad Date Lock (Enter code)',
    mailbox: hi ? '📬 मेलबॉक्स लिफ़ाफ़ा (चिट्ठी निकालें)' : '📬 Mailbox Envelope (Slide letter out)',
    'knock-door': hi ? '🚪 दरवाज़े पर 3 बार दस्तक दें' : '🚪 Knock-3-Times Door (Tap 3 times)',
    'cinema-curtain': hi ? '🎭 लाल मखमली सिनेमा पर्दा' : '🎭 Red Velvet Cinema Curtain Rise',
  };
  document.querySelectorAll('#input-ritual option').forEach((opt) => {
    if (ritOpts[opt.value]) opt.textContent = ritOpts[opt.value];
  });
  const voiceStatus = document.getElementById('voice-status');
  if (voiceStatus && /Tap record|रिकॉर्ड दबाएँ/.test(voiceStatus.textContent)) {
    voiceStatus.textContent = hi ? 'फ़ोन या लैपटॉप माइक से सीधे बोलने के लिए रिकॉर्ड दबाएँ।' : 'Tap record to speak directly from your phone or laptop mic.';
  }
  setTxt('mascot-lbl', '🐼 Cute Companion Guide', '🐼 प्यारा मिनी पांडा साथी');
  setTxt('step1-guide', '💡 Start simple — this name & headline greet them on the opening seal and live wish link.', '💡 आसान शुरुआत — यह नाम व हेडलाइन ओपनिंग सील और लाइव लिंक पर दिखते हैं।');
  setTxt('step2-guide', '💡 Your main message appears in the letter, reveal cards & finale chapter of your story.', '💡 आपका मुख्य संदेश खत, रिवील कार्ड और कहानी के आख़िरी अध्याय में दिखता है।');
  setTxt('story-map-guide', '💡 Every chapter below shows which photo/text powers it — customize any chapter’s special settings in the cards right underneath!', '💡 हर अध्याय के नीचे लिखा है कि उसमें कौन-सी फ़ोटो/पंक्ति उपयोग होती है — नीचे दिए कार्ड्स से किसी भी अध्याय को बदलें!');
  setTxt(
    'mascot-txt',
    'Show animated Mini Panda companion beside each chapter (ON by default — uncheck to turn off; recipient can also hide anytime)',
    'हर अध्याय के साथ प्यारा मिनी पांडा दिखाएँ (डिफ़ॉल्ट रूप से चालू — बंद करने के लिए अनचेक करें; प्राप्तकर्ता भी इसे कभी भी छिपा सकते हैं)'
  );
  setTxt('wa-prev-lbl', '💬 Live WhatsApp Link Preview', '💬 लाइव WhatsApp लिंक प्रीव्यू');
}

function populateRelationships(preserve = false) {
  const sel = document.getElementById('input-relationship');
  const prev = preserve ? sel.value || state.relationship : state.relationship;
  const lang = I18n.getLang();
  sel.innerHTML = `<option value="">${copy().selectRel}</option>`;
  RELATIONSHIPS.forEach((rel) => {
    const opt = document.createElement('option');
    opt.value = rel.id;
    opt.textContent = `${rel.emoji} ${rel.label[lang] || rel.label.en}`;
    sel.appendChild(opt);
  });
  sel.value = prev || '';
}

function populateMusicAndPalettes() {
  const lang = I18n.getLang();
  const musicSel = document.getElementById('input-music');
  musicSel.innerHTML = '';
  MUSIC_MOODS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.label[lang] || m.label.en;
    musicSel.appendChild(opt);
  });
  musicSel.value = MUSIC_MOODS.some((m) => m.id === state.musicMood) ? state.musicMood : 'romantic-piano';

  const pGrid = document.getElementById('palette-grid');
  pGrid.innerHTML = '';
  PALETTES.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `palette-chip${state.palette === p.id ? ' is-active' : ''}`;
    b.innerHTML = `<span class="palette-dot" style="background:${p.swatch}"></span><span></span>`;
    b.querySelector('span:last-child').textContent = p.label[lang] || p.label.en;
    b.addEventListener('click', () => {
      state.palette = p.id;
      pGrid.querySelectorAll('.palette-chip').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      applyDynamicBrand({
        emoji: currentTpl.emoji || '✨',
        templateId: currentTpl.id,
        paletteId: state.palette || 'default',
      });
      saveState();
    });
    pGrid.appendChild(b);
  });
}

function wireLangToggle() {
  const buttons = document.querySelectorAll('.lang-btn');
  const paint = () => buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === I18n.getLang() ? 'true' : 'false'));
  paint();
  buttons.forEach((btn) => btn.addEventListener('click', async () => {
    if (btn.dataset.lang === I18n.getLang()) return;
    await I18n.setLang(btn.dataset.lang);
    saveState();
  }));
  I18n.onChange(() => {
    paint();
    renderTemplateHeader();
    populateRelationships(true);
    populateMusicAndPalettes();
    renderCustomFields();
    renderStorylineComposer();
    renderLabels();
    updatePhotoUI();
    updateSummary();
  });
}

async function hydrateInitialDraft() {
  const qs = new URLSearchParams(window.location.search);
  const resumeId = qs.get('draft');
  const preName = qs.get('name');
  const explicitExp = Boolean(qs.get('exp'));
  if (!resumeId && preName && !state.name) {
    state.name = preName.trim().slice(0, 80);
    document.getElementById('input-name').value = state.name;
  }
  if (resumeId) {
    try {
      UI.loading(true, I18n.t('common.loading'));
      const res = await fetch(`/api/drafts/${encodeURIComponent(resumeId)}`);
      if (res.ok) {
        const json = await res.json();
        const d = json.draft || {};
        state.draftId = d.id || resumeId;
        state.name = d.recipientName || '';
        state.senderName = d.senderName || '';
        state.title = d.title || '';
        state.relationship = d.relationship || '';
        state.message = d.message || '';
        state.revealDate = d.revealDate || '';
        state.candleCount = Number.parseInt(d.candleCount, 10) || 5;
        state.palette = d.palette || 'default';
        state.musicMood = d.musicMood || getRecommendedMusicForOccasion(state.occasion);
        state.hasPasscode = Boolean(d.hasPasscode);
        state.custom = d.custom && typeof d.custom === 'object' ? d.custom : {};
        state.photos = (Array.isArray(d.photos) ? d.photos : []).map((p, i) => ({
          id: `r_${i}_${Date.now()}`,
          url: p.url || '',
          caption: p.caption || '',
          year: p.year || '',
        })).filter((p) => p.url);
        applyStateToInputs();
        UI.loading(false);
        return;
      }
    } catch (_) {}
    finally { UI.loading(false); }
  }

  const saved = Storage.loadDraft(localDraftKey());
  if (saved && typeof saved === 'object') {
    const keepChapters = explicitExp && currentExp ? currentExp.chapters.slice() : null;
    const keepName = preName ? preName.trim().slice(0, 80) : '';
    const keepPalette = explicitExp && currentExp ? currentExp.palette : null;
    const keepMusic = explicitExp && currentExp ? currentExp.musicMood : null;
    state = { ...state, ...saved, photos: Array.isArray(saved.photos) ? saved.photos : [], custom: saved.custom || {} };
    if (keepChapters) { state.custom.storyChapters = keepChapters; state.custom.experienceId = currentExp.id; }
    if (keepName) state.name = keepName;
    if (keepPalette) state.palette = keepPalette;
    if (keepMusic) state.musicMood = keepMusic;
    applyStateToInputs();
  }
}

function applyStateToInputs() {
  document.getElementById('input-name').value = state.name || '';
  document.getElementById('input-sender').value = state.senderName || '';
  document.getElementById('input-title').value = state.title || '';
  document.getElementById('input-relationship').value = state.relationship || '';
  document.getElementById('input-message').value = state.message || '';
  document.getElementById('input-reveal').value = state.revealDate || '';
  document.getElementById('input-music').value = state.musicMood || getRecommendedMusicForOccasion(state.occasion);
  document.getElementById('input-pin-hint').value = state.custom.passcodeHint || '';
  document.getElementById('char-count').textContent = `${(state.message || '').length} / 3500`;
  if (state.custom.voiceNoteUrl) {
    const aud = document.getElementById('voice-preview');
    aud.src = state.custom.voiceNoteUrl;
    aud.hidden = false;
    document.getElementById('btn-rec-clear').hidden = false;
    document.getElementById('voice-status').textContent = 'Voice note attached ✅';
  }
  populateMusicAndPalettes();
}

function getChapterRoleHint(tpl, hi) {
  const map = {
    'photo-jigsaw': hi ? 'फ़ोटो #1 (पहेली के लिए) + संदेश' : 'Uses: Photo #1 (puzzle image) + Message',
    'blow-candle': hi ? 'मोमबत्तियों की संख्या + मुख्य संदेश + फ़ोटो गैलरी' : 'Uses: Candle count + Message + All photos',
    'cake-slice': hi ? 'इंटरैक्टिव केक + संदेश + सभी फ़ोटो' : 'Uses: Interactive cake + Message + All photos',
    'heart-catch': hi ? 'मिनी-गेम + संदेश + सभी फ़ोटो' : 'Uses: Mini-game + Message + All photos',
    'shagun-lifafa': hi ? 'संदेश + वैकल्पिक UPI / शगुन राशि' : 'Uses: Message + Optional UPI / Shagun amount',
    'valentines-week': hi ? '8 पंक्तियाँ (हर दिन हेतु) + फ़ोटो #1–#8' : 'Uses: Lines #1–8 (one/day) + Photos #1–8',
    'celestial-moon': hi ? 'ख़ास तारीख़ (असली चाँद व घड़ी) + संदेश' : 'Uses: Special Date (moon & clock) + Message',
    'runaway-proposal': hi ? 'प्रपोज़ल सवाल + हाँ/नहीं बटन + सभी फ़ोटो' : 'Uses: Proposal question + Yes/No labels + Photos',
    'loveflix': hi ? 'शो का नाम + फ़ोटो #1–#12 (एपिसोड्स)' : 'Uses: Show title + Photos #1–12 (episodes)',
    'museum-of-us': hi ? 'फ़ोटो + साल/कैप्शन (गैलरी प्रदर्शनी)' : 'Uses: All photos + Year & captions',
    'memory-lane': hi ? 'फ़ोटो + साल/कैप्शन (टाइमलाइन)' : 'Uses: All photos + Year & captions',
    'letter': hi ? 'वैक्स-सील शब्द + मुख्य संदेश + समापन लाइन' : 'Uses: Wax-seal word + Main message + Closing line',
    'puzzle-path': hi ? 'पहेली सवाल/जवाब + मुख्य संदेश' : 'Uses: Riddle Q&A + Hint + Main message',
    'countdown-reveal': hi ? 'काउंटडाउन नाम + रिवील तारीख़ + संदेश' : 'Uses: Countdown label + Reveal date + Message',
    'shaadi-invite': hi ? 'शादी स्किन + वेन्यू लिंक + फ़ोटो + तारीख़' : 'Uses: Shaadi skin + Maps link + Date + Photos',
  };
  if (map[tpl.id]) return map[tpl.id];
  if (tpl.customMode === 'lines') return hi ? 'कस्टम पंक्तियाँ (1/लाइन) + संदेश + फ़ोटो' : 'Uses: Custom lines (1/line) + Message + Photos';
  if (tpl.customMode === 'timeline') return hi ? 'सभी फ़ोटो + साल/कैप्शन + संदेश' : 'Uses: All photos + Years & captions + Message';
  return hi ? 'मुख्य संदेश + आपकी सभी फ़ोटो' : 'Uses: Main message + All your photos';
}

function renderCustomFields() {
  const wrap = document.getElementById('custom-fields-container');
  wrap.innerHTML = '';
  const hi = I18n.getLang() === 'hi';
  ensureStoryChapters();
  const chapters = state.custom.storyChapters || [currentTpl.id];

  // Collect ALL unique customMode groups across every chapter in the storyline (not just Chapter 1!)
  const modeMeta = {
    candles:   { title: hi ? '🎂 मोमबत्ती सेटिंग्स (Blow the Candle)' : '🎂 Candle Settings (Blow the Candle)' },
    proposal:  { title: hi ? '💍 प्रपोज़ल सवाल और बटन (Runaway No)' : '💍 Proposal Question & Buttons (Runaway No)' },
    date:      { title: hi ? '🌙 ख़ास तारीख़ (चाँद, घड़ी व शादी)' : '🌙 Special Date (Moon Phase, Clock & Shaadi)' },
    loveflix:  { title: hi ? '📺 लवफ़्लिक्स शो विवरण (LoveFlix)' : '📺 LoveFlix Series Details' },
    lines:     { title: hi ? '✨ कस्टम पंक्तियाँ (गुब्बारे, कारण, रोज़-डे आदि)' : '✨ Custom Lines (Balloons, Reasons, Bouquets, 8-Day Box)' },
    puzzle:    { title: hi ? '🧩 सीक्रेट पहेली (Puzzle Vault)' : '🧩 Secret Riddle (Puzzle Vault)' },
    letter:    { title: hi ? '💌 वैक्स-सील खत सेटिंग्स (Letter)' : '💌 Wax-Seal Letter Settings' },
    countdown: { title: hi ? '🎆 काउंटडाउन नाम (Fireworks)' : '🎆 Countdown Label (Fireworks)' },
    shagun:    { title: hi ? '🧧 शगुन ई-लिफ़ाफ़ा (वैकल्पिक UPI)' : '🧧 Shagun E-Lifafa (Optional UPI)' },
  };
  const activeModes = [];
  const seen = new Set();
  chapters.forEach((cid) => {
    const tObj = getTemplateById(cid);
    const m = tObj && tObj.customMode;
    if (m && modeMeta[m] && !seen.has(m)) {
      seen.add(m);
      activeModes.push(m);
    }
  });
  if (activeModes.length === 0) return;

  activeModes.forEach((mode, idx) => {
    const det = document.createElement('details');
    det.open = idx === 0 || mode === 'shagun' || mode === 'proposal' || mode === 'puzzle';
    det.style.cssText = 'margin:10px 0;padding:12px 14px;border-radius:16px;background:#fffaf7;border:1px solid rgba(27,14,36,0.12)';
    const sum = document.createElement('summary');
    sum.style.cssText = 'font-weight:800;font-size:0.9rem;color:#241033;cursor:pointer;list-style:none';
    sum.textContent = modeMeta[mode].title;
    det.appendChild(sum);
    const body = document.createElement('div');
    body.style.marginTop = '12px';
    det.appendChild(body);
    wrap.appendChild(det);

    const addText = (key, label, ph) => {
      const g = document.createElement('div');
      g.className = 'form-group';
      g.innerHTML = `<label class="form-label" for="cf-${key}"></label><input type="text" id="cf-${key}" class="form-input" />`;
      g.querySelector('label').textContent = label;
      const inp = g.querySelector('input');
      inp.placeholder = ph;
      inp.value = state.custom[key] || '';
      inp.addEventListener('input', () => { state.custom[key] = inp.value.trim(); saveState(); });
      body.appendChild(g);
    };

    if (mode === 'candles') {
      const g = document.createElement('div');
      g.className = 'form-group';
      const lbl = document.createElement('label');
      lbl.className = 'form-label';
      lbl.textContent = hi ? `केक पर मोमबत्तियाँ: ${state.candleCount}` : `Candles on cake: ${state.candleCount}`;
      const r = document.createElement('input');
      r.type = 'range'; r.min = '1'; r.max = '12'; r.value = String(state.candleCount); r.className = 'builder-range';
      r.addEventListener('input', () => {
        state.candleCount = Number(r.value) || 5;
        lbl.textContent = hi ? `केक पर मोमबत्तियाँ: ${state.candleCount}` : `Candles on cake: ${state.candleCount}`;
        saveState();
      });
      g.appendChild(lbl); g.appendChild(r); body.appendChild(g);
    } else if (mode === 'proposal') {
      addText('question', hi ? 'प्रपोज़ल सवाल' : 'Proposal / Ask-Out Question', 'e.g. Will you be my Valentine? 💘');
      addText('yesText', hi ? '"हाँ" बटन टेक्स्ट' : '"Yes" Button Label', 'Yes, forever! ❤️');
      addText('noText', hi ? 'भागने वाला "नहीं" बटन' : 'Playful Runaway "No" Label', 'No');
    } else if (mode === 'date') {
      const g = document.createElement('div');
      g.className = 'form-group';
      g.innerHTML = `<label class="form-label" for="cf-sdate">${hi ? '🌙 ख़ास तारीख़ (असली चाँद और घड़ी के लिए)' : '🌙 Special Date (for exact Moon Phase & Live Clock)'}</label><input type="date" id="cf-sdate" class="form-input" />`;
      const inp = g.querySelector('input');
      inp.value = state.custom.specialDate || '';
      inp.addEventListener('change', () => { state.custom.specialDate = inp.value; saveState(); });
      body.appendChild(g);
    } else if (mode === 'loveflix') {
      addText('showTitle', hi ? 'सीरीज़ / शो का नाम' : 'Series / Show Title', 'e.g. THE PRIYA & AARAV STORY');
      addText('subtitle', hi ? 'टैगलाइन' : 'Tagline / Match Label', '99% Match • Forever • Rom-Com');
    } else if (mode === 'lines') {
      const g = document.createElement('div');
      g.className = 'form-group';
      g.innerHTML = `<label class="form-label" for="cf-lines">${hi ? 'कस्टम सरप्राइज़ पंक्तियाँ (हर लाइन में एक, वैकल्पिक)' : 'Custom surprise lines / reasons (one per line, optional)'}</label><textarea id="cf-lines" class="form-textarea" rows="4"></textarea><p class="form-hint">${hi ? 'खाली छोड़ें तो हमारी प्यारी पंक्तियाँ अपने-आप दिखेंगी।' : 'Leave blank to use our lovely built-in lines.'}</p>`;
      const ta = g.querySelector('textarea');
      ta.value = Array.isArray(state.custom.lines) ? state.custom.lines.join('\n') : '';
      ta.addEventListener('input', () => {
        state.custom.lines = ta.value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12);
        saveState();
      });
      body.appendChild(g);
    } else if (mode === 'puzzle') {
      addText('riddleQuestion', hi ? 'सीक्रेट पहेली सवाल' : 'Secret riddle question', 'e.g. Where did we first meet?');
      addText('riddleAnswer', hi ? 'सही जवाब (1 शब्द)' : 'Secret answer (1 word)', 'e.g. Goa');
      addText('riddleHint', hi ? 'संकेत (Hint)' : 'Hint', 'e.g. Beaches & sunsets');
    } else if (mode === 'letter') {
      addText('sealText', hi ? 'वैक्स सील शब्द' : 'Wax seal word', 'LOVE');
      addText('closingLine', hi ? 'अंतिम हस्ताक्षर लाइन' : 'Closing signature', 'Always yours,');
    } else if (mode === 'countdown') {
      addText('eventLabel', hi ? 'काउंटडाउन नाम' : 'Countdown label', 'e.g. HAPPY NEW YEAR 2027');
    } else if (mode === 'shagun') {
      addText('subtitle', hi ? 'आशीर्वाद / शगुन हेडलाइन (वैकल्पिक)' : 'Blessing / Gift voucher headline (optional)', 'e.g. Love, Luck & ₹501 Shagun');
      addText('upiAmount', hi ? 'शगुन राशि ₹ (वैकल्पिक)' : 'Shagun Amount in ₹ (optional)', 'e.g. 501');
      addText('upiId', hi ? 'वैकल्पिक UPI ID (खाली = केवल आशीर्वाद)' : 'Optional UPI ID for 1-tap gift link (leave blank for blessing only)', 'e.g. name@okaxis');
    }
  });
}

function wireVoiceRecorder() {
  const startBtn = document.getElementById('btn-rec-start');
  const stopBtn = document.getElementById('btn-rec-stop');
  const clearBtn = document.getElementById('btn-rec-clear');
  const statusEl = document.getElementById('voice-status');
  const aud = document.getElementById('voice-preview');

  if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') {
    startBtn.hidden = true;
    statusEl.textContent = 'Voice recording is not supported on this browser.';
    return;
  }

  startBtn.addEventListener('click', async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimeout(recStopTimer);
        stopBtn.hidden = true;
        startBtn.hidden = false;
        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;
        statusEl.textContent = 'Uploading voice note…';
        try {
          const fd = new FormData();
          fd.append('file', blob, blob.type.includes('mp4') ? 'voice.m4a' : 'voice.webm');
          const res = await fetch('/api/audio', { method: 'POST', body: fd });
          const json = await res.json();
          if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed');
          state.custom.voiceNoteUrl = json.url;
          aud.src = json.url;
          aud.hidden = false;
          clearBtn.hidden = false;
          statusEl.textContent = 'Voice note saved ✅';
          saveState(true);
        } catch (err) {
          statusEl.textContent = err.message || 'Could not save voice note.';
          UI.toast(statusEl.textContent, 'error');
        }
      };
      mediaRecorder.start();
      startBtn.hidden = true;
      stopBtn.hidden = false;
      statusEl.textContent = 'Recording… (auto-stops at 30 seconds)';
      recStopTimer = setTimeout(() => { if (mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop(); }, 30000);
    } catch (_) {
      UI.toast('Microphone permission denied.', 'warning');
    }
  });

  stopBtn.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop();
  });

  clearBtn.addEventListener('click', () => {
    delete state.custom.voiceNoteUrl;
    aud.hidden = true;
    aud.removeAttribute('src');
    clearBtn.hidden = true;
    statusEl.textContent = 'Voice note removed.';
    saveState(true);
  });
}

function showIndicator(text, isError = false) {
  const el = document.getElementById('autosave-indicator');
  const stamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  document.getElementById('autosave-text').textContent = isError ? text : `${text} ${stamp}`;
  const clock = document.getElementById('saved-clock');
  if (clock && !isError) clock.textContent = I18n.getLang() === 'hi' ? `सहेजा गया ${stamp} ✓` : `Saved ${stamp} ✓`;
  el.classList.toggle('is-error', isError);
  el.classList.add('is-visible');
  setTimeout(() => el.classList.remove('is-visible'), isError ? 3500 : 2200);
}

async function syncToDatabase() {
  try {
    const dataPayload = {
      recipientName: state.name,
      senderName: state.senderName,
      title: state.title,
      relationship: state.relationship,
      message: state.message,
      revealDate: state.revealDate,
      candleCount: state.candleCount,
      palette: state.palette,
      musicMood: state.musicMood,
      photos: state.photos.map((p) => ({ url: p.url, caption: p.caption || '', year: p.year || '' })),
      custom: state.custom,
      language: I18n.getLang(),
    };
    if (state.clearPasscode) dataPayload.passcode = '__clear__';
    else if (state.passcode) dataPayload.passcode = state.passcode;

    const res = await fetch('/api/drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        draftId: state.draftId,
        occasion: state.occasion,
        template: state.template,
        data: dataPayload,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Could not save draft');
    }
    const json = await res.json();
    if (json.draftId) state.draftId = json.draftId;
    if (json.data) {
      state.hasPasscode = Boolean(json.data.hasPasscode);
      if (state.clearPasscode) state.clearPasscode = false;
      if (Array.isArray(json.data.photos) && json.data.photos.length < state.photos.length) {
        state.photos = json.data.photos.map((p, i) => ({ id: `r_${i}_${Date.now()}`, url: p.url, caption: p.caption || '', year: p.year || '' }));
        updatePhotoUI();
      }
      const pinStatus = document.getElementById('pin-status');
      const pinClear = document.getElementById('btn-pin-clear');
      if (pinStatus && pinClear) { pinStatus.hidden = !state.hasPasscode; pinClear.hidden = !state.hasPasscode; }
    }
    Storage.saveDraft(localDraftKey(), { ...state, passcode: '', savedAt: Date.now() });
    showIndicator(copy().saved, false);
    return true;
  } catch (err) {
    console.error('[builder] sync error:', err);
    showIndicator(copy().saveErr, true);
    return false;
  }
}

function saveState(immediate = false) {
  Storage.saveDraft(localDraftKey(), { ...state, passcode: '' });
  if (saveTimeout) clearTimeout(saveTimeout);
  updateSummary();
  if (immediate) return syncToDatabase();
  saveTimeout = setTimeout(() => syncToDatabase(), 900);
  return null;
}

function showStep(num) {
  const safe = Math.min(4, Math.max(1, num));
  document.querySelectorAll('.builder-step').forEach((s) => s.classList.remove('is-active'));
  document.getElementById(`step-${safe}`).classList.add('is-active');
  document.getElementById('progress-bar').style.width = `${(safe / 4) * 100}%`;
  document.querySelectorAll('#step-labels .step-pill').forEach((p) => p.classList.toggle('is-active', Number(p.dataset.jump) === safe));
  updateSummary();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function wireNavigation() {
  document.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => {
    const next = Number(b.dataset.next);
    const curName = (document.getElementById('input-name').value || state.name || '').trim();
    if (next === 2 && !curName) {
      UI.toast(I18n.getLang() === 'hi' ? 'कृपया पहले उनका नाम लिखें।' : 'Please enter their name before continuing.', 'warning');
      document.getElementById('input-name').focus();
      return;
    }
    showStep(next);
  }));
  document.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => showStep(Number(b.dataset.prev))));
  document.querySelectorAll('#step-labels .step-pill').forEach((b) => b.addEventListener('click', () => showStep(Number(b.dataset.jump))));
}

function wireInputs() {
  const nameInp = document.getElementById('input-name');
  const senderInp = document.getElementById('input-sender');
  const titleInp = document.getElementById('input-title');
  const relInp = document.getElementById('input-relationship');
  const msgInp = document.getElementById('input-message');
  const revInp = document.getElementById('input-reveal');
  const musicInp = document.getElementById('input-music');
  const pinInp = document.getElementById('input-pin');
  const pinHintInp = document.getElementById('input-pin-hint');

  const sync = () => {
    state.name = nameInp.value.trim();
    state.senderName = senderInp.value.trim();
    state.title = titleInp.value.trim();
    state.relationship = relInp.value;
    state.message = msgInp.value.trim();
    state.revealDate = revInp.value;
    state.musicMood = musicInp.value;
    state.passcode = pinInp.value.trim();
    if (pinHintInp.value.trim()) state.custom.passcodeHint = pinHintInp.value.trim();
    else delete state.custom.passcodeHint;
    document.getElementById('char-count').textContent = `${state.message.length} / 3500`;
    saveState();
  };

  [nameInp, senderInp, titleInp, msgInp, pinInp, pinHintInp].forEach((el) => el.addEventListener('input', sync));
  [relInp, revInp, musicInp].forEach((el) => el.addEventListener('change', sync));

  const previewMusicBtn = document.getElementById('btn-music-preview');
  if (previewMusicBtn) {
    previewMusicBtn.addEventListener('click', () => {
      const hi = I18n.getLang() === 'hi';
      const m = musicInp.value || state.musicMood;
      if (m === 'none') { UI.toast(hi ? 'साइलेंट मोड चुना है — सुनने के लिए कोई धुन चुनें!' : 'Silent mode selected — pick a soundtrack to preview!', 'info'); return; }
      if (Ambient.isAmbientPlaying()) {
        Ambient.stopAmbient();
        previewMusicBtn.textContent = hi ? '▶ सुनें' : '▶ Preview';
      } else {
        Ambient.previewAmbient(m, (state.custom && state.custom.bgMusicUrl) || '', 6000);
        previewMusicBtn.textContent = hi ? '■ चल रहा है…' : '■ Playing…';
        setTimeout(() => { previewMusicBtn.textContent = (I18n.getLang() === 'hi') ? '▶ सुनें' : '▶ Preview'; }, 6100);
      }
    });
  }

  document.querySelectorAll('#name-suggestions .chip').forEach((c) => {
    c.addEventListener('click', () => { nameInp.value = c.dataset.val; sync(); });
  });

  // Smart Wish Generator
  document.querySelectorAll('#ai-tones .chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTone = btn.dataset.tone || 'heartfelt';
      document.querySelectorAll('#ai-tones .chip').forEach((x) => x.classList.toggle('is-active', x === btn));
    });
  });
  document.getElementById('btn-ai-gen').addEventListener('click', () => {
    const wish = generateWish({
      name: state.name || nameInp.value.trim(),
      tone: selectedTone,
      lang: I18n.getLang(),
      occasion: state.occasion,
    });
    msgInp.value = wish;
    sync();
    UI.toast(I18n.getLang() === 'hi' ? 'नया विश तैयार हो गया ✨' : 'Generated a fresh wish — tweak it however you like ✨', 'success');
  });

  const pinClearBtn = document.getElementById('btn-pin-clear');
  if (pinClearBtn) {
    pinClearBtn.addEventListener('click', () => {
      state.passcode = '';
      state.clearPasscode = true;
      state.hasPasscode = false;
      pinInp.value = '';
      pinClearBtn.hidden = true;
      const ps = document.getElementById('pin-status');
      if (ps) ps.hidden = true;
      saveState(true);
    });
  }

  document.getElementById('builder-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!state.name || !state.message) {
      UI.toast(copy().needBoth, 'error');
      showStep(!state.name ? 1 : 2);
      return;
    }
    isSubmitting = true;
    const btn = document.getElementById('btn-preview');
    btn.disabled = true;
    try {
      UI.loading(true, copy().saving);
      const ok = await syncToDatabase();
      UI.loading(false);
      if (!ok || !state.draftId) {
        UI.toast(copy().saveErr, 'error');
        isSubmitting = false;
        btn.disabled = false;
        return;
      }
      trackEvent('preview_open', state.occasion, { template: state.template, chapters: (state.custom.storyChapters || []).length || 4 });
      window.location.href = `/preview/${encodeURIComponent(state.draftId)}`;
    } catch (_) {
      UI.loading(false);
      isSubmitting = false;
      btn.disabled = false;
      UI.toast('Could not preview. Please retry.', 'error');
    }
  });
}

function ensureStoryChapters() {
  if (!state.custom || typeof state.custom !== 'object') state.custom = {};
  if (state.custom.singleMode === true) {
    state.custom.storyChapters = [state.template];
  } else if (!Array.isArray(state.custom.storyChapters) || state.custom.storyChapters.length === 0) {
    state.custom.storyChapters = getDefaultStoryline(state.template, state.occasion);
  } else {
    state.custom.storyChapters = sanitizeStoryChapters(state.custom.storyChapters, state.template);
  }
}

let dragFromIndex = -1;

function moveStoryChapter(fromIdx, toIdx) {
  ensureStoryChapters();
  const list = state.custom.storyChapters.slice();
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length || fromIdx === toIdx) return;
  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  state.custom.storyChapters = list;
  saveState();
  renderStorylineComposer();
  try { navigator.vibrate?.(10); } catch (_) {}
}

function renderStorylineComposer() {
  const listEl = document.getElementById('story-list');
  const selEl = document.getElementById('story-add-select');
  const addRow = document.getElementById('story-add-row');
  const singleCb = document.getElementById('story-single-toggle');
  if (!listEl || !selEl) return;

  ensureStoryChapters();
  const lang = I18n.getLang();
  const chapters = state.custom.storyChapters;
  const isSingle = state.custom.singleMode === true;
  if (singleCb) singleCb.checked = isSingle;

  listEl.innerHTML = '';
  chapters.forEach((id, i) => {
    const tpl = getTemplateById(id);
    if (!tpl) return;
    const chLabel = tpl.name[lang] || tpl.name.en;
    const row = document.createElement('div');
    row.className = 'story-item';
    row.draggable = !isSingle;
    row.dataset.index = String(i);
    row.innerHTML = `
      <span class="story-item__num" title="${isSingle ? '' : 'Drag to reorder'}">${isSingle ? (i + 1) : '⋮⋮ ' + (i + 1)}</span>
      <span class="story-item__name" style="display:grid;gap:2px;min-width:0"><strong>${tpl.emoji} </strong><small class="story-role-hint" style="font-size:0.68rem;font-weight:600;color:#7a6088;line-height:1.25"></small></span>
      <span class="story-item__acts"></span>
    `;
    row.querySelector('.story-item__name strong').appendChild(document.createTextNode(chLabel));
    row.querySelector('.story-role-hint').textContent = getChapterRoleHint(tpl, lang === 'hi');
    if (!isSingle) {
      row.addEventListener('dragstart', (e) => {
        if (e.target && e.target.closest && e.target.closest('.story-act')) {
          e.preventDefault();
          return;
        }
        dragFromIndex = i;
        row.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/plain', String(i)); } catch (_) {}
        }
      });
      row.addEventListener('dragend', () => {
        dragFromIndex = -1;
        row.classList.remove('is-dragging');
        listEl.querySelectorAll('.story-item').forEach((r) => r.classList.remove('is-drop-over'));
      });
      row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('is-drop-over'); });
      row.addEventListener('dragleave', () => row.classList.remove('is-drop-over'));
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('is-drop-over');
        const raw = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        const parsed = Number.parseInt(raw, 10);
        const from = Number.isFinite(parsed) ? parsed : dragFromIndex;
        dragFromIndex = -1;
        if (!Number.isFinite(from) || from === i) return;
        moveStoryChapter(from, i);
      });
    }
    const acts = row.querySelector('.story-item__acts');
    const prepActBtn = (btn) => {
      btn.type = 'button';
      btn.className = 'story-act';
      btn.draggable = false;
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        row.draggable = false;
      });
      btn.addEventListener('pointerup', () => { row.draggable = !isSingle; });
      btn.addEventListener('pointercancel', () => { row.draggable = !isSingle; });
    };
    if (!isSingle) {
      if (i > 0) {
        const up = document.createElement('button');
        prepActBtn(up);
        up.textContent = '↑';
        up.title = 'Move up';
        up.setAttribute('aria-label', lang === 'hi' ? `${chLabel} को ऊपर ले जाएँ` : `Move ${chLabel} up`);
        up.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveStoryChapter(i, i - 1);
        });
        acts.appendChild(up);
      }
      if (i < chapters.length - 1) {
        const dn = document.createElement('button');
        prepActBtn(dn);
        dn.textContent = '↓';
        dn.title = 'Move down';
        dn.setAttribute('aria-label', lang === 'hi' ? `${chLabel} को नीचे ले जाएँ` : `Move ${chLabel} down`);
        dn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveStoryChapter(i, i + 1);
        });
        acts.appendChild(dn);
      }
      if (chapters.length > 1) {
        const rm = document.createElement('button');
        prepActBtn(rm);
        rm.textContent = '✕';
        rm.title = 'Remove chapter';
        rm.setAttribute('aria-label', lang === 'hi' ? `${chLabel} हटाएँ` : `Remove ${chLabel}`);
        rm.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          state.custom.storyChapters = state.custom.storyChapters.filter((_, idx) => idx !== i);
          saveState();
          renderStorylineComposer();
          try { navigator.vibrate?.(10); } catch (_) {}
        });
        acts.appendChild(rm);
      }
    }
    listEl.appendChild(row);
  });

  // Populate add-chapter dropdown with remaining templates
  const used = new Set(chapters);
  const avail = TEMPLATES.filter((t) => !used.has(t.id));
  selEl.innerHTML = avail.map((t) => `<option value="${t.id}">${t.emoji} ${t.name[lang] || t.name.en}</option>`).join('');
  if (addRow) addRow.hidden = isSingle || chapters.length >= MAX_STORY_CHAPTERS || avail.length === 0;
  const shuffleBtn = document.getElementById('btn-story-shuffle');
  if (shuffleBtn) shuffleBtn.hidden = isSingle;
  const pricing = getPriceByChapterCount(chapters.length);
  document.querySelectorAll('#price-meter .pm-tier').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.pm === pricing.tier);
  });
  maxPhotos = chapters.length >= 7 ? 12 : chapters.length >= 5 ? 10 : getTemplateMaxPhotos(currentTpl);
  renderCustomFields();
  renderTemplateHeader();
  updateSummary();
}

function wireStorylineComposer() {
  const addBtn = document.getElementById('btn-story-add');
  const selEl = document.getElementById('story-add-select');
  const shuffleBtn = document.getElementById('btn-story-shuffle');
  const singleCb = document.getElementById('story-single-toggle');

  if (addBtn && selEl) {
    addBtn.addEventListener('click', () => {
      ensureStoryChapters();
      const id = selEl.value;
      if (!id || state.custom.storyChapters.length >= MAX_STORY_CHAPTERS) return;
      state.custom.storyChapters.push(id);
      saveState();
      renderStorylineComposer();
    });
  }

  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      state.custom.singleMode = false;
      const curLen = Math.max(4, Math.min(10, (state.custom.storyChapters && state.custom.storyChapters.length) || 6));
      state.custom.storyChapters = getRandomCuratedStory(state.template, state.occasion, curLen);
      saveState();
      renderStorylineComposer();
      UI.toast(`Fresh ${curLen}-chapter story shuffled for your occasion! 🎲`, 'success');
    });
  }

  if (singleCb) {
    singleCb.addEventListener('change', () => {
      if (singleCb.checked) {
        state.custom.singleMode = true;
        state.custom.storyChapters = [state.template];
      } else {
        delete state.custom.singleMode;
        state.custom.storyChapters = getDefaultStoryline(state.template, state.occasion);
      }
      saveState();
      renderStorylineComposer();
    });
  }
}

function wireV7Controls() {
  const ritualSel = document.getElementById('input-ritual');
  const ritualCode = document.getElementById('input-ritual-code');
  const vanityInp = document.getElementById('input-vanity');
  const vanityBtn = document.getElementById('btn-check-vanity');
  const vanityStatus = document.getElementById('vanity-status');
  const emailInp = document.getElementById('input-notify-email');
  const songInp = document.getElementById('input-bg-song');
  const songClear = document.getElementById('btn-bg-song-clear');
  const songStatus = document.getElementById('bg-song-status');

  if (ritualSel) {
    ritualSel.value = state.custom.openingRitual || 'wax-seal';
    if (ritualCode) {
      ritualCode.hidden = ritualSel.value !== 'keypad-lock';
      ritualCode.value = state.custom.ritualCode || '';
    }
    ritualSel.addEventListener('change', () => {
      state.custom.openingRitual = ritualSel.value;
      if (ritualCode) ritualCode.hidden = ritualSel.value !== 'keypad-lock';
      saveState();
      updateLivePhonePreview();
    });
  }
  if (ritualCode) {
    ritualCode.addEventListener('input', () => {
      state.custom.ritualCode = ritualCode.value.trim();
      saveState();
    });
  }
  if (vanityInp) {
    vanityInp.value = state.custom.customSlug || '';
    vanityInp.addEventListener('input', () => {
      state.custom.customSlug = vanityInp.value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      saveState();
    });
  }
  if (vanityBtn && vanityInp && vanityStatus) {
    vanityBtn.addEventListener('click', async () => {
      const slug = vanityInp.value.trim();
      if (!slug) { vanityStatus.textContent = 'Enter a short name like for-ananya-2027 first.'; return; }
      vanityStatus.textContent = 'Checking availability…';
      try {
        const res = await fetch(`/api/slug-check?slug=${encodeURIComponent(slug)}`);
        const json = await res.json();
        vanityStatus.textContent = json.reason || (json.available ? 'Available!' : 'Taken');
        if (json.available && json.normalized) {
          vanityInp.value = json.normalized;
          state.custom.customSlug = json.normalized;
          saveState();
        }
      } catch (_) {
        vanityStatus.textContent = 'Could not check right now.';
      }
    });
  }
  if (emailInp) {
    emailInp.value = state.custom.notifyEmail || '';
    emailInp.addEventListener('input', () => {
      if (emailInp.value.trim()) state.custom.notifyEmail = emailInp.value.trim();
      else delete state.custom.notifyEmail;
      saveState();
    });
  }
  if (songInp) {
    if (state.custom.bgMusicUrl) {
      songClear.hidden = false;
      songStatus.textContent = 'Custom song attached ✅';
    }
    songInp.addEventListener('change', async () => {
      const f = songInp.files && songInp.files[0];
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) {
        UI.toast('Song must be under 5 MB', 'warning');
        return;
      }
      songStatus.textContent = 'Uploading song…';
      try {
        const fd = new FormData();
        fd.append('file', f, f.name || 'song.mp3');
        const res = await fetch('/api/audio', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed');
        state.custom.bgMusicUrl = json.url;
        songClear.hidden = false;
        songStatus.textContent = `Custom song saved: ${f.name.slice(0, 24)} ✅`;
        saveState(true);
      } catch (err) {
        songStatus.textContent = err.message || 'Upload failed';
        UI.toast(songStatus.textContent, 'error');
      } finally {
        songInp.value = '';
      }
    });
  }
  const shaadiExtras = document.getElementById('shaadi-extras');
  const shaadiSkinSel = document.getElementById('input-shaadi-skin');
  const venueMapInp = document.getElementById('input-venue-map');
  if (shaadiExtras) {
    shaadiExtras.hidden = state.template !== 'shaadi-invite' && state.occasion !== 'wedding';
    if (shaadiSkinSel) {
      shaadiSkinSel.value = state.custom.shaadiSkin || 'rajwada';
      shaadiSkinSel.addEventListener('change', () => { state.custom.shaadiSkin = shaadiSkinSel.value; saveState(); });
    }
    if (venueMapInp) {
      venueMapInp.value = state.custom.venueMapUrl || '';
      venueMapInp.addEventListener('input', () => {
        if (venueMapInp.value.trim()) state.custom.venueMapUrl = venueMapInp.value.trim();
        else delete state.custom.venueMapUrl;
        saveState();
      });
    }
  }
  if (songClear) {
    songClear.addEventListener('click', () => {
      delete state.custom.bgMusicUrl;
      songClear.hidden = true;
      songStatus.textContent = 'Removed — using studio soundtrack.';
      saveState(true);
    });
  }
}

function updateLivePhonePreview() {
  const screen = document.getElementById('bp-screen');
  if (!screen) return;
  const ritualIcons = { 'wax-seal': '💌', 'ribbon-box': '🎁', 'pull-ribbon': '🎀', 'tear-ticket': '🎟️', 'keypad-lock': '🔐', 'mailbox': '📬', 'knock-door': '🚪', 'cinema-curtain': '🎭' };
  const rType = (state.custom && state.custom.openingRitual) || 'wax-seal';
  const rEl = document.getElementById('bp-ritual');
  if (rEl) rEl.textContent = ritualIcons[rType] || '💌';

  const nameEl = document.getElementById('bp-name');
  if (nameEl) nameEl.textContent = state.title || state.name || 'Their Name';
  const msgEl = document.getElementById('bp-msg');
  if (msgEl) msgEl.textContent = state.message ? state.message.slice(0, 140) : 'Start typing your message and watch this live phone update instantly…';
  const fromEl = document.getElementById('bp-from');
  if (fromEl) fromEl.textContent = state.senderName ? `— ${state.senderName}` : '';

  const chs = (state.custom && Array.isArray(state.custom.storyChapters) && state.custom.storyChapters) || [state.template];
  const emojis = chs.slice(0, 5).map((id) => (getTemplateById(id) || {}).emoji || '✨').join(' → ');
  const trailEl = document.getElementById('bp-trail');
  if (trailEl) trailEl.textContent = `📖 ${chs.length} Ch: ${emojis}`;

  const palBgs = {
    default: 'linear-gradient(160deg,#1b0e2e,#4c0519)',
    'royal-rose': 'linear-gradient(160deg,#4c0519,#9f1239)',
    'midnight-gold': 'linear-gradient(160deg,#09090b,#312e81)',
    'emerald-dream': 'linear-gradient(160deg,#022c22,#065f46)',
    'sunset-peach': 'linear-gradient(160deg,#7c2d12,#be123c)',
    'lavender-sky': 'linear-gradient(160deg,#1e1b4b,#581c87)',
  };
  if (state.photos && state.photos[0] && state.photos[0].url) {
    screen.style.backgroundImage = `url('${state.photos[0].url}')`;
  } else {
    screen.style.backgroundImage = palBgs[state.palette] || palBgs.default;
  }
}

function updateSummary() {
  const box = document.getElementById('builder-summary');
  if (!box) return;
  const c = copy();
  const lang = I18n.getLang();
  const chCount = (state.custom && Array.isArray(state.custom.storyChapters) && state.custom.storyChapters.length) || 4;
  const pricing = getPriceByChapterCount(chCount);
  const title = currentExp ? (currentExp.title[lang] || currentExp.title.en) : (currentTpl.name[lang] || currentTpl.name.en);
  box.innerHTML = '';
  const st = document.createElement('strong');
  st.textContent = `${currentOcc ? currentOcc.emoji : currentTpl.emoji} ${c.summaryTitle}: ${title} (${chCount}-Chapter ${pricing.tier.toUpperCase()} • ${formatPrice(pricing.amount, lang)})`;
  const p = document.createElement('p');
  p.textContent = `${c.summaryFree} • ${state.photos.length}/${maxPhotos} photos`;
  box.appendChild(st); box.appendChild(p);
  // Live WhatsApp link preview bubble (#14)
  const waImg = document.getElementById('wa-prev-img');
  const waTitle = document.getElementById('wa-prev-title');
  const waSub = document.getElementById('wa-prev-sub');
  const waUrl = document.getElementById('wa-prev-url');
  if (waTitle) {
    const rec = state.name ? state.name.trim() : (lang === 'hi' ? 'आप' : 'You');
    waTitle.textContent = state.title ? state.title.trim() : (lang === 'hi' ? `${rec} के लिए एक ख़ास सरप्राइज़ ✨` : `A special surprise for ${rec} ✨`);
  }
  if (waSub) {
    waSub.textContent = lang === 'hi' ? `${chCount} अध्यायों की इंटरैक्टिव कहानी · खोलने के लिए टैप करें` : `${chCount}-chapter interactive story · Tap to open`;
  }
  if (waUrl) {
    const customSlug = (state.custom && state.custom.customSlug) || '';
    waUrl.textContent = `wishsite.in/e/${customSlug || 'your-link'}`;
  }
  if (waImg) {
    const firstPhoto = state.photos && state.photos[0] && state.photos[0].url;
    const thumbId = currentTpl.id === 'karwa-chauth-moon' ? 'karwa-chauth' : currentTpl.id;
    waImg.src = firstPhoto || `/assets/images/templates/thumbs/${thumbId}.webp?v=20.2`;
  }
  // Sync Mini Panda toggle (ON by default — sender can uncheck to turn off)
  const pandaCb = document.getElementById('toggle-mascot-panda');
  if (pandaCb && !pandaCb.dataset.wired) {
    pandaCb.dataset.wired = '1';
    if (!state.custom) state.custom = {};
    if (state.custom.mascot !== 'none' && state.custom.mascot !== 'panda') {
      state.custom.mascot = 'panda';
    }
    pandaCb.checked = state.custom.mascot !== 'none';
    pandaCb.addEventListener('change', () => {
      if (!state.custom) state.custom = {};
      state.custom.mascot = pandaCb.checked ? 'panda' : 'none';
      saveState();
    });
  }
  updateLivePhonePreview();
}

async function uploadPhotoToR2(blob) {
  const mime = (blob && blob.type) || 'image/jpeg';
  const ext = mime.includes('webp') ? 'webp' : mime.includes('png') ? 'png' : 'jpg';
  const fd = new FormData();
  fd.append('file', blob, `photo.${ext}`);
  const res = await fetch('/api/photos', { method: 'POST', body: fd });
  if (!res.ok) throw new Error('Photo upload failed');
  return (await res.json()).url;
}

let activePhotoFilter = 'original';

function wirePhotoFilters() {
  const wrap = document.getElementById('photo-filter-pills');
  if (!wrap) return;
  const lang = I18n.getLang();
  wrap.innerHTML = '';
  PHOTO_FILTERS.forEach((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `pf-pill${f.id === activePhotoFilter ? ' is-active' : ''}`;
    b.textContent = f.label[lang] || f.label.en;
    b.addEventListener('click', () => {
      activePhotoFilter = f.id;
      wirePhotoFilters();
    });
    wrap.appendChild(b);
  });
}

function wirePhotos() {
  wirePhotoFilters();
  const inp = document.getElementById('photo-input');
  inp.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (state.photos.length + files.length > maxPhotos) {
      UI.toast(copy().maxReached(maxPhotos), 'warning');
      inp.value = '';
      return;
    }
    for (const file of files) {
      try {
        validateFile(file);
        UI.loading(true, I18n.t('photo.compressing'));
        const comp = await compressImage(file);
        UI.loading(false);
        const cropped = await cropImage(comp.blob, { aspectRatio: 4 / 5 });
        if (!cropped.cancelled && cropped.blob) {
          UI.loading(true, copy().uploading);
          const filtered = await applyPhotoFilterToBlob(cropped.blob, activePhotoFilter);
          const url = await uploadPhotoToR2(filtered);
          state.photos.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, url, caption: '', year: '' });
          trackEvent('photo_upload', state.occasion, { filter: activePhotoFilter });
          UI.loading(false);
          saveState(true);
          updatePhotoUI();
        }
      } catch (err) {
        UI.loading(false);
        UI.toast(err.message || 'Upload failed', 'error');
      }
    }
    inp.value = '';
  });
}

function updatePhotoUI() {
  const grid = document.getElementById('photo-grid');
  const uploadBtn = document.getElementById('photo-upload-label');
  const captionsList = document.getElementById('captions-list');
  document.getElementById('photo-count').textContent = `${state.photos.length} / ${maxPhotos} photos`;
  uploadBtn.style.display = state.photos.length >= maxPhotos ? 'none' : 'flex';
  grid.querySelectorAll('.photo-thumbnail').forEach((el) => el.remove());
  captionsList.innerHTML = '';
  const hi = I18n.getLang() === 'hi';
  const showYear = (state.custom.storyChapters || [currentTpl.id]).some((cid) => {
    const o = getTemplateById(cid);
    return o && o.customMode === 'timeline';
  });

  state.photos.forEach((p, idx) => {
    const thumb = document.createElement('div');
    thumb.className = 'photo-thumbnail';
    const img = document.createElement('img');
    img.src = p.url; img.alt = p.caption || `Photo ${idx + 1}`;
    const rm = document.createElement('button');
    rm.type = 'button'; rm.className = 'photo-remove'; rm.textContent = '✕';
    rm.addEventListener('click', () => { state.photos = state.photos.filter((x) => x.id !== p.id); saveState(true); updatePhotoUI(); });
    thumb.appendChild(img); thumb.appendChild(rm);
    grid.insertBefore(thumb, uploadBtn);

    const row = document.createElement('div');
    row.className = 'caption-row';
    const mini = document.createElement('img');
    mini.src = p.url; mini.alt = ''; mini.className = 'caption-row__thumb';
    const fields = document.createElement('div');
    fields.className = 'caption-row__fields';
    if (showYear) {
      const y = document.createElement('input');
      y.type = 'text'; y.className = 'form-input caption-row__year'; y.placeholder = copy().yearPh; y.value = p.year || '';
      y.addEventListener('input', () => { p.year = y.value.trim(); saveState(); });
      fields.appendChild(y);
    }
    const cap = document.createElement('input');
    cap.type = 'text'; cap.className = 'form-input'; cap.placeholder = `${copy().captionPh} (#${idx + 1})`; cap.value = p.caption || '';
    cap.addEventListener('input', () => { p.caption = cap.value.trim(); saveState(); });
    const acts = document.createElement('div');
    acts.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:3px';
    const roleTag = document.createElement('small');
    roleTag.style.cssText = 'font-size:0.68rem;font-weight:700;color:' + (idx === 0 ? '#9f1239' : '#6b5778') + ';flex:1';
    roleTag.textContent = idx === 0
      ? (hi ? '⭐ कवर और मुख्य गतिविधि फ़ोटो (WhatsApp, पहेली)' : '⭐ Cover & Main Activity Photo (WhatsApp preview, Puzzle)')
      : (hi ? `फ़ोटो #${idx + 1} · गैलरी और कहानी अध्याय` : `Photo #${idx + 1} · Gallery & story chapters`);
    acts.appendChild(roleTag);
    if (idx > 0) {
      const mkCover = document.createElement('button');
      mkCover.type = 'button';
      mkCover.className = 'btn btn-ghost btn-sm';
      mkCover.style.cssText = 'padding:2px 8px;min-height:24px;font-size:0.68rem;border:1px solid rgba(159,18,57,0.28);color:#9f1239';
      mkCover.textContent = hi ? '⭐ कवर बनाएँ' : '⭐ Make #1';
      mkCover.addEventListener('click', () => {
        const [moved] = state.photos.splice(idx, 1);
        state.photos.unshift(moved);
        try { navigator.vibrate?.(10); } catch (_) {}
        saveState(true);
        updatePhotoUI();
      });
      acts.appendChild(mkCover);
    }
    fields.appendChild(acts);
    fields.appendChild(cap);
    row.appendChild(mini); row.appendChild(fields);
    captionsList.appendChild(row);
  });
  captionsList.hidden = state.photos.length === 0;
  updateSummary();
}
