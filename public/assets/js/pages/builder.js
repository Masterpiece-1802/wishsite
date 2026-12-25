/**
 * Step 23 — public/assets/js/pages/builder.js
 * Generic, template-aware 4-step Builder SPA connected to D1 + R2.
 * Supports: EN/HI toggle, senderName, headline, per-photo captions & timeline years,
 * tier-aware photo limit, template-specific custom fields, draft resume, & error toasts.
 */

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';
import * as Storage from '/assets/js/core/storage.js';
import { compressImage, validateFile } from '/assets/js/photo/compress.js';
import { cropImage } from '/assets/js/photo/crop.js';
import {
  RELATIONSHIPS,
  getTemplateById,
  getOccasionById,
  getTemplateMaxPhotos,
  formatPrice,
} from '/assets/js/lib/registry.js';

const LOCAL_KEY_PREFIX = 'builder:';

let currentTpl = null;
let currentOcc = null;
let maxPhotos = 10;
let saveTimeout = null;
let isSubmitting = false;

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
  photos: [], // { id, url, caption, year }
  custom: {},
};

const BUILDER_COPY = {
  en: {
    sender: 'Your name (optional)',
    senderPh: 'e.g. Ananya',
    title: 'Custom headline (optional)',
    titlePh: 'e.g. Happy 25th Birthday, Aarav!',
    extrasTitle: 'Final touches',
    change: 'Change',
    photosHint: (max) => `Up to ${max} photos. Automatically compressed & croppable. Add captions below!`,
    captionsTitle: 'Photo captions (optional)',
    captionPh: 'Short caption for this memory…',
    yearPh: 'Year / Label',
    candleLabel: 'Number of candles on the cake',
    linesLabel: 'Custom surprise lines (one per line — optional)',
    linesHint: 'Leave blank to use our charming built-in lines.',
    riddleQLabel: 'Secret riddle question (optional)',
    riddleALabel: 'Riddle answer (optional, 1 word works best)',
    riddleHLabel: 'Riddle hint (optional)',
    sealLabel: 'Wax seal short word (optional)',
    closingLabel: 'Closing signature line (optional)',
    eventLabel: 'Countdown label (optional)',
    saved: 'Saved to cloud ☁️',
    saving: 'Saving…',
    saveErr: 'Cloud save paused — retrying on next change',
    summaryTitle: 'Ready to preview',
    summaryFree: 'Preview is 100% free. Pay only if you love it.',
    stepLabels: ['1. Details', '2. Message', '3. Photos', '4. Extras'],
    needBoth: 'Please enter their name and your message first.',
    selectRel: 'Select relationship…',
    uploading: 'Uploading photo…',
    photoErr: 'Could not upload photo. Please try again.',
    demoPreview: 'Try live demo',
    maxReached: (max) => `This plan supports up to ${max} photos.`,
  },
  hi: {
    sender: 'आपका नाम (वैकल्पिक)',
    senderPh: 'जैसे अनन्या',
    title: 'कस्टम हेडलाइन (वैकल्पिक)',
    titlePh: 'जैसे जन्मदिन मुबारक, आरव!',
    extrasTitle: 'आख़िरी टच',
    change: 'बदलें',
    photosHint: (max) => `${max} फ़ोटो तक। अपने-आप कंप्रेस और क्रॉप होती हैं। नीचे कैप्शन जोड़ें!`,
    captionsTitle: 'फ़ोटो कैप्शन (वैकल्पिक)',
    captionPh: 'इस याद के लिए छोटा कैप्शन…',
    yearPh: 'साल / टैग',
    candleLabel: 'केक पर मोमबत्तियों की संख्या',
    linesLabel: 'कस्टम सरप्राइज़ लाइनें (हर लाइन अलग — वैकल्पिक)',
    linesHint: 'खाली छोड़ें तो हमारी खूबसूरत डिफ़ॉल्ट लाइनें दिखेंगी।',
    riddleQLabel: 'गुप्त पहेली सवाल (वैकल्पिक)',
    riddleALabel: 'पहेली का उत्तर (वैकल्पिक, 1 शब्द सबसे अच्छा)',
    riddleHLabel: 'पहेली का संकेत (वैकल्पिक)',
    sealLabel: 'मोम की मुहर का शब्द (वैकल्पिक)',
    closingLabel: 'अंतिम लाइन (वैकल्पिक)',
    eventLabel: 'काउंटडाउन नाम (वैकल्पिक)',
    saved: 'क्लाउड में सहेजा गया ☁️',
    saving: 'सहेजा जा रहा है…',
    saveErr: 'सहेजने में दिक्कत — कृपया इंटरनेट जाँचें',
    summaryTitle: 'प्रीव्यू के लिए तैयार',
    summaryFree: 'प्रीव्यू बिल्कुल मुफ़्त है। पसंद आने पर ही भुगतान करें।',
    stepLabels: ['1. विवरण', '2. संदेश', '3. फ़ोटो', '4. ख़ास'],
    needBoth: 'कृपया पहले उनका नाम और अपना संदेश भरें।',
    selectRel: 'रिश्ता चुनें…',
    uploading: 'फ़ोटो अपलोड हो रही है…',
    photoErr: 'फ़ोटो अपलोड नहीं हुई। फिर कोशिश करें।',
    demoPreview: 'लाइव डेमो देखें',
    maxReached: (max) => `इस प्लान में अधिकतम ${max} फ़ोटो जुड़ती हैं।`,
  },
};

const copy = () => BUILDER_COPY[I18n.getLang()] || BUILDER_COPY.en;
const localDraftKey = () => `${LOCAL_KEY_PREFIX}${state.occasion}:${state.template}`;

document.addEventListener('DOMContentLoaded', async () => {
  await I18n.init();
  parseUrlParams();
  renderTemplateHeader();
  populateRelationships();
  wireLangToggle();
  await hydrateInitialDraft();
  renderCustomFields();
  renderLocalizedLabels();
  wireNavigation();
  wireInputs();
  wirePhotos();
  updatePhotoUI();
  updateSummary();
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
  maxPhotos = getTemplateMaxPhotos(currentTpl);
}

function renderTemplateHeader() {
  const lang = I18n.getLang();
  const emojiEl = document.getElementById('tpl-emoji');
  const nameEl = document.getElementById('tpl-name');
  const metaEl = document.getElementById('tpl-meta');
  const changeEl = document.getElementById('tpl-change');
  const backEl = document.getElementById('builder-back');

  if (emojiEl) emojiEl.textContent = currentTpl.emoji || '✨';
  if (nameEl) nameEl.textContent = currentTpl.name[lang] || currentTpl.name.en;
  if (metaEl) {
    const occName = currentOcc ? (currentOcc.label[lang] || currentOcc.label.en) : '';
    metaEl.textContent = `${occName} • ${formatPrice(currentTpl.price, lang)} • ${maxPhotos} photos max`;
  }
  if (changeEl) {
    changeEl.href = `/create/${encodeURIComponent(state.occasion)}`;
    changeEl.textContent = copy().change;
  }
  if (backEl) backEl.href = `/create/${encodeURIComponent(state.occasion)}`;
}

function renderLocalizedLabels() {
  const c = copy();
  const sLab = document.getElementById('label-sender');
  const sInp = document.getElementById('input-sender');
  const tLab = document.getElementById('label-title');
  const tInp = document.getElementById('input-title');
  const exT = document.getElementById('extras-title');
  const pHint = document.getElementById('photos-hint');

  if (sLab) sLab.textContent = c.sender;
  if (sInp) sInp.placeholder = c.senderPh;
  if (tLab) tLab.textContent = c.title;
  if (tInp) tInp.placeholder = c.titlePh;
  if (exT) exT.textContent = c.extrasTitle;
  if (pHint) pHint.textContent = c.photosHint(maxPhotos);

  document.querySelectorAll('#step-labels .step-pill').forEach((btn, i) => {
    if (c.stepLabels[i]) btn.textContent = c.stepLabels[i];
  });
}

function wireLangToggle() {
  const buttons = document.querySelectorAll('.lang-btn');
  const paint = () => {
    const active = I18n.getLang();
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === active ? 'true' : 'false'));
  };
  paint();
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (btn.dataset.lang === I18n.getLang()) return;
      await I18n.setLang(btn.dataset.lang);
      saveState();
    });
  });
  I18n.onChange(() => {
    paint();
    renderTemplateHeader();
    populateRelationships(true);
    renderLocalizedLabels();
    renderCustomFields();
    renderMsgSuggestions();
    updatePhotoUI();
    updateSummary();
  });
}

function populateRelationships(preserve = false) {
  const select = document.getElementById('input-relationship');
  if (!select) return;
  const prev = preserve ? select.value || state.relationship : state.relationship;
  const lang = I18n.getLang();
  select.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = copy().selectRel;
  select.appendChild(placeholder);

  RELATIONSHIPS.forEach((rel) => {
    const opt = document.createElement('option');
    opt.value = rel.id;
    opt.textContent = `${rel.emoji} ${rel.label[lang] || rel.label.en}`;
    select.appendChild(opt);
  });
  select.value = prev || '';
}

async function hydrateInitialDraft() {
  const params = new URLSearchParams(window.location.search);
  const resumeId = params.get('draft');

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
        state.custom = d.custom && typeof d.custom === 'object' ? d.custom : {};
        state.photos = (Array.isArray(d.photos) ? d.photos : []).map((p, idx) => ({
          id: `r_${idx}_${Date.now()}`,
          url: p.url || '',
          caption: p.caption || '',
          year: p.year || '',
        })).filter((p) => p.url);
        applyStateToInputs();
        UI.loading(false);
        return;
      }
    } catch (_) {
      /* fall through to local draft */
    } finally {
      UI.loading(false);
    }
  }

  const saved = Storage.loadDraft(localDraftKey());
  if (saved && typeof saved === 'object') {
    state = {
      ...state,
      ...saved,
      photos: Array.isArray(saved.photos) ? saved.photos : [],
      custom: saved.custom && typeof saved.custom === 'object' ? saved.custom : {},
    };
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
  updateCharCount();
}

function updateCharCount() {
  const cc = document.getElementById('char-count');
  if (cc) cc.textContent = `${(state.message || '').length} / 3500`;
}

/* ------------------------------------------------------------------ */
/* Template-Specific Optional Fields                                   */
/* ------------------------------------------------------------------ */

function renderCustomFields() {
  const wrap = document.getElementById('custom-fields-container');
  if (!wrap) return;
  wrap.innerHTML = '';
  const c = copy();
  const mode = currentTpl.customMode || '';

  if (mode === 'candles') {
    const group = document.createElement('div');
    group.className = 'form-group';
    const label = document.createElement('label');
    label.className = 'form-label';
    label.htmlFor = 'input-candles';
    label.textContent = `${c.candleLabel}: ${state.candleCount}`;
    const range = document.createElement('input');
    range.type = 'range';
    range.id = 'input-candles';
    range.min = '1';
    range.max = '12';
    range.value = String(state.candleCount);
    range.className = 'builder-range';
    range.addEventListener('input', () => {
      state.candleCount = Number.parseInt(range.value, 10) || 5;
      label.textContent = `${c.candleLabel}: ${state.candleCount}`;
      saveState();
    });
    group.appendChild(label);
    group.appendChild(range);
    wrap.appendChild(group);
  } else if (mode === 'lines') {
    const group = document.createElement('div');
    group.className = 'form-group';
    const label = document.createElement('label');
    label.className = 'form-label';
    label.htmlFor = 'input-lines';
    label.textContent = c.linesLabel;
    const ta = document.createElement('textarea');
    ta.id = 'input-lines';
    ta.className = 'form-textarea';
    ta.rows = 4;
    ta.value = Array.isArray(state.custom.lines) ? state.custom.lines.join('\n') : '';
    ta.addEventListener('input', () => {
      state.custom.lines = ta.value
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 8);
      saveState();
    });
    const hint = document.createElement('p');
    hint.className = 'form-hint';
    hint.textContent = c.linesHint;
    group.appendChild(label);
    group.appendChild(ta);
    group.appendChild(hint);
    wrap.appendChild(group);
  } else if (mode === 'puzzle') {
    const fields = [
      ['riddleQuestion', c.riddleQLabel, 'e.g. Where did we first meet?'],
      ['riddleAnswer', c.riddleALabel, 'e.g. Goa'],
      ['riddleHint', c.riddleHLabel, 'e.g. Beaches & sunsets'],
    ];
    fields.forEach(([key, lbl, ph]) => {
      const g = document.createElement('div');
      g.className = 'form-group';
      const l = document.createElement('label');
      l.className = 'form-label';
      l.htmlFor = `input-${key}`;
      l.textContent = lbl;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.id = `input-${key}`;
      inp.className = 'form-input';
      inp.placeholder = ph;
      inp.value = state.custom[key] || '';
      inp.addEventListener('input', () => {
        state.custom[key] = inp.value.trim();
        saveState();
      });
      g.appendChild(l);
      g.appendChild(inp);
      wrap.appendChild(g);
    });
  } else if (mode === 'letter') {
    [
      ['sealText', c.sealLabel, 'LOVE'],
      ['closingLine', c.closingLabel, 'Always yours,'],
    ].forEach(([key, lbl, ph]) => {
      const g = document.createElement('div');
      g.className = 'form-group';
      const l = document.createElement('label');
      l.className = 'form-label';
      l.htmlFor = `input-${key}`;
      l.textContent = lbl;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.id = `input-${key}`;
      inp.className = 'form-input';
      inp.placeholder = ph;
      inp.value = state.custom[key] || '';
      inp.addEventListener('input', () => {
        state.custom[key] = inp.value.trim();
        saveState();
      });
      g.appendChild(l);
      g.appendChild(inp);
      wrap.appendChild(g);
    });
  } else if (mode === 'countdown') {
    const g = document.createElement('div');
    g.className = 'form-group';
    const l = document.createElement('label');
    l.className = 'form-label';
    l.htmlFor = 'input-eventLabel';
    l.textContent = c.eventLabel;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.id = 'input-eventLabel';
    inp.className = 'form-input';
    inp.placeholder = 'e.g. HAPPY NEW YEAR 2027';
    inp.value = state.custom.eventLabel || '';
    inp.addEventListener('input', () => {
      state.custom.eventLabel = inp.value.trim();
      saveState();
    });
    g.appendChild(l);
    g.appendChild(inp);
    wrap.appendChild(g);
  }
}

/* ------------------------------------------------------------------ */
/* Backend Sync                                                        */
/* ------------------------------------------------------------------ */

function showIndicator(text, isError = false) {
  const indicator = document.getElementById('autosave-indicator');
  const txt = document.getElementById('autosave-text');
  if (!indicator) return;
  if (txt) txt.textContent = text;
  indicator.classList.toggle('is-error', isError);
  indicator.classList.add('is-visible');
  setTimeout(() => indicator.classList.remove('is-visible'), isError ? 3500 : 2000);
}

async function syncToDatabase() {
  try {
    const res = await fetch('/api/drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        draftId: state.draftId,
        occasion: state.occasion,
        template: state.template,
        data: {
          recipientName: state.name,
          senderName: state.senderName,
          title: state.title,
          relationship: state.relationship,
          message: state.message,
          revealDate: state.revealDate,
          candleCount: state.candleCount,
          photos: state.photos.map((p) => ({
            url: p.url,
            caption: p.caption || '',
            year: p.year || '',
          })),
          custom: state.custom,
          language: I18n.getLang(),
        },
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Could not save draft');
    }

    const data = await res.json();
    if (data.draftId) {
      state.draftId = data.draftId;
      Storage.saveDraft(localDraftKey(), { ...state });
    }
    showIndicator(copy().saved, false);
    return true;
  } catch (err) {
    console.error('[builder] sync failed:', err);
    showIndicator(copy().saveErr, true);
    return false;
  }
}

function saveState(immediate = false) {
  Storage.saveDraft(localDraftKey(), { ...state });
  if (saveTimeout) clearTimeout(saveTimeout);
  updateSummary();

  const indicator = document.getElementById('autosave-indicator');
  const txt = document.getElementById('autosave-text');
  if (indicator) {
    if (txt) txt.textContent = copy().saving;
    indicator.classList.remove('is-error');
    indicator.classList.add('is-visible');
  }

  if (immediate) {
    return syncToDatabase();
  }
  saveTimeout = setTimeout(() => syncToDatabase(), 900);
  return null;
}

/* ------------------------------------------------------------------ */
/* Navigation & Inputs                                                 */
/* ------------------------------------------------------------------ */

function showStep(num) {
  const safe = Math.min(4, Math.max(1, num));
  document.querySelectorAll('.builder-step').forEach((s) => s.classList.remove('is-active'));
  const el = document.getElementById(`step-${safe}`);
  if (el) el.classList.add('is-active');
  const progressBar = document.getElementById('progress-bar');
  if (progressBar) progressBar.style.width = `${(safe / 4) * 100}%`;
  document.querySelectorAll('#step-labels .step-pill').forEach((pill) => {
    pill.classList.toggle('is-active', Number(pill.dataset.jump) === safe);
  });
  updateSummary();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function wireNavigation() {
  document.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => showStep(parseInt(btn.dataset.next, 10)));
  });
  document.querySelectorAll('[data-prev]').forEach((btn) => {
    btn.addEventListener('click', () => showStep(parseInt(btn.dataset.prev, 10)));
  });
  document.querySelectorAll('#step-labels .step-pill').forEach((pill) => {
    pill.addEventListener('click', () => showStep(parseInt(pill.dataset.jump, 10)));
  });
}

let renderMsgSuggestions = () => {};

function wireInputs() {
  const nameInp = document.getElementById('input-name');
  const senderInp = document.getElementById('input-sender');
  const titleInp = document.getElementById('input-title');
  const relInp = document.getElementById('input-relationship');
  const msgInp = document.getElementById('input-message');
  const revInp = document.getElementById('input-reveal');

  const handleInput = () => {
    state.name = nameInp.value.trim();
    state.senderName = senderInp.value.trim();
    state.title = titleInp.value.trim();
    state.relationship = relInp.value;
    state.message = msgInp.value.trim();
    state.revealDate = revInp.value;
    updateCharCount();
    saveState();
  };

  [nameInp, senderInp, titleInp, msgInp].forEach((el) => el.addEventListener('input', handleInput));
  relInp.addEventListener('change', handleInput);
  revInp.addEventListener('change', handleInput);

  document.querySelectorAll('#name-suggestions .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      nameInp.value = chip.dataset.val;
      handleInput();
    });
  });

  const suggestions = {
    en: [
      'Wishing you the happiest day! May this year bring you as much joy, laughter, and magic as you bring into everyone else’s life.',
      'Every memory with you is my favorite chapter. Thank you for always standing by me — here is to a hundred more adventures together!',
      'You deserve every good thing waiting around the corner. Never stop smiling, never stop shining. I am so proud of you.',
    ],
    hi: [
      'आपको ढेर सारी शुभकामनाएँ! यह साल आपके जीवन में उतनी ही खुशियाँ लेकर आए जितनी आप सबके लिए लाते हैं।',
      'आपके साथ बिताई हर याद मेरे लिए अनमोल है। हमेशा साथ देने और मुस्कुराने की वजह बनने के लिए दिल से शुक्रिया!',
      'आप सच में सबसे ख़ास हैं। दुआ है कि आपके हर सपने पूरे हों और चेहरे की ये मुस्कान कभी कम न हो।',
    ],
  };

  const msgBox = document.getElementById('message-suggestions');
  renderMsgSuggestions = () => {
    const list = suggestions[I18n.getLang()] || suggestions.en;
    msgBox.innerHTML = '';
    list.forEach((text) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip chip--block';
      chip.textContent = text;
      chip.addEventListener('click', () => {
        msgInp.value = text;
        handleInput();
      });
      msgBox.appendChild(chip);
    });
  };
  renderMsgSuggestions();

  document.getElementById('builder-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!state.name || !state.message) {
      UI.toast(copy().needBoth, 'error');
      showStep(!state.name ? 1 : 2);
      return;
    }

    isSubmitting = true;
    const submitBtn = document.getElementById('btn-preview');
    if (submitBtn) submitBtn.disabled = true;

    try {
      UI.loading(true, copy().saving);
      const ok = await syncToDatabase();
      UI.loading(false);

      if (!ok || !state.draftId) {
        UI.toast(copy().saveErr, 'error');
        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      window.location.href = `/preview/${encodeURIComponent(state.draftId)}`;
    } catch (err) {
      UI.loading(false);
      console.error(err);
      UI.toast(I18n.t('errors.generic'), 'error');
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function updateSummary() {
  const box = document.getElementById('builder-summary');
  if (!box) return;
  const c = copy();
  const lang = I18n.getLang();
  box.innerHTML = '';
  const heading = document.createElement('strong');
  heading.textContent = `${currentTpl.emoji} ${c.summaryTitle}: ${currentTpl.name[lang] || currentTpl.name.en} (${formatPrice(currentTpl.price, lang)})`;
  const sub = document.createElement('p');
  sub.textContent = `${c.summaryFree} • ${state.photos.length}/${maxPhotos} photos`;
  box.appendChild(heading);
  box.appendChild(sub);
}

/* ------------------------------------------------------------------ */
/* Photos (compress → crop → R2 upload → state.photos → saveState)     */
/* ------------------------------------------------------------------ */

async function uploadPhotoToR2(blob) {
  const mime = (blob && blob.type) || 'image/jpeg';
  const ext = mime.includes('webp') ? 'webp' : mime.includes('png') ? 'png' : 'jpg';
  const formData = new FormData();
  formData.append('file', blob, `photo.${ext}`);

  const res = await fetch('/api/photos', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || copy().photoErr);
  }
  const data = await res.json();
  return data.url;
}

function wirePhotos() {
  const input = document.getElementById('photo-input');
  const label = document.getElementById('photo-upload-label');
  if (label) {
    label.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
  }

  input.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (state.photos.length + files.length > maxPhotos) {
      UI.toast(copy().maxReached(maxPhotos), 'warning');
      input.value = '';
      return;
    }

    for (const file of files) {
      try {
        validateFile(file);
        UI.loading(true, I18n.t('photo.compressing'));
        const compressed = await compressImage(file);
        UI.loading(false);

        const cropped = await cropImage(compressed.blob, { aspectRatio: 4 / 5 });
        if (!cropped.cancelled && cropped.blob) {
          UI.loading(true, copy().uploading);
          const url = await uploadPhotoToR2(cropped.blob);
          state.photos.push({
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            url,
            caption: '',
            year: '',
          });
          UI.loading(false);
          saveState(true);
          updatePhotoUI();
        }
      } catch (err) {
        UI.loading(false);
        console.error('[builder] photo error:', err);
        UI.toast(err.message || copy().photoErr, 'error');
      }
    }
    input.value = '';
  });
}

function updatePhotoUI() {
  const grid = document.getElementById('photo-grid');
  const uploadBtn = document.getElementById('photo-upload-label');
  const countText = document.getElementById('photo-count');
  const captionsList = document.getElementById('captions-list');
  const c = copy();

  if (countText) {
    countText.textContent = I18n.t('create.builder.photoCount', {
      used: state.photos.length,
      max: maxPhotos,
    });
  }
  if (uploadBtn) uploadBtn.style.display = state.photos.length >= maxPhotos ? 'none' : 'flex';

  grid.querySelectorAll('.photo-thumbnail').forEach((el) => el.remove());
  captionsList.innerHTML = '';

  const showYear = currentTpl && currentTpl.customMode === 'timeline';

  state.photos.forEach((photo, idx) => {
    const thumb = document.createElement('div');
    thumb.className = 'photo-thumbnail';

    const img = document.createElement('img');
    img.src = photo.url;
    img.alt = photo.caption || `Uploaded photo ${idx + 1}`;
    img.loading = 'lazy';

    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'photo-remove';
    rm.setAttribute('aria-label', `Remove photo ${idx + 1}`);
    rm.textContent = '✕';
    rm.addEventListener('click', () => {
      state.photos = state.photos.filter((p) => p.id !== photo.id);
      saveState(true);
      updatePhotoUI();
    });

    thumb.appendChild(img);
    thumb.appendChild(rm);
    grid.insertBefore(thumb, uploadBtn);

    // Caption input row
    const row = document.createElement('div');
    row.className = 'caption-row';

    const mini = document.createElement('img');
    mini.src = photo.url;
    mini.alt = '';
    mini.className = 'caption-row__thumb';

    const fields = document.createElement('div');
    fields.className = 'caption-row__fields';

    if (showYear) {
      const yInp = document.createElement('input');
      yInp.type = 'text';
      yInp.className = 'form-input caption-row__year';
      yInp.placeholder = c.yearPh;
      yInp.maxLength = 24;
      yInp.value = photo.year || '';
      yInp.addEventListener('input', () => {
        photo.year = yInp.value.trim();
        saveState();
      });
      fields.appendChild(yInp);
    }

    const capInp = document.createElement('input');
    capInp.type = 'text';
    capInp.className = 'form-input';
    capInp.placeholder = `${c.captionPh} (#${idx + 1})`;
    capInp.maxLength = 140;
    capInp.value = photo.caption || '';
    capInp.addEventListener('input', () => {
      photo.caption = capInp.value.trim();
      saveState();
    });
    fields.appendChild(capInp);

    row.appendChild(mini);
    row.appendChild(fields);
    captionsList.appendChild(row);
  });

  captionsList.hidden = state.photos.length === 0;
  updateSummary();
}
