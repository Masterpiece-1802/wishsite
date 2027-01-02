/**
 * WishSite v20 — public/assets/js/core/mascot.js
 * Animated Mini Panda companion guide for wish recipients & previews.
 * Enabled BY DEFAULT (sender can toggle off in Builder Step 4: custom.mascot === 'none';
 * recipient can also dismiss anytime via the × button). Automatically lifts above the
 * sticky preview checkout banner so it is never hidden behind controls.
 */

const HIDE_KEY = 'wishsite:hide-mascot';
let activeRo = null;

function positionAboveObstacles(wrap) {
  const banner = document.querySelector('.ws-preview-banner');
  const demoBar = document.querySelector('.ws-demo-bar');
  let offset = 76;
  if (banner && banner.offsetHeight > 0) {
    offset = Math.round(banner.getBoundingClientRect().height + 12);
  } else if (demoBar && demoBar.offsetHeight > 0) {
    offset = Math.round(demoBar.getBoundingClientRect().height + 12);
  }
  wrap.style.bottom = `${offset}px`;
}

export function mountMascot(site, chapterId = '') {
  if (activeRo) { try { activeRo.disconnect(); } catch (_) {} activeRo = null; }
  document.getElementById('ws-panda-mascot')?.remove();

  // Default ON unless sender explicitly turned it off
  if (site && site.custom && site.custom.mascot === 'none') return;
  try { if (sessionStorage.getItem(HIDE_KEY) === '1') return; } catch (_) {}

  const hi = site && site.language === 'hi';
  const rawName = (site && site.recipientName) || '';
  const name = rawName ? rawName.split(' ')[0] : (hi ? 'दोस्त' : 'friend');
  const tips = {
    'blow-candle': hi ? `मोमबत्ती बुझाओ, ${name}! 🎂` : `Blow out the candles, ${name}! 🎂`,
    'cake-slice': hi ? 'केक काटने के लिए स्वाइप करो! 🔪' : 'Swipe across to cut the cake! 🍰',
    'heart-catch': hi ? 'दिल पकड़कर सरप्राइज़ खोलो! 💕' : 'Catch 8 hearts to unlock! 💕',
    'shagun-lifafa': hi ? 'शगुन लिफ़ाफ़ा खोलो! 🧧' : 'Break the seal on your lifafa! 🧧',
    'valentines-week': hi ? 'आज का लिफ़ाफ़ा खोलो! 💘' : 'Unwrap today’s velvet box! 💘',
    'rain-apology': hi ? 'काँच से बारिश पोंछो! 🌧️' : 'Wipe the raindrops gently! 🌧️',
    'photo-jigsaw': hi ? 'टुकड़े जोड़कर फ़ोटो खोलो! 🧩' : 'Swap the tiles to unlock! 🧩',
    'digital-bouquet': hi ? 'हर फूल पर टैप करो! 💐' : 'Tap each bloom for a note! 💐',
    'pop-balloons': hi ? 'गुब्बारे फोड़ो! 🎈' : 'Pop every balloon! 🎈',
    'mystery-box': hi ? 'गोल्ड फ़ॉइल स्क्रैच करो! 🎁' : 'Scratch the gold foil! 🎁',
  };
  const bubbleText = tips[chapterId] || (hi ? `तुम्हारे लिए ख़ास, ${name}! ✨` : `Made with love for ${name}! ✨`);

  const wrap = document.createElement('aside');
  wrap.id = 'ws-panda-mascot';
  wrap.setAttribute('aria-label', hi ? 'मिनी पांडा साथी' : 'Mini Panda companion');
  wrap.style.cssText = 'position:fixed;left:12px;bottom:76px;z-index:125;display:flex;align-items:flex-end;gap:6px;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;transition:bottom 0.2s ease';
  wrap.innerHTML = `
    <div style="position:relative;pointer-events:auto;width:54px;height:54px;animation:ws-panda-bob 2.6s ease-in-out infinite;flex-shrink:0">
      <button type="button" id="ws-panda-hide" aria-label="${hi ? 'पांडा छिपाएँ' : 'Hide panda companion'}" title="${hi ? 'छिपाएँ' : 'Hide'}" style="position:absolute;top:-6px;right:-6px;width:21px;height:21px;border-radius:999px;border:1.5px solid #1b0e24;background:#fff;color:#1b0e24;font-size:11px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,0.2)">✕</button>
      <svg viewBox="0 0 64 64" width="54" height="54" role="img" aria-label="Cute Mini Panda">
        <circle cx="16" cy="18" r="10" fill="#1f1f29"/>
        <circle cx="48" cy="18" r="10" fill="#1f1f29"/>
        <ellipse cx="32" cy="36" rx="22" ry="19" fill="#ffffff" stroke="#1f1f29" stroke-width="2.6"/>
        <ellipse cx="23" cy="34" rx="5.5" ry="6.5" transform="rotate(-12 23 34)" fill="#1f1f29"/>
        <ellipse cx="41" cy="34" rx="5.5" ry="6.5" transform="rotate(12 41 34)" fill="#1f1f29"/>
        <circle cx="24" cy="33" r="2.2" fill="#fff"/>
        <circle cx="40" cy="33" r="2.2" fill="#fff"/>
        <ellipse cx="32" cy="40" rx="3.4" ry="2.2" fill="#1f1f29"/>
        <path d="M27 44 Q32 48 37 44" fill="none" stroke="#1f1f29" stroke-width="2" stroke-linecap="round"/>
        <circle cx="18" cy="42" r="3.4" fill="#ff9bbd" opacity="0.65"/>
        <circle cx="46" cy="42" r="3.4" fill="#ff9bbd" opacity="0.65"/>
      </svg>
    </div>
    <div id="ws-panda-bubble" style="pointer-events:auto;max-width:176px;padding:7px 11px;border-radius:14px 14px 14px 4px;background:rgba(255,253,248,0.97);color:#1b0e24;border:1.5px solid #f2c166;box-shadow:0 8px 22px rgba(0,0,0,0.32);font-size:0.74rem;font-weight:700;line-height:1.3"></div>
  `;
  if (!document.getElementById('ws-panda-style')) {
    const st = document.createElement('style');
    st.id = 'ws-panda-style';
    st.textContent = '@keyframes ws-panda-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}} @media(prefers-reduced-motion:reduce){#ws-panda-mascot>div:first-child{animation:none!important}}';
    document.head.appendChild(st);
  }
  wrap.querySelector('#ws-panda-bubble').textContent = bubbleText;
  wrap.querySelector('#ws-panda-hide').addEventListener('click', () => {
    try { sessionStorage.setItem(HIDE_KEY, '1'); } catch (_) {}
    if (activeRo) { try { activeRo.disconnect(); } catch (_) {} activeRo = null; }
    wrap.remove();
  });
  document.body.appendChild(wrap);
  positionAboveObstacles(wrap);
  requestAnimationFrame(() => positionAboveObstacles(wrap));
  setTimeout(() => positionAboveObstacles(wrap), 250);

  if (typeof ResizeObserver !== 'undefined') {
    const target = document.querySelector('.ws-preview-banner') || document.querySelector('.ws-demo-bar');
    if (target) {
      activeRo = new ResizeObserver(() => positionAboveObstacles(wrap));
      activeRo.observe(target);
    }
  }
}

export function repositionMascot() {
  const wrap = document.getElementById('ws-panda-mascot');
  if (wrap) positionAboveObstacles(wrap);
}
