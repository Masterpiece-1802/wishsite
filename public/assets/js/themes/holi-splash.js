/**
 * WishSite v7 — public/assets/js/themes/holi-splash.js
 * Template 29: Holi Color Splash — interactive gulal color bursts on canvas revealing your wish.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const colors = ['#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ef4444'];

  const root = document.createElement('div');
  root.className = 'hs-root';
  root.innerHTML = `
    <p class="hs-eyebrow">${hi ? 'रंगों का त्योहार • होली है!' : 'Festival of Colors • Tap to Splash'}</p>
    <h1 class="hs-title"></h1>
    <p class="hs-sub" id="hs-sub">${hi ? 'कैनवास पर 5 बार रंग उड़ाएँ और संदेश खोलें 🎨' : 'Splash 5 bursts of gulal color to uncover your wish 🎨'}</p>
    <div class="hs-canvas-wrap">
      <canvas id="hs-canvas" width="600" height="360" role="button" tabindex="0" aria-label="${hi ? 'गुलाल उड़ाने के लिए टैप करें' : 'Tap to splash gulal colors'}"></canvas>
      <div class="hs-hint-badge" id="hs-count">0 / 5</div>
    </div>
    <section class="hs-reveal" id="hs-reveal" hidden>
      <article class="hs-card">
        <p class="hs-msg" id="hs-msg"></p>
        <p class="hs-from" id="hs-from"></p>
      </article>
      <div id="hs-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.hs-title').textContent = site.title || (hi ? `होली मुबारक, ${site.recipientName}!` : `Happy Holi, ${site.recipientName}!`);
  root.querySelector('#hs-msg').textContent = site.message;
  root.querySelector('#hs-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#hs-gallery').appendChild(gal);

  const cv = root.querySelector('#hs-canvas');
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(27,14,36,0.32)';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hi ? 'यहाँ टैप करें 🎨' : 'Tap anywhere to splash gulal!', cv.width / 2, cv.height / 2);

  let splashes = 0;
  const counter = root.querySelector('#hs-count');
  const reveal = root.querySelector('#hs-reveal');

  const splashAt = (clientX, clientY) => {
    const r = cv.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * cv.width;
    const y = ((clientY - r.top) / r.height) * cv.height;
    const col = colors[splashes % colors.length];
    for (let i = 0; i < 28; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 68;
      const rad = 6 + Math.random() * 24;
      ctx.globalAlpha = 0.25 + Math.random() * 0.55;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    splashes += 1;
    fx.playChime('pop');
    fx.burstAt(clientX, clientY, col, 16);
    counter.textContent = `${Math.min(5, splashes)} / 5`;
    if (splashes >= 5 && reveal.hidden) {
      reveal.hidden = false;
      root.querySelector('#hs-sub').textContent = hi ? 'रंग-बिरंगी होली की हार्दिक शुभकामनाएँ! 🎉' : 'Your world just turned colorful! 🎉';
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 95, colors });
      setTimeout(() => reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 260);
    }
  };

  cv.addEventListener('pointerdown', (e) => splashAt(e.clientX, e.clientY));
  cv.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      splashAt(r.left + r.width / 2, r.top + r.height / 2);
    }
  });
}
