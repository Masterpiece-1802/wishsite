/**
 * WishSite v7 — public/assets/js/themes/diwali-diyas.js
 * Template 25: Light the Diyas — interactive courtyard where tapping clay diyas illuminates
 * warm flames, marigold petals & a glowing rangoli wish finale.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const count = 7;

  const root = document.createElement('div');
  root.className = 'dd-root';
  root.innerHTML = `
    <p class="dd-eyebrow">${hi ? 'शुभ दीपावली • रोशनी का जश्न' : 'Festival of Lights • Tap to Illuminate'}</p>
    <h1 class="dd-title"></h1>
    <p class="dd-sub" id="dd-status">${hi ? 'सारे 7 दीये जलाएँ और उजाला फैलाएँ 🪔' : 'Light all 7 clay diyas to unlock your blessing 🪔'}</p>
    <div class="dd-rangoli" id="dd-rangoli" aria-hidden="true"></div>
    <div class="dd-courtyard" id="dd-courtyard"></div>
    <button type="button" class="dd-btn" id="dd-all">${hi ? '✨ सारे दीये एक साथ जलाएँ' : '✨ Light every diya'}</button>
    <section class="dd-reveal" id="dd-reveal" hidden>
      <div class="dd-card">
        <p class="dd-msg" id="dd-msg"></p>
        <p class="dd-from" id="dd-from"></p>
      </div>
      <div id="dd-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.dd-title').textContent = site.title || (hi ? `शुभ दीपावली, ${site.recipientName}!` : `Happy Diwali, ${site.recipientName}!`);
  root.querySelector('#dd-msg').textContent = site.message;
  root.querySelector('#dd-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gal = api.createGallery();
  if (gal) root.querySelector('#dd-gallery').appendChild(gal);

  const yard = root.querySelector('#dd-courtyard');
  const status = root.querySelector('#dd-status');
  const rangoli = root.querySelector('#dd-rangoli');
  const reveal = root.querySelector('#dd-reveal');
  const allBtn = root.querySelector('#dd-all');
  let lit = 0;
  const diyas = [];

  const ignite = (btn) => {
    if (btn.classList.contains('is-lit')) return;
    btn.classList.add('is-lit');
    btn.setAttribute('aria-pressed', 'true');
    lit += 1;
    const rect = btn.getBoundingClientRect();
    fx.burstAt(rect.left + rect.width / 2, rect.top + 10, '#fbbf24', 18);
    fx.playChime('sparkle');
    fx.vibrate(12);
    rangoli.style.opacity = String(0.18 + (lit / count) * 0.82);
    root.style.setProperty('--dd-glow', String((lit / count).toFixed(2)));
    status.textContent = lit < count
      ? (hi ? `${lit}/${count} दीये जल चुके हैं ✨` : `${lit} of ${count} diyas glowing ✨`)
      : (hi ? 'पूरा आँगन रोशन हो गया! शुभ दीपावली 🎆' : 'Every corner glows with light! ✨');
    if (lit === count) {
      allBtn.hidden = true;
      reveal.hidden = false;
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 95, colors: ['#fbbf24', '#f97316', '#f43f5e', '#fde68a'] });
      setTimeout(() => reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 350);
    }
  };

  for (let i = 0; i < count; i += 1) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dd-diya';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `Diya ${i + 1}`);
    b.innerHTML = `<span class="dd-flame"></span><span class="dd-bowl"></span>`;
    b.addEventListener('click', () => ignite(b));
    yard.appendChild(b);
    diyas.push(b);
  }

  allBtn.addEventListener('click', () => {
    diyas.forEach((b, i) => setTimeout(() => ignite(b), fx.prefersReduced() ? 0 : i * 160));
  });
}
