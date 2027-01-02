/**
 * Step 24 — public/assets/js/themes/our-wrapped.js
 * Template 21: Our Year Wrapped — beats YourLovePage! Spotify-Wrapped-style vertical story deck.
 */

const SLIDE_BG = [
  'linear-gradient(155deg,#111827 0%,#4c1d95 55%,#db2777 100%)',
  'linear-gradient(155deg,#0f172a 0%,#0369a1 55%,#22d3ee 100%)',
  'linear-gradient(155deg,#3b0764 0%,#be123c 55%,#f59e0b 100%)',
  'linear-gradient(155deg,#064e3b 0%,#047857 55%,#facc15 100%)',
  'linear-gradient(155deg,#1f2937 0%,#701a75 55%,#f43f5e 100%)',
];

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const customLines = Array.isArray(site.custom && site.custom.lines)
    ? site.custom.lines.map((l) => String(l || '').trim()).filter(Boolean)
    : [];
  const parsedLineStats = customLines.map((line) => {
    const parts = line.split(/\s*[|:\-—]\s*/);
    if (parts.length >= 2) return { label: parts[0].trim(), score: parts.slice(1).join(' ').trim() };
    return { label: hi ? 'ख़ास पल' : 'Highlight', score: line };
  });
  const stats = Array.isArray(site.custom && site.custom.stats) && site.custom.stats.length
    ? site.custom.stats
    : parsedLineStats.length
      ? parsedLineStats
      : hi
        ? [{ label: 'साथ बिताए यादगार पल', score: '1,095+' }, { label: 'हँसी और मस्ती', score: '∞' }, { label: 'टॉप वाइब', score: '100% ख़ास ✨' }]
        : [{ label: 'Unforgettable Days', score: '1,095+' }, { label: 'Shared Laughs', score: '∞' }, { label: 'Top Vibe', score: '100% Magic ✨' }];

  const slides = [
    { kind: 'intro', kicker: hi ? 'पेश है आपका' : 'PRESENTING', big: site.title || (hi ? 'हमारी यादों का रैप्ड' : 'OUR STORY WRAPPED'), sub: `${site.recipientName}` },
    ...stats.slice(0, 3).map((s) => ({ kind: 'stat', kicker: s.label, big: s.score, sub: hi ? 'अनमोल आंकड़े' : 'Verified Official Stat' })),
    ...site.photos.slice(0, 3).map((p, i) => ({ kind: 'photo', img: p.url, big: p.caption || (hi ? `याद #${i + 1}` : `Highlight #${i + 1}`) })),
    { kind: 'outro', kicker: hi ? 'आपका संदेश' : 'FINAL WORD', big: site.message, sub: site.senderName ? `— ${site.senderName}` : '' },
  ];

  const root = document.createElement('div');
  root.className = 'ow-root';
  root.innerHTML = `
    <div class="ow-card" id="ow-card">
      <div class="ow-bars" id="ow-bars"></div>
      <div class="ow-body" id="ow-body"></div>
      <div class="ow-tap-nav">
        <button type="button" id="ow-prev" aria-label="Previous slide">←</button>
        <button type="button" id="ow-next" aria-label="Next slide">${hi ? 'आगे →' : 'Next →'}</button>
      </div>
    </div>
  `;
  stage.appendChild(root);

  const card = root.querySelector('#ow-card');
  const bars = root.querySelector('#ow-bars');
  const body = root.querySelector('#ow-body');
  let idx = 0;

  function draw() {
    card.style.background = SLIDE_BG[idx % SLIDE_BG.length];
    bars.innerHTML = slides.map((_, i) => `<span class="${i <= idx ? 'is-on' : ''}"></span>`).join('');
    const s = slides[idx];
    body.innerHTML = '';

    if (s.kind === 'photo') {
      const img = document.createElement('img');
      img.src = s.img;
      img.alt = s.big;
      img.className = 'ow-photo';
      const cap = document.createElement('p');
      cap.className = 'ow-sub';
      cap.textContent = s.big;
      body.appendChild(img);
      body.appendChild(cap);
    } else if (s.kind === 'outro') {
      const k = document.createElement('span');
      k.className = 'ow-kicker';
      k.textContent = s.kicker;
      const m = document.createElement('p');
      m.className = 'ow-msg';
      m.textContent = s.big;
      const f = document.createElement('strong');
      f.className = 'ow-sub';
      f.textContent = s.sub;
      body.appendChild(k); body.appendChild(m); body.appendChild(f);
    } else {
      const k = document.createElement('span');
      k.className = 'ow-kicker';
      k.textContent = s.kicker;
      const h = document.createElement('h1');
      h.className = 'ow-big';
      h.textContent = s.big;
      const sub = document.createElement('p');
      sub.className = 'ow-sub';
      sub.textContent = s.sub;
      body.appendChild(k); body.appendChild(h); body.appendChild(sub);
    }

    root.querySelector('#ow-prev').disabled = idx === 0;
    root.querySelector('#ow-next').textContent = idx === slides.length - 1 ? (hi ? 'फिर देखें ↺' : 'Replay ↺') : (hi ? 'आगे →' : 'Next →');
  }

  root.querySelector('#ow-prev').addEventListener('click', () => { if (idx > 0) { idx -= 1; fx.playChime('flip'); draw(); } });
  root.querySelector('#ow-next').addEventListener('click', () => {
    if (idx < slides.length - 1) {
      idx += 1;
      fx.playChime(idx === slides.length - 1 ? 'fanfare' : 'sparkle');
      if (idx === slides.length - 1) fx.burstConfetti({ count: 75 });
      draw();
    } else {
      idx = 0; draw();
    }
  });
  const unbind = fx.bindSwipe(card, { onLeft: () => root.querySelector('#ow-next').click(), onRight: () => root.querySelector('#ow-prev').click() });
  draw();
  return unbind;
}
