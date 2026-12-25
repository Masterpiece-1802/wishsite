/**
 * Step 24 — public/assets/js/themes/runaway-proposal.js
 * Template 13: Runaway "No" Button — the viral proposal/ask-out card where "No" flees & shrinks while "Yes" grows!
 */

const COPY = {
  en: {
    eyebrow: 'A very important question for',
    defaultQ: 'Will you be mine forever? 💘',
    yes: 'Yes, forever! ❤️',
    no: 'No',
    tease: ['Are you sure? 🥺', 'Try clicking Yes instead!', 'Pretty please? 🌸', 'The No button is shy!', 'Just say Yes already! 😂', 'Resistance is futile 💖'],
    yay: 'YAY! BEST ANSWER EVER! 🎉💍',
  },
  hi: {
    eyebrow: 'एक बहुत ज़रूरी सवाल',
    defaultQ: 'क्या तुम हमेशा मेरे साथ रहोगे? 💘',
    yes: 'हाँ, बिल्कुल! ❤️',
    no: 'नहीं',
    tease: ['सच में? 🥺', '"हाँ" वाला बटन प्यारा है!', 'प्लीज़ मान जाओ ना! 🌸', '"नहीं" बटन भाग गया!', 'अब हाँ दबा ही दो! 😂'],
    yay: 'वाह! सबसे प्यारा जवाब! 🎉💍',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const question = (site.custom && site.custom.question) || c.defaultQ;
  const yesLabel = (site.custom && site.custom.yesText) || c.yes;
  const noLabel = (site.custom && site.custom.noText) || c.no;

  const root = document.createElement('div');
  root.className = 'rp-root';
  root.innerHTML = `
    <section class="rp-card" id="rp-ask">
      <div class="rp-hearts" aria-hidden="true">💘</div>
      <p class="rp-eyebrow"></p>
      <h1 class="rp-name"></h1>
      <p class="rp-question"></p>
      <p class="rp-tease" id="rp-tease" aria-live="polite"></p>
      <div class="rp-arena" id="rp-arena">
        <button type="button" class="rp-yes" id="rp-yes"></button>
        <button type="button" class="rp-no" id="rp-no"></button>
      </div>
    </section>

    <section class="rp-celebrate" id="rp-yay" hidden>
      <div class="rp-yay-emoji" aria-hidden="true">💍🎉</div>
      <h1 class="rp-yay-title">${c.yay}</h1>
      <article class="rp-letter">
        <p class="rp-message" id="rp-msg"></p>
        <p class="rp-from" id="rp-from"></p>
      </article>
      <div id="rp-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.rp-eyebrow').textContent = c.eyebrow;
  root.querySelector('.rp-name').textContent = site.title || site.recipientName;
  root.querySelector('.rp-question').textContent = question;
  root.querySelector('#rp-yes').textContent = yesLabel;
  root.querySelector('#rp-no').textContent = noLabel;
  root.querySelector('#rp-msg').textContent = site.message;
  root.querySelector('#rp-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gal = api.createGallery();
  if (gal) root.querySelector('#rp-gallery-slot').appendChild(gal);

  const arena = root.querySelector('#rp-arena');
  const yesBtn = root.querySelector('#rp-yes');
  const noBtn = root.querySelector('#rp-no');
  const teaseEl = root.querySelector('#rp-tease');
  let dodges = 0;

  function dodge() {
    dodges += 1;
    const rect = arena.getBoundingClientRect();
    const maxX = Math.max(20, rect.width - 110);
    const maxY = Math.max(20, rect.height - 48);
    noBtn.style.position = 'absolute';
    noBtn.style.left = `${Math.floor(Math.random() * maxX)}px`;
    noBtn.style.top = `${Math.floor(Math.random() * maxY)}px`;
    const noScale = Math.max(0.55, 1 - dodges * 0.08);
    const yesScale = Math.min(1.55, 1 + dodges * 0.11);
    noBtn.style.transform = `scale(${noScale})`;
    yesBtn.style.transform = `scale(${yesScale})`;
    teaseEl.textContent = c.tease[(dodges - 1) % c.tease.length];
    fx.playChime('pop');
    fx.vibrate(10);
  }

  noBtn.addEventListener('pointerenter', dodge);
  noBtn.addEventListener('click', (e) => { e.preventDefault(); dodge(); });

  yesBtn.addEventListener('click', () => {
    root.querySelector('#rp-ask').hidden = true;
    root.querySelector('#rp-yay').hidden = false;
    fx.playChime('fanfare');
    fx.launchFireworks(5);
    fx.burstConfetti({ count: 110 });
  });
}
