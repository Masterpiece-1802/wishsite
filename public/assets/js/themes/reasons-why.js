/**
 * Step 24 — public/assets/js/themes/reasons-why.js
 * Template 15: Reasons Why — beats BlushMoments! Floating hearts burst open handwritten reasons.
 */

const COPY = {
  en: {
    eyebrow: 'Reasons why you are unforgettable',
    tapHeart: 'Tap the glowing heart ❤️',
    next: 'Reveal next reason',
    allDone: 'Every single reason — and a million more 💖',
    defaults: [
      'Your laugh genuinely fixes bad days.',
      'How fiercely you care about the people you love.',
      'Remembering tiny details nobody else notices.',
      'Your unmatched energy in every room.',
      'Making ordinary moments feel like memories.',
      'Simply being unapologetically you.',
    ],
  },
  hi: {
    eyebrow: 'आप क्यों सबसे ख़ास हैं',
    tapHeart: 'चमकते दिल पर टैप करें ❤️',
    next: 'अगली वजह देखें',
    allDone: 'ये तो बस कुछ वजहें हैं — असली लिस्ट अनगिनत है 💖',
    defaults: [
      'आपकी हँसी हर बुरे दिन को ठीक कर देती है।',
      'अपनों के लिए आपका सच्चा प्यार।',
      'वो छोटी-छोटी बातें याद रखना जो कोई नहीं देखता।',
      'हर जगह आपकी प्यारी सकारात्मक ऊर्जा।',
      'साधारण पलों को भी ख़ास बना देना।',
      'बस आपका बिल्कुल अपने जैसा होना।',
    ],
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const reasons = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length ? site.custom.lines : c.defaults;

  const root = document.createElement('div');
  root.className = 'rw-root';
  root.innerHTML = `
    <p class="rw-eyebrow"></p>
    <h1 class="rw-title"></h1>
    <p class="rw-count" id="rw-count">0 / ${reasons.length}</p>
    <button type="button" class="rw-heart-btn" id="rw-heart-btn" aria-label="Reveal next reason">
      <span class="rw-heart-ico">💖</span>
      <span class="rw-heart-lbl" id="rw-lbl">${c.tapHeart}</span>
    </button>
    <div class="rw-stack" id="rw-stack"></div>
    <section class="rw-final" id="rw-final" hidden>
      <p class="rw-done">${c.allDone}</p>
      <article class="rw-letter">
        <p class="rw-message" id="rw-msg"></p>
        <p class="rw-from" id="rw-from"></p>
      </article>
      <div id="rw-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.rw-eyebrow').textContent = c.eyebrow;
  root.querySelector('.rw-title').textContent = site.title || site.recipientName;
  root.querySelector('#rw-msg').textContent = site.message;
  root.querySelector('#rw-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#rw-gallery-slot').appendChild(gal);

  const stack = root.querySelector('#rw-stack');
  const countEl = root.querySelector('#rw-count');
  const btn = root.querySelector('#rw-heart-btn');
  const lbl = root.querySelector('#rw-lbl');
  let idx = 0;

  btn.addEventListener('click', () => {
    if (idx >= reasons.length) return;
    const r = btn.getBoundingClientRect();
    fx.burstAt(r.left + r.width / 2, r.top + r.height / 2, '#f43f5e', 24);
    fx.playChime('sparkle');
    fx.vibrate(12);

    const card = document.createElement('div');
    card.className = 'rw-card';
    card.innerHTML = `<span class="rw-num">#${idx + 1}</span><p></p>`;
    card.querySelector('p').textContent = reasons[idx];
    stack.prepend(card);
    idx += 1;
    countEl.textContent = `${idx} / ${reasons.length}`;
    lbl.textContent = c.next;

    if (idx >= reasons.length) {
      btn.hidden = true;
      const fin = root.querySelector('#rw-final');
      fin.hidden = false;
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 80 });
      fin.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
    }
  });
}
