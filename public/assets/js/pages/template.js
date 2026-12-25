/**
 * Step 23 — public/assets/js/pages/template.js
 * Template picker page (/create/:occasion) — shows gradient previews, price badges,
 * live demos for every template, and direct "Use this" links to /create/:occasion/:template.
 */

import I18n from '/assets/js/core/i18n.js';
import * as UI from '/assets/js/core/ui.js';
import {
  TEMPLATES,
  getOccasionById,
  getTemplatesForOccasion,
  formatPrice,
} from '/assets/js/lib/registry.js';

document.addEventListener('DOMContentLoaded', init);

async function init() {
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
}

function wireLanguageSwitch() {
  const buttons = document.querySelectorAll('.lang-btn');
  const sync = () => buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === I18n.getLang() ? 'true' : 'false'));
  sync();
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => I18n.setLang(btn.dataset.lang));
  });
  I18n.onChange(() => {
    sync();
    loadAndRender();
  });
}

function getOccasionId() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[0] === 'create' && parts[1] ? decodeURIComponent(parts[1]) : '';
}

function loadAndRender() {
  const occasionId = getOccasionId();
  const occasion = getOccasionById(occasionId);
  const liveGrid = document.getElementById('live-templates');
  const otherSection = document.getElementById('other-templates-section');
  const otherGrid = document.getElementById('other-templates');
  const invalidState = document.getElementById('invalid-state');
  const titleEl = document.getElementById('page-title');
  const stepLabel = document.getElementById('step-label');
  const otherHeading = document.getElementById('other-heading');

  const lang = I18n.getLang();
  if (stepLabel) stepLabel.textContent = lang === 'hi' ? 'चरण 2 / 3' : 'Step 2 of 3';
  if (otherHeading) otherHeading.textContent = lang === 'hi' ? 'अन्य लोकप्रिय टेम्पलेट (हर अवसर के लिए)' : 'More templates you can use for any occasion';

  if (!occasion) {
    if (titleEl) titleEl.textContent = I18n.t('errors.notFound');
    if (invalidState) invalidState.hidden = false;
    if (liveGrid) liveGrid.innerHTML = '';
    if (otherSection) otherSection.hidden = true;
    return;
  }

  const occLabel = occasion.label[lang] || occasion.label.en;
  if (titleEl) titleEl.textContent = `${occasion.emoji} ${occLabel}`;
  document.title = `${occLabel} Templates — WishSite`;

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', `https://wishsite.in/create/${occasionId}`);

  const ldEl = document.getElementById('breadcrumb-jsonld');
  if (ldEl) {
    ldEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://wishsite.in/' },
        { '@type': 'ListItem', position: 2, name: 'Create', item: 'https://wishsite.in/create' },
        { '@type': 'ListItem', position: 3, name: occLabel, item: `https://wishsite.in/create/${occasionId}` },
      ],
    });
  }

  const matched = getTemplatesForOccasion(occasionId, { includeComingSoon: true });
  const matchedIds = new Set(matched.map((t) => t.id));
  const others = TEMPLATES.filter((t) => !matchedIds.has(t.id));

  liveGrid.innerHTML = '';
  matched.forEach((tpl) => liveGrid.appendChild(renderCard(tpl, occasionId, lang)));

  otherGrid.innerHTML = '';
  if (others.length > 0) {
    others.forEach((tpl) => otherGrid.appendChild(renderCard(tpl, occasionId, lang)));
    otherSection.hidden = false;
  } else {
    otherSection.hidden = true;
  }

  highlightSelected();
}

function renderCard(tpl, occasionId, lang) {
  const card = document.createElement('article');
  card.className = 'template-card-create';
  card.dataset.templateId = tpl.id;

  const thumb = document.createElement('div');
  thumb.className = 'chooser-thumb';
  thumb.style.background = tpl.gradient || 'linear-gradient(135deg, #2a1050, #c8135b)';
  thumb.setAttribute('aria-hidden', 'true');
  thumb.textContent = tpl.emoji || '✨';

  const tierPill = document.createElement('span');
  tierPill.className = 'chooser-tier';
  tierPill.textContent = tpl.tier || 'basic';

  const pricePill = document.createElement('span');
  pricePill.className = 'chooser-price';
  pricePill.textContent = formatPrice(tpl.price, lang);

  thumb.appendChild(tierPill);
  thumb.appendChild(pricePill);

  const name = document.createElement('h3');
  name.className = 'template-name';
  name.textContent = tpl.name[lang] || tpl.name.en;

  const desc = document.createElement('p');
  desc.className = 'template-desc';
  desc.textContent = tpl.description[lang] || tpl.description.en;

  const actions = document.createElement('div');
  actions.className = 'template-actions';

  const useBtn = document.createElement('a');
  useBtn.className = 'btn btn-primary template-cta';
  useBtn.href = `/create/${encodeURIComponent(occasionId)}/${encodeURIComponent(tpl.id)}`;
  useBtn.textContent = lang === 'hi' ? 'इसे चुनें →' : 'Use this →';

  const demoBtn = document.createElement('a');
  demoBtn.className = 'btn btn-secondary template-demo';
  demoBtn.href = `/e/demo-${encodeURIComponent(tpl.id)}`;
  demoBtn.target = '_blank';
  demoBtn.rel = 'noopener';
  demoBtn.textContent = lang === 'hi' ? 'डेमो देखें' : 'Try demo';

  actions.appendChild(useBtn);
  actions.appendChild(demoBtn);

  card.appendChild(thumb);
  card.appendChild(name);
  card.appendChild(desc);
  card.appendChild(actions);
  return card;
}

function highlightSelected() {
  let selected = null;
  try { selected = sessionStorage.getItem('wishsite:selected-template'); } catch (_) {}
  if (!selected) return;
  const card = document.querySelector(`.template-card-create[data-template-id="${selected}"]`);
  if (!card) return;
  card.classList.add('is-highlighted');
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => card.classList.remove('is-highlighted'), 4000);
}
