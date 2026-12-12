/**
 * ✅ STEP 13b — public/assets/js/pages/home.js
 * ---------------------------------------------------------------
 * Homepage logic. Responsibilities:
 *   1. Initialise i18n (auto-detect language, apply translations).
 *   2. Hydrate #occasionsGrid from registry.OCCASIONS.
 *   3. Hydrate #templatesGrid from registry.TEMPLATES
 *      (live ones first, then up to 6 cards total).
 *   4. Wire the EN / हिं toggle in the header.
 *   5. Re-render grids whenever the language changes.
 *   6. Set the current year in the footer.
 *
 * Requires:
 *   public/assets/js/lib/registry.js  (moved from lib/ in the batch notes)
 *   public/assets/js/core/i18n.js
 *   public/assets/js/core/ui.js
 * ---------------------------------------------------------------
 */

import I18n from '/assets/js/core/i18n.js';
import UI from '/assets/js/core/ui.js';

/* ------------------------------------------------------------------ */
/* Emoji fallbacks for template thumbnails                             */
/* ------------------------------------------------------------------ */

const TEMPLATE_EMOJI = {
  'blow-candle': '🎂',
  'pop-balloons': '🎈',
  'roast': '😅',
  'mystery-box': '🎁',
  'cinematic-trailer': '🎬',
  'letter': '💌',
  'countdown-reveal': '⏳',
  'guestbook': '📖',
  'puzzle-path': '🧩',
  'memory-lane': '📸',
  'fortune-card': '🔮',
  'balloon-release': '🕊️',
};

/* ------------------------------------------------------------------ */
/* Module-level state                                                  */
/* ------------------------------------------------------------------ */

let registry = {
  OCCASIONS: [],
  TEMPLATES: [],
  formatPrice: null,
};

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

/**
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Pick the right string out of a bilingual { en, hi } object.
 * @param {string|object|null|undefined} value
 * @returns {string}
 */
function pickLocalized(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value !== 'object') return String(value);

  const lang = I18n.getLang();
  if (typeof value[lang] === 'string') return value[lang];
  if (typeof value.en === 'string') return value.en;

  const first = Object.values(value).find((v) => typeof v === 'string');
  return first || '';
}

/**
 * Safely format a price. Falls back to a plain rupee string if the
 * registry helper is missing or throws.
 * @param {number} paise
 * @returns {string}
 */
function formatPrice(paise) {
  if (typeof registry.formatPrice === 'function') {
    try {
      const result = registry.formatPrice(paise, I18n.getLang());
      if (typeof result === 'string' && result.trim()) return result;
    } catch (err) {
      /* fall through */
    }
  }
  const rupees = Math.round((Number(paise) || 0) / 100);
  return `₹${rupees}`;
}

/* ------------------------------------------------------------------ */
/* Renderers                                                           */
/* ------------------------------------------------------------------ */

function renderOccasions() {
  const grid = document.getElementById('occasionsGrid');
  if (!grid) return;

  const list = Array.isArray(registry.OCCASIONS) ? registry.OCCASIONS.slice() : [];
  if (list.length === 0) {
    grid.innerHTML = '';
    return;
  }

  list.sort((a, b) => (a.order || 0) - (b.order || 0));

  grid.innerHTML = list
    .map((occ) => {
      const id = escapeHtml(occ.id || '');
      const emoji = escapeHtml(occ.emoji || '✨');
      const label = escapeHtml(pickLocalized(occ.label));
      return `
        <a class="occasion-card" href="/create/${id}" aria-label="${label}">
          <span class="emoji" aria-hidden="true">${emoji}</span>
          <span class="label">${label}</span>
        </a>
      `;
    })
    .join('');
}

function renderTemplates() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;

  const list = Array.isArray(registry.TEMPLATES) ? registry.TEMPLATES.slice() : [];
  if (list.length === 0) {
    grid.innerHTML = '';
    return;
  }

  // Live first, then the rest in registry order.
  list.sort((a, b) => {
    const aLive = a.status === 'live' ? 1 : 0;
    const bLive = b.status === 'live' ? 1 : 0;
    return bLive - aLive;
  });

  const visible = list.slice(0, 6);

  grid.innerHTML = visible
    .map((tpl) => {
      const id = tpl.id || '';
      const name = escapeHtml(pickLocalized(tpl.name));
      const desc = escapeHtml(pickLocalized(tpl.description));
      const price = escapeHtml(formatPrice(tpl.price));
      const theme = tpl.theme === 'dark' ? 'dark' : 'light';
      const emoji = escapeHtml(TEMPLATE_EMOJI[id] || '✨');
      const isLive = tpl.status === 'live';

      const ctaHtml = isLive
        ? `<a href="/create?template=${escapeHtml(id)}" class="btn btn-primary btn-sm template-cta">Start with this</a>`
        : `<span class="btn btn-secondary btn-sm template-cta" aria-disabled="true">Coming soon</span>`;

      const badgeHtml = isLive
        ? '<span class="template-badge">Live</span>'
        : '';

      return `
        <article class="template-card" data-status="${isLive ? 'live' : 'coming'}">
          <div class="template-thumb" data-theme="${theme}" aria-hidden="true">
            <span>${emoji}</span>
            ${badgeHtml}
          </div>
          <div class="template-body">
            <div class="template-head">
              <h3 class="template-name">${name}</h3>
              <span class="template-price">${price}</span>
            </div>
            <p class="template-desc">${desc}</p>
            ${ctaHtml}
          </div>
        </article>
      `;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* Language switch                                                     */
/* ------------------------------------------------------------------ */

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

      // setLang() will fire I18n.onChange → we re-render there.
      I18n.setLang(lang).catch((err) => {
        console.error('[home] Could not switch language.', err);
        UI.toast('Could not change language. Please try again.', 'error');
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

/* ------------------------------------------------------------------ */
/* Bootstrap                                                           */
/* ------------------------------------------------------------------ */

async function loadRegistry() {
  try {
    const mod = await import('/assets/js/lib/registry.js');
    registry = {
      OCCASIONS: Array.isArray(mod.OCCASIONS) ? mod.OCCASIONS : [],
      TEMPLATES: Array.isArray(mod.TEMPLATES) ? mod.TEMPLATES : [],
      formatPrice: typeof mod.formatPrice === 'function' ? mod.formatPrice : null,
    };
  } catch (err) {
    console.error(
      '[home] Could not load /assets/js/lib/registry.js. ' +
        'Did you move lib/registry.js → public/assets/js/lib/registry.js?',
      err
    );
    UI.toast('Some content could not load. Please refresh.', 'error');
  }
}

async function init() {
  await I18n.init();

  // Re-render grids whenever the language changes.
  I18n.onChange(() => {
    renderOccasions();
    renderTemplates();
    updateLangButtons();
  });

  await loadRegistry();

  renderOccasions();
  renderTemplates();
  wireLangSwitch();
  updateLangButtons();
  setYear();
}

init();