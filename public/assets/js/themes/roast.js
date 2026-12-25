/**
 * Step 23 — public/assets/js/themes/roast.js
 * Template 4: The Roast — satirical "Official Performance Review" flipping to heartfelt love.
 */

const COPY = {
  en: {
    stamp: 'CONFIDENTIAL REVIEW',
    eyebrow: 'Annual Human Audit For',
    hint: 'Tap each red seal to reveal the verdict 😅',
    verdictLabel: 'FINAL VERDICT: UNLOCK REAL MESSAGE',
    defaults: [
      'Consistency in replying "on my way" from bed: Outstanding.',
      'Ability to finish everyone else’s snacks without blinking: 10/10.',
      'Screen-time vs actual sleep ratio: Legally concerning.',
      'Being the best human to laugh with: Unmatched.',
    ],
    stats: [
      { label: 'Loyalty', score: '10/10' },
      { label: 'Punctuality', score: '2/10' },
      { label: 'Drama Rating', score: '9.5/10' },
    ],
    twistTitle: 'Okay, jokes aside…',
  },
  hi: {
    stamp: 'गोपनीय रिपोर्ट',
    eyebrow: 'सालाना परफॉर्मेंस रिव्यू',
    hint: 'हर लाल बटन टैप करके सच जानें 😅',
    verdictLabel: 'अंतिम फ़ैसला: असली संदेश खोलें',
    defaults: [
      'बिस्तर से "बस 5 मिनट में पहुँच रहा हूँ" बोलने में गोल्ड मेडल।',
      'दूसरों की प्लेट से सबसे पहले स्नैक्स उठाने की कला: 10/10।',
      'नींद बनाम फ़ोन स्क्रीन टाइम: चिंता का विषय।',
      'पर दिल और दोस्ती के मामले में: कोई मुकाबला नहीं!',
    ],
    stats: [
      { label: 'वफ़ादारी', score: '10/10' },
      { label: 'समय की पाबंदी', score: '2/10' },
      { label: 'ड्रामा लेवल', score: '9.5/10' },
    ],
    twistTitle: 'अच्छा, अब मज़ाक साइड में…',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const lines = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length
    ? site.custom.lines
    : c.defaults;
  const stats = Array.isArray(site.custom && site.custom.stats) && site.custom.stats.length
    ? site.custom.stats
    : c.stats;

  const root = document.createElement('div');
  root.className = 'rs-root';
  root.innerHTML = `
    <div class="rs-dossier">
      <div class="rs-stamp">${c.stamp}</div>
      <p class="rs-eyebrow"></p>
      <h1 class="rs-title"></h1>
      <div class="rs-stats" id="rs-stats"></div>
      <p class="rs-hint"></p>
      <div class="rs-items" id="rs-items"></div>
      <button type="button" class="rs-btn" id="rs-unlock">${c.verdictLabel}</button>
    </div>

    <section class="rs-twist" id="rs-twist" hidden>
      <h2 class="rs-twist__title">${c.twistTitle}</h2>
      <article class="rs-heart">
        <p class="rs-message" id="rs-message"></p>
        <p class="rs-from" id="rs-from"></p>
      </article>
      <div id="rs-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.rs-eyebrow').textContent = c.eyebrow;
  root.querySelector('.rs-title').textContent = site.title || site.recipientName;
  root.querySelector('.rs-hint').textContent = c.hint;
  root.querySelector('#rs-message').textContent = site.message;
  root.querySelector('#rs-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#rs-gallery-slot').appendChild(gallery);

  const statsBox = root.querySelector('#rs-stats');
  stats.forEach((st) => {
    const row = document.createElement('div');
    row.className = 'rs-stat';
    row.innerHTML = `<span></span><strong></strong>`;
    row.querySelector('span').textContent = st.label;
    row.querySelector('strong').textContent = st.score;
    statsBox.appendChild(row);
  });

  const itemsBox = root.querySelector('#rs-items');
  lines.forEach((txt, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rs-item';
    btn.textContent = `SEAL #${i + 1} — Tap to unseal 🔍`;
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-open')) return;
      btn.classList.add('is-open');
      btn.textContent = `“${txt}”`;
      fx.playChime('flip');
      fx.vibrate(12);
    });
    itemsBox.appendChild(btn);
  });

  const twist = root.querySelector('#rs-twist');
  root.querySelector('#rs-unlock').addEventListener('click', () => {
    twist.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 75 });
    twist.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
}
