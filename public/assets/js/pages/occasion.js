// ============================================================
// ✅ STEP 14 — occasion.js
// Occasion picker page (/create)
// ============================================================

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';

/* ── Boot ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);

async function init() {
  try {
    await I18n.init();
    wireLanguageSwitch();
    setFooterYear();
    await renderOccasions();
    readTemplateFromURL();
  } catch (err) {
    console.error('[occasion] init failed', err);
    UI.toast(I18n.t('errors.generic'), 'error');
  }
}

/* ── Language switch (same pattern as home.js) ──────────── */
function wireLanguageSwitch() {
  const buttons = document.querySelectorAll('.lang-btn');
  const current = I18n.getLang();

  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === current ? 'true' : 'false');
    btn.addEventListener('click', async () => {
      const lang = btn.dataset.lang;
      if (lang === I18n.getLang()) return;
      await I18n.setLang(lang);
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'));
      await renderOccasions();
    });
  });

  I18n.onChange(() => {
    const active = I18n.getLang();
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === active ? 'true' : 'false'));
    renderOccasions();
  });
}

/* ── Footer year ────────────────────────────────────────── */
function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ── Render occasion grid ───────────────────────────────── */
async function renderOccasions() {
  const grid = document.getElementById('occasion-grid');
  if (!grid) return;

  const { OCCASIONS } = await import('/assets/js/lib/registry.js');
  const lang = I18n.getLang();

  grid.innerHTML = '';

  OCCASIONS.forEach((occ) => {
    const label = occ.label[lang] || occ.label.en;
    const card = document.createElement('a');
    card.className = 'occasion-card-create';
    const qs = new URLSearchParams(window.location.search);
    const preName = qs.get('name');
    card.href = preName ? `/create/${occ.id}?name=${encodeURIComponent(preName)}` : `/create/${occ.id}`;
    card.setAttribute('aria-label', label);
    card.innerHTML = `
      <span class="occasion-emoji" aria-hidden="true">${occ.emoji}</span>
      <span class="occasion-label">${label}</span>
    `;
    grid.appendChild(card);
  });
}

/* ── Read ?template=X from URL and save to sessionStorage ─ */
function readTemplateFromURL() {
  const params = new URLSearchParams(window.location.search);
  const template = params.get('template');
  if (template) {
    try {
      sessionStorage.setItem('wishsite:selected-template', template);
    } catch (_) {
      /* sessionStorage may be unavailable — silently ignore */
    }
  }
}

/* ── Debug globals ──────────────────────────────────────── */
window.WishSite = window.WishSite || {};
window.WishSite.occasionPage = { renderOccasions, I18n };