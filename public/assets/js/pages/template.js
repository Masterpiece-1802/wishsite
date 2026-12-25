/**
 * WishSite v3 — public/assets/js/pages/template.js
 * Renders the luxury velvet art gallery for /create/:occasion with cover art,
 * mini-UI previews, tier badges, live demo buttons, and direct builder links.
 */

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';
import { initCardTilt } from '/assets/js/core/motion.js';
import {
  TEMPLATES,
  getOccasionById,
  getTemplatesForOccasion,
  formatPrice,
} from '/assets/js/lib/registry.js';
import { renderCardMedia } from '/assets/js/lib/card-previews.js';
import { getStorylinePreviewChips } from '/assets/js/lib/storylines.js';

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await I18n.init();
    wireLanguageSwitch();
    const yr = document.getElementById('footer-year');
    if (yr) yr.textContent = String(new Date().getFullYear());
    loadAndRender();
  } catch (err) {
    console.error('[template] init failed', err);
    UI.toast(I18n.t('errors.generic'), 'error');
  }
});

function wireLanguageSwitch() {
  const buttons = document.querySelectorAll('.lang-btn');
  const sync = () => buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === I18n.getLang() ? 'true' : 'false'));
  sync();
  buttons.forEach((btn) => btn.addEventListener('click', () => I18n.setLang(btn.dataset.lang)));
  I18n.onChange(() => { sync(); loadAndRender(); });
}

function getOccasionId() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[0] === 'create' && parts[1] ? decodeURIComponent(parts[1]) : '';
}

function cardHtml(tpl, occasionId, lang) {
  const name = esc(tpl.name[lang] || tpl.name.en);
  const desc = esc(tpl.description[lang] || tpl.description.en);
  const price = esc(formatPrice(tpl.price, lang));
  const mediaHtml = renderCardMedia(tpl, name);

  const preName = new URLSearchParams(window.location.search).get('name');
  const buildHref = `/create/${encodeURIComponent(occasionId)}/${encodeURIComponent(tpl.id)}${preName ? `?name=${encodeURIComponent(preName)}` : ''}`;
  const chips = getStorylinePreviewChips(tpl.id, occasionId, lang);
  const trailHtml = chips.length > 1
    ? `<div class="hv-story-trail" title="${esc(chips.map((c) => c.fullName).join(' → '))}">📖 ${chips.length}-Ch Story: ${chips.map((c) => c.emoji).join(' → ')}</div>`
    : '';
  return `
    <article class="hv-card ws-tilt" data-template-id="${esc(tpl.id)}">
      <div class="hv-card__media" style="background:${tpl.gradient}">
        ${mediaHtml}
        <div class="hv-card__badges">
          <span class="hv-badge-hot">${esc(tpl.badge || 'LIVE')}</span>
          <span class="hv-badge-tier">${chips.length} Chapters</span>
        </div>
      </div>
      <div class="hv-card__body">
        <div class="hv-card__head">
          <h3 class="hv-card__title">${name}</h3>
          <span class="hv-card__price">${price}</span>
        </div>
        <p class="hv-card__desc">${desc}</p>
        ${trailHtml}
        <div class="hv-card__btns">
          <a href="${buildHref}" class="ws-btn ws-btn--gold">${lang === 'hi' ? 'इसे चुनें →' : 'Use this →'}</a>
          <a href="/e/demo-${encodeURIComponent(tpl.id)}" target="_blank" rel="noopener" class="ws-btn ws-btn--glass">${lang === 'hi' ? 'डेमो' : 'Demo'}</a>
        </div>
      </div>
    </article>
  `;
}

function loadAndRender() {
  const occasionId = getOccasionId();
  const occasion = getOccasionById(occasionId);
  const liveGrid = document.getElementById('live-templates');
  const otherSection = document.getElementById('other-templates-section');
  const otherGrid = document.getElementById('other-templates');
  const invalidState = document.getElementById('invalid-state');
  const titleEl = document.getElementById('page-title');
  const lang = I18n.getLang();

  if (!occasion) {
    titleEl.textContent = I18n.t('errors.notFound');
    invalidState.hidden = false;
    liveGrid.innerHTML = '';
    otherSection.hidden = true;
    return;
  }

  const occLabel = occasion.label[lang] || occasion.label.en;
  titleEl.textContent = `${occasion.emoji} ${occLabel}`;
  document.title = `${occLabel} Templates — WishSite`;

  const matched = getTemplatesForOccasion(occasionId, { includeComingSoon: true });
  const matchedIds = new Set(matched.map((t) => t.id));
  const others = TEMPLATES.filter((t) => !matchedIds.has(t.id));

  liveGrid.innerHTML = matched.map((tpl) => cardHtml(tpl, occasionId, lang)).join('');
  if (others.length) {
    otherGrid.innerHTML = others.map((tpl) => cardHtml(tpl, occasionId, lang)).join('');
    otherSection.hidden = false;
  } else {
    otherSection.hidden = true;
  }
  initCardTilt('.hv-card.ws-tilt');
}
