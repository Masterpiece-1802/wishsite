/**
 * Step 24 — public/assets/js/themes/neon-arcade.js
 * Template 23: Neon Love Arcade — beats YourLovePage! Electric cyberpunk gauge & neon flip cards.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const customLines = Array.isArray(site.custom && site.custom.lines)
    ? site.custom.lines.map((l) => String(l || '').trim()).filter(Boolean)
    : [];
  const parsedLineStats = customLines.map((line) => {
    const parts = line.split(/\s*[|:\-—]\s*/);
    if (parts.length >= 2) return { label: parts[0].trim(), score: parts.slice(1).join(' ').trim() };
    return { label: hi ? 'स्कोर' : 'STAT', score: line };
  });
  const stats = Array.isArray(site.custom && site.custom.stats) && site.custom.stats.length
    ? site.custom.stats
    : parsedLineStats.length
      ? parsedLineStats
      : hi
        ? [{ label: 'प्यार मीटर', score: '999%' }, { label: 'वाइब स्कोर', score: 'S+ TIER' }]
        : [{ label: 'LOVE METER', score: '999%' }, { label: 'VIBE SCORE', score: 'S+ TIER' }];

  const root = document.createElement('div');
  root.className = 'na-root';
  root.innerHTML = `
    <p class="na-kicker" id="na-kicker"></p>
    <h1 class="na-title"></h1>
    <div class="na-meter-box">
      <div class="na-meter-lbl"><span>LOVE METER</span><strong id="na-pct">0%</strong></div>
      <div class="na-meter"><span id="na-bar"></span></div>
      <button type="button" class="na-btn" id="na-charge">⚡ ${hi ? 'पावर चार्ज करें!' : 'CHARGE LOVE METER'}</button>
    </div>
    <div class="na-stats" id="na-stats"></div>
    <section class="na-card" id="na-card" hidden>
      <p class="na-message" id="na-msg"></p>
      <p class="na-from" id="na-from"></p>
    </section>
    <div id="na-gallery-slot"></div>
  `;
  stage.appendChild(root);

  root.querySelector('#na-kicker').textContent = `▸ PLAYER 1: ${String(site.recipientName || 'YOU').toUpperCase()}`;
  root.querySelector('.na-title').textContent = site.title || site.recipientName;
  root.querySelector('#na-msg').textContent = site.message;
  root.querySelector('#na-from').textContent = site.senderName ? `// ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#na-gallery-slot').appendChild(gal);

  const statsEl = root.querySelector('#na-stats');
  stats.forEach((s) => {
    const b = document.createElement('div');
    b.className = 'na-stat';
    b.innerHTML = `<span></span><strong></strong>`;
    b.querySelector('span').textContent = s.label;
    b.querySelector('strong').textContent = s.score;
    statsEl.appendChild(b);
  });

  let pct = 0;
  const bar = root.querySelector('#na-bar');
  const pctEl = root.querySelector('#na-pct');
  const chargeBtn = root.querySelector('#na-charge');
  chargeBtn.addEventListener('click', () => {
    pct = Math.min(100, pct + 25);
    bar.style.width = `${pct}%`;
    pctEl.textContent = pct >= 100 ? '999%!' : `${pct}%`;
    fx.playChime('pop');
    fx.vibrate(14);
    if (pct >= 100) {
      chargeBtn.hidden = true;
      root.querySelector('#na-card').hidden = false;
      fx.playChime('fanfare');
      fx.launchFireworks(4);
      fx.burstConfetti({ count: 90, colors: ['#22d3ee', '#e879f9', '#facc15', '#ffffff'] });
    }
  });
}
