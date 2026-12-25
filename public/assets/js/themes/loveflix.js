/**
 * Step 24 — public/assets/js/themes/loveflix.js
 * Template 17: LoveFlix Original — beats YourLovePage! Netflix-style streaming series starring you two.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const showTitle = (site.custom && site.custom.showTitle) || site.title || `${site.recipientName}: THE SERIES`;
  const tag = (site.custom && site.custom.subtitle) || (hi ? '99% मैच • ओरिजिनल सीरीज़ • हमेशा' : '99% Match • 2026 • Original Series • Forever');
  const heroBg = (site.template === 'loveflix' && site.photos[0] && !site.photos[0].url.startsWith('data:'))
    ? site.photos[0].url
    : '/assets/images/templates/loveflix.webp';

  const episodes = site.photos.length
    ? site.photos.map((p, i) => ({ num: i + 1, title: p.caption || (hi ? `एपिसोड ${i + 1}` : `Chapter ${i + 1}`), img: p.url, idx: i }))
    : [
        { num: 1, title: hi ? 'पहली मुलाकात' : 'Pilot: The Beginning', img: '', idx: -1 },
        { num: 2, title: hi ? 'बेवजह की हँसी' : 'The Laugh Track', img: '', idx: -1 },
        { num: 3, title: hi ? 'सबसे प्यारा अध्याय' : 'Season Finale: Always', img: '', idx: -1 },
      ];

  const root = document.createElement('div');
  root.className = 'lf-root';
  root.innerHTML = `
    <header class="lf-nav">
      <span class="lf-logo">LOVEFLIX</span>
      <span class="lf-badge">${hi ? 'ओरिजिनल' : 'ORIGINAL'}</span>
    </header>
    <section class="lf-hero" ${heroBg ? `style="background-image:linear-gradient(180deg,rgba(9,9,11,0.35),#09090b 92%),url('${heroBg.replace(/'/g, '%27')}')"` : ''}>
      <div class="lf-hero-inner">
        <p class="lf-tag">${tag}</p>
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
    <section class="lf-modal-inline" id="lf-msg-box" hidden>
      <span class="lf-tag">${hi ? 'अब चल रहा है' : 'NOW PLAYING • FINALE'}</span>
      <p class="lf-message" id="lf-msg"></p>
      <p class="lf-from" id="lf-from"></p>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.lf-title').textContent = showTitle;
  root.querySelector('.lf-desc').textContent = (site.message || '').slice(0, 120) + (site.message.length > 120 ? '…' : '');
  root.querySelector('#lf-msg').textContent = site.message;
  root.querySelector('#lf-from').textContent = site.senderName ? `— ${site.senderName}` : '';

  const epGrid = root.querySelector('#lf-episodes');
  episodes.forEach((ep) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'lf-ep';
    card.innerHTML = `<div class="lf-ep-thumb">${ep.img ? `<img src="${ep.img}" alt="" loading="lazy"/>` : '<span>🎬</span>'}<span class="lf-ep-num">EP ${ep.num}</span></div><strong class="lf-ep-title"></strong>`;
    card.querySelector('.lf-ep-title').textContent = ep.title;
    card.addEventListener('click', () => {
      if (ep.idx >= 0) api.openLightbox(ep.idx);
      else root.querySelector('#lf-play').click();
    });
    epGrid.appendChild(card);
  });

  root.querySelector('#lf-play').addEventListener('click', () => {
    const box = root.querySelector('#lf-msg-box');
    box.hidden = false;
    fx.playChime('boom');
    fx.burstConfetti({ count: 65, colors: ['#dc2626', '#fbbf24', '#ffffff'] });
    box.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
  root.querySelector('#lf-list').addEventListener('click', (e) => {
    e.target.textContent = '✓ Saved Forever';
    api.toast('Added to Forever List ❤️', 'success');
  });
}
