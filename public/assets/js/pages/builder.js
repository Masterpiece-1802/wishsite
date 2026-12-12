// ============================================================
// ✅ STEP 17 — builder.js
// Logic for the Builder SPA
// ============================================================

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';
import * as Storage from '/assets/js/core/storage.js';
import { compressImage, validateFile } from '/assets/js/photo/compress.js';
import { cropImage } from '/assets/js/photo/crop.js';

let state = {
  occasion: '', template: '', name: '', relationship: '', message: '', revealDate: '', photos: []
};

const MAX_PHOTOS = 10;

document.addEventListener('DOMContentLoaded', async () => {
  await I18n.init();
  parseUrlParams();
  await populateRelationships();
  loadDraft();
  wireNavigation();
  wireInputs();
  wirePhotos();
  updatePhotoUI();
});

function parseUrlParams() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts.length >= 3 && parts[0] === 'create') {
    state.occasion = parts[1];
    state.template = parts[2];
  }
}

async function populateRelationships() {
  const { RELATIONSHIPS } = await import('/assets/js/lib/registry.js');
  const select = document.getElementById('input-relationship');
  const lang = I18n.getLang();
  
  select.innerHTML = `<option value="" disabled selected>Select...</option>`;
  RELATIONSHIPS.forEach(rel => {
    const label = rel.label[lang] || rel.label.en;
    const opt = document.createElement('option');
    opt.value = rel.id;
    opt.textContent = `${rel.emoji} ${label}`;
    select.appendChild(opt);
  });

  I18n.onChange(async () => {
    const currentVal = select.value;
    await populateRelationships();
    select.value = currentVal;
  });
}

function saveState() {
  const draftToSave = { ...state, photos: [] };
  Storage.saveDraft(draftToSave);
  const indicator = document.getElementById('autosave-indicator');
  if (indicator) {
    indicator.classList.add('is-visible');
    setTimeout(() => indicator.classList.remove('is-visible'), 2000);
  }
}

function loadDraft() {
  const draft = Storage.loadDraft();
  if (draft && draft.occasion === state.occasion && draft.template === state.template) {
    state = { ...state, ...draft };
    document.getElementById('input-name').value = state.name || '';
    document.getElementById('input-relationship').value = state.relationship || '';
    document.getElementById('input-message').value = state.message || '';
    document.getElementById('input-reveal').value = state.revealDate || '';
  }
}

function wireNavigation() {
  const steps = document.querySelectorAll('.builder-step');
  const progressBar = document.getElementById('progress-bar');

  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => showStep(parseInt(btn.dataset.next)));
  });
  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => showStep(parseInt(btn.dataset.prev)));
  });

  function showStep(num) {
    steps.forEach(s => s.classList.remove('is-active'));
    document.getElementById(`step-${num}`).classList.add('is-active');
    progressBar.style.width = `${(num / 4) * 100}%`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function wireInputs() {
  const nameInp = document.getElementById('input-name');
  const relInp = document.getElementById('input-relationship');
  const msgInp = document.getElementById('input-message');
  const revInp = document.getElementById('input-reveal');

  const debouncedSave = () => {
    state.name = nameInp.value.trim();
    state.relationship = relInp.value;
    state.message = msgInp.value.trim();
    state.revealDate = revInp.value;
    saveState();
  };

  nameInp.addEventListener('input', debouncedSave);
  relInp.addEventListener('change', debouncedSave);
  msgInp.addEventListener('input', debouncedSave);
  revInp.addEventListener('change', debouncedSave);

  document.querySelectorAll('#name-suggestions .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      nameInp.value = chip.dataset.val;
      debouncedSave();
    });
  });

  const suggestions = {
    en: [
      "Wishing you the happiest of birthdays! May this year bring you as much joy as you bring to everyone around you.",
      "Happy anniversary! Here's to many more years of love, laughter, and unforgettable memories together.",
      "You are the most special person in my life. Thank you for always being there. I love you!"
    ],
    hi: [
      "आपको जन्मदिन की हार्दिक शुभकामनाएं! यह साल आपके लिए ढेरों खुशियाँ लेकर आए।",
      "सालगिरह की बहुत बहुत बधाई! प्यार, हँसी और यादों से भरे और भी सालों के लिए।",
      "आप मेरी ज़िंदगी का सबसे खास हिस्सा हैं। हमेशा साथ देने के लिए शुक्रिया।"
    ]
  };

  const msgSuggestionsContainer = document.getElementById('message-suggestions');
  
  function renderMsgSuggestions() {
    const lang = I18n.getLang();
    const list = suggestions[lang] || suggestions.en;
    msgSuggestionsContainer.innerHTML = '';
    
    list.forEach(text => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.style.cssText = 'text-align:left;border-radius:var(--r-md);padding:var(--sp-3);white-space:normal;width:100%;';
      chip.textContent = text;
      chip.addEventListener('click', () => {
        msgInp.value = text;
        debouncedSave();
      });
      msgSuggestionsContainer.appendChild(chip);
    });
  }

  renderMsgSuggestions();
  I18n.onChange(renderMsgSuggestions);

  document.getElementById('builder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.name || !state.message) {
      UI.toast(I18n.t('errors.invalidInput'), 'error');
      return;
    }
    
    UI.modal(`
      <div style="text-align: center; padding: var(--sp-4);">
        <h2 style="margin-bottom: var(--sp-2);">Preview Ready! 🎉</h2>
        <p style="color: var(--ink-500); margin-bottom: var(--sp-6);">
          Your wish site for <strong>${state.name}</strong> is looking great.
        </p>
        <p style="font-size: 0.875rem; background: var(--ink-50); padding: var(--sp-3); border-radius: var(--r-md);">
          (The actual payment and publishing flow will be wired up in Step 19)
        </p>
      </div>
    `, {
      title: 'Preview',
      actions: [{ label: 'Edit more', value: 'edit', style: 'secondary' }, { label: 'Looks good!', value: 'ok', style: 'primary' }]
    }).then(result => {
      if (result === 'ok') window.location.href = '/thanks';
    });
  });
}

function wirePhotos() {
  const input = document.getElementById('photo-input');
  
  input.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (state.photos.length + files.length > MAX_PHOTOS) {
      UI.toast(I18n.t('photo.limitReached'), 'error');
      return;
    }

    for (const file of files) {
      try {
        validateFile(file);
        
        // 1. Show loading for compression only
        UI.loading(true, I18n.t('photo.compressing'));
        const compressedResult = await compressImage(file);
        
        // 2. 🚨 CRITICAL FIX: Hide loading BEFORE opening Cropper modal
        UI.loading(false);
        
        // 3. Open Cropper
        const cropResult = await cropImage(compressedResult.blob, { aspectRatio: 1 });
        
        if (!cropResult.cancelled) {
          const finalBlob = cropResult.blob;
          const url = URL.createObjectURL(finalBlob);
          
          state.photos.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            blob: finalBlob,
            url: url
          });
          
          saveState();
          updatePhotoUI();
        }
      } catch (err) {
        UI.loading(false); // Failsafe
        console.error('Photo error:', err);
        UI.toast(err.message || I18n.t('photo.uploadFailed'), 'error');
      }
    }

    input.value = ''; 
  });
}

function updatePhotoUI() {
  const grid = document.getElementById('photo-grid');
  const uploadBtn = document.getElementById('photo-upload-label');
  const countText = document.getElementById('photo-count');
  
  countText.textContent = I18n.t('create.builder.photoCount', { used: state.photos.length, max: MAX_PHOTOS });

  if (state.photos.length >= MAX_PHOTOS) {
    uploadBtn.style.display = 'none';
  } else {
    uploadBtn.style.display = 'flex';
  }

  grid.querySelectorAll('.photo-thumbnail').forEach(el => el.remove());

  state.photos.forEach(photo => {
    const div = document.createElement('div');
    div.className = 'photo-thumbnail';
    div.innerHTML = `
      <img src="${photo.url}" alt="Uploaded photo" />
      <button type="button" class="photo-remove" aria-label="Remove photo">✕</button>
    `;
    
    div.querySelector('.photo-remove').addEventListener('click', () => {
      state.photos = state.photos.filter(p => p.id !== photo.id);
      URL.revokeObjectURL(photo.url);
      saveState();
      updatePhotoUI();
    });

    grid.insertBefore(div, uploadBtn);
  });
}