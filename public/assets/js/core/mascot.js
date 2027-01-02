/**
 * WishSite v20 — public/assets/js/core/mascot.js
 * Optional animated Mini Panda companion guide for wish recipients.
 * Shown only when enabled by the sender (custom.mascot === 'panda'), with a 1-tap × hide toggle.
 */

const HIDE_KEY = 'wishsite:hide-mascot';

export function mountMascot(site, chapterId = '') {
  document.getElementById('ws-panda-mascot')?.remove();
  if (!site || !site.custom || site.custom.mascot !== 'panda') return;
  try { if (sessionStorage.getItem(HIDE_KEY) === '1') return; } catch (_) {}

  const hi = site.language === 'hi';
  const name = site.recipientName ? site.recipientName.split(' ')[0] : (hi ? 'दोस्त' : 'friend');
  const tips = {
    'blow-candle': hi ? `मोमबत्ती बुझाओ, ${name}! 🎂` : `Blow out the candles, ${name}! 🎂`,
    'cake-slice': hi ? 'केक काटने के लिए स्वाइप करो! 🔪' : 'Swipe across to cut the cake! 🍰',
    'heart-catch': hi ? 'दिल पकड़कर सरप्राइज़ खोलो! 💕' : 'Catch 8 hearts to unlock! 💕',
    'shagun-lifafa': hi ? 'शगुन लिफ़ाफ़ा खोलो! 🧧' : 'Break the seal on your lifafa! 🧧',
    'valentines-week': hi ? 'आज का लिफ़ाफ़ा खोलो! 💘' : 'Unwrap today’s velvet box! 💘',
    'rain-apology': hi ? 'काँच से बारिश पोंछो! 🌧️' : 'Wipe the raindrops gently! 🌧️',
  };
  const bubbleText = tips[chapterId] || (hi ? `तुम्हारे लिए ख़ास, ${name}! ✨` : `Made with love for ${name}! ✨`);

  const wrap = document.createElement('aside');
  wrap.id = 'ws-panda-mascot';
  wrap.setAttribute('aria-label', 'Mini Panda companion');
  wrap.style.cssText = 'position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px);z-index:48;display:flex;align-items:flex-end;gap:6px;pointer-events:none;font-family:system-ui,-apple-system,sans-serif';
  wrap.innerHTML = `
    <div style="position:relative;pointer-events:auto;width:54px;height:54px;animation:ws-panda-bob 2.6s ease-in-out infinite">
      <button type="button" id="ws-panda-hide" aria-label="Hide panda companion" title="Hide" style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:999px;border:1px solid #1b0e24;background:#fff;color:#1b0e24;font-size:11px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;z-index:2">✕</button>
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
    <div id="ws-panda-bubble" style="pointer-events:auto;max-width:168px;padding:7px 11px;border-radius:14px 14px 14px 4px;background:rgba(255,253,248,0.96);color:#1b0e24;border:1.5px solid #f2c166;box-shadow:0 8px 22px rgba(0,0,0,0.28);font-size:0.74rem;font-weight:700;line-height:1.3"></div>
  `;
  if (!document.getElementById('ws-panda-style')) {
    const st = document.createElement('style');
    st.id = 'ws-panda-style';
    st.textContent = '@keyframes ws-panda-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}';
    document.head.appendChild(st);
  }
  wrap.querySelector('#ws-panda-bubble').textContent = bubbleText;
  wrap.querySelector('#ws-panda-hide').addEventListener('click', () => {
    try { sessionStorage.setItem(HIDE_KEY, '1'); } catch (_) {}
    wrap.remove();
  });
  document.body.appendChild(wrap);
}
