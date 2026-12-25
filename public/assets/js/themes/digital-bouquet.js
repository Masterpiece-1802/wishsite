/**
 * Step 24 — public/assets/js/themes/digital-bouquet.js
 * Template 14: Digital Bouquet — beats TaDaYoo! Interactive wrapped bouquet where every flower hides a note.
 */

const FLOWERS = [
  { emoji: '🌹', color: '#e11d48', name: 'Red Rose' },
  { emoji: '🌷', color: '#ec4899', name: 'Pink Tulip' },
  { emoji: '🌻', color: '#f59e0b', name: 'Sunflower' },
  { emoji: '🌺', color: '#db2777', name: 'Hibiscus' },
  { emoji: '🌼', color: '#eab308', name: 'Daisy' },
  { emoji: '🪻', color: '#8b5cf6', name: 'Lavender' },
];

const COPY = {
  en: {
    eyebrow: 'Hand-picked bouquet for',
    hint: 'Tap each flower to reveal its secret note 🌸',
    readAll: 'Read full note card',
    defaults: [
      'A rose for the warmth you bring into every room.',
      'A tulip for every smile we have shared.',
      'A sunflower because you brighten even gray days.',
      'A blossom for your endless kindness.',
      'A daisy for pure joy and laughter.',
      'Lavender for calm mornings ahead.',
    ],
  },
  hi: {
    eyebrow: 'आपके लिए चुना हुआ गुलदस्ता',
    hint: 'हर फूल टैप करके उसका छिपा संदेश पढ़ें 🌸',
    readAll: 'पूरा कार्ड पढ़ें',
    defaults: [
      'यह गुलाब आपकी प्यारी मुस्कान के नाम।',
      'यह ट्यूलिप हमारे हर हँसी भरे पल के नाम।',
      'यह सूरजमुखी क्योंकि आप हर दिन रोशन करते हैं।',
      'यह फूल आपके सोने जैसे दिल के नाम।',
      'यह डेज़ी हमेशा ख़ुशियों से भरे सफ़र के नाम।',
      'यह लैवेंडर आपके शांत और सुकून भरे कल के नाम।',
    ],
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const lines = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length ? site.custom.lines : c.defaults;

  const root = document.createElement('div');
  root.className = 'db-root';
  root.innerHTML = `
    <p class="db-eyebrow"></p>
    <h1 class="db-title"></h1>
    <p class="db-hint">${c.hint}</p>
    <div class="db-bouquet">
      <div class="db-blooms" id="db-blooms"></div>
      <div class="db-wrap" aria-hidden="true">🎀</div>
    </div>
    <div class="db-notes" id="db-notes"></div>
    <button type="button" class="db-btn" id="db-open">${c.readAll} 💌</button>
    <section class="db-card-sec" id="db-card-sec" hidden>
      <article class="db-note-card">
        <p class="db-message" id="db-msg"></p>
        <p class="db-from" id="db-from"></p>
      </article>
      <div id="db-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.db-eyebrow').textContent = c.eyebrow;
  root.querySelector('.db-title').textContent = site.title || site.recipientName;
  root.querySelector('#db-msg').textContent = site.message;
  root.querySelector('#db-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#db-gallery-slot').appendChild(gal);

  const blooms = root.querySelector('#db-blooms');
  const notes = root.querySelector('#db-notes');
  let plucked = 0;

  FLOWERS.forEach((fl, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'db-flower';
    b.style.setProperty('--fl-d', `${i * 0.25}s`);
    b.textContent = fl.emoji;
    b.setAttribute('aria-label', fl.name);
    b.addEventListener('click', () => {
      if (b.classList.contains('is-picked')) return;
      b.classList.add('is-picked');
      const r = b.getBoundingClientRect();
      fx.burstAt(r.left + r.width / 2, r.top + r.height / 2, fl.color, 20);
      fx.playChime('sparkle');
      const pill = document.createElement('div');
      pill.className = 'db-note-pill';
      pill.style.borderLeftColor = fl.color;
      pill.textContent = `${fl.emoji} ${lines[i % lines.length]}`;
      notes.appendChild(pill);
      plucked += 1;
      if (plucked >= 3) root.querySelector('#db-open').classList.add('is-glow');
    });
    blooms.appendChild(b);
  });

  root.querySelector('#db-open').addEventListener('click', () => {
    const sec = root.querySelector('#db-card-sec');
    sec.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 65, colors: ['#fb7185', '#fde047', '#a7f3d0', '#c084fc'] });
    sec.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
}
