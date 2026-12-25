/**
 * WishSite v10 — public/assets/js/themes/shaadi-invite.js
 * Template 28: Royal Shaadi & Sangeet Invite — fixed RSVP/events/gallery bug +
 * 6 Regional Indian Wedding Skins (Rajwada, Phulkari, Kanjivaram, Paithani, Nikah, Alpona).
 */

const SKINS = {
  rajwada:    { crest: '✦ ॐ ✦', eyebrowEn: 'Royal Rajasthani Invitation', eyebrowHi: 'शाही राजस्थानी निमंत्रण', accent: '#fde68a' },
  phulkari:   { crest: '✦ ☬ ✦', eyebrowEn: 'Vibrant Punjabi Celebration', eyebrowHi: 'शानदार पंजाबी जश्न', accent: '#fde047' },
  kanjivaram: { crest: '❀ ॐ ❀', eyebrowEn: 'South Indian Temple Muhurtham', eyebrowHi: 'दक्षिण भारतीय शुभ मुहूर्त', accent: '#fcd34d' },
  paithani:   { crest: '🦚 ॐ 🦚', eyebrowEn: 'Maharashtrian Mangal Vivah', eyebrowHi: 'महाराष्ट्रीयन मंगल विवाह', accent: '#fde68a' },
  nikah:      { crest: '☾ ✦ ☽', eyebrowEn: 'Bismillah • Royal Nikah & Walima', eyebrowHi: 'बिस्मिल्लाह • शाही निकाह व वलीमा', accent: '#e2f5e9' },
  alpona:     { crest: '❀ ॐ ❀', eyebrowEn: 'Shubho Bibaho • Bengali Edition', eyebrowHi: 'शुभो बिबाहो • बंगाली संस्करण', accent: '#fef3c7' },
};

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const skinKey = (site.custom && site.custom.shaadiSkin && SKINS[site.custom.shaadiSkin]) ? site.custom.shaadiSkin : 'rajwada';
  const skin = SKINS[skinKey];

  const defaultEvents = skinKey === 'nikah'
    ? (hi
      ? ['मेहँदी और ढोलकी · शाम 6:30 बजे · पन्ना हरा परिधान', 'निकाह सेरेमनी · सुबह 11:30 बजे · आइवरी व गोल्ड', 'वलीमा डिनर · रात 8:00 बजे · रॉयल एथनिक']
      : ['Mehendi & Dholki · 6:30 PM · Emerald Green', 'Nikah Ceremony · 11:30 AM · Ivory & Gold', 'Grand Walima · 8:00 PM · Royal Ethnic'])
    : skinKey === 'alpona'
      ? (hi
        ? ['गाये हलुद · सुबह 9:30 बजे · पीला व लाल', 'शुभो दृष्टि और बिबाहो · शाम 7:00 बजे · लाल बनारसी', 'बौभात रिसेप्शन · रात 8:00 बजे · क्लासिक एथनिक']
        : ['Gaye Holud · 9:30 AM · Sunshine Yellow', 'Shubho Drishti & Biye · 7:00 PM · Red Banarasi', 'Bou Bhaat Reception · 8:00 PM · Classic Ethnic'])
      : (hi
        ? ['हल्दी उत्सव · सुबह 10:30 बजे · पीले परिधान', 'संगीत नाइट · शाम 7:30 बजे · रॉयल इंडो-वेस्टर्न', 'शुभ विवाह · दोपहर 12:15 बजे · पारंपरिक परिधान', 'रिसेप्शन डिनर · रात 8:00 बजे · ग्लैमरस एथनिक']
        : ['Haldi Ceremony · 10:30 AM · Sunshine Yellow', 'Sangeet Night · 7:30 PM · Royal Glam', 'Wedding Pheras · 12:15 PM · Traditional Attire', 'Grand Reception · 8:00 PM · Cocktail Ethnic']);

  const events = (Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length)
    ? site.custom.lines.slice(0, 6)
    : defaultEvents;

  const root = document.createElement('div');
  root.className = `sh-root sh-skin--${skinKey}`;
  root.innerHTML = `
    <div class="sh-crest" aria-hidden="true">${skin.crest}</div>
    <p class="sh-eyebrow">${hi ? skin.eyebrowHi : skin.eyebrowEn}</p>
    <h1 class="sh-title"></h1>
    <p class="sh-date" id="sh-date"></p>
    <p class="sh-timer" id="sh-timer" style="color:${skin.accent};font-weight:800;font-size:0.9rem;margin:-1rem 0 1.4rem"></p>
    <div class="sh-skin-bar" id="sh-skin-bar" aria-label="${hi ? 'विवाह थीम बदलें' : 'Preview regional skin'}"></div>
    <div class="sh-events" id="sh-events"></div>
    <article class="sh-note">
      <p id="sh-msg"></p>
      <p class="sh-from" id="sh-from"></p>
    </article>
    <div class="sh-rsvp">
      <button type="button" class="sh-btn sh-btn--gold" id="sh-yes">${hi ? '✓ हम ज़रूर आएँगे!' : '✓ Joyfully Attending!'}</button>
      <a class="sh-btn sh-btn--ghost" id="sh-wa" target="_blank" rel="noopener">💬 WhatsApp RSVP</a>
      <a class="sh-btn sh-btn--ghost" id="sh-map" target="_blank" rel="noopener">${hi ? '📍 वेन्यू मैप' : '📍 Venue Map'}</a>
    </div>
    <div id="sh-gallery"></div>
  `;
  stage.appendChild(root);

  const headline = site.title || (hi ? `${site.recipientName} का शुभ विवाह` : `Celebrating ${site.recipientName}`);
  root.querySelector('.sh-title').textContent = headline;
  root.querySelector('#sh-date').textContent = (site.custom && site.custom.specialDate) || (hi ? 'आपका स्नेह और आशीर्वाद प्रार्थनीय है' : 'Your presence is our greatest blessing');
  root.querySelector('#sh-msg').textContent = site.message;
  root.querySelector('#sh-from').textContent = site.senderName ? (hi ? `शुभकामनाओं सहित, ${site.senderName}` : `With blessings, ${site.senderName}`) : '';
  root.querySelector('#sh-wa').href = `https://wa.me/?text=${encodeURIComponent(`RSVP: We would love to celebrate ${headline}! 🎉`)}`;
  const rawMap = site.custom && site.custom.venueMapUrl;
  root.querySelector('#sh-map').href = (typeof rawMap === 'string' && /^https:\/\//i.test(rawMap))
    ? rawMap
    : `https://maps.google.com/?q=${encodeURIComponent(headline)}`;

  // Let viewers preview all 6 regional skins in demo mode
  const skinBar = root.querySelector('#sh-skin-bar');
  if (api.isDemo || api.isPreview) {
    Object.keys(SKINS).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sh-skin-pill${k === skinKey ? ' is-active' : ''}`;
      b.textContent = k[0].toUpperCase() + k.slice(1);
      b.setAttribute('aria-label', `Switch to ${k} wedding theme`);
      b.addEventListener('click', () => {
        Object.keys(SKINS).forEach((kk) => root.classList.remove(`sh-skin--${kk}`));
        root.classList.add(`sh-skin--${k}`);
        root.querySelector('.sh-crest').textContent = SKINS[k].crest;
        root.querySelector('.sh-eyebrow').textContent = hi ? SKINS[k].eyebrowHi : SKINS[k].eyebrowEn;
        skinBar.querySelectorAll('.sh-skin-pill').forEach((p) => p.classList.toggle('is-active', p === b));
      });
      skinBar.appendChild(b);
    });
  } else {
    skinBar.hidden = true;
  }

  // Event schedule (moved BEFORE return!)
  const evBox = root.querySelector('#sh-events');
  events.forEach((ev, i) => {
    const row = document.createElement('div');
    row.className = 'sh-ev';
    row.innerHTML = `<span class="sh-ev-num">0${i + 1}</span><span class="sh-ev-txt"></span>`;
    row.querySelector('.sh-ev-txt').textContent = ev;
    evBox.appendChild(row);
  });

  // RSVP click handler (moved BEFORE return!)
  root.querySelector('#sh-yes').addEventListener('click', (e) => {
    e.currentTarget.textContent = hi ? '🎉 बधाई! आपका RSVP नोट हो गया' : '🎉 RSVP Saved! See you there!';
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 75, colors: ['#fde68a', '#e11d48', '#fbbf24'] });
  });

  // Gallery (moved BEFORE return!)
  const gal = api.createGallery();
  if (gal) root.querySelector('#sh-gallery').appendChild(gal);

  // Countdown timer + proper cleanup returned at END!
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
}
