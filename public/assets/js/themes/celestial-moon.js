/**
 * Step 24 — public/assets/js/themes/celestial-moon.js
 * Template 18: Celestial Moon & Clock — beats Digital WishBox!
 * Calculates the real astronomical moon phase for any special date + live ticking Time Together clock!
 */

function computeMoonPhase(dateStr) {
  const parsed = dateStr ? new Date(`${dateStr}T00:00:00Z`).getTime() : NaN;
  const ts = Number.isFinite(parsed) ? parsed : Date.now();
  const synodic = 29.53058867 * 86400000;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
  const phase = (((ts - knownNew) % synodic) + synodic) % synodic / synodic; // 0..1
  const illum = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);
  let name = 'New Moon';
  if (phase > 0.04 && phase < 0.22) name = 'Waxing Crescent';
  else if (phase >= 0.22 && phase < 0.28) name = 'First Quarter';
  else if (phase >= 0.28 && phase < 0.47) name = 'Waxing Gibbous';
  else if (phase >= 0.47 && phase < 0.53) name = 'Full Moon';
  else if (phase >= 0.53 && phase < 0.72) name = 'Waning Gibbous';
  else if (phase >= 0.72 && phase < 0.78) name = 'Last Quarter';
  else if (phase >= 0.78 && phase < 0.96) name = 'Waning Crescent';
  return { phase, illum, name };
}

function moonSvg(phase) {
  // Draw crisp glowing lunar disc with phase shadow mask
  const isWaxing = phase < 0.5;
  const k = Math.cos(phase * Math.PI * 2); // 1 at new, -1 at full
  const rx = Math.abs(k) * 76;
  const sweep1 = isWaxing ? 1 : 0;
  const sweep2 = (isWaxing ? k > 0 : k < 0) ? 0 : 1;
  const path = `M 90 14 A 76 76 0 0 ${sweep1} 90 166 A ${rx.toFixed(1)} 76 0 0 ${sweep2} 90 14 Z`;
  return `
    <svg viewBox="0 0 180 180" width="176" height="176" role="img" aria-label="Astronomical moon phase">
      <defs>
        <radialGradient id="mglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff8d6"/>
          <stop offset="100%" stop-color="#d4af37" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="mphase"><path d="${path}"/></clipPath>
        <clipPath id="mdisc"><circle cx="90" cy="90" r="76"/></clipPath>
      </defs>
      <circle cx="90" cy="90" r="89" fill="url(#mglow)" opacity="0.34"/>
      <circle cx="90" cy="90" r="76" fill="#090d1f" stroke="rgba(255,248,214,0.22)" stroke-width="1.5"/>
      <g clip-path="url(#mphase)">
        <image href="/assets/images/demo/moon-texture.webp" x="1" y="1" width="178" height="178" preserveAspectRatio="xMidYMid slice" clip-path="url(#mdisc)"/>
        <circle cx="90" cy="90" r="76" fill="#fef3c7" opacity="0.14"/>
      </g>
    </svg>
  `;
}

export function render(stage, site, api) {
  const rawDate = (site.custom && site.custom.specialDate) || '2022-02-14';
  const parsedLocal = new Date(`${rawDate}T00:00:00`).getTime();
  const specialDate = Number.isFinite(parsedLocal) ? rawDate : '2022-02-14';
  const moon = computeMoonPhase(specialDate);
  const startTs = Number.isFinite(parsedLocal) ? parsedLocal : new Date('2022-02-14T00:00:00').getTime();
  const hi = api.lang === 'hi';

  const root = document.createElement('div');
  root.className = 'cm-root';
  root.innerHTML = `
    <p class="cm-eyebrow" id="cm-eyebrow"></p>
    <h1 class="cm-title"></h1>
    <div class="cm-moon">${moonSvg(moon.phase)}</div>
    <p class="cm-moon-label">${moon.name} • ${moon.illum}% ${hi ? 'रोशनी' : 'illuminated'}</p>
    <p class="cm-date" id="cm-date"></p>

    <div class="cm-clock" aria-live="polite">
      <div class="cm-unit"><strong id="cm-y">0</strong><small>${hi ? 'साल' : 'Yrs'}</small></div>
      <div class="cm-unit"><strong id="cm-d">0</strong><small>${hi ? 'दिन' : 'Days'}</small></div>
      <div class="cm-unit"><strong id="cm-h">00</strong><small>${hi ? 'घंटे' : 'Hrs'}</small></div>
      <div class="cm-unit"><strong id="cm-s">00</strong><small>${hi ? 'सेकंड' : 'Sec'}</small></div>
    </div>

    <article class="cm-card">
      <p class="cm-message" id="cm-msg"></p>
      <p class="cm-from" id="cm-from"></p>
    </article>
    <div id="cm-gallery-slot"></div>
  `;
  stage.appendChild(root);

  root.querySelector('#cm-eyebrow').textContent = (site.custom && site.custom.subtitle) || (hi ? 'जब हमारी कहानी शुरू हुई' : 'The sky the day our story began');
  root.querySelector('#cm-date').textContent = specialDate;
  root.querySelector('.cm-title').textContent = site.title || site.recipientName;
  root.querySelector('#cm-msg').textContent = site.message;
  root.querySelector('#cm-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#cm-gallery-slot').appendChild(gal);

  const tick = () => {
    const diff = Math.abs(Date.now() - startTs);
    const totalDays = Math.floor(diff / 86400000);
    root.querySelector('#cm-y').textContent = String(Math.floor(totalDays / 365));
    root.querySelector('#cm-d').textContent = String(totalDays % 365);
    root.querySelector('#cm-h').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    root.querySelector('#cm-s').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  };
  tick();
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}
