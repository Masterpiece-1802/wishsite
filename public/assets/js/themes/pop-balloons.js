/**
 * Step 23 — public/assets/js/themes/pop-balloons.js
 * Template 2: Pop the Balloons — glossy floating SVG balloons revealing memories & finale wish.
 */

const COPY = {
  en: {
    eyebrow: 'Tap to pop every balloon!',
    remaining: (n) => `${n} balloon${n === 1 ? '' : 's'} left to pop`,
    popAll: 'Pop all balloons',
    done: 'Boom! All popped 🎉',
    defaultNotes: [
      'You make ordinary days glow ✨',
      'Thank you for always listening 💛',
      'Here’s to louder laughs together 😂',
      'Never change who you are 🌟',
      'Your biggest cheerleader, always 💝',
    ],
  },
  hi: {
    eyebrow: 'सारे गुब्बारे टैप करके फोड़ें!',
    remaining: (n) => `${n} गुब्बारे बाकी हैं`,
    popAll: 'सब एक साथ फोड़ें',
    done: 'वाह! सारे गुब्बारे फूट गए 🎉',
    defaultNotes: [
      'आप आम दिनों को भी ख़ास बना देते हैं ✨',
      'हमेशा सुनने और समझने के लिए शुक्रिया 💛',
      'और भी हँसी-मज़ाक के नाम 😂',
      'आप जैसे हैं, सबसे लाजवाब हैं 🌟',
      'हमेशा आपके साथ 💝',
    ],
  },
};

const PALETTE = [
  ['#ff6b9d', '#c8135b'],
  ['#ffb74d', '#e67700'],
  ['#a855f7', '#6b21a8'],
  ['#38bdf8', '#0369a1'],
  ['#34d399', '#047857'],
  ['#fb7185', '#be123c'],
];

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const customLines = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length
    ? site.custom.lines
    : c.defaultNotes;
  const count = Math.max(5, Math.min(8, Math.max(customLines.length, site.photos.length)));

  const root = document.createElement('div');
  root.className = 'pb-root';
  root.innerHTML = `
    <section class="pb-header">
      <p class="pb-eyebrow"></p>
      <h1 class="pb-title"></h1>
      <p class="pb-counter" id="pb-counter" aria-live="polite"></p>
    </section>

    <div class="pb-sky" id="pb-sky" aria-label="Balloons to pop"></div>
    <div class="pb-notes" id="pb-notes"></div>

    <div class="pb-controls" id="pb-controls">
      <button type="button" class="pb-btn" id="pb-pop-all"></button>
    </div>

    <section class="pb-finale" id="pb-finale" hidden>
      <div class="pb-card">
        <p class="pb-message" id="pb-message"></p>
        <p class="pb-from" id="pb-from"></p>
      </div>
      <div id="pb-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.pb-eyebrow').textContent = c.eyebrow;
  root.querySelector('.pb-title').textContent = site.title || site.recipientName;
  root.querySelector('#pb-pop-all').textContent = c.popAll;
  root.querySelector('#pb-message').textContent = site.message;
  root.querySelector('#pb-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#pb-gallery-slot').appendChild(gallery);

  const sky = root.querySelector('#pb-sky');
  const notesBox = root.querySelector('#pb-notes');
  const counter = root.querySelector('#pb-counter');
  const finale = root.querySelector('#pb-finale');
  const controls = root.querySelector('#pb-controls');

  let left = count;
  counter.textContent = c.remaining(left);
  const buttons = [];

  function fireCupidArrow(tx, ty) {
    if (fx.prefersReduced()) return;
    const sx = window.innerWidth / 2;
    const sy = window.innerHeight - 60;
    const dx = tx - sx;
    const dy = ty - sy;
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const arrow = document.createElement('div');
    arrow.textContent = '➵';
    arrow.style.cssText = `position:fixed;left:${sx}px;top:${sy}px;font-size:2rem;color:#d97706;pointer-events:none;z-index:120;transform:translate(-50%,-50%) rotate(${ang}deg);text-shadow:0 0 12px rgba(251,191,36,0.9);transition:transform 0.24s ease-out,left 0.24s ease-out,top 0.24s ease-out,opacity 0.14s ease 0.2s;`;
    document.body.appendChild(arrow);
    requestAnimationFrame(() => {
      arrow.style.left = `${tx}px`;
      arrow.style.top = `${ty}px`;
      arrow.style.opacity = '0';
    });
    setTimeout(() => arrow.remove(), 380);
  }

  function popBalloon(idx, btn) {
    if (!btn || btn.dataset.popped === '1') return;
    btn.dataset.popped = '1';
    const rect = btn.getBoundingClientRect();
    const [col] = PALETTE[idx % PALETTE.length];
    fireCupidArrow(rect.left + rect.width / 2, rect.top + rect.height / 2);
    fx.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, col, 26);
    fx.playChime('pop');
    fx.vibrate(15);
    btn.classList.add('is-popped');
    btn.disabled = true;

    const note = document.createElement('div');
    note.className = 'pb-note';
    note.style.setProperty('--pill-color', col);
    const photo = site.photos[idx];
    if (photo && photo.url) {
      const img = document.createElement('img');
      img.src = photo.url;
      img.alt = photo.caption || '';
      img.className = 'pb-note__img';
      img.addEventListener('click', () => api.openLightbox(idx));
      note.appendChild(img);
    }
    const span = document.createElement('span');
    span.textContent = (photo && photo.caption) || customLines[idx % customLines.length];
    note.appendChild(span);
    notesBox.appendChild(note);

    left -= 1;
    counter.textContent = left > 0 ? c.remaining(left) : c.done;
    if (left === 0) {
      controls.hidden = true;
      finale.hidden = false;
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 90 });
      window.WishSiteMascot?.react('happy', api.lang === 'hi' ? 'सभी गुब्बारे फूट गए! 🎈✨' : 'All popped! So fun! 🎈✨', 4200);
      setTimeout(() => finale.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth', block: 'start' }), 260);
    }
  }

  for (let i = 0; i < count; i += 1) {
    const [c1, c2] = PALETTE[i % PALETTE.length];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pb-balloon';
    btn.style.setProperty('--delay', `${(i * 0.35).toFixed(2)}s`);
    btn.setAttribute('aria-label', `Balloon ${i + 1}. Tap to pop`);
    btn.innerHTML = `
      <svg viewBox="0 0 80 120" width="76" height="114" aria-hidden="true">
        <defs>
          <radialGradient id="bgrad${i}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75"/>
            <stop offset="28%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </radialGradient>
        </defs>
        <path d="M40 8 C14 8 6 28 6 48 C6 72 28 84 40 88 C52 84 74 72 74 48 C74 28 66 8 40 8 Z" fill="url(#bgrad${i})"/>
        <polygon points="36,88 44,88 40,95" fill="${c2}"/>
        <path d="M40 95 Q34 106 42 118" stroke="${c2}" stroke-opacity="0.55" stroke-width="2" fill="none"/>
        <ellipse cx="26" cy="30" rx="6" ry="12" transform="rotate(-18 26 30)" fill="#fff" fill-opacity="0.4"/>
      </svg>
    `;
    btn.addEventListener('click', () => popBalloon(i, btn));
    sky.appendChild(btn);
    buttons.push(btn);
  }

  root.querySelector('#pb-pop-all').addEventListener('click', () => {
    buttons.forEach((b, i) => setTimeout(() => popBalloon(i, b), fx.prefersReduced() ? 0 : i * 160));
  });
}
