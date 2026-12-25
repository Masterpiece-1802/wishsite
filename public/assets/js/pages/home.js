/**
 * WishSite v5 — public/assets/js/pages/home.js
 * Powers the live interactive hero phone (NY 2027, Birthday, Proposal, LoveFlix),
 * live New Year 2027 countdown spotlight, 20-occasion grid, purpose-built 4-to-10-chapter
 * Experiences gallery, casino-grade SVG Spin & Win wheel, and EN/HI bilingual toggle.
 */

import I18n from '/assets/js/core/i18n.js?v=5.0';
import { initReveals, initCardTilt, initStardustCanvas } from '/assets/js/core/motion.js?v=5.0';
import { initSpinWheel } from '/assets/js/core/spin-wheel.js?v=5.0';
import { OCCASIONS, getTemplateById, formatPrice } from '/assets/js/lib/registry.js?v=5.0';
import { EXPERIENCES, getFeaturedNewYearExperiences } from '/assets/js/lib/experiences.js?v=5.0';

let activeTier = 'all';
let searchQuery = '';
let heroName = 'Ananya';
let activePreview = 'ny2027';

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const pick = (v) => (!v ? '' : typeof v === 'string' ? v : v[I18n.getLang()] || v.en || '');

/* ---------- 1. LIVE INTERACTIVE HERO iPHONE ---------- */
function renderHeroPhone() {
  const screen = document.getElementById('hero-phone-screen');
  const tagName = document.getElementById('hero-tag-name');
  const startBtn = document.getElementById('hero-start-btn');
  if (!screen) return;

  const displayName = heroName.trim() || 'Ananya';
  if (tagName) tagName.textContent = displayName;
  if (startBtn) {
    startBtn.href = `/create/new-year?name=${encodeURIComponent(displayName)}`;
    startBtn.textContent = `Build for ${displayName.slice(0, 12)} →`;
  }

  const bgMap = {
    ny2027: '/assets/images/templates/countdown-reveal.webp',
    candle: '/assets/images/templates/blow-candle.webp',
    proposal: '/assets/images/templates/runaway-proposal.webp',
    loveflix: '/assets/images/templates/loveflix.webp',
  };
  screen.style.backgroundImage = `url('${bgMap[activePreview] || bgMap.ny2027}')`;

  if (activePreview === 'ny2027') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">🎆 10-Chapter NY 2027 Story</span>
      <div class="hv-mini-name">Happy New Year 2027, ${esc(displayName)}!</div>
      <span class="hv-mini-script" style="color:#ffe39f">Fireworks • 2026 Wrapped • Lanterns</span>
      <a href="/e/demo-countdown-reveal" class="hv-mini-btn">Preview 2027 Story ↗</a>
    `;
  } else if (activePreview === 'candle') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">9-Chapter Birthday Story</span>
      <div class="hv-mini-name">${esc(displayName)}</div>
      <div class="hv-mini-candles" aria-label="Tap candles to blow out">
        <button type="button" class="hv-mini-candle" aria-label="Candle 1"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 2"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 3"></button>
      </div>
      <span class="hv-mini-script" id="hp-status">tap a flame!</span>
      <a href="/e/demo-blow-candle" class="hv-mini-btn">Open full demo ↗</a>
    `;
    screen.querySelectorAll('.hv-mini-candle').forEach((c) => c.addEventListener('click', () => {
      c.classList.add('is-out');
      const left = screen.querySelectorAll('.hv-mini-candle:not(.is-out)').length;
      const st = screen.querySelector('#hp-status');
      if (st) st.textContent = left === 0 ? 'Wish unlocked! 🎉' : `${left} left to blow!`;
    }));
  } else if (activePreview === 'proposal') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">6-Chapter Proposal Story</span>
      <div class="hv-mini-name" style="font-size:1.4rem">Will you be mine forever?</div>
      <div style="display:flex;gap:8px;align-items:center;margin:10px 0">
        <a href="/e/demo-runaway-proposal" class="hv-mini-btn">Yes! ❤️</a>
        <button type="button" class="hv-mini-no" id="hp-no">No</button>
      </div>
      <span class="hv-mini-script" id="hp-no-note">try tapping “No” 😉</span>
    `;
    const noBtn = screen.querySelector('#hp-no');
    let hops = 0;
    noBtn.addEventListener('click', () => {
      hops += 1;
      const dx = (Math.random() - 0.5) * 90;
      const dy = (Math.random() - 0.5) * 60;
      noBtn.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(0.6, 1 - hops * 0.1)})`;
      const note = screen.querySelector('#hp-no-note');
      if (note) note.textContent = hops > 2 ? 'just tap Yes already! 😂' : 'nice try! 😉';
    });
  } else {
    screen.innerHTML = `
      <span style="color:#e50914;font-weight:900;letter-spacing:0.14em;font-size:0.75rem;margin-bottom:4px">LOVEFLIX • 7 CHAPTERS</span>
      <div class="hv-mini-name" style="text-transform:uppercase">${esc(displayName)}: The Series</div>
      <span class="hv-mini-eyebrow" style="color:#4ade80">99% Match • Season 1</span>
      <a href="/e/demo-loveflix" class="hv-mini-btn" style="margin-top:10px">▶ Play Premiere</a>
    `;
  }
}

/* ---------- 2. LIVE NEW YEAR 2027 COUNTDOWN ---------- */
function startNewYearCountdown() {
  const dEl = document.getElementById('ny-d');
  const hEl = document.getElementById('ny-h');
  const mEl = document.getElementById('ny-m');
  const sEl = document.getElementById('ny-s');
  if (!dEl) return;

  const target = new Date('2027-01-01T00:00:00+05:30').getTime();
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    dEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    hEl.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    mEl.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    sEl.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- 3. EXPERIENCE CARD HTML (Purpose-built, 4–10 chapters) ---------- */
function expCardHtml(exp, lang) {
  const title = esc(pick(exp.title));
  const tagline = esc(pick(exp.tagline));
  const bestFor = esc(pick(exp.bestFor));
  const price = esc(formatPrice(exp.price, lang));
  const occ = esc(exp.occasions[0] || 'birthday');
  const buildHref = `/create/${occ}/${encodeURIComponent(exp.primaryTemplate)}?exp=${encodeURIComponent(exp.id)}`;
  const emojis = exp.chapters.slice(0, 6).map((id) => (getTemplateById(id) || {}).emoji || '✨').join(' → ');
  const more = exp.chapters.length > 6 ? ` +${exp.chapters.length - 6}` : '';

  return `
    <article class="hv-card ws-tilt">
      <div class="hv-card__media">
        <img src="${esc(exp.cover)}" alt="${title}" loading="lazy" decoding="async" />
        <div class="hv-card__badges">
          <span class="hv-badge-hot">${esc(exp.badge || 'CURATED')}</span>
          <span class="hv-badge-tier">${exp.chapterCount} Chapters</span>
        </div>
      </div>
      <div class="hv-card__body">
        <div class="hv-card__head">
          <h3 class="hv-card__title">${title}</h3>
          <span class="hv-card__price">${price}</span>
        </div>
        <p class="hv-exp-best">${bestFor}</p>
        <p class="hv-card__desc">${tagline}</p>
        <div class="hv-story-trail">📖 ${emojis}${more}</div>
        <div class="hv-card__btns">
          <a href="${buildHref}" class="ws-btn ws-btn--gold">${lang === 'hi' ? 'कहानी बनाएँ →' : 'Build Story →'}</a>
          <a href="/e/demo-${encodeURIComponent(exp.primaryTemplate)}" class="ws-btn ws-btn--glass">${lang === 'hi' ? 'डेमो' : 'Demo'}</a>
        </div>
      </div>
    </article>
  `;
}

function renderNewYearSpotlight() {
  const grid = document.getElementById('nyGrid');
  if (!grid) return;
  const lang = I18n.getLang();
  grid.innerHTML = getFeaturedNewYearExperiences().map((e) => expCardHtml(e, lang)).join('');
}

/* ---------- 4. ALL 20 OCCASIONS GRID ---------- */
function renderOccasions() {
  const grid = document.getElementById('occasionsGrid');
  if (!grid) return;
  grid.innerHTML = OCCASIONS.slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((occ) => `
      <a class="hv-occ${occ.featured ? ' is-ny' : ''}" style="--occ-rot:0deg" href="/create/${esc(occ.id)}" aria-label="${esc(pick(occ.label))}">
        <span class="emo" aria-hidden="true">${esc(occ.emoji || '✨')}</span>
        <span class="lbl">${esc(pick(occ.label))}</span>
      </a>
    `).join('');
}

/* ---------- 5. EXPERIENCES GALLERY ---------- */
function renderExperiences() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;
  const lang = I18n.getLang();
  const q = searchQuery.trim().toLowerCase();

  const filtered = EXPERIENCES.filter((e) => {
    if (activeTier === 'new-year' && !e.occasions.includes('new-year')) return false;
    else if (activeTier !== 'all' && activeTier !== 'new-year' && e.tier !== activeTier) return false;
    if (!q) return true;
    const hay = `${e.id} ${e.title.en} ${e.title.hi} ${e.tagline.en} ${e.bestFor.en} ${e.occasions.join(' ')} ${e.chapters.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:42px 16px;opacity:0.78">No experiences match “${esc(searchQuery)}”. Try “new year”, “birthday”, “sorry”, “proposal”, or “parents”.</p>`;
    return;
  }

  grid.innerHTML = filtered.map((e) => expCardHtml(e, lang)).join('');
  initCardTilt('.hv-card.ws-tilt');
}

/* ---------- 6. BOOT ---------- */
function wireControls() {
  const nameInp = document.getElementById('hero-name-inp');
  if (nameInp) {
    nameInp.addEventListener('input', () => { heroName = nameInp.value; renderHeroPhone(); });
  }
  document.querySelectorAll('.hv-ptab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activePreview = tab.dataset.preview || 'ny2027';
      document.querySelectorAll('.hv-ptab').forEach((t) => t.classList.toggle('is-active', t === tab));
      renderHeroPhone();
    });
  });
  document.querySelectorAll('.hv-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || 'all';
      document.querySelectorAll('.hv-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderExperiences();
    });
  });
  const searchInp = document.getElementById('tplSearch');
  if (searchInp) {
    searchInp.addEventListener('input', () => { searchQuery = searchInp.value; renderExperiences(); });
  }
  I18n.onChange(() => {
    renderNewYearSpotlight();
    renderOccasions();
    renderExperiences();
  });
}

async function init() {
  await I18n.init();
  initStardustCanvas('hero-stardust');
  startNewYearCountdown();
  renderHeroPhone();
  renderNewYearSpotlight();
  renderOccasions();
  renderExperiences();
  wireControls();
  initSpinWheel();
  initReveals();
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
}

init();
