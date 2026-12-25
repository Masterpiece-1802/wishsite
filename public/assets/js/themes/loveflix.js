/**
 * WishSite v10 — public/assets/js/themes/loveflix.js
 * Template 17: LoveFlix Original — XSS-hardened + Interactive Branching Episode ("Choose Our Ending").
 */

const safeUrl = (u) => (typeof u === 'string' && /^(https:\/\/|\/|data:image\/svg\+xml)/i.test(u.trim()) && !/["'<>]/.test(u) ? u.trim() : '');

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const showTitle = (site.custom && site.custom.showTitle) || site.title || `${site.recipientName}: THE SERIES`;
  const tagText = (site.custom && site.custom.subtitle) || (hi ? '99% मैच • ओरिजिनल सीरीज़ • हमेशा' : '99% Match • 2026 • Original Series • Forever');
  const heroCandidate = (site.template === 'loveflix' && site.photos[0] && !site.photos[0].url.startsWith('data:'))
    ? safeUrl(site.photos[0].url)
    : '/assets/images/templates/loveflix.webp';

  const episodes = site.photos.length
    ? site.photos.map((p, i) => ({ num: i + 1, title: p.caption || (hi ? `एपिसोड ${i + 1}` : `Chapter ${i + 1}`), img: safeUrl(p.url), idx: i }))
    : [
        { num: 1, title: hi ? 'पहली मुलाकात' : 'Pilot: The Beginning', img: '', idx: -1 },
        { num: 2, title: hi ? 'बेवजह की हँसी' : 'The Laugh Track', img: '', idx: -1 },
        { num: 3, title: hi ? 'सबसे प्यारा अध्याय' : 'Season Finale: Always', img: '', idx: -1 },
      ];

  const defaultChoices = hi
    ? [
        { label: '🌧️ बारिश में एक शांत कैफ़े और चाय', outcome: 'कैफ़े की खिड़की पर बारिश, गर्म चाय और दो घंटे तक बिना फ़ोन देखे सिर्फ़ बातें — सीज़न 2 शुरू! ☕' },
        { label: '🌌 तारों के नीचे देर रात की वॉक', outcome: 'धीमी हवा, तुम्हारे हाथ में मेरा हाथ और हर पल को रोक लेने की ख्वाहिश — सबसे प्यारा अंत! ✨' },
      ]
    : [
        { label: '🌧️ A rainy café & two hot coffees', outcome: 'Rain streaking the glass, phones flipped face-down, and two hours that feel like five minutes. Season 2 approved! ☕' },
        { label: '🌌 A midnight walk under the stars', outcome: 'Quiet streets, shared earbuds, and laughing like nobody else is awake. Best finale ever! ✨' },
      ];
  const choices = (Array.isArray(site.custom && site.custom.branchChoices) && site.custom.branchChoices.length >= 2)
    ? site.custom.branchChoices.slice(0, 2)
    : defaultChoices;

  const root = document.createElement('div');
  root.className = 'lf-root';
  root.innerHTML = `
    <header class="lf-nav">
      <span class="lf-logo">LOVEFLIX</span>
      <span class="lf-badge">${hi ? 'ओरिजिनल' : 'ORIGINAL'}</span>
    </header>
    <section class="lf-hero">
      <div class="lf-hero-inner">
        <p class="lf-tag" id="lf-tag"></p>
        <h1 class="lf-title"></h1>
        <p class="lf-desc"></p>
        <div class="lf-btns">
          <button type="button" class="lf-play" id="lf-play">▶ ${hi ? 'एपिसोड चलाएँ' : 'Play Message'}</button>
          <button type="button" class="lf-list" id="lf-list">+ ${hi ? 'पसंदीदा' : 'My Favorite'}</button>
        </div>
      </div>
    </section>
    <section class="lf-row-sec">
      <h2>${hi ? 'सीज़न 1 • हमारी यादें' : 'Season 1 • Episodes'}</h2>
      <div class="lf-episodes" id="lf-episodes"></div>
    </section>
    <section class="lf-branch-sec" id="lf-branch">
      <span class="lf-tag">${hi ? 'इंटरैक्टिव एपिसोड • अपना अंत चुनें' : 'INTERACTIVE EPISODE • CHOOSE THE ENDING'}</span>
      <h2 id="lf-branch-q">${hi ? 'अगले एपिसोड में हम कहाँ जाएँ?' : 'Where should our next episode begin?'}</h2>
      <div class="lf-branch-grid" id="lf-branch-grid"></div>
      <p class="lf-branch-out" id="lf-branch-out" hidden></p>
    </section>
    <section class="lf-modal-inline" id="lf-msg-box" hidden>
      <span class="lf-tag">${hi ? 'अब चल रहा है' : 'NOW PLAYING • FINALE'}</span>
      <p class="lf-message" id="lf-msg"></p>
      <p class="lf-from" id="lf-from"></p>
    </section>
  `;
  stage.appendChild(root);

  if (heroCandidate) {
    root.querySelector('.lf-hero').style.backgroundImage = `linear-gradient(180deg,rgba(9,9,11,0.32),#09090b 92%),url("${heroCandidate}")`;
  }
  root.querySelector('#lf-tag').textContent = tagText;
  root.querySelector('.lf-title').textContent = showTitle;
  const msgStr = String(site.message || '');
  root.querySelector('.lf-desc').textContent = msgStr.slice(0, 120) + (msgStr.length > 120 ? '…' : '');
  root.querySelector('#lf-msg').textContent = msgStr;
  root.querySelector('#lf-from').textContent = site.senderName ? `— ${site.senderName}` : '';

  const epGrid = root.querySelector('#lf-episodes');
  episodes.forEach((ep) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'lf-ep';
    card.setAttribute('aria-label', `Episode ${ep.num}: ${ep.title}`);
    const thumb = document.createElement('div');
    thumb.className = 'lf-ep-thumb';
    if (ep.img) {
      const img = document.createElement('img');
      img.src = ep.img;
      img.alt = ep.title;
      img.loading = 'lazy';
      thumb.appendChild(img);
    } else {
      const sp = document.createElement('span');
      sp.textContent = '🎬';
      thumb.appendChild(sp);
    }
    const badge = document.createElement('span');
    badge.className = 'lf-ep-num';
    badge.textContent = `EP ${ep.num}`;
    thumb.appendChild(badge);
    const titleEl = document.createElement('strong');
    titleEl.className = 'lf-ep-title';
    titleEl.textContent = ep.title;
    card.appendChild(thumb);
    card.appendChild(titleEl);
    card.addEventListener('click', () => {
      if (ep.idx >= 0) api.openLightbox(ep.idx);
      else root.querySelector('#lf-play').click();
    });
    epGrid.appendChild(card);
  });

  // Branching interactive ending selector
  const branchGrid = root.querySelector('#lf-branch-grid');
  const branchOut = root.querySelector('#lf-branch-out');
  choices.forEach((ch) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lf-choice';
    b.textContent = ch.label;
    b.addEventListener('click', () => {
      branchGrid.querySelectorAll('.lf-choice').forEach((x) => x.classList.toggle('is-picked', x === b));
      branchOut.textContent = ch.outcome;
      branchOut.hidden = false;
      fx.playChime('sparkle');
      fx.burstConfetti({ count: 40, colors: ['#dc2626', '#fbbf24', '#ffffff'] });
    });
    branchGrid.appendChild(b);
  });

  root.querySelector('#lf-play').addEventListener('click', () => {
    const box = root.querySelector('#lf-msg-box');
    box.hidden = false;
    fx.playChime('boom');
    fx.burstConfetti({ count: 65, colors: ['#dc2626', '#fbbf24', '#ffffff'] });
    box.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
  root.querySelector('#lf-list').addEventListener('click', (e) => {
    e.currentTarget.textContent = hi ? '✓ हमेशा के लिए सेव्ड' : '✓ Saved Forever';
    api.toast(hi ? 'पसंदीदा सूची में जुड़ गया ❤️' : 'Added to Forever List ❤️', 'success');
  });
}
