/**
 * WishSite v5 — public/assets/js/core/spin-wheel.js
 * Luxury 6-slice labeled SVG Lucky Wheel with brass rim bulbs, exact angle math,
 * celebratory confetti burst & auto-saving promo codes for checkout!
 */

import UI from '/assets/js/core/ui.js?v=5.0';
import * as FX from '/assets/js/core/fx.js?v=5.0';

const SLICES = [
  { label: '25% OFF', code: 'RUPRAJ', msg: '🎉 JACKPOT! 25% OFF any story!', color: '#be123c' },
  { label: '10% OFF', code: 'WISH10', msg: '✨ Nice! 10% OFF unlocked!', color: '#3b0764' },
  { label: 'NY 20%',  code: 'NY2027', msg: '🎆 New Year Special: 20% OFF!', color: '#b45309' },
  { label: '15% OFF', code: 'LOVE15', msg: '💝 Sweet! 15% OFF unlocked!', color: '#9d174d' },
  { label: '20% OFF', code: 'WISH20', msg: '🌟 Awesome! 20% OFF unlocked!', color: '#1e1b4b' },
  { label: '15% VIP', code: 'WISH15', msg: '🎁 Lucky! 15% VIP Discount!', color: '#065f46' },
];

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildWheelSvg() {
  const cx = 150, cy = 150, r = 132;
  const n = SLICES.length;
  const step = 360 / n;

  const wedges = SLICES.map((s, i) => {
    const a1 = i * step;
    const a2 = a1 + step;
    const p1 = polar(cx, cy, r, a1);
    const p2 = polar(cx, cy, r, a2);
    const mid = a1 + step / 2;
    const txtPos = polar(cx, cy, r * 0.64, mid);
    return `
      <path d="M${cx},${cy} L${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${r},${r} 0 0,1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)} Z"
            fill="${s.color}" stroke="rgba(255,228,178,0.55)" stroke-width="2" />
      <text x="${txtPos.x.toFixed(2)}" y="${txtPos.y.toFixed(2)}"
            fill="#fff8ee" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14"
            text-anchor="middle" dominant-baseline="central"
            transform="rotate(${mid - 90} ${txtPos.x.toFixed(2)} ${txtPos.y.toFixed(2)})">${s.label}</text>
    `;
  }).join('');

  const bulbs = Array.from({ length: 12 }, (_, i) => {
    const p = polar(cx, cy, 141, i * 30);
    return `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="4.5" fill="${i % 2 === 0 ? '#ffe7a8' : '#ffffff'}" />`;
  }).join('');

  return `
    <svg viewBox="0 0 300 300" width="276" height="276" class="sw-svg" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="147" fill="url(#swGold)" />
      <circle cx="${cx}" cy="${cy}" r="134" fill="#120820" />
      <defs>
        <linearGradient id="swGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffe7a8"/><stop offset="50%" stop-color="#d49027"/><stop offset="100%" stop-color="#ffe7a8"/>
        </linearGradient>
      </defs>
      ${wedges}
      ${bulbs}
      <circle cx="${cx}" cy="${cy}" r="32" fill="#fff8ee" stroke="#f2c166" stroke-width="4" />
      <text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" fill="#1b0e24" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="12">SPIN</text>
    </svg>
  `;
}

export function initSpinWheel() {
  const fabWrap = document.getElementById('spin-fab-wrap');
  const fab = document.getElementById('spin-fab');
  const dismiss = document.getElementById('spin-dismiss');
  const modal = document.getElementById('spin-modal');
  const close = document.getElementById('spin-close');
  const wheelBox = document.getElementById('spin-wheel');
  const go = document.getElementById('spin-go');
  const res = document.getElementById('spin-result');
  const wonTxt = document.getElementById('spin-won-txt');
  const codeBox = document.getElementById('spin-code');
  const copyBtn = document.getElementById('spin-copy');
  if (!fab || !modal || !wheelBox) return;

  wheelBox.innerHTML = buildWheelSvg();
  wheelBox.classList.add('sw-rotor');

  let spun = false;
  let totalDeg = 0;

  fab.addEventListener('click', () => { modal.hidden = false; });
  if (dismiss && fabWrap) dismiss.addEventListener('click', () => { fabWrap.hidden = true; });
  if (close) close.addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  go.addEventListener('click', () => {
    if (spun) return;
    spun = true;
    go.disabled = true;
    go.textContent = 'Spinning…';

    // Exact wedge math: wedge i center starts at (i * 60 + 30)° clockwise from top.
    // To bring wedge i center directly under top pointer (0°), rotate by (360 - center).
    const winIndex = Math.floor(Math.random() * SLICES.length);
    const slice = SLICES[winIndex];
    const centerAngle = winIndex * (360 / SLICES.length) + 360 / SLICES.length / 2;
    const jitter = (Math.random() - 0.5) * 18;
    const spins = 5 * 360;
    totalDeg += spins + ((360 - centerAngle) % 360) + jitter;

    FX.playChime('whoosh');
    wheelBox.style.transform = `rotate(${totalDeg}deg)`;

    setTimeout(() => {
      FX.playChime('fanfare');
      FX.burstConfetti({ count: 75 });
      go.hidden = true;
      wonTxt.textContent = slice.msg;
      codeBox.textContent = slice.code;
      res.hidden = false;
      try { localStorage.setItem('wishsite:promo', slice.code); } catch (_) {}

      copyBtn.onclick = async () => {
        try { await navigator.clipboard.writeText(slice.code); } catch (_) {}
        UI.toast(`Code ${slice.code} copied & saved for checkout!`, 'success');
        window.location.href = '/create/new-year';
      };
    }, 3900);
  });
}
