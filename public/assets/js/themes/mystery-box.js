/**
 * Step 23 — public/assets/js/themes/mystery-box.js
 * Template 8: Mystery Box — real HTML5 Canvas gold scratch-off foil revealing hidden clues & gift box.
 */

const COPY = {
  en: {
    eyebrow: 'Scratch the gold foil to unlock',
    hint: 'Drag your finger across the card (or tap Reveal below) ✨',
    revealBtn: 'Scratch / Reveal layer',
    openBox: '🎁 Open the Mystery Box',
    defaults: [
      'Clue #1: Someone really appreciates you more than words.',
      'Clue #2: Memories worth framing are waiting inside.',
      'Final clue: Open the box for your celebration!',
    ],
  },
  hi: {
    eyebrow: 'सोने की परत खरोंचकर खोलें',
    hint: 'कार्ड पर उंगली घुमाएँ (या नीचे बटन दबाएँ) ✨',
    revealBtn: 'सीधे खोलें',
    openBox: '🎁 रहस्य बॉक्स खोलें',
    defaults: [
      'संकेत #1: कोई आपको शब्दों से ज़्यादा चाहता है।',
      'संकेत #2: खूबसूरत यादें अंदर आपका इंतज़ार कर रही हैं।',
      'आख़िरी संकेत: अपना ख़ास संदेश पढ़ने के लिए बॉक्स खोलें!',
    ],
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const lines = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length
    ? site.custom.lines
    : c.defaults;

  const root = document.createElement('div');
  root.className = 'mb-root';
  root.innerHTML = `
    <p class="mb-eyebrow"></p>
    <h1 class="mb-title"></h1>
    <p class="mb-hint">${c.hint}</p>

    <div class="mb-scratch-wrap">
      <div class="mb-underlay">
        <span class="mb-step-tag" id="mb-tag">1 / 3</span>
        <p class="mb-clue" id="mb-clue"></p>
      </div>
      <canvas id="mb-canvas" class="mb-canvas" aria-label="Scratch off foil"></canvas>
    </div>

    <div class="mb-controls">
      <button type="button" class="mb-btn" id="mb-next-btn">${c.revealBtn}</button>
    </div>

    <section class="mb-gift" id="mb-gift" hidden>
      <div class="mb-card">
        <span class="mb-gift-emoji" aria-hidden="true">🎁</span>
        <p class="mb-message" id="mb-message"></p>
        <p class="mb-from" id="mb-from"></p>
      </div>
      <div id="mb-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.mb-eyebrow').textContent = c.eyebrow;
  root.querySelector('.mb-title').textContent = site.title || site.recipientName;
  root.querySelector('#mb-message').textContent = site.message;
  root.querySelector('#mb-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#mb-gallery-slot').appendChild(gallery);

  const canvas = root.querySelector('#mb-canvas');
  const ctx = canvas.getContext('2d');
  const clueEl = root.querySelector('#mb-clue');
  const tagEl = root.querySelector('#mb-tag');
  const nextBtn = root.querySelector('#mb-next-btn');
  const gift = root.querySelector('#mb-gift');

  let layer = 0;
  let scratching = false;
  let cleared = false;
  const totalLayers = Math.min(3, Math.max(1, lines.length));

  function paintFoil() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width || 320));
    const h = 190;
    canvas.width = w;
    canvas.height = h;
    cleared = false;
    clueEl.textContent = lines[layer % lines.length];
    tagEl.textContent = `${layer + 1} / ${totalLayers}`;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ffd97f');
    grad.addColorStop(0.5, '#d99326');
    grad.addColorStop(1, '#ffe49e');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(58, 22, 6, 0.72)';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SCRATCH LAYER #${layer + 1} ✨`, w / 2, h / 2);
    canvas.style.opacity = '1';
  }

  function scratchAt(clientX, clientY) {
    if (cleared) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    checkProgress();
  }

  function checkProgress() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let empty = 0;
    for (let i = 3; i < data.length; i += 32) {
      if (data[i] === 0) empty += 1;
    }
    const pct = empty / (data.length / 32);
    if (pct > 0.36 && !cleared) {
      cleared = true;
      canvas.style.opacity = '0';
      fx.playChime('sparkle');
      fx.vibrate(14);
      if (layer + 1 >= totalLayers) {
        nextBtn.textContent = c.openBox;
      } else {
        nextBtn.textContent = `Next surprise (${layer + 2}/${totalLayers}) →`;
      }
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    scratching = true;
    canvas.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (scratching) scratchAt(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerup', () => { scratching = false; });

  nextBtn.addEventListener('click', () => {
    if (!cleared) {
      cleared = true;
      canvas.style.opacity = '0';
      fx.playChime('sparkle');
      if (layer + 1 >= totalLayers) {
        nextBtn.textContent = c.openBox;
      } else {
        nextBtn.textContent = `Next surprise (${layer + 2}/${totalLayers}) →`;
      }
      return;
    }
    if (layer + 1 < totalLayers) {
      layer += 1;
      paintFoil();
      nextBtn.textContent = c.revealBtn;
    } else {
      gift.hidden = false;
      nextBtn.hidden = true;
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 100 });
      gift.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
    }
  });

  requestAnimationFrame(paintFoil);
}
