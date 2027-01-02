/**
 * WishSite v10 — public/assets/js/themes/darkroom-pact.js
 * Template 32: Darkroom Photo Develop + Finger-Signed Promise Pact.
 * Tap/rub safelight trays to slowly develop blank photos, then sign a sacred pact with your finger!
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const photos = site.photos.length
    ? site.photos.slice(0, 4)
    : [{ url: '/assets/images/templates/darkroom-pact.webp?v=20.6', caption: hi ? 'अँधेरे कमरे से उभरी एक याद' : 'A memory worth developing slowly' }];

  const root = document.createElement('div');
  root.className = 'dp-root';
  root.innerHTML = `
    <p class="dp-eyebrow">${hi ? 'डार्करूम • एम्बर सेफ़लाइट लैब' : 'Safelight Darkroom · Develop Your Memories'}</p>
    <h1 class="dp-title"></h1>
    <p class="dp-sub">${hi ? 'धुँधली फ़ोटो पर टैप करके उन्हें धीरे-धीरे विकसित करें 📸' : 'Tap each film print in the tray to develop it 📸'}</p>
    <div class="dp-trays" id="dp-trays"></div>

    <section class="dp-pact" id="dp-pact">
      <h2>${hi ? 'उंगली से साइन किया हुआ वादा' : 'Sign the Promise Pact'}</h2>
      <p class="dp-pact-msg" id="dp-msg"></p>
      <canvas id="dp-sign" width="320" height="120" aria-label="${hi ? 'साइन करने का बॉक्स' : 'Signature pad'}"></canvas>
      <div class="dp-sign-btns">
        <button type="button" class="dp-btn dp-btn--ghost" id="dp-clear">${hi ? 'साफ़ करें' : 'Clear'}</button>
        <button type="button" class="dp-btn dp-btn--amber" id="dp-seal">${hi ? 'वादा पक्का करें ✒️' : 'Seal Promise ✒️'}</button>
      </div>
      <p class="dp-done" id="dp-done" hidden></p>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.dp-title').textContent = site.title || (hi ? `${site.recipientName} के लिए डार्करूम` : `Darkroom for ${site.recipientName}`);
  root.querySelector('#dp-msg').textContent = site.message || (hi ? 'मैं वादा करता/करती हूँ कि हर पल तुम्हारे साथ रहूँगा/रहूँगी।' : 'I promise to keep choosing us, even on the messy days.');

  const trays = root.querySelector('#dp-trays');
  let developedCount = 0;
  photos.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dp-print';
    btn.setAttribute('aria-label', hi ? `फ़ोटो ${idx + 1} विकसित करें` : `Develop photo ${idx + 1}`);
    const frame = document.createElement('div');
    frame.className = 'dp-frame';
    const img = document.createElement('img');
    img.src = p.url;
    img.alt = p.caption || `Print ${idx + 1}`;
    img.loading = 'lazy';
    frame.appendChild(img);
    const cap = document.createElement('span');
    cap.className = 'dp-cap';
    cap.textContent = hi ? 'विकसित करने के लिए टैप करें…' : 'Tap to develop…';
    btn.appendChild(frame);
    btn.appendChild(cap);

    let level = 0;
    btn.addEventListener('click', () => {
      if (level >= 3) { api.openLightbox(idx); return; }
      level += 1;
      btn.dataset.stage = String(level);
      fx.playChime(level === 3 ? 'sparkle' : 'pop');
      fx.vibrate(18);
      if (level === 1) cap.textContent = hi ? 'आकृति उभर रही है… (टैप करें)' : 'Shadow emerging… (tap again)';
      else if (level === 2) cap.textContent = hi ? 'लगभग तैयार… (एक और टैप!)' : 'Almost clear… (1 more tap!)';
      else {
        developedCount += 1;
        btn.classList.add('is-developed');
        cap.textContent = p.caption || (hi ? 'तैयार! ✨' : 'Developed! ✨');
        if (developedCount === photos.length) {
          fx.burstConfetti({ count: 55, colors: ['#fbbf24', '#f97316', '#fff7ed'] });
        }
      }
    });
    trays.appendChild(btn);
  });

  // Finger-signature canvas
  const canvas = root.querySelector('#dp-sign');
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  let drawing = false;
  let signed = false;

  const getPt = (e) => {
    const r = canvas.getBoundingClientRect();
    const t = e.touches && e.touches[0] ? e.touches[0] : e;
    return { x: ((t.clientX - r.left) / r.width) * canvas.width, y: ((t.clientY - r.top) / r.height) * canvas.height };
  };
  const start = (e) => { drawing = true; signed = true; const p = getPt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
  const move = (e) => { if (!drawing) return; const p = getPt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
  const end = () => { drawing = false; };

  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  root.querySelector('#dp-clear').addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    signed = false;
    root.querySelector('#dp-done').hidden = true;
  });
  root.querySelector('#dp-seal').addEventListener('click', () => {
    if (!signed) { api.toast(hi ? 'पहले बॉक्स में अपने साइन करें ✍️' : 'Draw your signature inside the box first ✍️', 'warning'); return; }
    const done = root.querySelector('#dp-done');
    done.textContent = hi
      ? `✅ वादा हमेशा के लिए सील हो गया (${new Date().toLocaleDateString('en-IN')})`
      : `✅ Promise officially sealed (${new Date().toLocaleDateString('en-IN')})`;
    done.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 75, colors: ['#fde68a', '#fb923c', '#ffffff'] });
  });

  return () => window.removeEventListener('pointerup', end);
}
