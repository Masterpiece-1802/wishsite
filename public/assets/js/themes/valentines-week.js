/**
 * WishSite v12 — public/assets/js/themes/valentines-week.js
 * Template 36: Valentine's Week 7-Day Box — 8 sealed luxury chapters
 * (Rose → Propose → Chocolate → Teddy → Promise → Hug → Kiss → Valentine's Day), EN + HI.
 */

const DAYS = {
  en: [
    { day: 'Feb 7', icon: '🌹', title: 'Rose Day', note: 'Every red rose reminds me how effortlessly you bring warmth into ordinary days.' },
    { day: 'Feb 8', icon: '💍', title: 'Propose Day', note: 'If I had to choose all over again across a hundred lifetimes, I would still find you first.' },
    { day: 'Feb 9', icon: '🍫', title: 'Chocolate Day', note: 'Sweeter than dark chocolate truffles, softer than midnight talks, unmistakably my favourite.' },
    { day: 'Feb 10', icon: '🧸', title: 'Teddy Day', note: 'Whenever I am not right next to you, consider this your warmest pocket-sized hug.' },
    { day: 'Feb 11', icon: '🤞', title: 'Promise Day', note: 'I promise to listen gently, laugh loudly, and stay on your team on every sunny and stormy day.' },
    { day: 'Feb 12', icon: '🤗', title: 'Hug Day', note: 'Home is never an address on a map — it is simply the five seconds inside your arms.' },
    { day: 'Feb 13', icon: '💋', title: 'Kiss Day', note: 'To every forehead kiss that says “I’ve got you” without a single spoken word.' },
    { day: 'Feb 14', icon: '💘', title: 'Valentine’s Day', note: 'Thank you for turning my days into a love story I never want to end. Always yours.' },
  ],
  hi: [
    { day: '7 फ़र', icon: '🌹', title: 'रोज़ डे', note: 'हर गुलाब याद दिलाता है कि तुम साधारण दिनों में भी कितनी खूबसूरती भर देते हो।' },
    { day: '8 फ़र', icon: '💍', title: 'प्रपोज़ डे', note: 'अगर सौ जन्मों में फिर से चुनना पड़े, तो हर बार मेरी पहली पसंद सिर्फ़ तुम हो।' },
    { day: '9 फ़र', icon: '🍫', title: 'चॉकलेट डे', note: 'चॉकलेट से भी मीठी मुस्कान और देर रात की बातों जैसा सुकून सिर्फ़ तुमसे मिलता है।' },
    { day: '10 फ़र', icon: '🧸', title: 'टेडी डे', note: 'जब मैं पास न होऊँ, तो इस छोटे से तोहफ़े को मेरा सबसे प्यार भरा गले मिलना समझना।' },
    { day: '11 फ़र', icon: '🤞', title: 'प्रॉमिस डे', note: 'मेरा वादा है — धूप हो या बारिश, मैं हमेशा तुम्हारा हाथ थामकर तुम्हारी टीम में रहूँगा।' },
    { day: '12 फ़र', icon: '🤗', title: 'हग डे', note: 'घर कोई पता नहीं होता — असली घर तो तुम्हारी बाँहों में मिलने वाला पाँच सेकंड का सुकून है।' },
    { day: '13 फ़र', icon: '💋', title: 'किस डे', note: 'उस हर प्यार भरे स्पर्श के नाम जो बिना कुछ कहे ही कहता है — “मैं हूँ ना।”' },
    { day: '14 फ़र', icon: '💘', title: 'वैलेंटाइन डे', note: 'मेरी ज़िंदगी को इतनी प्यारी प्रेम कहानी बनाने के लिए शुक्रिया। हमेशा तुम्हारा/तुम्हारी।' },
  ],
};

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const items = (DAYS[hi ? 'hi' : 'en']).map((d) => ({ ...d }));
  const customLines = Array.isArray(site.custom && site.custom.lines) ? site.custom.lines : [];
  items.forEach((it, idx) => { if (customLines[idx]) it.note = customLines[idx]; });
  if (site.message && !customLines[7]) items[7].note = site.message;

  const root = document.createElement('div');
  root.className = 'vw-root';
  root.innerHTML = `
    <p class="vw-eyebrow">${hi ? 'वैलेंटाइन वीक • 8 प्यार भरे लिफ़ाफ़े' : 'Valentine’s Week · 8 Velvet Gift Days'}</p>
    <h1 class="vw-title"></h1>
    <p class="vw-sub" id="vw-sub">${hi ? 'हर दिन के बॉक्स पर टैप करें (0 / 8 खुले)' : 'Tap each velvet box to unwrap your week of love (0 / 8 opened)'}</p>
    <div class="vw-grid" id="vw-grid"></div>
    <div class="vw-modal" id="vw-modal" hidden role="dialog" aria-modal="true">
      <div class="vw-card">
        <button type="button" class="vw-close" id="vw-close" aria-label="${hi ? 'बंद करें' : 'Close'}">✕</button>
        <div class="vw-m-ico" id="vw-m-ico">🌹</div>
        <small id="vw-m-day"></small>
        <h2 id="vw-m-title"></h2>
        <img id="vw-m-photo" alt="" hidden />
        <p id="vw-m-note"></p>
        <span class="vw-sign" id="vw-sign"></span>
      </div>
    </div>
    <div id="vw-gallery"></div>
  `;
  stage.appendChild(root);

  const heading = (api.chapterIndex === 0 && site.title)
    ? site.title
    : (hi ? `${site.recipientName} के लिए वैलेंटाइन वीक` : `7 Days of Love for ${site.recipientName}`);
  root.querySelector('.vw-title').textContent = heading;
  root.querySelector('#vw-sign').textContent = site.senderName ? `— ${site.senderName}` : '';

  const gal = api.createGallery();
  if (gal) root.querySelector('#vw-gallery').appendChild(gal);

  const grid = root.querySelector('#vw-grid');
  const modal = root.querySelector('#vw-modal');
  const sub = root.querySelector('#vw-sub');
  const openedSet = new Set();

  const isLiveLocked = !api.isPreview && !api.isDemo && !(site.custom && site.custom.unlockAllDays === true);
  const nowMs = Date.now();
  const febYear = 2027;
  items.forEach((it, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vw-box';
    // True day-by-day auto-unlock during Valentine's Week (Feb 7..Feb 14 IST midnight)
    const unlockAtMs = Date.UTC(febYear, 1, 6 + idx, 18, 30, 0); // 00:00 IST of Feb (7+idx)
    const locked = isLiveLocked && nowMs < unlockAtMs && nowMs >= Date.UTC(2027, 0, 15, 0, 0, 0);
    b.setAttribute('aria-label', `${it.day} — ${it.title}${locked ? ' (Locked)' : ''}`);
    const ico = document.createElement('span'); ico.className = 'vw-ico'; ico.textContent = locked ? '🔒' : it.icon;
    const dy = document.createElement('small'); dy.textContent = it.day;
    const tt = document.createElement('strong'); tt.textContent = locked ? (hi ? `${it.day} को खुलेगा` : `Opens ${it.day}`) : it.title;
    b.appendChild(ico); b.appendChild(dy); b.appendChild(tt);
    if (locked) b.style.opacity = '0.7';

    b.addEventListener('click', () => {
      if (locked) {
        const hrsLeft = Math.max(1, Math.ceil((unlockAtMs - Date.now()) / 3600000));
        const dLeft = Math.floor(hrsLeft / 24);
        const hRem = hrsLeft % 24;
        sub.textContent = hi
          ? `🔒 यह लिफ़ाफ़ा ${it.day} को खुलेगा (${dLeft} दि ${hRem} घं बाकी)`
          : `🔒 Unlocks ${it.day} midnight (${dLeft}d ${hRem}h left)! Come back daily 💘`;
        fx.playChime('tap');
        return;
      }
      b.classList.add('is-open');
      openedSet.add(idx);
      sub.textContent = hi
        ? `हर दिन के बॉक्स पर टैप करें (${openedSet.size} / 8 खुले)`
        : `Tap each velvet box to unwrap your week of love (${openedSet.size} / 8 opened)`;
      root.querySelector('#vw-m-ico').textContent = it.icon;
      root.querySelector('#vw-m-day').textContent = it.day;
      root.querySelector('#vw-m-title').textContent = it.title;
      root.querySelector('#vw-m-note').textContent = it.note;
      const pImg = root.querySelector('#vw-m-photo');
      if (site.photos[idx] && site.photos[idx].url) { pImg.src = site.photos[idx].url; pImg.hidden = false; }
      else { pImg.hidden = true; }
      modal.hidden = false;
      fx.playChime(openedSet.size === 8 ? 'fanfare' : 'sparkle');
      if (openedSet.size === 8) {
        fx.burstConfetti({ count: 95, colors: ['#fb7185', '#fde68a', '#be123c', '#ffffff'] });
        window.WishSiteMascot?.react('love', hi ? 'सभी 8 दिन खुल गए! ढेर सारा प्यार 💘' : 'All 8 days unlocked! So romantic 💘', 4500);
      } else {
        window.WishSiteMascot?.react('love', hi ? `${it.title} खुल गया! 💖` : `${it.title} unwrapped! 💖`, 2400);
      }
    });
    grid.appendChild(b);
  });

  root.querySelector('#vw-close').addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
}
