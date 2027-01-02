/**
 * WishSite v5 — public/assets/js/pages/occasion.js
 * Renders all 20 searchable occasions with live chapter counts & prices.
 */

import I18n from '/assets/js/core/i18n.js?v=18.0';
import * as UI from '/assets/js/core/ui.js?v=18.0';
import { OCCASIONS } from '/assets/js/lib/registry.js?v=20.0';
import { getExperiencesForOccasion } from '/assets/js/lib/experiences.js?v=18.0';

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

function applyPageLang() {
  const hi = I18n.getLang() === 'hi';
  document.documentElement.lang = hi ? 'hi' : 'en';
  const h1 = document.querySelector('.cr-head h1');
  const p = document.querySelector('.cr-head p');
  const step = document.querySelector('.cr-steps');
  const srch = document.getElementById('occ-search');
  if (h1) h1.innerHTML = hi ? 'हम किस चीज़ का <em>जश्न मनाएँ?</em>' : 'What are we <em>celebrating?</em>';
  if (p) p.textContent = hi ? 'हर अवसर के लिए 4 से 10 अध्यायों की ख़ास कहानियाँ और अपना संगीत।' : 'Every occasion unlocks custom 4-to-10-chapter stories with its own personalized music soundtrack.';
  if (step) step.textContent = hi ? '● चरण 1 / 3 · 20 अवसर' : '● Step 1 of 3 · 20 Occasions';
  if (srch) srch.placeholder = hi ? '20 अवसर खोजें…' : 'Search 20 occasions…';
  const nyStrong = document.querySelector('.cr-ny-banner strong');
  const nySpan = document.querySelector('.cr-ny-banner div span');
  const nyBtn = document.querySelector('.cr-ny-banner .ws-btn');
  if (nyStrong) nyStrong.textContent = hi ? '🪁 मकर संक्रांति और 💘 वैलेंटाइन वीक 2027' : "🪁 Makar Sankranti & 💘 Valentine's Week 2027";
  if (nySpan) {
    nySpan.innerHTML = hi
      ? 'पतंग उत्सव (4 अध्याय), वैलेंटाइन 7-दिन बॉक्स (6 अध्याय) और माँ-पापा अख़बार (5 अध्याय) — <b>LOVE27</b> कोड से 10% छूट!'
      : "Patang Sky (4 Ch), Valentine's 7-Day Box (6 Ch) &amp; Parents Tribute Newspaper (5 Ch) — use code <b>LOVE27</b> for 10% OFF!";
  }
  if (nyBtn) nyBtn.textContent = hi ? 'सीज़न देखें →' : 'Explore Seasonal →';
}

function renderOccasions() {
  applyPageLang();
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
    const empty = document.createElement('p');
    empty.style.cssText = 'grid-column:1/-1;text-align:center;opacity:0.75;padding:30px';
    empty.textContent = I18n.getLang() === 'hi'
      ? `“${searchTerm}” से मेल खाने वाला कोई अवसर नहीं मिला।`
      : `No occasions match “${searchTerm}”.`;
    grid.appendChild(empty);
    return;
  }

  items.forEach((occ) => {
    const label = occ.label[lang] || occ.label.en;
    const exps = getExperiencesForOccasion(occ.id);
    const minCh = Math.min(...exps.map((e) => e.chapterCount));
    const maxCh = Math.max(...exps.map((e) => e.chapterCount));
    const chLabel = lang === 'hi'
      ? (minCh === maxCh ? `${minCh} अध्याय` : `${minCh}–${maxCh} अध्याय`)
      : (minCh === maxCh ? `${minCh} Chapters` : `${minCh}–${maxCh} Chapters`);
    const storyWord = lang === 'hi'
      ? (exps.length === 1 ? 'कहानी' : 'कहानियाँ')
      : (exps.length === 1 ? 'story' : 'stories');

    const card = document.createElement('a');
    card.className = `occasion-card-create${occ.featured ? ' is-ny' : ''}`;
    card.href = preName ? `/create/${occ.id}?name=${encodeURIComponent(preName)}` : `/create/${occ.id}`;
    card.setAttribute('aria-label', label);
    card.innerHTML = `
      <span class="occasion-emoji" aria-hidden="true">${occ.emoji}</span>
      <span class="occasion-label">${label}</span>
      <span class="occasion-meta">${exps.length} ${storyWord} · ${chLabel}</span>
    `;
    grid.appendChild(card);
  });
}
