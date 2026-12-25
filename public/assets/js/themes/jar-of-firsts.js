/**
 * Step 24 — public/assets/js/themes/jar-of-firsts.js
 * Template 22: Jar of Memories — beats BlushMoments! Glass jar pulling folded notes + mini doodle board.
 */

const DEFAULTS = {
  en: ['Your very first smile that stole every heart', 'The day we laughed until tears came', 'A quiet evening worth keeping forever', 'Our favorite silly ritual together'],
  hi: ['आपकी पहली मीठी मुस्कान जिसने सबका दिल जीत लिया', 'वो दिन जब हम हँसते-हँसते लोटपोट हो गए', 'एक शांत शाम जो हमेशा याद रहेगी', 'हमारी सबसे प्यारी छोटी सी आदत'],
};

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const notes = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length ? site.custom.lines : DEFAULTS[hi ? 'hi' : 'en'];

  const root = document.createElement('div');
  root.className = 'jf-root';
  root.innerHTML = `
    <p class="jf-eyebrow">${hi ? 'यादों का जादुई जार' : 'Tap the jar to pull a memory'}</p>
    <h1 class="jf-title"></h1>
    <button type="button" class="jf-jar" id="jf-jar" aria-label="Pull a folded memory note">
      <span class="jf-jar-ico">🫙</span>
      <span class="jf-jar-lbl" id="jf-lbl">${hi ? 'पर्ची निकालें ✨' : 'Pull a note ✨'}</span>
    </button>
    <div class="jf-pulled" id="jf-pulled"></div>

    <article class="jf-card">
      <p class="jf-message" id="jf-msg"></p>
      <p class="jf-from" id="jf-from"></p>
    </article>

    <div id="jf-gallery-slot"></div>

    <section class="jf-doodle">
      <h2>${hi ? '🎨 कुछ प्यारा डूडल बनाएँ' : '🎨 Leave a Doodle on the Fridge'}</h2>
      <canvas id="jf-canvas" class="jf-canvas"></canvas>
      <button type="button" class="jf-btn" id="jf-clear">${hi ? 'साफ़ करें' : 'Clear canvas'}</button>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.jf-title').textContent = site.title || site.recipientName;
  root.querySelector('#jf-msg').textContent = site.message;
  root.querySelector('#jf-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#jf-gallery-slot').appendChild(gal);

  let idx = 0;
  const pulled = root.querySelector('#jf-pulled');
  root.querySelector('#jf-jar').addEventListener('click', () => {
    const note = document.createElement('div');
    note.className = 'jf-note';
    note.textContent = `📜 ${notes[idx % notes.length]}`;
    pulled.prepend(note);
    idx += 1;
    fx.playChime('sparkle');
    fx.burstAt(window.innerWidth / 2, 220, '#fbbf24', 18);
  });

  // Mini Fridge Doodle Canvas
  const canvas = root.querySelector('#jf-canvas');
  const ctx = canvas.getContext('2d');
  let draw = false;
  requestAnimationFrame(() => {
    canvas.width = Math.max(260, Math.floor(canvas.getBoundingClientRect().width || 300));
    canvas.height = 170;
    ctx.strokeStyle = '#c8135b';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
  });
  const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', (e) => { draw = true; canvas.setPointerCapture(e.pointerId); const p = pt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
  canvas.addEventListener('pointermove', (e) => { if (!draw) return; const p = pt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
  canvas.addEventListener('pointerup', () => { draw = false; });
  root.querySelector('#jf-clear').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
}
