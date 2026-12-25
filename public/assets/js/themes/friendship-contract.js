/**
 * Step 24 — public/assets/js/themes/friendship-contract.js
 * Template 20: Signable Bond Contract — beats OurMoments & HeartCraft!
 * Checklist of fun promises + real finger/mouse canvas signature pad & official stamp!
 */

const DEFAULTS = {
  en: ['Never stay angry for more than 15 minutes', 'Share snacks / fries without dramatic negotiation', 'Take at least one unforgettable trip together', 'Always cheer loudest for each other’s wins'],
  hi: ['गुस्सा 15 मिनट से ज़्यादा नहीं रहेगा', 'फ़्राइज़ और मैगी हमेशा शेयर करेंगे', 'हर साल एक यादगार ट्रिप पक्का करेंगे', 'हर ख़ुशी और मुश्किल में सबसे पहले साथ खड़े रहेंगे'],
};

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const clauses = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length ? site.custom.lines : DEFAULTS[hi ? 'hi' : 'en'];

  const root = document.createElement('div');
  root.className = 'fc2-root';
  root.innerHTML = `
    <article class="fc2-doc">
      <div class="fc2-ribbon">${hi ? 'आधिकारिक समझौता' : 'OFFICIAL AGREEMENT'}</div>
      <h1 class="fc2-title"></h1>
      <p class="fc2-parties"></p>
      <div class="fc2-clauses" id="fc2-clauses"></div>
      <div class="fc2-sig-wrap">
        <label class="fc2-sig-lbl">${hi ? 'नीचे अपनी उंगली से साइन करें:' : 'Sign below with your finger / mouse:'}</label>
        <canvas id="fc2-pad" class="fc2-pad"></canvas>
        <div class="fc2-sig-btns">
          <button type="button" class="fc2-clear" id="fc2-clear">${hi ? 'मिटाएँ' : 'Clear'}</button>
          <button type="button" class="fc2-seal-btn" id="fc2-seal">${hi ? 'मुहर लगाएँ & स्वीकारें ✓' : 'Stamp & Accept Forever ✓'}</button>
        </div>
      </div>
      <div class="fc2-stamp" id="fc2-stamp" hidden>${hi ? 'पक्का मुहरबंद ✓' : 'OFFICIALLY SEALED ✓'}</div>
    </article>

    <section class="fc2-letter" id="fc2-letter" hidden>
      <p class="fc2-message" id="fc2-msg"></p>
      <p class="fc2-from" id="fc2-from"></p>
      <div id="fc2-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.fc2-title').textContent = site.title || (hi ? 'पक्का कॉन्ट्रैक्ट' : 'Forever Bond Contract');
  root.querySelector('.fc2-parties').textContent = `${site.senderName || (hi ? 'हम' : 'Sender')}  ×  ${site.recipientName}`;
  root.querySelector('#fc2-msg').textContent = site.message;
  root.querySelector('#fc2-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#fc2-gallery-slot').appendChild(gal);

  const clBox = root.querySelector('#fc2-clauses');
  clauses.forEach((txt) => {
    const lbl = document.createElement('label');
    lbl.className = 'fc2-clause';
    lbl.innerHTML = `<input type="checkbox" checked /><span></span>`;
    lbl.querySelector('span').textContent = txt;
    clBox.appendChild(lbl);
  });

  const pad = root.querySelector('#fc2-pad');
  const ctx = pad.getContext('2d');
  let drawing = false;

  const initPad = () => {
    const w = Math.max(250, Math.floor(pad.getBoundingClientRect().width || 300));
    pad.width = w;
    pad.height = 120;
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
  };
  requestAnimationFrame(initPad);

  const pos = (e) => {
    const r = pad.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  pad.addEventListener('pointerdown', (e) => {
    drawing = true;
    pad.setPointerCapture(e.pointerId);
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  });
  pad.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  pad.addEventListener('pointerup', () => { drawing = false; });

  root.querySelector('#fc2-clear').addEventListener('click', () => ctx.clearRect(0, 0, pad.width, pad.height));
  root.querySelector('#fc2-seal').addEventListener('click', () => {
    root.querySelector('#fc2-stamp').hidden = false;
    const letSec = root.querySelector('#fc2-letter');
    letSec.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 80 });
    letSec.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
}
