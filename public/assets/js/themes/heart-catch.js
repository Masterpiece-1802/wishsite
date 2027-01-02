/**
 * WishSite v20 — public/assets/js/themes/heart-catch.js
 * Template 40: Catch-the-Hearts Mini-Game — tap 8 falling hearts to unlock the secret note!
 */
export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const GOAL = 8;

  const root = document.createElement('div');
  root.className = 'hc-root';
  root.innerHTML = `
    <p class="hc-eyebrow">${hi ? 'मिनी-गेम • दिल पकड़ो' : 'MINI-GAME • CATCH THE HEARTS'}</p>
    <h1 class="hc-title"></h1>
    <p class="hc-score" id="hc-score">0 / ${GOAL} ❤️</p>
    <div class="hc-arena" id="hc-arena" aria-label="Tap falling hearts"></div>
    <button type="button" class="hc-skip" id="hc-skip">${hi ? 'सीधे संदेश खोलें →' : 'Skip game & reveal note →'}</button>
    <section class="hc-card" id="hc-card" hidden>
      <p class="hc-msg" id="hc-msg"></p>
      <p class="hc-from" id="hc-from"></p>
      <div id="hc-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.hc-title').textContent = site.title || (hi ? `${site.recipientName} के लिए ${GOAL} दिल` : `Catch ${GOAL} Hearts, ${site.recipientName}!`);
  root.querySelector('#hc-msg').textContent = site.message;
  root.querySelector('#hc-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#hc-gallery').appendChild(gal);

  const arena = root.querySelector('#hc-arena');
  const scoreEl = root.querySelector('#hc-score');
  const card = root.querySelector('#hc-card');
  const skip = root.querySelector('#hc-skip');
  let caught = 0;
  let timer = 0;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    clearInterval(timer);
    skip.hidden = true;
    scoreEl.textContent = hi ? `जीत गए! ${GOAL} / ${GOAL} 🎉` : `Unlocked! ${GOAL} / ${GOAL} 🎉`;
    arena.innerHTML = `<div class="hc-won">💖✨</div>`;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 95, colors: ['#fb7185', '#fde047', '#ffffff', '#e11d48'] });
    window.WishSiteMascot?.react('love', hi ? 'सभी दिल पकड़ लिए! प्यारा संदेश अनलॉक 💖' : 'You caught them all! Message unlocked 💖', 4000);
    card.hidden = false;
    setTimeout(() => card.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 250);
  };

  skip.addEventListener('click', finish);

  const spawn = () => {
    if (done || !arena.isConnected) { clearInterval(timer); return; }
    const h = document.createElement('button');
    h.type = 'button';
    h.className = 'hc-heart';
    h.textContent = ['💖', '💗', '💘', '❤️', '💝'][Math.floor(Math.random() * 5)];
    h.style.left = `${8 + Math.random() * 78}%`;
    h.setAttribute('aria-label', 'Catch heart');
    h.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (done || h.dataset.hit) return;
      h.dataset.hit = '1';
      h.remove();
      caught += 1;
      scoreEl.textContent = `${caught} / ${GOAL} ❤️`;
      fx.playChime('pop');
      if (caught >= GOAL) finish();
    });
    arena.appendChild(h);
    setTimeout(() => h.remove(), 3400);
  };
  spawn();
  timer = setInterval(spawn, 820);
}
