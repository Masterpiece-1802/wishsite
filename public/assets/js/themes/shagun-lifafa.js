/**
 * WishSite v20 — public/assets/js/themes/shagun-lifafa.js
 * Template 38: Shagun E-Lifafa — optional royal Indian envelope revealing blessings,
 * a cash-gift promise, and an optional 1-tap UPI link (zero payment required if left blank).
 */
export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const c = site.custom || {};
  const amount = String(c.upiAmount || '').replace(/[^\d]/g, '').slice(0, 6);
  const upiId = String(c.upiId || '').trim();
  const safeUpi = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId) ? upiId : '';

  const root = document.createElement('div');
  root.className = 'sl-root';
  root.innerHTML = `
    <p class="sl-eyebrow">${hi ? 'शुभ शगुन • डिजिटल लिफ़ाफ़ा' : 'AUSPICIOUS GIFT • E-LIFAFA'}</p>
    <h1 class="sl-title"></h1>
    <p class="sl-sub" id="sl-sub">${hi ? 'सुनहरी मुहर तोड़कर लिफ़ाफ़ा खोलें 🧧' : 'Tap the golden seal to open your Shagun Lifafa 🧧'}</p>
    <button type="button" class="sl-env" id="sl-open" aria-label="Open Shagun envelope">
      <span class="sl-flap"></span>
      <span class="sl-seal">₹</span>
      <span class="sl-label">${hi ? 'शुभकामनाएँ' : 'With Blessings'}</span>
    </button>
    <section class="sl-reveal" id="sl-reveal" hidden>
      <div class="sl-card">
        <span class="sl-badge">${hi ? 'शुभ शगुन' : 'SHAGUN ENVELOPE'}</span>
        <strong class="sl-amt" id="sl-amt"></strong>
        <p class="sl-msg" id="sl-msg"></p>
        <a id="sl-upi-btn" class="sl-upi-btn" hidden>📲 Open in UPI App</a>
        <p class="sl-from" id="sl-from"></p>
      </div>
      <div id="sl-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.sl-title').textContent = site.title || (hi ? `${site.recipientName} के लिए शुभ शगुन` : `A Shagun Lifafa for ${site.recipientName}`);
  root.querySelector('#sl-amt').textContent = amount ? `₹${Number(amount).toLocaleString('en-IN')}` : (c.subtitle || (hi ? 'ढेर सारा प्यार व आशीर्वाद ✨' : 'Love, Luck & Blessings ✨'));
  root.querySelector('#sl-msg').textContent = site.message;
  root.querySelector('#sl-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  if (safeUpi) {
    const uBtn = root.querySelector('#sl-upi-btn');
    const q = new URLSearchParams({ pa: safeUpi, pn: site.senderName || 'WishSite Gift', cu: 'INR', tn: `Shagun for ${site.recipientName || 'you'}` });
    if (amount) q.set('am', amount);
    uBtn.href = `upi://pay?${q.toString()}`;
    uBtn.textContent = hi ? `📲 UPI विवरण (${safeUpi})` : `📲 Open UPI (${safeUpi})`;
    uBtn.hidden = false;
  }

  const gal = api.createGallery();
  if (gal) root.querySelector('#sl-gallery').appendChild(gal);

  const btn = root.querySelector('#sl-open');
  const rev = root.querySelector('#sl-reveal');
  btn.addEventListener('click', () => {
    if (btn.classList.contains('is-open')) return;
    btn.classList.add('is-open');
    root.querySelector('#sl-sub').textContent = hi ? 'आपका शुभ लिफ़ाफ़ा खुल गया! 🎉' : 'Opened with love & good fortune! 🎉';
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 90, colors: ['#f59e0b', '#dc2626', '#fef08a', '#ffffff'] });
    window.WishSiteMascot?.react('happy', hi ? 'शुभ शगुन खुल गया! ढेर सारा प्यार 🧧' : 'Your Shagun Lifafa is open! So lucky 🧧', 4000);
    rev.hidden = false;
    setTimeout(() => rev.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 260);
  });
}
