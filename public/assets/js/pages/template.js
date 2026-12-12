// ============================================================
// ✅ STEP 15 — template.js
// Template picker page (/create/[occasion])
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
    await loadAndRender();
  } catch (err) {
    console.error('[template] init failed', err);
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
      await loadAndRender();
    });
  });

  I18n.onChange(() => {
    const active = I18n.getLang();
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === active ? 'true' : 'false'));
    loadAndRender();
  });
}

/* ── Footer year ────────────────────────────────────────── */
function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ── Extract occasion ID from pathname ──────────────────── */
function getOccasionId() {
  // /create/birthday  → ["", "create", "birthday"]
  const parts = window.location.pathname.split('/').filter(Boolean);
  // parts[0] === 'create', parts[1] === occasion id
  if (parts[0] === 'create' && parts[1]) {
    return parts[1];
  }
  return null;
}

/* ── Load registry and render ───────────────────────────── */
async function loadAndRender() {
  const occasionId = getOccasionId();
  const liveGrid = document.getElementById('live-templates');
  const comingGrid = document.getElementById('coming-soon-templates');
  const comingSection = document.getElementById('coming-soon-section');
  const emptyState = document.getElementById('empty-state');
  const invalidState = document.getElementById('invalid-state');
  const titleEl = document.getElementById('page-title');

  const registry = await import('/assets/js/lib/registry.js');
  const { getOccasionById, getTemplatesForOccasion } = registry;

  // Validate occasion
  const occasion = getOccasionById(occasionId);
  if (!occasion) {
    if (titleEl) titleEl.textContent = I18n.t('errors.notFound');
    if (invalidState) invalidState.hidden = false;
    if (liveGrid) liveGrid.innerHTML = '';
    if (comingSection) comingSection.hidden = true;
    if (emptyState) emptyState.hidden = true;
    return;
  }

  // Set page title dynamically
  const lang = I18n.getLang();
  const occLabel = occasion.label[lang] || occasion.label.en;
  const pageTitle = `${occLabel} templates — WishSite`;
  if (titleEl) titleEl.textContent = `${occLabel} templates`;

  // Update <title> and meta
  document.title = pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', `Choose a template for ${occLabel}. Each one is a mini experience.`);

  // Update canonical
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', `https://wishsite.pages.dev/create/${occasionId}`);

  // Update Breadcrumb JSON-LD
  const breadcrumbScript = document.getElementById('breadcrumb-jsonld');
  if (breadcrumbScript) {
    const ld = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://wishsite.pages.dev/" },
        { "@type": "ListItem", "position": 2, "name": "Create", "item": "https://wishsite.pages.dev/create" },
        { "@type": "ListItem", "position": 3, "name": occLabel, "item": `https://wishsite.pages.dev/create/${occasionId}` }
      ]
    };
    breadcrumbScript.textContent = JSON.stringify(ld, null, 2);
  }

  // Get templates (live + coming soon)
  const allTemplates = getTemplatesForOccasion(occasionId, { includeComingSoon: true });
  const liveTemplates = allTemplates.filter((t) => t.status === 'live');
  const comingTemplates = allTemplates.filter((t) => t.status === 'coming-soon');

  // Clear
  liveGrid.innerHTML = '';
  comingGrid.innerHTML = '';

  // Render live templates
  if (liveTemplates.length === 0) {
    liveGrid.hidden = true;
    if (emptyState) emptyState.hidden = false;
  } else {
    liveGrid.hidden = false;
    if (emptyState) emptyState.hidden = true;
    liveTemplates.forEach((tpl) => {
      liveGrid.appendChild(renderTemplateCard(tpl, occasionId, lang, false));
    });
  }

  // Render coming-soon templates
  if (comingTemplates.length === 0) {
    comingSection.hidden = true;
  } else {
    comingSection.hidden = false;
    comingTemplates.forEach((tpl) => {
      comingGrid.appendChild(renderTemplateCard(tpl, occasionId, lang, true));
    });
  }

  // Highlight selected template from sessionStorage
  highlightSelectedTemplate();
}

/* ── Render a single template card ──────────────────────── */
function renderTemplateCard(tpl, occasionId, lang, isComingSoon) {
  const name = tpl.name[lang] || tpl.name.en;
  const desc = tpl.description[lang] || tpl.description.en;
  const card = document.createElement('article');
  card.className = `template-card-create${isComingSoon ? ' is-coming-soon' : ''}`;
  card.dataset.templateId = tpl.id;

  const badge = isComingSoon
    ? `<span class="badge badge-coming-soon" data-i18n="common.comingSoon">${I18n.t('common.comingSoon')}</span>`
    : '';

  const selectLabel = isComingSoon
    ? I18n.t('common.comingSoon')
    : I18n.t('create.chooseTemplate.selectTemplate');

  const selectBtn = isComingSoon
    ? `<button class="btn btn-primary template-cta" disabled aria-disabled="true">${selectLabel}</button>`
    : `<a class="btn btn-primary template-cta" href="/create/${occasionId}/${tpl.id}">${selectLabel}</a>`;

  const demoBtn = tpl.status === 'live'
    ? `<a class="btn btn-secondary template-demo" href="/e/demo-${tpl.id}" target="_blank" rel="noopener" data-demo-placeholder="true">${I18n.t('create.chooseTemplate.tryDemo')}</a>`
    : '';

  card.innerHTML = `
    ${badge}
    <h3 class="template-name">${name}</h3>
    <p class="template-desc">${desc}</p>
    <div class="template-actions">
      ${selectBtn}
      ${demoBtn}
    </div>
  `;

  // Demo button placeholder behaviour (until /e/demo-* exists)
  const demo = card.querySelector('.template-demo');
  if (demo) {
    demo.addEventListener('click', (e) => {
      // If the demo route doesn't exist yet, this will 404.
      // Leave as a real link so it works once Step 18 ships.
      // For now, we can optionally prevent and toast:
      // e.preventDefault(); UI.toast('Demo coming soon'); 
      // But spec says use a data-attribute or alert to make it obvious.
      // We'll keep the link and add a data attribute. No JS blocking.
    });
  }

  return card;
}

/* ── Highlight selected template from sessionStorage ────── */
function highlightSelectedTemplate() {
  let selected = null;
  try {
    selected = sessionStorage.getItem('wishsite:selected-template');
  } catch (_) { /* ignore */ }
  if (!selected) return;

  const card = document.querySelector(`.template-card-create[data-template-id="${selected}"]`);
  if (!card) return;

  card.classList.add('is-highlighted');
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Remove highlight after a while
  setTimeout(() => {
    card.classList.remove('is-highlighted');
  }, 4000);
}

/* ── Debug globals ──────────────────────────────────────── */
window.WishSite = window.WishSite || {};
window.WishSite.templatePage = { loadAndRender, getOccasionId, I18n };