/**
 * WishSite v20 — public/assets/js/themes/cake-slice.js
 * Template 39: Swipe-to-Cut Celebration Cake — drag or tap the knife across the cake to slice it!
 */
export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const root = document.createElement('div');
  root.className = 'cs-root';
  root.innerHTML = `
    <p class="cs-eyebrow">${hi ? 'स्वाद भरा जश्न • केक कटिंग' : 'INTERACTIVE CELEBRATION • CAKE SLICE'}</p>
    <h1 class="cs-title"></h1>
    <p class="cs-sub" id="cs-sub">${hi ? 'चाकू को केक पर स्वाइप करें या टैप करें 🔪' : 'Swipe or tap across the cake to cut the first slice 🔪'}</p>
    <div class="cs-stage" id="cs-stage" role="button" tabindex="0" aria-label="Swipe or tap to slice cake">
      <div class="cs-half cs-left"><img src="/assets/images/demo/cake-stage.webp" alt="" width="240" height="240" draggable="false" /></div>
      <div class="cs-half cs-right"><img src="/assets/images/demo/cake-stage.webp" alt="" width="240" height="240" draggable="false" /></div>
      <div class="cs-blade" id="cs-blade" aria-hidden="true">🔪</div>
      <div class="cs-line" aria-hidden="true"></div>
    </div>
    <section class="cs-card" id="cs-card" hidden>
      <p class="cs-msg" id="cs-msg"></p>
      <p class="cs-from" id="cs-from"></p>
      <div id="cs-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.cs-title').textContent = site.title || (hi ? `हैप्पी सेलिब्रेशन, ${site.recipientName}!` : `Cut Your Cake, ${site.recipientName}!`);
  root.querySelector('#cs-msg').textContent = site.message;
  root.querySelector('#cs-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#cs-gallery').appendChild(gal);

  const area = root.querySelector('#cs-stage');
  const card = root.querySelector('#cs-card');
  let startX = 0;
  let sliced = false;
  const doSlice = () => {
    if (sliced) return;
    sliced = true;
    area.classList.add('is-sliced');
    root.querySelector('#cs-sub').textContent = hi ? 'केक कट गया! दुआ माँगो 🎉' : 'Perfect slice! Make a wish 🎉';
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 95, colors: ['#ff4b8b', '#fde047', '#ffffff', '#f472b6'] });
    window.WishSiteMascot?.react('happy', hi ? 'वाह! परफेक्ट स्लाइस! दुआ माँगो 🎉' : 'Yay! Perfect slice! Make a wish 🎉', 4000);
    card.hidden = false;
    setTimeout(() => card.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 300);
  };
  area.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  area.addEventListener('pointermove', (e) => { if (startX && Math.abs(e.clientX - startX) > 36) doSlice(); });
  area.addEventListener('pointerup', () => { startX = 0; });
  area.addEventListener('click', doSlice);
  area.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') doSlice(); });
}
