/**
 * WishSite v3 — public/assets/js/pages/home.js
 * Powers the live interactive hero phone, real-time name personalizer, stardust canvas,
 * editorial occasion clothesline, 24-template art gallery with search/filter/3D tilt,
 * lucky Spin & Win promo wheel, and EN/HI bilingual toggle.
 */

import I18n from '/assets/js/core/i18n.js';
import UI from '/assets/js/core/ui.js';
import { initReveals, initCardTilt, initStardustCanvas } from '/assets/js/core/motion.js';
import { OCCASIONS, TEMPLATES, formatPrice } from '/assets/js/lib/registry.js';
import { renderCardMedia } from '/assets/js/lib/card-previews.js';
import { getStorylinePreviewChips } from '/assets/js/lib/storylines.js';

let activeTier = 'all';
let searchQuery = '';
let heroName = 'Ananya';
let activePreview = 'candle';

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
    startBtn.href = `/create?name=${encodeURIComponent(displayName)}`;
    startBtn.textContent = `Build for ${displayName.slice(0, 12)} →`;
  }

  const bgMap = {
    candle: '/assets/images/templates/blow-candle.webp',
    proposal: '/assets/images/templates/runaway-proposal.webp',
    letter: '/assets/images/templates/letter.webp',
    loveflix: '/assets/images/templates/loveflix.webp',
  };
  screen.style.backgroundImage = `url('${bgMap[activePreview] || bgMap.candle}')`;

  if (activePreview === 'candle') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">Make a wish for</span>
      <div class="hv-mini-name">${esc(displayName)}</div>
      <div class="hv-mini-candles" aria-label="Tap candles to blow out">
        <button type="button" class="hv-mini-candle" aria-label="Candle 1"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 2"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 3"></button>
      </div>
      <span class="hv-mini-script" id="hp-status">tap a flame!</span>
      <a href="/e/demo-blow-candle" class="hv-mini-btn">Open full demo ↗</a>
    `;
    const candles = screen.querySelectorAll('.hv-mini-candle');
    candles.forEach((c) => c.addEventListener('click', () => {
      c.classList.add('is-out');
      const left = screen.querySelectorAll('.hv-mini-candle:not(.is-out)').length;
      const st = screen.querySelector('#hp-status');
      if (st) st.textContent = left === 0 ? 'Wish unlocked! 🎉' : `${left} left to blow!`;
    }));
  } else if (activePreview === 'proposal') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">For ${esc(displayName)}</span>
      <div class="hv-mini-name" style="font-size:1.45rem">Will you be mine forever?</div>
      <div style="display:flex;gap:8px;align-items:center;margin:12px 0">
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
      const dy = (Math.random() - 0.5) * 70;
      noBtn.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(0.6, 1 - hops * 0.1)})`;
      const note = screen.querySelector('#hp-no-note');
      if (note) note.textContent = hops > 2 ? 'just tap Yes already! 😂' : 'nice try! 😉';
    });
  } else if (activePreview === 'letter') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">Wax-Sealed Letter</span>
      <div class="hv-mini-name">Dearest ${esc(displayName)},</div>
      <div class="hv-mini-script" style="font-size:1.15rem;color:#fff4dc">“Some people turn ordinary days into keepsakes…”</div>
      <a href="/e/demo-letter" class="hv-mini-btn">Break seal &amp; read ↗</a>
    `;
  } else {
    screen.innerHTML = `
      <span style="color:#e50914;font-weight:900;letter-spacing:0.14em;font-size:0.75rem;margin-bottom:4px">LOVEFLIX ORIGINAL</span>
      <div class="hv-mini-name" style="text-transform:uppercase">${esc(displayName)}: The Series</div>
      <span class="hv-mini-eyebrow" style="color:#4ade80">99% Match • Season 1</span>
      <a href="/e/demo-loveflix" class="hv-mini-btn" style="margin-top:10px">▶ Play episode 1</a>
    `;
  }
}

/* ---------- 2. OCCASIONS CLOTHESLINE ---------- */
function renderOccasions() {
  const grid = document.getElementById('occasionsGrid');
  if (!grid) return;
  const tilts = [-2, 1.5, -1.2, 2, -1.8, 1.4];
  grid.innerHTML = OCCASIONS.slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((occ, idx) => `
      <a class="hv-occ" style="--occ-rot:${tilts[idx % tilts.length]}deg" href="/create/${esc(occ.id)}" aria-label="${esc(pick(occ.label))}">
        <span class="emo" aria-hidden="true">${esc(occ.emoji || '✨')}</span>
        <span class="lbl">${esc(pick(occ.label))}</span>
      </a>
    `).join('');
}

/* ---------- 3. 24-TEMPLATE ART GALLERY ---------- */
function renderTemplates() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;

  const lang = I18n.getLang();
  const q = searchQuery.trim().toLowerCase();

  const filtered = TEMPLATES.filter((t) => {
    if (activeTier !== 'all' && t.tier !== activeTier) return false;
    if (!q) return true;
    const hay = `${t.id} ${t.name.en} ${t.name.hi} ${t.description.en} ${t.badge || ''} ${(t.occasion || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:42px 16px;opacity:0.78">No templates match “${esc(searchQuery)}”. Try “moon”, “netflix”, “cake”, “proposal”, or “sorry”.</p>`;
    return;
  }

  const useLabel = lang === 'hi' ? 'बनाएँ →' : 'Create →';
  const demoLabel = lang === 'hi' ? 'लाइव डेमो' : 'Live Demo';

  grid.innerHTML = filtered
    .map((tpl) => {
      const name = esc(pick(tpl.name));
      const desc = esc(pick(tpl.description));
      const price = esc(formatPrice(tpl.price, lang));
      const occ = esc((tpl.occasion && tpl.occasion[0]) || 'birthday');
      const mediaHtml = renderCardMedia(tpl, name);
      const chips = getStorylinePreviewChips(tpl.id, occ, lang);
      const trailHtml = chips.length > 1
        ? `<div class="hv-story-trail" title="${esc(chips.map((c) => c.fullName).join(' → '))}">📖 ${chips.length}-Ch Story: ${chips.map((c) => c.emoji).join(' → ')}</div>`
        : '';

      return `
        <article class="hv-card ws-tilt">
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
              <a href="/create/${occ}/${esc(tpl.id)}" class="ws-btn ws-btn--gold">${useLabel}</a>
              <a href="/e/demo-${esc(tpl.id)}" class="ws-btn ws-btn--glass">${demoLabel}</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

  initCardTilt('.hv-card.ws-tilt');
}

/* ---------- 4. LUCKY SPIN WHEEL ---------- */
function wireSpinWheel() {
  const fabWrap = document.getElementById('spin-fab-wrap');
  const fab = document.getElementById('spin-fab');
  const dismiss = document.getElementById('spin-dismiss');
  const modal = document.getElementById('spin-modal');
  const close = document.getElementById('spin-close');
  const wheel = document.getElementById('spin-wheel');
  const go = document.getElementById('spin-go');
  const res = document.getElementById('spin-result');
  const wonTxt = document.getElementById('spin-won-txt');
  const codeBox = document.getElementById('spin-code');
  const copyBtn = document.getElementById('spin-copy');
  if (!fab || !modal) return;

  const prizes = [
    { code: 'RUPRAJ', label: '🎉 Jackpot! You won 25% OFF!', deg: 1485 },
    { code: 'WISH20', label: '✨ Congrats! You won 20% OFF!', deg: 1575 },
    { code: 'LOVE15', label: '💝 Yay! You won 15% OFF!', deg: 1665 },
  ];
  let spun = false;

  fab.addEventListener('click', () => { modal.hidden = false; });
  if (dismiss && fabWrap) {
    dismiss.addEventListener('click', () => { fabWrap.hidden = true; });
  }
  close.addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  go.addEventListener('click', () => {
    if (spun) return;
    spun = true;
    go.disabled = true;
    go.textContent = 'Spinning…';
    const picked = prizes[Math.floor(Math.random() * prizes.length)];
    wheel.style.transform = `rotate(${picked.deg}deg)`;
    setTimeout(() => {
      go.hidden = true;
      wonTxt.textContent = picked.label;
      codeBox.textContent = picked.code;
      res.hidden = false;
      copyBtn.onclick = async () => {
        try { await navigator.clipboard.writeText(picked.code); } catch (_) {}
        UI.toast(`Code ${picked.code} copied! Apply it at checkout.`, 'success');
        window.location.href = '/create';
      };
    }, 3500);
  });
}

/* ---------- 5. BOOT ---------- */
function wireControls() {
  const nameInp = document.getElementById('hero-name-inp');
  if (nameInp) {
    nameInp.addEventListener('input', () => {
      heroName = nameInp.value;
      renderHeroPhone();
    });
  }

  document.querySelectorAll('.hv-ptab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activePreview = tab.dataset.preview || 'candle';
      document.querySelectorAll('.hv-ptab').forEach((t) => t.classList.toggle('is-active', t === tab));
      renderHeroPhone();
    });
  });

  document.querySelectorAll('.hv-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || 'all';
      document.querySelectorAll('.hv-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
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

  const langBtns = document.querySelectorAll('.ws-lang-pill button');
  const syncLang = () => {
    const cur = I18n.getLang();
    langBtns.forEach((b) => {
      const active = b.dataset.lang === cur;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  langBtns.forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lang && b.dataset.lang !== I18n.getLang()) I18n.setLang(b.dataset.lang);
  }));
  I18n.onChange(() => {
    syncLang();
    renderOccasions();
    renderTemplates();
  });
  syncLang();
}

async function init() {
  await I18n.init();
  initStardustCanvas('hero-stardust');
  renderHeroPhone();
  renderOccasions();
  renderTemplates();
  wireControls();
  wireSpinWheel();
  initReveals();
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
}

init();
