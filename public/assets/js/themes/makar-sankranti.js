/**
 * WishSite v12 — public/assets/js/themes/makar-sankranti.js
 * Template 35: Makar Sankranti Patang — interactive kite-flying sky arena ("Kai Po Che!"),
 * golden manjha spool & Til-Gul blessing finale (EN + HI).
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';

  const root = document.createElement('div');
  root.className = 'ms-root';
  root.innerHTML = `
    <p class="ms-eyebrow">${hi ? 'मकर संक्रांति • उत्तरायण उत्सव' : 'Makar Sankranti · Uttarayan Celebration'}</p>
    <h1 class="ms-title"></h1>
    <p class="ms-sub" id="ms-sub">${hi ? 'पतंग को 5 बार खींचें और आसमान में ऊँचा उड़ाएँ 🪁' : 'Pull the firki 5 times to fly your kite sky-high 🪁'}</p>

    <div class="ms-sky" id="ms-sky">
      <div class="ms-sun" aria-hidden="true"></div>
      <div class="ms-cloud ms-cloud--1" aria-hidden="true">☁️</div>
      <div class="ms-cloud ms-cloud--2" aria-hidden="true">☁️</div>
      <svg class="ms-string" viewBox="0 0 320 260" preserveAspectRatio="none" aria-hidden="true">
        <path id="ms-thread" d="M 160 250 Q 150 210 160 185" stroke="#fde047" stroke-width="2.5" fill="none" stroke-dasharray="6 4"/>
      </svg>
      <div class="ms-kite" id="ms-kite" aria-hidden="true">🪁</div>
      <div class="ms-rival" id="ms-rival" aria-hidden="true">🪁</div>
      <div class="ms-badge" id="ms-alt">0m / 100m</div>
    </div>

    <div class="ms-controls">
      <button type="button" class="ms-btn" id="ms-pull">${hi ? '🧵 ढील दें / पतंग उड़ाएँ!' : '🧵 Pull Firki & Fly Higher!'}</button>
    </div>

    <section class="ms-reveal" id="ms-reveal" hidden>
      <div class="ms-tilgul">
        <strong>${hi ? '🎉 काई पो चे! तिल-गुड़ घ्या, गोड गोड बोला 💛' : '🎉 Kai Po Che! Sweet wishes & soaring skies 💛'}</strong>
      </div>
      <article class="ms-card">
        <p class="ms-msg" id="ms-msg"></p>
        <p class="ms-from" id="ms-from"></p>
      </article>
      <div id="ms-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  const heading = (api.chapterIndex === 0 && site.title)
    ? site.title
    : (hi ? `शुभ मकर संक्रांति, ${site.recipientName}!` : `Happy Makar Sankranti, ${site.recipientName}!`);
  root.querySelector('.ms-title').textContent = heading;
  root.querySelector('#ms-msg').textContent = site.message || (hi
    ? 'आपका जीवन पतंग की तरह ऊँचाइयों को छुए और तिल-गुड़ जैसी मिठास हमेशा बनी रहे।'
    : 'May your dreams soar higher than the brightest kite and every day stay warm and sweet.');
  root.querySelector('#ms-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gal = api.createGallery();
  if (gal) root.querySelector('#ms-gallery').appendChild(gal);

  let pulls = 0;
  const kite = root.querySelector('#ms-kite');
  const rival = root.querySelector('#ms-rival');
  const thread = root.querySelector('#ms-thread');
  const alt = root.querySelector('#ms-alt');
  const sub = root.querySelector('#ms-sub');
  const pullBtn = root.querySelector('#ms-pull');
  const reveal = root.querySelector('#ms-reveal');

  const flyStep = () => {
    if (pulls >= 5) return;
    pulls += 1;
    const pct = pulls / 5;
    const topPx = 175 - pct * 138;
    const leftPct = 50 + (pulls % 2 === 0 ? -12 : 12) * (1 - pct * 0.4);
    kite.style.top = `${topPx}px`;
    kite.style.left = `${leftPct}%`;
    kite.style.transform = `translate(-50%,-50%) rotate(${pulls % 2 === 0 ? -16 : 16}deg) scale(${1 + pct * 0.25})`;
    thread.setAttribute('d', `M 160 250 Q ${leftPct > 50 ? 210 : 110} ${215 - pct * 40} ${(leftPct / 100) * 320} ${topPx + 12}`);
    alt.textContent = `${Math.round(pct * 100)}m / 100m`;
    fx.playChime(pulls === 5 ? 'fanfare' : 'whoosh');
    fx.vibrate(16);

    if (pulls < 5) {
      sub.textContent = hi ? `वाह! ${5 - pulls} बार और खींचें…` : `Soaring! ${5 - pulls} more pull${5 - pulls === 1 ? '' : 's'} to Kai Po Che!`;
    } else {
      rival.classList.add('is-cut');
      pullBtn.textContent = hi ? '🎉 काई पो चे!' : '🎉 Kai Po Che!';
      pullBtn.disabled = true;
      sub.textContent = hi ? 'आपकी पतंग सबसे ऊँची उड़ गई! 🪁✨' : 'You won the sky! Til-gul & blessings unlocked 🪁✨';
      fx.launchFireworks(4);
      fx.burstConfetti({ count: 95, colors: ['#fbbf24', '#f97316', '#ec4899', '#38bdf8', '#fde68a'] });
      reveal.hidden = false;
      setTimeout(() => reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 350);
    }
  };

  pullBtn.addEventListener('click', flyStep);
  root.querySelector('#ms-sky').addEventListener('click', flyStep);
}
