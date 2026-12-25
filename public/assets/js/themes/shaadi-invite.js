/**
 * WishSite v7 — public/assets/js/themes/shaadi-invite.js
 * Template 28: Royal Wedding / Haldi / Sangeet Edition — multi-function schedule,
 * dress-code swatches, Google Maps link & one-tap WhatsApp RSVP.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const events = (Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length)
    ? site.custom.lines.slice(0, 4)
    : (hi
      ? ['हल्दी उत्सव · सुबह 10:30 बजे · पीले परिधान', 'संगीत नाइट · शाम 7:30 बजे · रॉयल इंडो-वेस्टर्न', 'शुभ विवाह · दोपहर 12:15 बजे · पारंपरिक परिधान', 'रिसेप्शन डिनर · रात 8:00 बजे · ग्लैमरस एथनिक']
      : ['Haldi Ceremony · 10:30 AM · Sunshine Yellow', 'Sangeet Night · 7:30 PM · Royal Glam', 'Wedding Pheras · 12:15 PM · Traditional Attire', 'Grand Reception · 8:00 PM · Cocktail Ethnic']);

  const root = document.createElement('div');
  root.className = 'sh-root';
  root.innerHTML = `
    <div class="sh-crest">✦ ॐ ✦</div>
    <p class="sh-eyebrow">${hi ? 'सादर आमंत्रण • शुभ विवाह' : 'Cordially Invited • Royal Celebration'}</p>
    <h1 class="sh-title"></h1>
    <p class="sh-date" id="sh-date"></p>
    <p class="sh-timer" id="sh-timer" style="color:#fde68a;font-weight:800;font-size:0.9rem;margin:-1rem 0 1.4rem"></p>
    <div class="sh-events" id="sh-events"></div>
    <article class="sh-note">
      <p id="sh-msg"></p>
      <p class="sh-from" id="sh-from"></p>
    </article>
    <div class="sh-rsvp">
      <button type="button" class="sh-btn sh-btn--gold" id="sh-yes">${hi ? '✓ हम ज़रूर आएँगे!' : '✓ Joyfully Attending!'}</button>
      <a class="sh-btn sh-btn--ghost" id="sh-wa" target="_blank" rel="noopener">${hi ? '💬 WhatsApp RSVP' : '💬 WhatsApp RSVP'}</a>
      <a class="sh-btn sh-btn--ghost" id="sh-map" target="_blank" rel="noopener">${hi ? '📍 वेन्यू मैप' : '📍 Venue Map'}</a>
    </div>
    <div id="sh-gallery"></div>
  `;
  stage.appendChild(root);

  const headline = site.title || (hi ? `${site.recipientName} का शुभ विवाह` : `Celebrating ${site.recipientName}`);
  root.querySelector('.sh-title').textContent = headline;
  root.querySelector('#sh-date').textContent = (site.custom && site.custom.specialDate) || (hi ? 'आपका स्नेह और आशीर्वाद प्रार्थनीय है' : 'Your presence is our greatest blessing');
  root.querySelector('#sh-msg').textContent = site.message;
  root.querySelector('#sh-from').textContent = site.senderName ? `With blessings, ${site.senderName}` : '';
  root.querySelector('#sh-wa').href = `https://wa.me/?text=${encodeURIComponent(`RSVP: We would love to celebrate ${headline}! 🎉`)}`;
  root.querySelector('#sh-map').href = (site.custom && site.custom.venueMapUrl) || `https://maps.google.com/?q=${encodeURIComponent(headline)}`;
  const targetTs = new Date(((site.custom && site.custom.specialDate) || '').replace(/·.*/, '').trim() || '2027-02-14').getTime();
  const timerEl = root.querySelector('#sh-timer');
  const tickTimer = () => {
    if (!Number.isFinite(targetTs) || targetTs <= Date.now()) { timerEl.textContent = ''; return; }
    const d = Math.floor((targetTs - Date.now()) / 86400000);
    const h = Math.floor(((targetTs - Date.now()) % 86400000) / 3600000);
    timerEl.textContent = hi ? `शुभ दिन में ${d} दिन ${h} घंटे बाकी ✨` : `${d} days, ${h} hours until the celebration ✨`;
  };
  tickTimer();
  const tid = setInterval(tickTimer, 60000);
  return () => clearInterval(tid);

  const evBox = root.querySelector('#sh-events');
  events.forEach((ev, i) => {
    const row = document.createElement('div');
    row.className = 'sh-ev';
    row.innerHTML = `<span class="sh-ev-num">0${i + 1}</span><span class="sh-ev-txt"></span>`;
    row.querySelector('.sh-ev-txt').textContent = ev;
    evBox.appendChild(row);
  });

  root.querySelector('#sh-yes').addEventListener('click', (e) => {
    e.currentTarget.textContent = hi ? '🎉 बधाई! आपका RSVP नोट हो गया' : '🎉 RSVP Saved! See you there!';
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 75, colors: ['#fde68a', '#e11d48', '#fbbf24'] });
  });

  const gal = api.createGallery();
  if (gal) root.querySelector('#sh-gallery').appendChild(gal);
}
