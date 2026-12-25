/**
 * Step 23 — public/assets/js/themes/fortune-card.js
 * Template 3: Fortune Card — velvet starlit 3D flipping tarot cards revealing blessings & message.
 */

const COPY = {
  en: {
    eyebrow: 'Written in the stars for',
    hint: 'Tap each card to reveal your fortune ✨',
    cardLabel: ['Love & Joy', 'New Adventures', 'Your Blessing'],
    tapToFlip: 'Tap to flip',
    defaults: [
      'A beautiful surprise arrives sooner than you expect.',
      'Your boldest leap this year opens doors you never imagined.',
      'May every room you enter grow warmer simply because you are there.',
    ],
  },
  hi: {
    eyebrow: 'सितारों में लिखा है',
    hint: 'हर कार्ड टैप करें और अपना भाग्य देखें ✨',
    cardLabel: ['प्यार और ख़ुशी', 'नए सफ़र', 'आपका आशीर्वाद'],
    tapToFlip: 'पलटने के लिए टैप करें',
    defaults: [
      'जल्द ही कोई खूबसूरत सरप्राइज़ आपका इंतज़ार कर रहा है।',
      'इस साल आपकी हिम्मत नई कामयाबी के दरवाज़े खोलेगी।',
      'जहाँ आप जाएँ, वहाँ आपकी मुस्कान से रोशनी फैल जाए।',
    ],
  },
};

const CARD_ICONS = ['🌙', '✨', '🌟'];

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const lines = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length
    ? site.custom.lines
    : c.defaults;

  const root = document.createElement('div');
  root.className = 'fc-root';
  root.innerHTML = `
    <p class="fc-eyebrow"></p>
    <h1 class="fc-title"></h1>
    <p class="fc-hint"></p>
    <div class="fc-deck" id="fc-deck"></div>
    <section class="fc-reveal" id="fc-reveal" hidden>
      <article class="fc-scroll">
        <p class="fc-message" id="fc-message"></p>
        <p class="fc-from" id="fc-from"></p>
      </article>
      <div id="fc-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.fc-eyebrow').textContent = c.eyebrow;
  root.querySelector('.fc-title').textContent = site.title || site.recipientName;
  root.querySelector('.fc-hint').textContent = c.hint;
  root.querySelector('#fc-message').textContent = site.message;
  root.querySelector('#fc-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#fc-gallery-slot').appendChild(gallery);

  const deck = root.querySelector('#fc-deck');
  const reveal = root.querySelector('#fc-reveal');
  let flipped = 0;

  for (let i = 0; i < 3; i += 1) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'fc-card';
    card.setAttribute('aria-pressed', 'false');
    card.innerHTML = `
      <span class="fc-card__inner">
        <span class="fc-face fc-face--front">
          <span class="fc-ornament">${CARD_ICONS[i]}</span>
          <span class="fc-card-name">${c.cardLabel[i]}</span>
          <span class="fc-tap">${c.tapToFlip}</span>
        </span>
        <span class="fc-face fc-face--back">
          <span class="fc-num">0${i + 1}</span>
          <span class="fc-fortune"></span>
        </span>
      </span>
    `;
    card.querySelector('.fc-fortune').textContent = lines[i % lines.length];
    card.addEventListener('click', () => {
      if (card.classList.contains('is-flipped')) return;
      card.classList.add('is-flipped');
      card.setAttribute('aria-pressed', 'true');
      const rect = card.getBoundingClientRect();
      fx.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, '#ffd06b', 20);
      fx.playChime('flip');
      fx.vibrate(12);
      flipped += 1;
      if (flipped === 3) {
        reveal.hidden = false;
        fx.playChime('fanfare');
        fx.burstConfetti({ count: 70, colors: ['#ffd06b', '#fff5d6', '#c084fc', '#f472b6'] });
        setTimeout(() => reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 350);
      }
    });
    deck.appendChild(card);
  }
}
