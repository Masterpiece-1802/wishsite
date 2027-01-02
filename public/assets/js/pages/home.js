/**
 * WishSite v14 — public/assets/js/pages/home.js
 * Live interactive hero phone (Sankranti, Valentine's Week, Birthday, LoveFlix),
 * auto-rolling 2027 seasonal spotlight countdown, 20 occasions, 480w responsive cards,
 * Favorites shortlist (♡ + share link), Partner Program spotlight & 8-language sync.
 */

import I18n from '/assets/js/core/i18n.js?v=18.0';
import { initReveals, initCardTilt, initStardustCanvas } from '/assets/js/core/motion.js?v=20.7.2';
import { initSpinWheel } from '/assets/js/core/spin-wheel.js?v=18.0';
import { OCCASIONS, getTemplateById, formatPrice } from '/assets/js/lib/registry.js?v=20.0';
import { EXPERIENCES, getSeasonalSpotlightExperiences, getNextSeasonalEvent } from '/assets/js/lib/experiences.js?v=20.6';
import { getThumbUrl, getCoverSrcSet } from '/assets/js/lib/art-thumb.js?v=18.0';
import { getFavorites, isFavorite, toggleFavorite, buildShortlistUrl } from '/assets/js/core/favorites.js?v=18.0';
import { trackEvent } from '/assets/js/core/analytics.js?v=20.0';
import { getActiveRegionalCode, applyRegionalOverlay } from '/assets/js/core/regional-langs.js?v=20.5';

let activeTier = 'all';
let searchQuery = '';
let heroName = 'Ananya';
let activePreview = 'sankranti';
let showAllMobile = false;

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const pick = (v) => (!v ? '' : typeof v === 'string' ? v : v[I18n.getLang()] || v.en || '');

/* ---------- 1. LIVE INTERACTIVE HERO iPHONE ---------- */
const PREVIEW_MAP = {
  sankranti: { tpl: 'makar-sankranti', chCount: 4, demo: '/e/demo-makar-sankranti' },
  candle:    { tpl: 'blow-candle',     chCount: 4, demo: '/e/demo-blow-candle' },
  proposal:  { tpl: 'runaway-proposal',chCount: 4, demo: '/e/demo-runaway-proposal' },
  loveflix:  { tpl: 'loveflix',        chCount: 4, demo: '/e/demo-loveflix' },
};
let heroEmbedActive = false;
let heroEmbedIdx = 0;
let heroEmbedReady = false;

function mountHeroLiveEmbed(tplKey) {
  const screen = document.getElementById('hero-phone-screen');
  const bar = document.getElementById('hero-livebar');
  const fullLink = document.getElementById('hlb-full');
  const lbl = document.getElementById('hlb-lbl');
  if (!screen) return;
  const meta = PREVIEW_MAP[tplKey] || PREVIEW_MAP.sankranti;
  const name = (heroName.trim() || 'Ananya').slice(0, 28);
  const lang = I18n.getLang();
  heroEmbedActive = true;
  heroEmbedIdx = 0;
  heroEmbedReady = false;
  if (bar) bar.hidden = false;
  document.querySelector('.hv-phone-wrap')?.classList.add('is-live-embed');
  if (fullLink) fullLink.href = meta.demo;
  if (lbl) lbl.textContent = lang === 'hi' ? `अध्याय 1/${meta.chCount}` : `Ch 1/${meta.chCount}`;
  screen.style.padding = '0';
  screen.style.backgroundImage = 'none';
  screen.innerHTML = `<iframe id="hero-embed-iframe" title="Live interactive preview" src="/e/embed?embed=1&tpl=${encodeURIComponent(meta.tpl)}&name=${encodeURIComponent(name)}&lang=${encodeURIComponent(lang)}" style="width:100%;height:100%;border:0;display:block;background:#120822"></iframe>`;
}

function exitHeroLiveEmbed() {
  heroEmbedActive = false;
  heroEmbedReady = false;
  const bar = document.getElementById('hero-livebar');
  const screen = document.getElementById('hero-phone-screen');
  if (bar) bar.hidden = true;
  document.querySelector('.hv-phone-wrap')?.classList.remove('is-live-embed');
  if (screen) screen.style.padding = '';
  renderHeroPhone();
}

function renderHeroPhone() {
  const screen = document.getElementById('hero-phone-screen');
  const tagName = document.getElementById('hero-tag-name');
  const startBtn = document.getElementById('hero-start-btn');
  if (!screen) return;

  const displayName = heroName.trim() || 'Ananya';
  const hi = I18n.getLang() === 'hi';
  if (tagName) tagName.textContent = displayName;
  const tagSmall = document.querySelector('.hv-tag small');
  if (tagSmall) tagSmall.textContent = hi ? 'ख़ास तौर पर' : 'CRAFTED FOR';
  if (startBtn) {
    startBtn.href = `/create/valentines?name=${encodeURIComponent(displayName)}`;
    startBtn.textContent = hi
      ? `${displayName.slice(0, 12)} के लिए बनाएँ →`
      : `Build for ${displayName.slice(0, 12)} →`;
  }

  if (heroEmbedActive) {
    clearTimeout(window._wsHeroPostTimer);
    window._wsHeroPostTimer = setTimeout(() => {
      const iframe = document.getElementById('hero-embed-iframe');
      if (iframe && iframe.contentWindow && heroEmbedReady) {
        const meta = PREVIEW_MAP[activePreview] || PREVIEW_MAP.sankranti;
        iframe.contentWindow.postMessage({
          type: 'ws:preview-update',
          chapterIndex: heroEmbedIdx,
          viewMode: 'chapter',
          fillDemoDefaults: true,
          site: {
            template: meta.tpl,
            language: hi ? 'hi' : 'en',
            recipientName: displayName,
            senderName: hi ? 'प्रिया' : 'Priya',
            title: '',
            message: '',
            photos: [],
            custom: {},
          },
        }, window.location.origin);
      }
    }, 280);
    return;
  }

  const bgMap = {
    sankranti: '/assets/images/templates/thumbs/makar-sankranti.webp',
    candle: '/assets/images/templates/thumbs/blow-candle.webp',
    proposal: '/assets/images/templates/thumbs/valentines-week.webp',
    loveflix: '/assets/images/templates/thumbs/loveflix.webp',
  };
  screen.style.backgroundImage = `url('${bgMap[activePreview] || bgMap.sankranti}')`;

  if (activePreview === 'sankranti') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">${hi ? '🪁 मकर संक्रांति • 4 अध्याय' : '🪁 Makar Sankranti · 4 Chapters'}</span>
      <div class="hv-mini-name">${hi ? `शुभ संक्रांति, ${esc(displayName)}!` : `Happy Sankranti, ${esc(displayName)}!`}</div>
      <span class="hv-mini-script" style="color:#ffe39f">${hi ? 'पतंग • काई पो चे • तिल-गुड़' : 'Patang Sky • Fireworks • Til-Gul'}</span>
      <button type="button" class="hv-mini-btn" id="hp-launch-live">${hi ? '▶ यहीं लाइव चलाएँ' : '▶ Play Live Inside Phone'}</button>
    `;
  } else if (activePreview === 'candle') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">${hi ? '9-अध्यायों की जन्मदिन कहानी' : '9-Chapter Birthday Story'}</span>
      <div class="hv-mini-name">${esc(displayName)}</div>
      <div class="hv-mini-candles" aria-label="Tap candles to blow out">
        <button type="button" class="hv-mini-candle" aria-label="Candle 1"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 2"></button>
        <button type="button" class="hv-mini-candle" aria-label="Candle 3"></button>
      </div>
      <span class="hv-mini-script" id="hp-status">${hi ? 'लौ पर टैप करें!' : 'tap a flame!'}</span>
      <button type="button" class="hv-mini-btn" id="hp-launch-live">${hi ? '▶ पूरी कहानी चलाएँ' : '▶ Play Full Story Here'}</button>
    `;
    screen.querySelectorAll('.hv-mini-candle').forEach((c) => c.addEventListener('click', () => {
      c.classList.add('is-out');
      const left = screen.querySelectorAll('.hv-mini-candle:not(.is-out)').length;
      const st = screen.querySelector('#hp-status');
      if (st) st.textContent = left === 0 ? (hi ? 'दुआ पूरी हुई! 🎉' : 'Wish unlocked! 🎉') : (hi ? `${left} मोमबत्ती बाकी!` : `${left} left to blow!`);
    }));
  } else if (activePreview === 'proposal') {
    screen.innerHTML = `
      <span class="hv-mini-eyebrow">${hi ? '6-अध्यायों की प्रपोज़ल कहानी' : '6-Chapter Proposal Story'}</span>
      <div class="hv-mini-name" style="font-size:1.4rem">${hi ? 'क्या हमेशा मेरे साथ रहोगी?' : 'Will you be mine forever?'}</div>
      <div style="display:flex;gap:8px;align-items:center;margin:10px 0">
        <button type="button" class="hv-mini-btn" id="hp-launch-live">${hi ? 'हाँ! ❤️' : 'Yes! ❤️'}</button>
        <button type="button" class="hv-mini-no" id="hp-no">${hi ? 'नहीं' : 'No'}</button>
      </div>
      <span class="hv-mini-script" id="hp-no-note">${hi ? '“नहीं” दबाकर देखो 😉' : 'try tapping “No” 😉'}</span>
    `;
    const noBtn = screen.querySelector('#hp-no');
    let hops = 0;
    noBtn.addEventListener('click', () => {
      hops += 1;
      const dx = (Math.random() - 0.5) * 90;
      const dy = (Math.random() - 0.5) * 60;
      noBtn.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(0.6, 1 - hops * 0.1)})`;
      const note = screen.querySelector('#hp-no-note');
      if (note) note.textContent = hops > 2 ? (hi ? 'अब हाँ दबा दो! 😂' : 'just tap Yes already! 😂') : (hi ? 'अरे बच गया! 😉' : 'nice try! 😉');
    });
  } else {
    screen.innerHTML = `
      <span style="color:#e50914;font-weight:900;letter-spacing:0.14em;font-size:0.75rem;margin-bottom:4px">${hi ? 'LOVEFLIX • 7 अध्याय' : 'LOVEFLIX • 7 CHAPTERS'}</span>
      <div class="hv-mini-name" style="text-transform:uppercase">${esc(displayName)}: ${hi ? 'हमारी सीरीज़' : 'The Series'}</div>
      <span class="hv-mini-eyebrow" style="color:#4ade80">${hi ? '99% मैच • सीज़न 1' : '99% Match • Season 1'}</span>
      <button type="button" class="hv-mini-btn" id="hp-launch-live" style="margin-top:10px">${hi ? '▶ यहीं सीरीज़ चलाएँ' : '▶ Play Series Inside Phone'}</button>
    `;
  }
  const launchBtn = screen.querySelector('#hp-launch-live');
  if (launchBtn) launchBtn.addEventListener('click', () => mountHeroLiveEmbed(activePreview));
}

/* ---------- 2. AUTO-ROLLING 2027 SEASONAL COUNTDOWN ---------- */
function startSeasonalCountdown() {
  const dEl = document.getElementById('ny-d');
  const hEl = document.getElementById('ny-h');
  const mEl = document.getElementById('ny-m');
  const sEl = document.getElementById('ny-s');
  if (!dEl) return;

  const ev = getNextSeasonalEvent();
  const target = new Date(ev.date).getTime();
  const hi = I18n.getLang() === 'hi';
  const eb = document.querySelector('.hv-ny-head .ws-eyebrow');
  if (eb) eb.textContent = hi ? `✦ सीज़न स्पेशल · कोड ${ev.promo} पर ${ev.pct} छूट` : `✦ Upcoming Spotlight · Code ${ev.promo} for ${ev.pct} OFF`;
  const hd = document.querySelector('.hv-ny-head h2');
  if (hd) hd.innerHTML = hi ? `<em>${esc(ev.label.hi)}</em> को बनाएँ यादगार कहानी के साथ` : `Celebrate <em>${esc(ev.label.en)}</em> with a story they’ll keep`;

  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    dEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    hEl.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    mEl.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    sEl.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  };
  tick();
  if (window._wsSeasonTimer) clearInterval(window._wsSeasonTimer);
  window._wsSeasonTimer = setInterval(tick, 1000);
}

/* ---------- 3. EXPERIENCE CARD HTML (480w Thumbs + Favorites Shortlist) ---------- */
function expCardHtml(exp, lang) {
  const title = esc(pick(exp.title));
  const tagline = esc(pick(exp.tagline));
  const bestFor = esc(pick(exp.bestFor));
  const price = esc(formatPrice(exp.price, lang));
  const occ = esc(exp.occasions[0] || 'birthday');
  const buildHref = `/create/${occ}/${encodeURIComponent(exp.primaryTemplate)}?exp=${encodeURIComponent(exp.id)}`;
  const emojis = exp.chapters.slice(0, 6).map((id) => (getTemplateById(id) || {}).emoji || '✨').join(' → ');
  const more = exp.chapters.length > 6 ? ` +${exp.chapters.length - 6}` : '';
  const thumb = getThumbUrl(exp.cover);
  const srcset = getCoverSrcSet(exp.cover);
  const fav = isFavorite(exp.id);

  return `
    <article class="hv-card ws-tilt" data-exp-id="${esc(exp.id)}">
      <div class="hv-card__media">
        <img src="${esc(thumb)}"${srcset ? ` srcset="${esc(srcset)}" sizes="(max-width: 639px) 50vw, 400px"` : ''} alt="${title}" width="480" height="360" loading="lazy" decoding="async" />
        <button type="button" class="ws-fav-btn${fav ? ' is-saved' : ''}" data-fav="${esc(exp.id)}" aria-label="${fav ? 'Remove from saved' : 'Save story'}" aria-pressed="${fav}">${fav ? '♥' : '♡'}</button>
        <div class="hv-card__badges">
          <span class="hv-badge-hot">${esc(exp.badge || 'CURATED')}</span>
          <span class="hv-badge-tier">${exp.chapterCount} ${lang === 'hi' ? 'अध्याय' : 'Ch'}</span>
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
          <a href="/e/demo-${encodeURIComponent(exp.primaryTemplate)}?exp=${encodeURIComponent(exp.id)}" class="ws-btn ws-btn--glass">${lang === 'hi' ? 'डेमो' : 'Demo'}</a>
        </div>
      </div>
    </article>
  `;
}

function wireFavButtons(root) {
  if (!root) return;
  root.querySelectorAll('[data-fav]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.dataset.fav;
      const { added } = toggleFavorite(id);
      btn.classList.toggle('is-saved', added);
      btn.textContent = added ? '♥' : '♡';
      btn.setAttribute('aria-pressed', String(added));
      if (added) trackEvent('fav_add', id);
      if (activeTier === 'saved') renderExperiences();
    });
  });
}

function renderSeasonalSpotlight() {
  const grid = document.getElementById('nyGrid');
  if (!grid) return;
  const lang = I18n.getLang();
  grid.innerHTML = getSeasonalSpotlightExperiences().map((e) => expCardHtml(e, lang)).join('');
  wireFavButtons(grid);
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

  const favList = getFavorites();
  const filtered = EXPERIENCES.filter((e) => {
    if (activeTier === 'saved' && !favList.includes(e.id)) return false;
    else if (activeTier === 'festivals' && !e.occasions.includes('festivals') && !e.occasions.includes('valentines')) return false;
    else if (activeTier !== 'all' && activeTier !== 'saved' && activeTier !== 'festivals' && e.tier !== activeTier) return false;
    if (!q) return true;
    const hay = `${e.id} ${e.title.en} ${e.title.hi} ${e.tagline.en} ${e.bestFor.en} ${e.occasions.join(' ')} ${e.chapters.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:42px 16px;opacity:0.78">${activeTier === 'saved' ? 'No saved stories yet — tap ♡ on any card to shortlist & share!' : `No experiences match “${esc(searchQuery)}”. Try “sankranti”, “valentines”, “birthday”, “sorry”, or “parents”.`}</p>`;
    return;
  }

  const isMobile = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
  const shouldCap = isMobile && !showAllMobile && !q && activeTier === 'all' && filtered.length > 6;
  const visible = shouldCap ? filtered.slice(0, 6) : filtered;

  grid.innerHTML = visible.map((e) => expCardHtml(e, lang)).join('');
  wireFavButtons(grid);
  if (activeTier === 'saved' && favList.length) {
    const shareWrap = document.createElement('div');
    shareWrap.style.cssText = 'grid-column:1/-1;text-align:center;margin-top:8px';
    const sb = document.createElement('button');
    sb.type = 'button';
    sb.className = 'ws-btn ws-btn--gold ws-btn--sm';
    sb.textContent = lang === 'hi' ? '🔗 सेव की गई लिस्ट शेयर करें' : '🔗 Copy Shortlist Link';
    sb.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(buildShortlistUrl()); } catch (_) {}
      sb.textContent = lang === 'hi' ? '✅ लिंक कॉपी हो गया!' : '✅ Shortlist Link Copied!';
    });
    shareWrap.appendChild(sb);
    grid.appendChild(shareWrap);
  }
  if (shouldCap) {
    const more = document.createElement('div');
    more.style.cssText = 'grid-column:1/-1;text-align:center;margin-top:8px';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-btn ws-btn--glass';
    btn.textContent = lang === 'hi' ? `सभी ${filtered.length} कहानियाँ देखें ↓` : `Show all ${filtered.length} stories ↓`;
    btn.addEventListener('click', () => { showAllMobile = true; renderExperiences(); });
    more.appendChild(btn);
    grid.appendChild(more);
  }
  initCardTilt('.hv-card.ws-tilt');
}

/* ---------- 5b. FULL BILINGUAL STATIC COPY SYNC (Fixes हिं toggle!) ---------- */
let homeLangApplied = 'en';
function applyHomeLang(force = false) {
  const hi = I18n.getLang() === 'hi';
  const cur = hi ? 'hi' : 'en';
  const reg = getActiveRegionalCode();
  // HTML ships in English — skip 100+ redundant DOM writes on first default-English paint
  if (!force && cur === 'en' && homeLangApplied === 'en') {
    if (reg && reg !== 'en' && reg !== 'hi') applyRegionalOverlay(reg);
    return;
  }
  homeLangApplied = cur;
  document.documentElement.lang = hi ? 'hi' : 'en-IN';
  const setHtml = (sel, val) => { const el = document.querySelector(sel); if (el) el.innerHTML = val; };
  const setText = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };

  setText('#live-counter', hi ? 'इस हफ़्ते 1,482 सरप्राइज़ बने' : '1,482 surprises created this week');
  setText('.hv-badges .ws-eyebrow', hi ? '✦ 40 लाइव अध्याय · 32 कहानियाँ • EN + HI' : '✦ 40 Live Chapters · 32 Stories • EN + HI');
  setText('.hv-hero-meta .hv-stamp', hi ? '₹49 – ₹199 • एक बार' : '₹49 – ₹199 • ONE-TIME');
  const heroMetaSpans = document.querySelectorAll('.hv-hero-meta > span:not(.hv-stamp)');
  (hi
    ? ['✓ भुगतान से पहले मुफ़्त प्रीव्यू', '✓ Keep Forever विकल्प', '✓ ऐप की ज़रूरत नहीं']
    : ['✓ Free preview before paying', '✓ Optional Keep Forever', '✓ No app needed']
  ).forEach((txt, i) => { if (heroMetaSpans[i]) heroMetaSpans[i].textContent = txt; });

  setHtml('.hv-hero h1', hi
    ? 'सिर्फ़ मैसेज नहीं।<br />एक <em>यादगार पल</em> भेजें जो दिल छू ले।'
    : 'Don’t send a text.<br />Send a <em>moment</em> they’ll replay again.');
  setHtml('.hv-hero__sub', hi
    ? '<strong>अवसर और रिश्ते</strong> के हिसाब से सजी 4 से 10 इंटरैक्टिव अध्यायों की कहानियाँ — ख़ास संगीत, वॉइस नोट और वैक्स-सील ओपनिंग के साथ। मुफ़्त प्रीव्यू। ₹49–₹199 (Keep Forever +₹199 विकल्प सहित)।'
    : 'Handcrafted multi-chapter stories tailored by <strong>occasion &amp; relationship</strong> — 4 to 10 interactive chapters per link with occasion-matched music, voice notes &amp; wax-seal opening. Free preview. ₹49–₹199 one-time.');
  setHtml('.hv-ny-head h2', hi
    ? '<em>2027</em> का स्वागत ऐसी कहानी से करें जो हमेशा याद रहे'
    : 'Welcome <em>2027</em> with a story they’ll keep');
  setHtml('#occasions .hv-head h2', hi
    ? '20 अवसर — हर एक की अपनी <em>कथा और धुन</em>'
    : '20 moments — each with its own <em>story &amp; soundtrack</em>');
  setHtml('#experiences .hv-head h2', hi
    ? 'सिर्फ़ कार्ड नहीं, हर <em>अवसर के लिए पूरी कहानी</em>'
    : 'Crafted for the <em>occasion</em>, not one-off tricks');
  setHtml('#pricing .hv-head h2', hi
    ? 'ज़्यादा अध्याय। <em>बड़ी और ख़ास कहानी।</em>'
    : 'More chapters. <em>Bigger story.</em>');
  setHtml('#faq .hv-head h2', hi
    ? 'आपके हर सवाल का <em>जवाब</em>'
    : 'Everything you <em>want to know</em>');
  setHtml('#features .hv-head h2', hi
    ? 'वे फ़ीचर जिनके लिए बाक़ी <em>एक्स्ट्रा चार्ज</em> करते हैं'
    : 'Features competitors <em>charge extra</em> for');
  setHtml('.hv-wa-grid h2', hi
    ? '<em>WhatsApp</em> के अंदर भी दिखता है बेहद ख़ास'
    : 'Looks unforgettable inside <em>WhatsApp</em>');
  setHtml('#compare .hv-head h2', hi
    ? 'क्यों <em>WishSite</em> सबसे आगे है'
    : 'Why <em>WishSite</em> leads the category');
  setHtml('#partner-banner .hv-pt-copy h2', hi
    ? 'बेकरी, फ़्लोरिस्ट या क्रिएटर हैं? <em>20% कमाएँ</em>'
    : 'Run a bakery, florist or page? <em>Earn 20%</em>');
  setText('#partner-banner .hv-pt-copy p', hi
    ? 'केक बॉक्स, फूलों या गिफ़्ट हैंपर के साथ अपना कस्टम WishSite QR कार्ड दें। आपके ग्राहकों को मिलती है 15% ख़ास छूट (वेबसाइट की 10% छूट से बेहतर!) और हर ऑर्डर पर आपको 20% कमीशन सीधे UPI में।'
    : 'Add your custom WishSite QR card inside every cake box, bouquet or gift hamper. Your customers unlock an exclusive 15% OFF (beats our 10% public promos!) and you earn 20% commission paid via UPI.');
  setText('#partner-banner .ws-btn', hi ? 'पार्टनर बनें (मुफ़्त आवेदन) →' : 'Join Partner Program (Free) →');
  setHtml('.hv-cta h2', hi
    ? 'उनका दिल <em>एक पल को थम</em> जाएगा।'
    : 'Make their heart <em>stop scrolling.</em>');
  setText('.hv-cta p', hi
    ? '32 मल्टी-चैप्टर कहानियाँ (40 लाइव इंटरैक्टिव अध्याय)। 2 मिनट में मुफ़्त प्रीव्यू। एक बार भुगतान ₹49–₹199 — और +₹199 में हमेशा के लिए रखें।'
    : '32 multi-chapter stories (40 live interactive chapters). Free preview in 2 minutes. One-time ₹49–₹199 — add Keep Forever anytime.');
  setText('.hv-cta a', hi ? 'अभी WishSite बनाएँ →' : 'Create a WishSite now →');

  const setAll = (sel, arr) => {
    const els = document.querySelectorAll(sel);
    arr.forEach((txt, i) => { if (els[i]) els[i].textContent = txt; });
  };
  setText('.hv-personalize button', hi ? 'उनके लिए बनाएँ →' : 'Build for them →');
  setAll('.hv-ptab', hi
    ? ['🪁 संक्रांति', '🎂 जन्मदिन', '💘 वैलेंटाइन', '📺 LoveFlix']
    : ['🪁 Sankranti', '🎂 Birthday', '💘 Valentine', '📺 LoveFlix']);
  setAll('.hv-strip-item strong', hi
    ? ['2 साल तक या हमेशा के लिए', 'आवाज़ व 16 स्टूडियो धुनें', 'पासकोड व काउंटडाउन', 'WhatsApp में शानदार कार्ड']
    : ['30 Days to 2 Years (+ Forever)', 'Voice & music scored', 'Passcode & countdown', 'Opens inside WhatsApp']);
  setAll('.hv-strip-item span', hi
    ? ['प्लान के हिसाब से वैधता · +₹199 Keep Forever', '30s वॉइस नोट + 16 धुनें + कस्टम MP3', 'PIN लॉक व मिडनाइट टाइमर', 'रिच प्रीव्यू कार्ड, ऐप नहीं चाहिए']
    : ['Generous hosting + ₹199 Keep Forever add-on', '30s voice notes + 16 studio tracks + custom MP3', 'PIN lock + midnight reveal timer', 'Rich preview card, zero app needed']);
  setAll('.hv-ny-unit small', hi ? ['दिन', 'घंटे', 'मिनट', 'सेकंड'] : ['Days', 'Hours', 'Mins', 'Secs']);
  setText('#occasions .ws-eyebrow', hi ? 'चरण 01 · अपना अवसर चुनें' : 'Step 01 · Pick Your Occasion');
  setText('#occasions .hv-head p', hi ? 'चुनें कि आप किसका जश्न मना रहे हैं और उसी रिश्ते के लिए बनी 4 से 10 अध्यायों की कहानी पाएँ।' : 'Choose who you’re celebrating and unlock curated 4-to-10-chapter journeys crafted for that exact bond.');
  setText('#experiences .ws-eyebrow', hi ? '✦ अवसर के अनुसार मल्टी-चैप्टर कहानियाँ' : '✦ Purpose-Built Multi-Chapter Journeys');
  setText('#experiences .hv-head p', hi ? 'हर कहानी में 4 से 10 इंटरैक्टिव अध्याय व ख़ास संगीत होता है (₹49 से ₹199)।' : 'Every experience sequences 4 to 10 interactive chapters with personalized music. More chapters = richer gift (₹49 to ₹199 max).');
  setAll('#features .hv-bcard h3', hi
    ? ['जानें वे किस पल मुस्कुराए', 'स्मार्ट विश राइटर', 'असली वॉइस नोट्स', '16 स्टूडियो धुनें + अपलोड', 'PIN लॉक व काउंटडाउन']
    : ['Know the exact second they smile', 'Smart Wish Writer', 'Real Voice Notes', '16 Studio Soundtracks + Upload', 'PIN Lock + Countdown']);
  setAll('#features .hv-bcard p', hi
    ? [
        'निजी मैनेज लिंक पर देखें कुल व्यूज़, किस अध्याय पर कितना समय बिताया, पहली/आख़िरी बार कब खुला और उनके प्यारे जवाब — बाद में एडिट भी करें।',
        'हिंदी और English में तुरंत भावुक, रोमांटिक, मज़ेदार या शायर संदेश लिखें।',
        'बिल्डर से सीधे 30 सेकंड की अपनी आवाज़ रिकॉर्ड करें — कहानी के नीचे चलती है।',
        'नया साल, जन्मदिन, पियानो, सितार, शहनाई, ढोल, बाँसुरी व अपनी MP3 अपलोड करें।',
        'निजी बातों को पासकोड से लॉक करें या मिडनाइट काउंटडाउन के पीछे छिपाएँ।',
      ]
    : [
        'Your private bookmarkable Manage dashboard shows live view count, exact first-opened and last-opened timestamps, plus every emoji reaction and heartfelt reply they send back — and lets you edit wording or photos even after sharing.',
        'Instant heartfelt, romantic, funny, poetic, or short messages in English & Hindi — zero writer’s block.',
        'Record up to 30 seconds directly in the builder — plays cleanly right beneath their surprise.',
        'New Year shimmer, birthday sparkle, romantic piano, apology rain, best-friend lo-fi & festive glow — auto-matched per occasion.',
        'Protect private notes with a server-hashed passcode or lock them behind a midnight reveal timer.',
      ]);
  setText('#features .ws-eyebrow', hi ? 'हर विश में मुफ़्त शामिल' : 'Built Into Every Single Wish');
  setText('#features .hv-head p', hi ? 'हर WishSite में सभी फ़ीचर बिना किसी एक्स्ट्रा चार्ज के शामिल हैं।' : 'Every WishSite includes the entire toolkit at zero extra fees.');
  setText('.hv-wa-grid .ws-eyebrow', hi ? 'बेहद आसान शेयरिंग' : 'Effortless Delivery');
  setText('.hv-wa-grid p', hi ? 'हर लिंक WhatsApp में उनके नाम और कवर फ़ोटो के साथ शानदार प्रीव्यू बनाता है — साथ ही प्रिंट-रेडी PNG QR कोड भी।' : 'Every published link automatically renders a personalized preview card with their name and cover photo — plus you get a crisp offline print-ready PNG QR code to slip inside a cake box or bouquet.');
  setText('.hv-wa-grid a.ws-btn', hi ? '2 मिनट में अपना बनाएँ →' : 'Create yours in 2 minutes →');
  setText('#compare .ws-eyebrow', hi ? 'ईमानदार तुलना' : 'Honest Comparison');
  setText('#compare .hv-head p', hi ? '90 दिन में बंद होने वाले लिंक के लिए ₹199–₹499 क्यों दें?' : 'Why pay ₹199–₹499 for a link that disappears in 90 days?');
  setAll('#compare tbody tr td:first-child', hi
    ? ['कहानी का अनुभव', 'डायनामिक टैब लोगो व फ़ेविकॉन', 'लाइव इंटरैक्टिव अध्याय', 'लिंक की वैधता', 'शुरुआती कीमत', 'हिंदी + English भाषा', 'वॉइस नोट व संगीत', 'ओपन व ड्वेल-टाइम एनालिटिक्स', 'PIN लॉक + काउंटडाउन + QR']
    : ['Storyline Experience', 'Dynamic Tab Logo & Favicon', 'Live Interactive Chapters', 'Link Lifespan', 'Starting Price', 'Full English + Hindi', 'Voice Note + Built-in Music', 'Open & Dwell-Time Analytics', 'PIN Lock + Countdown + Offline QR']);
  setAll('#compare tbody tr td:nth-child(2)', hi
    ? ['4–10 अध्यायों का इंटरैक्टिव सफ़र', '✓ हर अध्याय पर बदलता आइकॉन', '40 अध्याय · 32 कहानियाँ', '30 दिन से 2 साल (+₹199 हमेशा)', '₹49 एक बार (+ प्रोमो कोड)', '✓ 8 भारतीय भाषाएँ + RTL', '✓ सभी 40 अध्यायों में मुफ़्त', '✓ मैनेज लिंक में शामिल', '✓ सब मुफ़्त शामिल']
    : ['4–10 Chapter interactive journey', '✓ Changes per chapter & theme', '40 chapters · 32 stories', '30 Days–2 Yrs (+₹199 Forever)', '₹49 one-time (+ promo codes)', '✓ 8 Languages incl. Urdu RTL', '✓ Free on all 40 chapters', '✓ Built into Manage link', '✓ All included free']);
  setAll('#compare tbody tr td:nth-child(3)', hi
    ? ['सिर्फ़ एक साधारण पेज', 'स्थिर पुराना आइकॉन', '1 से 10 टेम्पलेट', '24 घंटे – 30 दिन', '₹149 – ₹499 / $4.99–$7.99', 'सिर्फ़ English', 'बहुत कम या एक्स्ट्रा चार्ज', 'शायद ही उपलब्ध', 'सीमित / बाहरी टूल']
    : ['Single one-off page', 'Generic static icon', '1 to 10 templates', '24 hrs – 30 days', '₹149 – ₹499 / $4.99–$7.99', 'Mostly English only', 'Rare or extra add-on', 'Rarely included', 'Limited / external tools']);
  setText('#pricing .ws-eyebrow', hi ? 'अध्याय के अनुसार एक बार कीमत' : 'Chapter-Based One-Time Pricing');
  setHtml('#pricing .hv-head p', hi ? 'कोई सब्सक्रिप्शन नहीं। हर प्लान में उदार होस्टिंग शामिल है — और <strong>+₹199 Keep Forever</strong> विकल्प से हमेशा सहेजें। <strong>LOVE27</strong> से <strong>10% छूट</strong> पाएँ (या पार्टनर लिंक से <strong>15% ख़ास छूट</strong>)!' : 'No subscriptions. Generous hosting is included with every plan — or tick <strong>Keep Forever (+₹199)</strong> at checkout. Use <strong>LOVE27</strong> for <strong>10% OFF</strong> (or <strong>15% OFF</strong> via Partner links)!');
  setAll('#pricing .hv-price-card .ws-eyebrow', hi ? ['मिनी · 1–4 अध्याय', 'सिग्नेचर · 5–6 अध्याय', 'डिलक्स · 7–8 अध्याय', 'ग्रैंड · 9–10 अध्याय'] : ['Mini · 1–4 Ch', 'Signature · 5–6 Ch', 'Deluxe · 7–8 Ch', 'Grand · 9–10 Ch']);
  setText('.hv-pop-pill', hi ? '✦ सबसे ख़ास' : '✦ Best Value');
  setAll('#pricing .hv-price-card a.ws-btn', hi ? ['मिनी शुरू करें (₹49)', 'सिग्नेचर शुरू करें (₹99)', 'डिलक्स शुरू करें (₹149)', 'ग्रैंड देखें (₹199)'] : ['Start Mini (₹49)', 'Start Signature (₹99)', 'Start Deluxe (₹149)', 'Browse Grand (₹199)']);
  setText('#faq .ws-eyebrow', hi ? 'सवाल-जवाब' : 'Questions');
  setAll('#faq details p', hi
    ? [
        'लगभग 2 मिनट। अवसर व कहानी चुनें, नाम लिखें (या स्मार्ट विश राइटर दबाएँ), फ़ोटो व वॉइस नोट जोड़ें और भुगतान से पहले मुफ़्त प्रीव्यू देखें।',
        'हर प्लान में उदार होस्टिंग शामिल है: मिनी (₹49) = 30 दिन, सिग्नेचर (₹99) = 6 महीने, डिलक्स (₹149) = 1 साल, ग्रैंड (₹199) = 2 साल। और किसी भी प्लान में +₹199 जोड़कर उसे हमेशा के लिए सुरक्षित रख सकते हैं।',
        'जी हाँ। पेमेंट के तुरंत बाद एक निजी मैनेज लिंक मिलता है जहाँ आप संदेश, कैप्शन, फ़ोटो, ओपन टाइम और अध्याय ड्वेल-टाइम देख व बदल सकते हैं।',
        'बिल्कुल नहीं। यह WhatsApp, Instagram, Safari और Chrome में तुरंत खुलता है।',
      ]
    : [
        'About 2 minutes. Pick any occasion & story, type your name (or tap the free Smart Wish Generator), drop in photos, optionally record a 30s voice note, and preview everything free before paying.',
        'Every plan includes generous hosting: Mini (₹49) = 30 days, Signature (₹99) = 6 months, Deluxe (₹149) = 1 year, and Grand (₹199) = 2 years. Want it archived permanently? Tick Keep Forever (+₹199 one-time) at checkout.',
        'Yes. Right after payment you get a private bookmarkable Manage link where you can edit text, update captions, remove photos, view visit timestamps, read recipient replies, or moderate Guestbook wishes.',
        'Never. It opens instantaneously inside WhatsApp, Instagram, iOS Safari, and Android Chrome — in English, Hindi & regional languages.',
      ]);
  setAll('.hv-pill', hi
    ? ['सभी कहानियाँ', '♡ सेव की गई', '🪁 त्योहार / प्यार', '1–4 अध्याय · ₹49', '5–6 अध्याय · ₹99', '7–8 अध्याय · ₹149', '9–10 अध्याय · ₹199']
    : ['All Stories', '♡ Saved', '🪁 Seasonal', '1–4 Ch · ₹49', '5–6 Ch · ₹99', '7–8 Ch · ₹149', '9–10 Ch · ₹199']);
  setText('.hv-swipe-hint', hi ? '← तुलना देखने के लिए स्वाइप करें →' : '← Swipe to compare →');
  setAll('#compare thead th', hi
    ? ['फ़ीचर', 'WishSite (wishsite.in)', 'अन्य गिफ़्ट साइट्स']
    : ['Feature', 'WishSite (wishsite.in)', 'Other Digital Gift Sites']);
  setAll('#faq summary', hi
    ? ['WishSite कितनी देर में बन जाता है?', 'मेरा लिंक कितने समय तक लाइव रहता है?', 'क्या पब्लिश के बाद फ़ोटो या संदेश बदल सकते हैं?', 'क्या सामने वाले को कोई ऐप डाउनलोड करना होगा?']
    : ['How fast can I build a WishSite?', 'How long does my link stay live?', 'Can I edit my message or photos after publishing?', 'Do they need to download an app?']);
  setAll('#pricing .hv-price-card small', hi
    ? ['एक बार · 30 दिन लाइव', 'एक बार · 6 महीने लाइव', 'एक बार · 1 साल लाइव', 'एक बार · 2 साल लाइव']
    : ['One-time · Live 30 days', 'One-time · Live 6 months', 'One-time · Live 1 year', 'One-time · Live 2 years']);
  setAll('#pricing .hv-price-list li', hi
    ? [
        '4 तक इंटरैक्टिव अध्याय', '5 तक HD फ़ोटो व कैप्शन', 'पसंदीदा संगीत व वॉइस नोट', 'वैकल्पिक Keep Forever (+₹199)',
        '5–6 क्रमबद्ध अध्याय (प्रपोज़ल, माफ़ी, दोस्ती…)', '10 तक HD फ़ोटो व वर्ष टैग', 'ओपन ट्रैकिंग व रिएक्शन जवाब', 'वैकल्पिक Keep Forever (+₹199)',
        '7–8 समृद्ध अध्याय (रैप्ड, लवफ़्लिक्स, विदाई…)', '12 तक HD फ़ोटो व टाइमलाइन', 'PIN लॉक व मिडनाइट टाइमर', 'वैकल्पिक Keep Forever (+₹199)',
        'पूरे 9–10 अध्याय (NY 2027 ग्रैंड, म्यूज़ियम, बर्थडे वॉल्ट)', '12 तक HD फ़ोटो व गेस्टबुक', '16 स्टूडियो धुनें + अपनी MP3', '2 साल लाइव · +₹199 में हमेशा के लिए',
      ]
    : [
        'Up to 4 interactive chapters', 'Up to 5 HD photos + captions', 'Personalized music & voice note', 'Optional Keep Forever (+₹199)',
        '5–6 sequenced chapters (Proposal, Sorry, Bestie…)', 'Up to 10 HD photos + years', 'Open tracking + replies', 'Optional Keep Forever (+₹199)',
        '7–8 rich chapters (Year Wrapped, LoveFlix, Farewell…)', 'Up to 12 HD photos + timeline', 'PIN lock + midnight reveal timer', 'Optional Keep Forever (+₹199)',
        'Full 9–10 chapter epic (NY 2027 Grand, Museum, Birthday Vault)', 'Up to 12 HD photos + guestbook', '16 studio soundtracks + custom MP3', 'Live 2 years · +₹199 Keep Forever',
      ]);

  const heroInp = document.getElementById('hero-name-inp');
  if (heroInp) heroInp.placeholder = hi ? 'उनका नाम लिखें (अनन्या, माँ)…' : 'Type their name (Ananya, Maa)…';
  const tplInp = document.getElementById('tplSearch');
  if (tplInp) tplInp.placeholder = hi ? 'खोजें… (दिवाली, नया साल, जन्मदिन, माफ़ी, शादी)' : 'Search… (diwali, new year, birthday, sorry, wedding)';
  const acts = document.querySelectorAll('.hv-actions a');
  if (acts[0]) acts[0].textContent = hi ? '🪁 संक्रांति व वैलेंटाइन कहानियाँ' : '💘 Seasonal 2027 Stories';
  if (acts[1]) acts[1].textContent = hi ? 'सभी कहानियाँ देखें' : 'Browse Experiences';
  setText('#spin-fab', hi ? '🎁 10% तक छूट' : '🎁 Win up to 10% OFF');

  if (reg && reg !== 'en' && reg !== 'hi') {
    applyRegionalOverlay(reg);
  }
}

/* ---------- 6. BOOT ---------- */
function wireControls() {
  const nameInp = document.getElementById('hero-name-inp');
  if (nameInp) {
    nameInp.addEventListener('input', () => { heroName = nameInp.value; renderHeroPhone(); });
  }
  document.querySelectorAll('.hv-ptab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activePreview = tab.dataset.preview || 'sankranti';
      document.querySelectorAll('.hv-ptab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (heroEmbedActive) mountHeroLiveEmbed(activePreview);
      else renderHeroPhone();
    });
  });
  const hlbPrev = document.getElementById('hlb-prev');
  const hlbNext = document.getElementById('hlb-next');
  const hlbExit = document.getElementById('hlb-exit');
  const hlbLbl = document.getElementById('hlb-lbl');
  const jumpHeroCh = (delta) => {
    const meta = PREVIEW_MAP[activePreview] || PREVIEW_MAP.sankranti;
    heroEmbedIdx = (heroEmbedIdx + delta + meta.chCount) % meta.chCount;
    if (hlbLbl) hlbLbl.textContent = I18n.getLang() === 'hi' ? `अध्याय ${heroEmbedIdx + 1}/${meta.chCount}` : `Ch ${heroEmbedIdx + 1}/${meta.chCount}`;
    const iframe = document.getElementById('hero-embed-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type: 'ws:preview-jump', index: heroEmbedIdx }, window.location.origin);
    }
  };
  if (hlbPrev) hlbPrev.addEventListener('click', () => jumpHeroCh(-1));
  if (hlbNext) hlbNext.addEventListener('click', () => jumpHeroCh(1));
  if (hlbExit) hlbExit.addEventListener('click', exitHeroLiveEmbed);
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || !e.data) return;
    if (e.data.type === 'ws:embed-ready') {
      heroEmbedReady = true;
    } else if (e.data.type === 'ws:chapter-changed' && hlbLbl && Number.isFinite(e.data.index)) {
      heroEmbedIdx = e.data.index;
      hlbLbl.textContent = I18n.getLang() === 'hi'
        ? `अध्याय ${e.data.index + 1}/${e.data.total || 4}`
        : `Ch ${e.data.index + 1}/${e.data.total || 4}`;
    }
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
  const spinWrap = document.getElementById('spin-fab-wrap');
  if (spinWrap) {
    let fabRaf = 0;
    const syncFab = () => {
      if (fabRaf) return;
      fabRaf = requestAnimationFrame(() => {
        fabRaf = 0;
        spinWrap.classList.toggle('is-scroll-ready', window.scrollY > 140);
      });
    };
    requestAnimationFrame(syncFab);
    window.addEventListener('scroll', syncFab, { passive: true });
  }
  let lastIsMob = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
  window.addEventListener('resize', () => {
    const nowMob = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    if (nowMob !== lastIsMob) { lastIsMob = nowMob; renderExperiences(); }
  }, { passive: true });
  I18n.onChange(() => {
    applyHomeLang(true);
    startSeasonalCountdown();
    renderHeroPhone();
    renderSeasonalSpotlight();
    renderOccasions();
    renderExperiences();
  });
}

async function init() {
  // Paint hero phone & wire live controls immediately without waiting for locales JSON fetch (fast LCP!)
  wireControls();
  renderHeroPhone();
  await I18n.init();
  if (new URLSearchParams(window.location.search).get('favs')) {
    activeTier = 'saved';
    document.querySelectorAll('.hv-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.tier === 'saved'));
  }
  applyHomeLang();
  if (I18n.getLang() !== 'en') renderHeroPhone();
  initStardustCanvas('hero-stardust');
  startSeasonalCountdown();
  renderSeasonalSpotlight();
  renderOccasions();
  renderExperiences();
  initSpinWheel();
  initReveals();
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
}

init();
