// ============================================================
// ✅ STEP 20 — builder.js
// Logic for the Builder SPA. Connects to D1 and R2 Backend.
// ============================================================

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';
import * as Storage from '/assets/js/core/storage.js';
import { compressImage, validateFile } from '/assets/js/photo/compress.js';
import { cropImage } from '/assets/js/photo/crop.js';

let state = {
  draftId: null, // Tracks the D1 database ID
  occasion: '', 
  template: '', 
  name: '', 
  relationship: '', 
  message: '', 
  revealDate: '', 
  photos: []
};

let saveTimeout = null;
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

/* ------------------------------------------------------------------ */
/* Backend Sync                                                        */
/* ------------------------------------------------------------------ */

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
          relationship: state.relationship,
          message: state.message,
          revealDate: state.revealDate,
          photos: state.photos.map(p => ({ url: p.url, caption: '' })), // Strip local IDs
          language: I18n.getLang()
        }
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.draftId) {
        state.draftId = data.draftId;
        // Also save the draftId locally so it survives a refresh
        Storage.saveDraft({ ...state, photos: [] });
      }
      
      const indicator = document.getElementById('autosave-indicator');
      if (indicator) {
        indicator.textContent = 'Saved to cloud ☁️';
        indicator.classList.add('is-visible');
        setTimeout(() => indicator.classList.remove('is-visible'), 2000);
      }
    }
  } catch (err) {
    console.error('Failed to sync draft', err);
  }
}

function saveState(immediate = false) {
  // 1. Save locally instantly (offline fallback)
  const draftToSave = { ...state, photos: [] };
  Storage.saveDraft(draftToSave);

  // 2. Debounce the backend save
  if (saveTimeout) clearTimeout(saveTimeout);
  
  const indicator = document.getElementById('autosave-indicator');
  if (indicator) {
    indicator.textContent = 'Saving...';
    indicator.classList.add('is-visible');
  }

  if (immediate) {
    syncToDatabase();
  } else {
    saveTimeout = setTimeout(syncToDatabase, 1000);
  }
}

function loadDraft() {
  const draft = Storage.loadDraft();
  if (draft && draft.occasion === state.occasion && draft.template === state.template) {
    state = { ...state, ...draft };
    
    // Ensure photos array is valid
    if (!Array.isArray(state.photos)) state.photos = [];

    document.getElementById('input-name').value = state.name || '';
    document.getElementById('input-relationship').value = state.relationship || '';
    document.getElementById('input-message').value = state.message || '';
    document.getElementById('input-reveal').value = state.revealDate || '';
  }
}

/* ------------------------------------------------------------------ */
/* Navigation & Inputs                                                 */
/* ------------------------------------------------------------------ */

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

  const handleInput = () => {
    state.name = nameInp.value.trim();
    state.relationship = relInp.value;
    state.message = msgInp.value.trim();
    state.revealDate = revInp.value;
    saveState();
  };

  nameInp.addEventListener('input', handleInput);
  relInp.addEventListener('change', handleInput);
  msgInp.addEventListener('input', handleInput);
  revInp.addEventListener('change', handleInput);

  document.querySelectorAll('#name-suggestions .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      nameInp.value = chip.dataset.val;
      handleInput();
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
        handleInput();
      });
      msgSuggestionsContainer.appendChild(chip);
    });
  }

  renderMsgSuggestions();
  I18n.onChange(renderMsgSuggestions);

  // Handle Publishing
  document.getElementById('builder-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.name || !state.message) {
      UI.toast(I18n.t('errors.invalidInput'), 'error');
      return;
    }
    
    // Ensure the draft is saved first
    UI.loading(true, 'Saving your wish...');
    await syncToDatabase(); // Force immediate save

    if (!state.draftId) {
      UI.loading(false);
      UI.toast('Could not save to database. Try again.', 'error');
      return;
    }

    // Publish to live site
    UI.loading(true, 'Publishing...');
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: state.draftId })
      });
      
      const data = await res.json();
      UI.loading(false);

      if (data.success && data.slug) {
        // Clear local draft since it's now live
        Storage.saveDraft({});
        // Redirect to the live site (or thanks page)
        window.location.href = `/e/${data.slug}`; 
      } else {
        UI.toast('Failed to publish. Please try again.', 'error');
      }
    } catch (err) {
      UI.loading(false);
      console.error('Publish error:', err);
      UI.toast('Network error. Please try again.', 'error');
    }
  });
}

/* ------------------------------------------------------------------ */
/* Photos                                                              */
/* ------------------------------------------------------------------ */

async function uploadPhotoToR2(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/photos', {
    method: 'POST',
    body: formData
  });

  if (!res.ok) throw new Error('Upload failed');
  const data = await res.json();
  return data.url; // Returns /api/images/uploads/abc.jpg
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
        
        UI.loading(true, I18n.t('photo.compressing'));
        const compressedResult = await compressImage(file);
        
        UI.loading(false);
        
        const cropResult = await cropImage(compressedResult.blob, { aspectRatio: 1 });
        
        if (!cropResult.cancelled) {
          UI.loading(true, 'Uploading to cloud...');
          
          // 🚨 Upload to R2 and get the real URL
          const realUrl = await uploadPhotoToR2(cropResult.blob);
          
          state.photos.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            url: realUrl // Now a permanent URL instead of blob:
          });
          
          UI.loading(false);
          saveState(true); // Force immediate sync so photos are saved
          updatePhotoUI();
        }
      } catch (err) {
        UI.loading(false);
        console.error('Photo error:', err);
        UI.toast(err.message || 'Photo upload failed', 'error');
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
      // Optional: You could also call a DELETE /api/photos endpoint here, 
      // but for now, we just remove it from the draft.
      state.photos = state.photos.filter(p => p.id !== photo.id);
      saveState(true);
      updatePhotoUI();
    });

    grid.insertBefore(div, uploadBtn);
  });
}