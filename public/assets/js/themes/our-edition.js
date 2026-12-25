/**
 * WishSite v7 — public/assets/js/themes/our-edition.js
 * Template 30: Our Edition — Vogue/Kinfolk-style swipeable digital flipbook magazine!
 * Beats DilSeCraft's Dil Se Book with refined editorial typography & chapter pages.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const coverPhoto = site.photos[0] ? site.photos[0].url : '/assets/images/templates/our-edition.webp';
  const extraPhotos = site.photos.slice(1);
  const year = new Date().getFullYear();

  const pages = [
    {
      kind: 'cover',
      kicker: `ISSUE NO. 01 · ${year} COLLECTOR’S EDITION`,
      heading: site.title || `${site.recipientName}`,
      sub: site.senderName ? (hi ? `प्रस्तुति: ${site.senderName}` : `Dedicated with love by ${site.senderName}`) : (hi ? 'एक ख़ास अंक' : 'A Private Keepsake Issue'),
      img: coverPhoto,
    },
    {
      kind: 'editor',
      kicker: hi ? 'संपादकीय पत्र' : 'EDITOR’S LETTER',
      heading: hi ? `प्रिय ${site.recipientName},` : `Dear ${site.recipientName},`,
      body: site.message,
      sign: site.senderName ? `— ${site.senderName}` : '',
    },
    {
      kind: 'menu',
      kicker: hi ? 'हमारा पसंदीदा मेनू' : 'THE SIGNATURE MENU',
      heading: hi ? 'छोटी खुशियाँ जो हमें जोड़ती हैं' : 'Small rituals we never get tired of',
      items: [
        [hi ? 'देर रात की चाय / कॉफ़ी' : 'Midnight Chai & Confessions', '∞'],
        [hi ? 'बेवजह की हँसी' : 'Unplanned Laughter Sessions', '24/7'],
        [hi ? 'आपकी पसंदीदा मुस्कान' : 'Your Contagious Smile', '10/10'],
        [hi ? 'आगे का हर सफ़र' : 'Every Future Trip Together', 'VIP'],
      ],
    },
    {
      kind: 'pass',
      kicker: hi ? 'वीआईपी बोर्डिंग पास' : 'LIFETIME BOARDING PASS',
      heading: `${(site.senderName || 'US').slice(0, 3).toUpperCase()} ✈ ${(site.recipientName || 'YOU').slice(0, 3).toUpperCase()}`,
      sub: hi ? 'गंतव्य: सौ और यादों के नाम · सीट: हमेशा साथ' : 'DESTINATION: A Hundred More Memories · SEAT: Always Together',
    },
  ];

  extraPhotos.slice(0, 4).forEach((p, idx) => {
    pages.push({
      kind: 'photo',
      kicker: `${hi ? 'पृष्ठ' : 'PLATE'} 0${idx + 1}${p.year ? ` · ${p.year}` : ''}`,
      heading: p.caption || (hi ? 'हमारी ख़ास झलक' : 'A Frame Worth Keeping'),
      img: p.url,
      idx: idx + 1,
    });
  });

  const root = document.createElement('div');
  root.className = 'oe-root';
  root.innerHTML = `
    <div class="oe-mag">
      <div class="oe-page" id="oe-page"></div>
      <div class="oe-nav">
        <button type="button" class="oe-btn" id="oe-prev">← ${hi ? 'पिछला' : 'Prev'}</button>
        <span class="oe-counter" id="oe-counter">1 / ${pages.length}</span>
        <button type="button" class="oe-btn oe-btn--dark" id="oe-next">${hi ? 'अगला पृष्ठ →' : 'Turn Page →'}</button>
      </div>
    </div>
  `;
  stage.appendChild(root);

  const pageEl = root.querySelector('#oe-page');
  const counterEl = root.querySelector('#oe-counter');
  const prevBtn = root.querySelector('#oe-prev');
  const nextBtn = root.querySelector('#oe-next');
  let idx = 0;

  const paint = () => {
    const p = pages[idx];
    counterEl.textContent = `${idx + 1} / ${pages.length}`;
    prevBtn.disabled = idx === 0;
    nextBtn.textContent = idx === pages.length - 1 ? (hi ? '↺ फिर से पढ़ें' : '↺ Read Again') : (hi ? 'अगला पृष्ठ →' : 'Turn Page →');

    pageEl.classList.remove('is-flip');
    void pageEl.offsetWidth;
    pageEl.classList.add('is-flip');

    if (p.kind === 'cover') {
      const safeImg = String(p.img || '').replace(/["'<>]/g, '');
      pageEl.innerHTML = `<div class="oe-cover"><span class="oe-mast">OUR EDITION</span><small class="oe-kicker"></small><h1 class="oe-h1"></h1><p class="oe-sub"></p></div>`;
      if (safeImg) pageEl.querySelector('.oe-cover').style.backgroundImage = `linear-gradient(180deg,rgba(15,8,24,0.22),rgba(15,8,24,0.86)),url("${safeImg}")`;
      pageEl.querySelector('.oe-kicker').textContent = p.kicker;
      pageEl.querySelector('.oe-h1').textContent = p.heading;
      pageEl.querySelector('.oe-sub').textContent = p.sub;
    } else if (p.kind === 'editor') {
      pageEl.innerHTML = `<div class="oe-spread"><small class="oe-kicker oe-kicker--dark"></small><h2 class="oe-h2"></h2><p class="oe-body"></p><p class="oe-sign"></p></div>`;
      pageEl.querySelector('.oe-kicker').textContent = p.kicker;
      pageEl.querySelector('.oe-h2').textContent = p.heading;
      pageEl.querySelector('.oe-body').textContent = p.body;
      pageEl.querySelector('.oe-sign').textContent = p.sign;
    } else if (p.kind === 'menu') {
      pageEl.innerHTML = `<div class="oe-spread"><small class="oe-kicker oe-kicker--dark"></small><h2 class="oe-h2"></h2><ul class="oe-menu"></ul></div>`;
      pageEl.querySelector('.oe-kicker').textContent = p.kicker;
      pageEl.querySelector('.oe-h2').textContent = p.heading;
      p.items.forEach(([lbl, val]) => {
        const li = document.createElement('li');
        li.innerHTML = `<span></span><b></b>`;
        li.querySelector('span').textContent = lbl;
        li.querySelector('b').textContent = val;
        pageEl.querySelector('.oe-menu').appendChild(li);
      });
    } else if (p.kind === 'pass') {
      pageEl.innerHTML = `<div class="oe-spread oe-pass"><small class="oe-kicker"></small><div class="oe-route"></div><p class="oe-pass-sub"></p><div class="oe-barcode"></div></div>`;
      pageEl.querySelector('.oe-kicker').textContent = p.kicker;
      pageEl.querySelector('.oe-route').textContent = p.heading;
      pageEl.querySelector('.oe-pass-sub').textContent = p.sub;
    } else {
      pageEl.innerHTML = `<div class="oe-spread oe-plate"><small class="oe-kicker oe-kicker--dark"></small><button type="button" class="oe-plate-btn"><img alt="" loading="lazy"/></button><p class="oe-plate-cap"></p></div>`;
      pageEl.querySelector('.oe-kicker').textContent = p.kicker;
      const plateImg = pageEl.querySelector('img');
      plateImg.src = p.img;
      plateImg.alt = p.heading || 'Magazine plate';
      pageEl.querySelector('.oe-plate-cap').textContent = p.heading;
      pageEl.querySelector('.oe-plate-btn').addEventListener('click', () => api.openLightbox(p.idx));
    }
  };

  prevBtn.addEventListener('click', () => { if (idx > 0) { idx -= 1; fx.playChime('whoosh'); paint(); } });
  nextBtn.addEventListener('click', () => {
    idx = idx < pages.length - 1 ? idx + 1 : 0;
    fx.playChime('pop');
    paint();
  });
  fx.bindSwipe(pageEl, {
    onLeft: () => { if (idx < pages.length - 1) { idx += 1; fx.playChime('pop'); paint(); } },
    onRight: () => { if (idx > 0) { idx -= 1; fx.playChime('whoosh'); paint(); } },
  });
  paint();
}
