/**
 * Step 24 — public/assets/js/themes/rain-apology.js
 * Template 16: Wipe the Rain Sorry — beats TaDaYoo & DilSeCraft! Real raindrop glass wiping canvas.
 */

const COPY = {
  en: {
    eyebrow: 'Through the rain, a message for',
    hint: 'Swipe your finger across the misty glass to wipe away the rain 🌧️',
    clear: 'Clear the rain for me',
    forgive: 'I forgive you 🥺🤝',
    forgiven: 'Thank you for forgiving me — promise I will make it up to you! 💛',
  },
  hi: {
    eyebrow: 'बारिश की बूँदों में एक संदेश',
    hint: 'शीशे पर उंगली घुमाकर बारिश की बूँदें पोंछें 🌧️',
    clear: 'सीधे शीशा साफ़ करें',
    forgive: 'चलो माफ़ किया 🥺🤝',
    forgiven: 'माफ़ करने के लिए दिल से शुक्रिया — मैं वादा करता हूँ सब बेहतर करूँगा! 💛',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;

  const root = document.createElement('div');
  root.className = 'ra-root';
  root.innerHTML = `
    <p class="ra-eyebrow"></p>
    <h1 class="ra-title"></h1>
    <p class="ra-hint">${c.hint}</p>

    <div class="ra-window">
      <div class="ra-letter-under">
        <p class="ra-message" id="ra-msg"></p>
        <p class="ra-from" id="ra-from"></p>
      </div>
      <canvas id="ra-glass" class="ra-glass" aria-label="Wipe raindrops off glass"></canvas>
    </div>

    <div class="ra-actions">
      <button type="button" class="ra-btn ra-btn--ghost" id="ra-clear">${c.clear}</button>
      <button type="button" class="ra-btn ra-btn--primary" id="ra-forgive" hidden>${c.forgive}</button>
    </div>
    <p class="ra-status" id="ra-status" role="status" aria-live="polite"></p>
    <div id="ra-gallery-slot"></div>
  `;
  stage.appendChild(root);

  root.querySelector('.ra-eyebrow').textContent = c.eyebrow;
  root.querySelector('.ra-title').textContent = site.title || site.recipientName;
  root.querySelector('#ra-msg').textContent = site.message;
  root.querySelector('#ra-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#ra-gallery-slot').appendChild(gal);

  const canvas = root.querySelector('#ra-glass');
  const ctx = canvas.getContext('2d');
  const forgiveBtn = root.querySelector('#ra-forgive');
  const clearBtn = root.querySelector('#ra-clear');
  let wiped = false;
  let dragging = false;

  function drawMist() {
    const w = Math.max(280, Math.floor(canvas.getBoundingClientRect().width || 330));
    const h = 320;
    canvas.width = w;
    canvas.height = h;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(30, 58, 95, 0.9)';
    ctx.fillRect(0, 0, w, h);

    // Raindrop droplets
    for (let i = 0; i < 90; i += 1) {
      const dx = Math.random() * w;
      const dy = Math.random() * h;
      const dr = 2 + Math.random() * 6;
      ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(api.lang === 'hi' ? 'पढ़ने के लिए बारिश पोंछें 🌧️' : 'WIPE HERE TO READ 🌧️', w / 2, h / 2);
  }

  function wipe(clientX, clientY) {
    if (wiped) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(clientX - rect.left, clientY - rect.top, 34, 0, Math.PI * 2);
    ctx.fill();
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearCount = 0;
    for (let i = 3; i < d.length; i += 40) if (d[i] < 40) clearCount += 1;
    if (clearCount / (d.length / 40) > 0.34) finishWipe();
  }

  function finishWipe() {
    if (wiped) return;
    wiped = true;
    canvas.style.opacity = '0';
    canvas.style.pointerEvents = 'none';
    clearBtn.hidden = true;
    forgiveBtn.hidden = false;
    fx.playChime('sparkle');
  }

  canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); wipe(e.clientX, e.clientY); });
  canvas.addEventListener('pointermove', (e) => { if (dragging) wipe(e.clientX, e.clientY); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  clearBtn.addEventListener('click', finishWipe);

  forgiveBtn.addEventListener('click', () => {
    root.querySelector('#ra-status').textContent = c.forgiven;
    forgiveBtn.hidden = true;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 75, colors: ['#fde68a', '#fb7185', '#93c5fd', '#ffffff'] });
  });

  requestAnimationFrame(drawMist);
}
