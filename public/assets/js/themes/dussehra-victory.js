/**
 * WishSite v10 — public/assets/js/themes/dussehra-victory.js
 * Template 34: Dussehra Victory — Aim & fire Ram's golden arrow to light Ravan Dahan sparks & throw marigolds!
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';

  const root = document.createElement('div');
  root.className = 'dv-root';
  root.innerHTML = `
    <p class="dv-eyebrow">${hi ? 'विजयादशमी • बुराई पर अच्छाई की जीत' : 'Vijayadashami · Triumph of Light'}</p>
    <h1 class="dv-title"></h1>
    <p class="dv-sub" id="dv-sub">${hi ? 'धनुष पर टैप कर सुनहरा बाण चलाएँ और रावण दहन करें 🏹' : 'Tap the golden bow to fire the arrow & light the night 🏹'}</p>

    <div class="dv-arena" id="dv-arena">
      <button type="button" class="dv-bow" id="dv-bow" aria-label="${hi ? 'सुनहरा बाण चलाएँ' : 'Fire golden arrow'}">🏹</button>
      <div class="dv-arrow" id="dv-arrow" aria-hidden="true">➵</div>
      <div class="dv-target" id="dv-target" aria-hidden="true">
        <span class="dv-effigy">🔥</span>
        <small>${hi ? 'अहंकार व चिंता' : 'Doubts & Worries'}</small>
      </div>
    </div>

    <div class="dv-actions" id="dv-marigold-wrap" hidden>
      <button type="button" class="dv-btn dv-btn--gold" id="dv-marigold">${hi ? '🌼 गेंदे के फूल बरसाएँ' : '🌼 Shower Marigolds'}</button>
    </div>

    <section class="dv-reveal" id="dv-reveal" hidden>
      <article class="dv-card">
        <p class="dv-msg" id="dv-msg"></p>
        <p class="dv-from" id="dv-from"></p>
      </article>
      <div id="dv-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.dv-title').textContent = site.title || (hi ? `शुभ दशहरा, ${site.recipientName}!` : `Happy Dussehra, ${site.recipientName}!`);
  root.querySelector('#dv-msg').textContent = site.message || (hi ? 'अधर्म पर धर्म और अँधेरे पर प्रकाश की सदा विजय हो।' : 'May light triumph over every shadow and bring bold new beginnings!');
  root.querySelector('#dv-from').textContent = site.senderName ? `— ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#dv-gallery').appendChild(gal);

  let fired = false;
  const bow = root.querySelector('#dv-bow');
  const arrow = root.querySelector('#dv-arrow');
  const target = root.querySelector('#dv-target');
  const reveal = root.querySelector('#dv-reveal');
  const sub = root.querySelector('#dv-sub');

  bow.addEventListener('click', () => {
    if (fired) return;
    fired = true;
    arrow.classList.add('is-flying');
    fx.playChime('whoosh');
    setTimeout(() => {
      target.classList.add('is-lit');
      fx.playChime('boom');
      fx.playChime('fanfare');
      fx.launchFireworks(5);
      fx.burstConfetti({ count: 95, colors: ['#fde047', '#fb923c', '#f59e0b', '#dc2626'] });
      window.WishSiteMascot?.react('happy', hi ? 'शुभ दशहरा! बुराई पर विजय! 🏹🎉' : 'Shubh Dussehra! Victory! 🏹🎉', 4200);
      sub.textContent = hi ? 'जय श्री राम! अच्छाई की विजय हुई ✨' : 'Victory of light! Wishing you a radiant year ahead ✨';
      root.querySelector('#dv-marigold-wrap').hidden = false;
      reveal.hidden = false;
      reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
    }, 450);
  });

  root.querySelector('#dv-marigold').addEventListener('click', () => {
    fx.playChime('sparkle');
    fx.burstConfetti({ count: 75, colors: ['#f59e0b', '#fbbf24', '#ea580c', '#fde68a'] });
  });
}
