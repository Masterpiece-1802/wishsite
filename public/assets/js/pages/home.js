/**
 * Step 24 — public/assets/js/pages/home.js
 * Hydrates all 12 occasions and all 24 live templates with live search, tier filtering,
 * custom badges, styled previews, instant demo links & bilingual toggle.
 */

import I18n from '/assets/js/core/i18n.js';
import UI from '/assets/js/core/ui.js';
import { OCCASIONS, TEMPLATES, formatPrice } from '/assets/js/lib/registry.js';

let activeTier = 'all';
let searchQuery = '';

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickLocalized(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  const lang = I18n.getLang();
  return value[lang] || value.en || '';
}

function renderOccasions() {
  const grid = document.getElementById('occasionsGrid');
  if (!grid) return;
  const list = OCCASIONS.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  grid.innerHTML = list
    .map((occ) => `
      <a class="occasion-card" href="/create/${escapeHtml(occ.id)}" aria-label="${escapeHtml(pickLocalized(occ.label))}">
        <span class="emoji" aria-hidden="true">${escapeHtml(occ.emoji || '✨')}</span>
        <span class="label">${escapeHtml(pickLocalized(occ.label))}</span>
      </a>
    `)
    .join('');
}

function renderTemplates() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;

  const lang = I18n.getLang();
  const q = searchQuery.trim().toLowerCase();

  const filtered = TEMPLATES.filter((t) => {
    const tierOk = activeTier === 'all' || t.tier === activeTier;
    if (!tierOk) return false;
    if (!q) return true;
    const hay = `${t.id} ${t.name.en} ${t.name.hi} ${t.description.en} ${t.badge || ''} ${(t.occasion || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="tpl-empty">No templates match “${escapeHtml(searchQuery)}”. Try “proposal”, “cake”, “moon”, or “sorry”.</p>`;
    return;
  }

  const useLabel = lang === 'hi' ? 'बनाएँ →' : 'Create →';
  const demoLabel = lang === 'hi' ? 'डेमो' : 'Demo';

  grid.innerHTML = filtered
    .map((tpl) => {
      const name = escapeHtml(pickLocalized(tpl.name));
      const desc = escapeHtml(pickLocalized(tpl.description));
      const price = escapeHtml(formatPrice(tpl.price, lang));
      const occ = escapeHtml((tpl.occasion && tpl.occasion[0]) || 'birthday');
      const bg = tpl.gradient || 'linear-gradient(135deg, #2a1050, #c8135b)';
      const badgeText = tpl.badge || (lang === 'hi' ? 'लाइव' : 'Live');

      return `
        <article class="template-card" data-status="live">
          <div class="template-thumb" style="background:${bg}" aria-hidden="true">
            <span>${escapeHtml(tpl.emoji || '✨')}</span>
            <span class="template-tier-pill">${escapeHtml(tpl.tier)}</span>
            <span class="template-badge">${escapeHtml(badgeText)}</span>
          </div>
          <div class="template-body">
            <div class="template-head">
              <h3 class="template-name">${name}</h3>
              <span class="template-price">${price}</span>
            </div>
            <p class="template-desc">${desc}</p>
            <div class="template-actions-home">
              <a href="/create/${occ}/${escapeHtml(tpl.id)}" class="btn btn-primary btn-sm">${useLabel}</a>
              <a href="/e/demo-${escapeHtml(tpl.id)}" class="btn btn-secondary btn-sm">${demoLabel}</a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function wireControls() {
  document.querySelectorAll('.tpl-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || 'all';
      document.querySelectorAll('.tpl-filter-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTemplates();
    });
  });

  const searchInp = document.getElementById('tplSearch');
  if (searchInp) {
    searchInp.addEventListener('input', () => {
      searchQuery = searchInp.value;
      renderTemplates();
    });
  }
}

function updateLangButtons() {
  const current = I18n.getLang();
  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    const isActive = btn.dataset.lang === current;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function wireLangSwitch() {
  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      if (!lang || lang === I18n.getLang()) return;
      I18n.setLang(lang).catch(() => UI.toast('Could not switch language.', 'error'));
    });
  });
}

async function init() {
  await I18n.init();
  I18n.onChange(() => {
    renderOccasions();
    renderTemplates();
    updateLangButtons();
  });
  renderOccasions();
  renderTemplates();
  wireControls();
  wireLangSwitch();
  updateLangButtons();
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
}

init();
