/**
 * WishSite v5 — public/assets/js/pages/occasion.js
 * Renders all 20 searchable occasions with live chapter counts & prices.
 */

import I18n from '/assets/js/core/i18n.js?v=5.0';
import * as UI from '/assets/js/core/ui.js?v=5.0';
import { OCCASIONS } from '/assets/js/lib/registry.js?v=5.0';
import { getExperiencesForOccasion } from '/assets/js/lib/experiences.js?v=5.0';

let searchTerm = '';

document.addEventListener('DOMContentLoaded', init);

async function init() {
  try {
    await I18n.init();
    const yr = document.getElementById('footer-year');
    if (yr) yr.textContent = String(new Date().getFullYear());
    const inp = document.getElementById('occ-search');
    if (inp) {
      inp.addEventListener('input', () => {
        searchTerm = inp.value;
        renderOccasions();
      });
    }
    I18n.onChange(() => renderOccasions());
    renderOccasions();
  } catch (err) {
    console.error('[occasion] init failed', err);
    UI.toast(I18n.t('errors.generic'), 'error');
  }
}

function renderOccasions() {
  const grid = document.getElementById('occasion-grid');
  if (!grid) return;
  const lang = I18n.getLang();
  const q = searchTerm.trim().toLowerCase();
  const preName = new URLSearchParams(window.location.search).get('name');

  const items = OCCASIONS.slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .filter((o) => !q || `${o.id} ${o.label.en} ${o.label.hi}`.toLowerCase().includes(q));

  grid.innerHTML = '';
  if (items.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;opacity:0.75;padding:30px">No occasions match “${searchTerm}”.</p>`;
    return;
  }

  items.forEach((occ) => {
    const label = occ.label[lang] || occ.label.en;
    const exps = getExperiencesForOccasion(occ.id);
    const minCh = Math.min(...exps.map((e) => e.chapterCount));
    const maxCh = Math.max(...exps.map((e) => e.chapterCount));
    const chLabel = minCh === maxCh ? `${minCh} Chapters` : `${minCh}–${maxCh} Chapters`;

    const card = document.createElement('a');
    card.className = `occasion-card-create${occ.featured ? ' is-ny' : ''}`;
    card.href = preName ? `/create/${occ.id}?name=${encodeURIComponent(preName)}` : `/create/${occ.id}`;
    card.setAttribute('aria-label', label);
    card.innerHTML = `
      <span class="occasion-emoji" aria-hidden="true">${occ.emoji}</span>
      <span class="occasion-label">${label}</span>
      <span class="occasion-meta">${exps.length} stor${exps.length === 1 ? 'y' : 'ies'} · ${chLabel}</span>
    `;
    grid.appendChild(card);
  });
}
