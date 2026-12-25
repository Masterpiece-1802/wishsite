/**
 * Step 23 — public/assets/js/themes/countdown-reveal.js
 * Template 10: Countdown Reveal — dramatic countdown + live canvas fireworks finale.
 */

const COPY = {
  en: {
    eyebrow: 'Get ready to celebrate',
    instantCta: '🎆 Start the Countdown',
    days: 'Days',
    hrs: 'Hrs',
    min: 'Min',
    sec: 'Sec',
    boom: 'HAPPY CELEBRATION! 🎉',
  },
  hi: {
    eyebrow: 'जश्न की उलटी गिनती',
    instantCta: '🎆 काउंटडाउन शुरू करें',
    days: 'दिन',
    hrs: 'घंटे',
    min: 'मिनट',
    sec: 'सेकंड',
    boom: 'जश्न मुबारक! 🎉',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const label = (site.custom && site.custom.eventLabel) || c.eyebrow;

  const targetTs = site.revealDate
    ? new Date(site.revealDate.length === 10 ? `${site.revealDate}T00:00:00` : site.revealDate).getTime()
    : 0;
  const isFuture = targetTs && targetTs > Date.now() && !api.isDemo;

  const root = document.createElement('div');
  root.className = 'cd-root';
  root.innerHTML = `
    <section class="cd-counter-screen" id="cd-counter">
      <p class="cd-eyebrow"></p>
      <h1 class="cd-title"></h1>
      <div class="cd-grid" id="cd-grid" hidden>
        <div class="cd-box"><span id="cd-d">0</span><small>${c.days}</small></div>
        <div class="cd-box"><span id="cd-h">00</span><small>${c.hrs}</small></div>
        <div class="cd-box"><span id="cd-m">00</span><small>${c.min}</small></div>
        <div class="cd-box"><span id="cd-s">00</span><small>${c.sec}</small></div>
      </div>
      <div class="cd-big-num" id="cd-big" hidden>3</div>
      <button type="button" class="cd-btn" id="cd-start">${c.instantCta}</button>
    </section>

    <section class="cd-reveal" id="cd-reveal" hidden>
      <p class="cd-eyebrow">${c.boom}</p>
      <h1 class="cd-title cd-title--big"></h1>
      <article class="cd-card">
        <p class="cd-message" id="cd-message"></p>
        <p class="cd-from" id="cd-from"></p>
      </article>
      <div id="cd-gallery-slot"></div>
      <button type="button" class="cd-btn cd-fire-btn" id="cd-more-fw">🎆 Launch more fireworks</button>
    </section>
  `;
  stage.appendChild(root);

  root.querySelectorAll('.cd-eyebrow')[0].textContent = label;
  root.querySelectorAll('.cd-title')[0].textContent = site.title || site.recipientName;
  root.querySelector('.cd-title--big').textContent = site.title || site.recipientName;
  root.querySelector('#cd-message').textContent = site.message;
  root.querySelector('#cd-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#cd-gallery-slot').appendChild(gallery);

  const counterScreen = root.querySelector('#cd-counter');
  const revealScreen = root.querySelector('#cd-reveal');
  const grid = root.querySelector('#cd-grid');
  const big = root.querySelector('#cd-big');
  const startBtn = root.querySelector('#cd-start');
  let timer = 0;

  function celebrate() {
    clearInterval(timer);
    counterScreen.hidden = true;
    revealScreen.hidden = false;
    fx.playChime('boom');
    fx.playChime('fanfare');
    fx.launchFireworks(6);
    fx.burstConfetti({ count: 90 });
  }

  if (isFuture) {
    grid.hidden = false;
    startBtn.hidden = !api.isPreview;
    startBtn.textContent = 'Preview reveal anyway';
    const paint = () => {
      const diff = Math.max(0, targetTs - Date.now());
      root.querySelector('#cd-d').textContent = String(Math.floor(diff / 86400000));
      root.querySelector('#cd-h').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      root.querySelector('#cd-m').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      root.querySelector('#cd-s').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      if (diff <= 0) celebrate();
    };
    paint();
    timer = setInterval(paint, 1000);
    startBtn.addEventListener('click', celebrate);
  } else {
    startBtn.addEventListener('click', () => {
      startBtn.hidden = true;
      big.hidden = false;
      let n = 3;
      big.textContent = String(n);
      fx.playChime('pop');
      timer = setInterval(() => {
        n -= 1;
        if (n <= 0) {
          celebrate();
        } else {
          big.textContent = String(n);
          fx.playChime('pop');
          fx.vibrate(18);
        }
      }, fx.prefersReduced() ? 250 : 750);
    });
  }

  root.querySelector('#cd-more-fw').addEventListener('click', () => {
    fx.playChime('boom');
    fx.launchFireworks(5);
  });

  return () => clearInterval(timer);
}
