/**
 * WishSite v12 — public/assets/js/themes/parents-tribune.js
 * Template 37: The Family Chronicle — vintage Mother's / Father's Day tribute newspaper
 * with breaking headline, lead photo, tribute column, and interactive Lifetime Award stamp (EN + HI).
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const heroImg = (site.photos[0] && site.photos[0].url) || '/assets/images/templates/parents-tribune.webp';
  const today = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const heading = (api.chapterIndex === 0 && site.title)
    ? site.title
    : (hi ? `ब्रेकिंग न्यूज़: ${site.recipientName} घोषित हुए दुनिया के सर्वश्रेष्ठ अभिभावक` : `Breaking News: ${site.recipientName} Crowned World’s Greatest`);

  const root = document.createElement('div');
  root.className = 'pt-root';
  root.innerHTML = `
    <article class="pt-paper">
      <header class="pt-mast">
        <div class="pt-meta-bar">
          <span>${hi ? 'विशेष परिवार संस्करण' : 'SPECIAL FAMILY EDITION'}</span>
          <span>${today}</span>
          <span>₹0 · ${hi ? 'अनमोल' : 'PRICELESS'}</span>
        </div>
        <div class="pt-brand">${hi ? 'द फ़ैमिली क्रॉनिकल' : 'THE FAMILY CHRONICLE'}</div>
      </header>

      <h1 class="pt-headline"></h1>
      <p class="pt-deck">${hi ? 'घर के हर ख़ामोश त्याग, सबसे मीठी चाय और बिना शर्त प्यार के नाम विशेष रिपोर्ट।' : 'An official front-page tribute celebrating decades of quiet sacrifices, warm meals & endless wisdom.'}</p>

      <figure class="pt-photo-box">
        <img id="pt-lead-img" alt="" loading="lazy" />
        <figcaption id="pt-lead-cap"></figcaption>
      </figure>

      <div class="pt-cols">
        <p class="pt-body" id="pt-body"></p>
        <aside class="pt-stats">
          <h3>${hi ? 'आँकड़ों में सम्मान' : 'BY THE NUMBERS'}</h3>
          <ul>
            <li><strong>∞</strong><span>${hi ? 'निःस्वार्थ दुआएँ' : 'Silent prayers & care'}</span></li>
            <li><strong>10/10</strong><span>${hi ? 'सबसे बढ़िया सलाह' : 'Life advice accuracy'}</span></li>
            <li><strong>24×7</strong><span>${hi ? 'हर मुश्किल में सहारा' : 'Always our home base'}</span></li>
          </ul>
        </aside>
      </div>

      <div class="pt-award-row">
        <button type="button" class="pt-stamp-btn" id="pt-stamp">${hi ? '🏅 लाइफ़टाइम सम्मान मोहर लगाएँ' : '🏅 Stamp Lifetime Award Seal'}</button>
        <span class="pt-seal" id="pt-seal" hidden>${hi ? '★ सत्यापित सर्वश्रेष्ठ ★' : '★ OFFICIALLY ICONIC ★'}</span>
      </div>

      <p class="pt-byline" id="pt-byline"></p>
    </article>
    <div id="pt-gallery" style="margin-top:24px"></div>
  `;
  stage.appendChild(root);

  root.querySelector('.pt-headline').textContent = heading;
  const img = root.querySelector('#pt-lead-img');
  img.src = heroImg;
  img.alt = (site.photos[0] && site.photos[0].caption) || heading;
  root.querySelector('#pt-lead-cap').textContent = (site.photos[0] && site.photos[0].caption)
    || (hi ? 'फ़ाइल फ़ोटो: घर की सबसे बड़ी ताक़त' : 'Archive Photo: The heart & pillar of our home');
  root.querySelector('#pt-body').textContent = site.message || (hi
    ? 'आपने बिना किसी शोर के हमें उड़ना सिखाया और हर बार गिरने पर चुपचाप सँभाला। आज का पूरा अख़बार सिर्फ़ आपका शुक्रिया अदा करने के लिए छपा है।'
    : 'You carried the heaviest days quietly so we could always feel safe. Today’s entire front page exists for one reason: to say thank you for every single thing you do.');
  root.querySelector('#pt-byline').textContent = site.senderName
    ? (hi ? `प्रस्तुति व ढेर सारा प्यार: ${site.senderName}` : `Published with endless love by ${site.senderName}`)
    : '';

  const gal = api.createGallery();
  if (gal) root.querySelector('#pt-gallery').appendChild(gal);

  root.querySelector('#pt-stamp').addEventListener('click', (e) => {
    e.currentTarget.hidden = true;
    root.querySelector('#pt-seal').hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 80, colors: ['#b45309', '#be123c', '#fde68a', '#1f2937'] });
  });
}
