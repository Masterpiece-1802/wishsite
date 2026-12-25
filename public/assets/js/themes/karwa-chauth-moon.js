/**
 * WishSite v7 — public/assets/js/themes/karwa-chauth-moon.js
 * Template 26: Moonlight & Chalni — drag/tap the golden sieve to sight the moon,
 * ignite 3 sacred promise diyas & reveal your heartfelt note.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const promises = (Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length)
    ? site.custom.lines.slice(0, 3)
    : (hi
      ? ['हर मौसम में आपका हाथ थामकर चलना', 'आपकी मुस्कान और सुकून को हमेशा पहली प्राथमिकता देना', 'हर जनम इसी चाँद को आपके साथ देखना']
      : ['Always holding your hand through every season', 'Choosing kindness, patience & laughter every day', 'Watching a hundred more moons rise together']);

  const root = document.createElement('div');
  root.className = 'kc-root';
  root.innerHTML = `
    <p class="kc-eyebrow">${hi ? 'करवा चौथ की पावन रात' : 'A Moonlit Karwa Chauth Ritual'}</p>
    <h1 class="kc-title"></h1>
    <p class="kc-sub" id="kc-sub">${hi ? 'चाँद को छलनी से देखने के लिए टैप करें 🌙' : 'Tap to raise the golden chalni & sight the moon 🌙'}</p>
    <div class="kc-sky">
      <div class="kc-moon" id="kc-moon"></div>
      <button type="button" class="kc-chalni" id="kc-chalni" aria-label="Look through the chalni sieve">
        <span class="kc-mesh"></span>
      </button>
    </div>
    <div class="kc-promises" id="kc-promises" hidden>
      <h2>${hi ? 'तीन वचनों के दीये' : 'Three Diyas of Promise'}</h2>
      <div class="kc-p-grid" id="kc-p-grid"></div>
    </div>
    <section class="kc-letter" id="kc-letter" hidden>
      <p class="kc-msg" id="kc-msg"></p>
      <p class="kc-from" id="kc-from"></p>
      <div id="kc-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.kc-title').textContent = site.title || (hi ? `मेरा चाँद, ${site.recipientName}` : `Under the Moon, ${site.recipientName}`);
  root.querySelector('#kc-msg').textContent = site.message;
  root.querySelector('#kc-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#kc-gallery').appendChild(gal);

  const chalni = root.querySelector('#kc-chalni');
  const pWrap = root.querySelector('#kc-promises');
  const pGrid = root.querySelector('#kc-p-grid');
  const letter = root.querySelector('#kc-letter');
  const sub = root.querySelector('#kc-sub');
  let sighted = false;
  let litCount = 0;
  let dragging = false;
  let startX = 0, startY = 0;

  const sightMoon = () => {
    if (sighted) return;
    sighted = true;
    chalni.style.transform = '';
    chalni.classList.add('is-lifted');
    fx.playChime('sparkle');
    fx.burstConfetti({ count: 55, colors: ['#fde68a', '#fb7185', '#ffffff'] });
    sub.textContent = hi ? 'चाँद दिख गया! अब तीन वचनों के दीये जलाएँ 🪔' : 'Moon sighted! Now light the 3 diyas of promise 🪔';
    pWrap.hidden = false;

    promises.forEach((text, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'kc-p-card';
      card.innerHTML = `<span class="kc-p-ico">🪔</span><strong class="kc-p-txt"></strong>`;
      card.querySelector('.kc-p-txt').textContent = hi ? `वचन ${i + 1} खोलें` : `Light Promise ${i + 1}`;
      card.addEventListener('click', () => {
        if (card.classList.contains('is-open')) return;
        card.classList.add('is-open');
        card.querySelector('.kc-p-ico').textContent = '✨';
        card.querySelector('.kc-p-txt').textContent = text;
        fx.playChime('pop');
        litCount += 1;
        if (litCount === promises.length) {
          letter.hidden = false;
          fx.playChime('fanfare');
          setTimeout(() => letter.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 260);
        }
      });
      pGrid.appendChild(card);
    });
  };

  chalni.addEventListener('pointerdown', (e) => { if (sighted) return; dragging = true; startX = e.clientX; startY = e.clientY; chalni.setPointerCapture?.(e.pointerId); });
  chalni.addEventListener('pointermove', (e) => {
    if (!dragging || sighted) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    chalni.style.transform = `translate(${34 + dx}px, ${34 + dy}px)`;
    if (dx < -22 || dy < -22) { dragging = false; sightMoon(); }
  });
  chalni.addEventListener('pointerup', () => { dragging = false; });
  chalni.addEventListener('click', sightMoon);
}
