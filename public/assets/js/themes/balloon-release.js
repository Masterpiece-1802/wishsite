/**
 * Step 23 — public/assets/js/themes/balloon-release.js
 * Template 7: Balloon Release — write a wish on a glowing sky lantern & float it into aurora sky.
 */

const COPY = {
  en: {
    eyebrow: 'Make a secret wish',
    hint: 'Write one wish you want to come true — then send it soaring into the sky.',
    placeholder: 'e.g. Endless laughter, peace & bright days…',
    release: '🏮 Release lantern',
    sent: 'Your wish is drifting among the stars ✨',
    again: 'Release another',
    defaultWish: 'Endless joy & love',
  },
  hi: {
    eyebrow: 'एक दुआ लिखें',
    hint: 'अपनी एक इच्छा लिखें — फिर उसे तारों भरे आकाश में उड़ता देखें।',
    placeholder: 'जैसे ख़ुशियाँ, सेहत और नया सफ़र…',
    release: '🏮 लालटेन छोड़ें',
    sent: 'आपकी इच्छा तारों के बीच पहुँच गई ✨',
    again: 'एक और छोड़ें',
    defaultWish: 'ढेर सारी ख़ुशियाँ',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;

  const root = document.createElement('div');
  root.className = 'br-root';
  root.innerHTML = `
    <div class="br-sky" id="br-sky" aria-hidden="true"></div>
    <section class="br-content">
      <p class="br-eyebrow"></p>
      <h1 class="br-title"></h1>
      <p class="br-hint">${c.hint}</p>

      <form class="br-form" id="br-form">
        <input type="text" id="br-input" maxlength="80" placeholder="${c.placeholder}" class="br-input" />
        <button type="submit" class="br-btn">${c.release}</button>
      </form>
      <p class="br-status" id="br-status" role="status" aria-live="polite"></p>

      <article class="br-card" id="br-card" hidden>
        <p class="br-message" id="br-message"></p>
        <p class="br-from" id="br-from"></p>
      </article>
      <div id="br-gallery-slot" hidden></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.br-eyebrow').textContent = c.eyebrow;
  root.querySelector('.br-title').textContent = site.title || site.recipientName;
  root.querySelector('#br-message').textContent = site.message;
  root.querySelector('#br-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const galSlot = root.querySelector('#br-gallery-slot');
  const gallery = api.createGallery();
  if (gallery) galSlot.appendChild(gallery);

  const sky = root.querySelector('#br-sky');
  const card = root.querySelector('#br-card');
  const status = root.querySelector('#br-status');
  const input = root.querySelector('#br-input');

  function spawnLantern(text) {
    const el = document.createElement('div');
    el.className = 'br-lantern';
    el.style.left = `${14 + Math.random() * 64}%`;
    el.innerHTML = `<span class="br-lantern__glow"></span><span class="br-lantern__txt"></span>`;
    el.querySelector('.br-lantern__txt').textContent = text;
    sky.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  }

  root.querySelector('#br-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wish = input.value.trim() || c.defaultWish;
    spawnLantern(wish);
    fx.playChime('sparkle');
    fx.vibrate(14);
    fx.burstConfetti({ count: 35, colors: ['#fde68a', '#fbbf24', '#fb7185', '#ffffff'] });
    input.value = '';
    status.textContent = c.sent;
    card.hidden = false;
    galSlot.hidden = false;
    setTimeout(() => card.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth', block: 'center' }), 700);
  });
}
