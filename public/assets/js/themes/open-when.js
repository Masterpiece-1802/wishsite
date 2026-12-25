/**
 * WishSite v7 — public/assets/js/themes/open-when.js
 * Template 31: "Open When…" Envelopes — 4 tactile sealed letters for every mood!
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const cards = hi
    ? [
        { title: 'जब मेरी बहुत याद आए', note: 'अपनी आँखें बंद करो, एक गहरी साँस लो और जान लो — मैं भी ठीक इसी पल तुम्हें ही याद कर रहा हूँ। ❤️' },
        { title: 'जब दिन बहुत थका देने वाला हो', note: 'आज तुमने अपना पूरा बेस्ट दिया। अब फ़ोन रखो, थोड़ी चाय या पानी पियो और आराम करो। मुझे तुम पर गर्व है। 🤍' },
        { title: 'जब मुस्कुराने का मन हो', note: 'याद है हमारी वो बेवजह की हँसी जब हम रुक ही नहीं पा रहे थे? बस वही चेहरा हमेशा सलामत रहे! 😂' },
        { title: 'जब सब कुछ भारी लगे', note: 'तुम अकेले कभी नहीं हो। आधी रात हो या दोपहर — बस एक मैसेज कर दो, मैं हमेशा तुम्हारी टीम में हूँ। 🌷' },
      ]
    : [
        { title: 'Open when you miss me', note: 'Close your eyes for three seconds and smile — distance is just geography. You are right here with me always. ❤️' },
        { title: 'Open after a hard day', note: 'You carried so much today and still kept going. Put your phone down, take a warm sip, and exhale. I am endlessly proud of you. 🤍' },
        { title: 'Open when you need a laugh', note: 'Reminder that we still owe each other that completely chaotic road trip and midnight street-food feast. Never change! 😂' },
        { title: 'Open when you doubt yourself', note: 'Borrow my belief in you for a second — you are brighter, kinder, and stronger than you let yourself see. Always in your corner. 🌷' },
      ];

  const customLines = Array.isArray(site.custom && site.custom.lines) ? site.custom.lines : [];
  cards.forEach((c, i) => { if (customLines[i]) c.note = customLines[i]; });

  const root = document.createElement('div');
  root.className = 'ow-root';
  root.innerHTML = `
    <p class="ow-eyebrow">${hi ? 'हर एहसास के लिए एक लिफ़ाफ़ा' : 'Sealed Letters For Every Mood'}</p>
    <h1 class="ow-title"></h1>
    <p class="ow-sub">${hi ? 'किसी भी लिफ़ाफ़े को टैप करें और मोहर खोलें 💌' : 'Tap any envelope to break the seal and read 💌'}</p>
    <div class="ow-grid" id="ow-grid"></div>
    <div class="ow-modal" id="ow-modal" hidden role="dialog" aria-modal="true">
      <div class="ow-paper">
        <button type="button" class="ow-close" id="ow-close" aria-label="Close">✕</button>
        <small id="ow-m-tag"></small>
        <img id="ow-m-photo" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:14px;margin-bottom:12px" hidden />
        <p id="ow-m-note"></p>
        <span class="ow-sign" id="ow-sign"></span>
      </div>
    </div>
    <div id="ow-gallery"></div>
  `;
  stage.appendChild(root);

  root.querySelector('#ow-sign').textContent = site.senderName ? `— ${site.senderName}` : '';

  root.querySelector('.ow-title').textContent = site.title || (hi ? `${site.recipientName} के लिए लिफ़ाफ़े` : `Open When… Letters for ${site.recipientName}`);
  const gal = api.createGallery();
  if (gal) root.querySelector('#ow-gallery').appendChild(gal);

  const grid = root.querySelector('#ow-grid');
  const modal = root.querySelector('#ow-modal');
  cards.forEach((c, i) => {
    const env = document.createElement('button');
    env.type = 'button';
    env.className = 'ow-env';
    env.innerHTML = `<span class="ow-seal">💌</span><strong></strong><small>${hi ? 'खोलने के लिए टैप करें' : 'Tap to open'}</small>`;
    env.querySelector('strong').textContent = c.title;
    env.addEventListener('click', () => {
      env.classList.add('is-opened');
      fx.playChime('sparkle');
      root.querySelector('#ow-m-tag').textContent = c.title;
      root.querySelector('#ow-m-note').textContent = c.note;
      const pImg = root.querySelector('#ow-m-photo');
      if (site.photos[i] && site.photos[i].url) { pImg.src = site.photos[i].url; pImg.hidden = false; }
      else { pImg.hidden = true; }
      modal.hidden = false;
    });
    grid.appendChild(env);
  });

  root.querySelector('#ow-close').addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
}
