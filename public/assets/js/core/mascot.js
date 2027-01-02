/**
 * WishSite v20.3 — public/assets/js/core/mascot.js
 * Expressive, reactive animated Mini Panda character companion.
 * Full-body chibi character with blinking eyes, ear wiggle, waving paw, dynamic mood
 * props (party hat, floating hearts, sparkle star), tap-to-pet reaction bursts,
 * and automatic cheer reactions when the user interacts with any chapter activity.
 * Enabled BY DEFAULT (sender can uncheck in Builder Step 4; recipient can hide with ×).
 */

const HIDE_KEY = 'wishsite:hide-mascot';
let activeRo = null;
let activeMoodTimer = 0;

const CHAPTER_MOOD = {
  'blow-candle': 'party',
  'cake-slice': 'party',
  'pop-balloons': 'party',
  'countdown-reveal': 'party',
  'holi-splash': 'party',
  'diwali-diyas': 'party',
  'dussehra-victory': 'party',
  'makar-sankranti': 'party',
  'rakhi-bond': 'party',
  'shaadi-invite': 'love',
  'valentines-week': 'love',
  'digital-bouquet': 'love',
  'heart-catch': 'love',
  'reasons-why': 'love',
  'runaway-proposal': 'love',
  'karwa-chauth-moon': 'love',
  'letter': 'love',
  'open-when': 'love',
  'photo-jigsaw': 'think',
  'puzzle-path': 'think',
  'mystery-box': 'think',
  'fortune-card': 'think',
  'celestial-moon': 'think',
  'darkroom-pact': 'think',
};

const PET_LINES = {
  en: [
    'Hehe, that tickles! 🐾',
    'Sending you extra luck today! ✨',
    'Tap around — surprises hide everywhere! 🎁',
    'You’re SO loved, never forget it! 💖',
    'Yay! Keep exploring the story! 🎉',
  ],
  hi: [
    'हीही, गुदगुदी होती है! 🐾',
    'तुम्हारे लिए ढेर सारी खुशियाँ! ✨',
    'आस-पास टैप करो — सरप्राइज़ छिपे हैं! 🎁',
    'तुम बहुत ख़ास और प्यारे हो! 💖',
    'वाह! कहानी आगे देखते रहो! 🎉',
  ],
};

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

function injectPandaStyles() {
  if (document.getElementById('ws-panda-style')) return;
  const st = document.createElement('style');
  st.id = 'ws-panda-style';
  st.textContent = `
    #ws-panda-mascot {
      position: fixed; left: 10px; bottom: 76px; z-index: 125;
      display: flex; align-items: flex-end; gap: 6px;
      pointer-events: none; font-family: system-ui, -apple-system, sans-serif;
      transition: bottom 0.2s ease;
    }
    .ws-p-char-btn {
      position: relative; pointer-events: auto; width: 72px; height: 78px;
      border: 0; background: transparent; padding: 0; cursor: pointer;
      filter: drop-shadow(0 8px 14px rgba(10, 6, 18, 0.38));
      animation: ws-p-idle 2.8s ease-in-out infinite;
      transform-origin: bottom center; flex-shrink: 0;
    }
    .ws-p-char-btn:active { transform: scale(0.92); }
    .ws-p-hide {
      position: absolute; top: 0; right: 0; width: 20px; height: 20px;
      border-radius: 999px; border: 1.5px solid #1b0e24;
      background: #fff; color: #1b0e24; font-size: 11px; font-weight: 900;
      line-height: 1; cursor: pointer; display: grid; place-items: center;
      padding: 0; z-index: 4; pointer-events: auto;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.24);
    }
    .ws-p-arm-r { transform-origin: 51px 53px; animation: ws-p-wave 1.8s ease-in-out infinite; }
    .ws-p-eyes { transform-origin: 36px 31px; animation: ws-p-blink 4.2s infinite; }
    .ws-p-ear-l { transform-origin: 20px 16px; animation: ws-p-ear 3.6s ease-in-out infinite; }
    .ws-p-ear-r { transform-origin: 52px 16px; animation: ws-p-ear 3.6s ease-in-out 0.4s infinite; }
    #ws-panda-mascot[data-mood="cheer"] .ws-p-char-btn { animation: ws-p-jump 0.55s cubic-bezier(0.22,1,0.36,1) 2; }
    #ws-panda-mascot[data-mood="cheer"] .ws-p-arm-r { animation: ws-p-wave 0.35s ease-in-out infinite; }
    #ws-panda-mascot[data-mood="love"] .ws-p-prop-love,
    #ws-panda-mascot[data-mood="party"] .ws-p-prop-party,
    #ws-panda-mascot[data-mood="think"] .ws-p-prop-think { opacity: 1; }
    .ws-p-prop { opacity: 0; transition: opacity 0.25s ease; }
    .ws-p-bubble {
      pointer-events: auto; max-width: 186px; padding: 8px 12px;
      border-radius: 16px 16px 16px 4px;
      background: rgba(255, 253, 248, 0.98); color: #1b0e24;
      border: 1.5px solid #f2c166;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.3);
      font-size: 0.74rem; font-weight: 700; line-height: 1.32;
      margin-bottom: 18px;
      transition: transform 0.2s ease;
    }
    .ws-p-fx {
      position: absolute; left: 28px; top: 8px; font-size: 16px;
      pointer-events: none; z-index: 5;
      animation: ws-p-float 0.95s ease-out forwards;
    }
    @keyframes ws-p-idle { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-4px) rotate(1.5deg); } }
    @keyframes ws-p-jump { 0%,100% { transform: translateY(0) scale(1); } 45% { transform: translateY(-16px) scale(1.06, 0.95); } }
    @keyframes ws-p-wave { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-28deg); } }
    @keyframes ws-p-ear { 0%,86%,100% { transform: rotate(0deg); } 92% { transform: rotate(-10deg); } }
    @keyframes ws-p-blink { 0%,92%,100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
    @keyframes ws-p-float {
      0% { opacity: 1; transform: translate(0, 0) scale(0.7); }
      100% { opacity: 0; transform: translate(var(--dx, 14px), -48px) scale(1.25); }
    }
    @media (prefers-reduced-motion: reduce) {
      .ws-p-char-btn, .ws-p-arm-r, .ws-p-eyes, .ws-p-ear-l, .ws-p-ear-r, .ws-p-fx { animation: none !important; }
    }
  `;
  document.head.appendChild(st);
}

function spawnBurst(wrap, symbols) {
  const arr = symbols || ['💖', '✨', '🎉'];
  arr.forEach((sym, i) => {
    const s = document.createElement('span');
    s.className = 'ws-p-fx';
    s.textContent = sym;
    s.style.setProperty('--dx', `${(i - 1) * 20 + (Math.random() * 10 - 5)}px`);
    wrap.appendChild(s);
    setTimeout(() => s.remove(), 980);
  });
}

export function triggerMascotReaction(mood = 'cheer', text = '', symbols = null) {
  const wrap = document.getElementById('ws-panda-mascot');
  if (!wrap) return;
  const prevMood = wrap.dataset.baseMood || 'wave';
  wrap.dataset.mood = mood;
  const bubble = wrap.querySelector('#ws-panda-bubble');
  if (text && bubble) bubble.textContent = text;
  spawnBurst(wrap, symbols || (mood === 'love' ? ['💖', '💕', '✨'] : ['🎉', '⭐', '✨']));
  clearTimeout(activeMoodTimer);
  activeMoodTimer = window.setTimeout(() => {
    if (wrap.isConnected) wrap.dataset.mood = prevMood;
  }, 1900);
}

export function mountMascot(site, chapterId = '') {
  if (activeRo) { try { activeRo.disconnect(); } catch (_) {} activeRo = null; }
  clearTimeout(activeMoodTimer);
  document.getElementById('ws-panda-mascot')?.remove();

  // Default ON unless sender explicitly turned it off
  if (site && site.custom && site.custom.mascot === 'none') return;
  try { if (sessionStorage.getItem(HIDE_KEY) === '1') return; } catch (_) {}

  injectPandaStyles();
  const hi = site && site.language === 'hi';
  const rawName = (site && site.recipientName) || '';
  const name = rawName ? rawName.split(' ')[0] : (hi ? 'दोस्त' : 'friend');
  const baseMood = CHAPTER_MOOD[chapterId] || 'wave';

  const tips = {
    'blow-candle': hi ? `मोमबत्ती बुझाओ, ${name}! 🎂 (मुझे टैप करो!)` : `Blow the candles, ${name}! 🎂 (Tap me!)`,
    'cake-slice': hi ? 'केक पर स्वाइप करो! 🔪🍰' : 'Swipe across to slice the cake! 🍰',
    'heart-catch': hi ? 'दिल पकड़कर सरप्राइज़ खोलो! 💕' : 'Catch 8 hearts to unlock! 💕',
    'shagun-lifafa': hi ? 'शगुन लिफ़ाफ़ा खोलो! 🧧' : 'Break the seal on your lifafa! 🧧',
    'valentines-week': hi ? 'आज का लिफ़ाफ़ा खोलो! 💘' : 'Unwrap today’s velvet box! 💘',
    'rain-apology': hi ? 'काँच से बारिश पोंछो! 🌧️' : 'Wipe the raindrops gently! 🌧️',
    'photo-jigsaw': hi ? 'टुकड़े जोड़कर फ़ोटो खोलो! 🧩' : 'Swap the tiles to unlock! 🧩',
    'digital-bouquet': hi ? 'हर फूल पर टैप करो! 💐' : 'Tap each bloom for a note! 💐',
    'pop-balloons': hi ? 'गुब्बारे फोड़ो! 🎈' : 'Pop every balloon! 🎈',
    'mystery-box': hi ? 'गोल्ड फ़ॉइल स्क्रैच करो! 🎁' : 'Scratch the gold foil! 🎁',
  };
  const bubbleText = tips[chapterId] || (hi ? `तुम्हारे लिए ख़ास, ${name}! ✨ (टैप करो)` : `Made with love for ${name}! ✨ (Tap me!)`);

  const wrap = document.createElement('aside');
  wrap.id = 'ws-panda-mascot';
  wrap.dataset.mood = baseMood;
  wrap.dataset.baseMood = baseMood;
  wrap.setAttribute('aria-label', hi ? 'मिनी पांडा साथी' : 'Mini Panda companion');
  wrap.innerHTML = `
    <div style="position:relative;flex-shrink:0">
      <button type="button" class="ws-p-hide" id="ws-panda-hide" aria-label="${hi ? 'पांडा छिपाएँ' : 'Hide panda companion'}" title="${hi ? 'छिपाएँ' : 'Hide'}">✕</button>
      <button type="button" class="ws-p-char-btn" id="ws-panda-pet" aria-label="${hi ? 'पांडा को टैप करें' : 'Tap Mini Panda for a reaction'}">
        <svg viewBox="0 0 72 78" width="72" height="78" role="img" aria-label="Animated Mini Panda character">
          <!-- Ground shadow -->
          <ellipse cx="36" cy="72" rx="18" ry="4.5" fill="rgba(0,0,0,0.22)"/>
          <!-- Party hat prop -->
          <g class="ws-p-prop ws-p-prop-party">
            <polygon points="36,1 26,18 46,18" fill="#f59e0b" stroke="#fff8dc" stroke-width="1.4"/>
            <circle cx="36" cy="2" r="3" fill="#ff4b8b"/>
            <line x1="30" y1="12" x2="42" y2="12" stroke="#ff4b8b" stroke-width="2"/>
          </g>
          <!-- Love heart prop -->
          <g class="ws-p-prop ws-p-prop-love">
            <path d="M58 18 c-3-5-10-3-9 3 1 4 9 9 9 9 s8-5 9-9 c1-6-6-8-9-3z" fill="#fb7185" stroke="#fff" stroke-width="1"/>
          </g>
          <!-- Think star prop -->
          <g class="ws-p-prop ws-p-prop-think">
            <text x="53" y="21" font-size="14">✨</text>
          </g>
          <!-- Cute feet -->
          <ellipse cx="26" cy="67" rx="7.5" ry="5.5" fill="#1e1b29"/>
          <ellipse cx="46" cy="67" rx="7.5" ry="5.5" fill="#1e1b29"/>
          <circle cx="26" cy="67" r="2.6" fill="#fda4af" opacity="0.65"/>
          <circle cx="46" cy="67" r="2.6" fill="#fda4af" opacity="0.65"/>
          <!-- Chubby body -->
          <ellipse cx="36" cy="56" rx="18" ry="14" fill="#fffdf8" stroke="#1e1b29" stroke-width="2.4"/>
          <ellipse cx="36" cy="57" rx="11" ry="8.5" fill="#fef3f6"/>
          <!-- Left paw resting with scarf heart -->
          <ellipse cx="19" cy="55" rx="6" ry="7.5" transform="rotate(18 19 55)" fill="#1e1b29"/>
          <!-- Waving right arm -->
          <g class="ws-p-arm-r">
            <ellipse cx="54" cy="49" rx="5.5" ry="8.5" transform="rotate(34 54 49)" fill="#1e1b29"/>
            <circle cx="57" cy="44" r="2.2" fill="#fda4af" opacity="0.75"/>
          </g>
          <!-- Scarf -->
          <path d="M21 46 Q36 52 51 46 L50 51 Q36 57 22 51 Z" fill="#e11d48"/>
          <path d="M40 50 L44 60 L38 59 L37 51 Z" fill="#be123c"/>
          <!-- Ears -->
          <g class="ws-p-ear-l"><circle cx="20" cy="18" r="8.5" fill="#1e1b29"/><circle cx="20" cy="18" r="3.8" fill="#fda4af" opacity="0.45"/></g>
          <g class="ws-p-ear-r"><circle cx="52" cy="18" r="8.5" fill="#1e1b29"/><circle cx="52" cy="18" r="3.8" fill="#fda4af" opacity="0.45"/></g>
          <!-- Head -->
          <ellipse cx="36" cy="31" rx="22" ry="18.5" fill="#fffdf8" stroke="#1e1b29" stroke-width="2.5"/>
          <!-- Eye patches -->
          <ellipse cx="26.5" cy="30" rx="6" ry="6.8" transform="rotate(-14 26.5 30)" fill="#1e1b29"/>
          <ellipse cx="45.5" cy="30" rx="6" ry="6.8" transform="rotate(14 45.5 30)" fill="#1e1b29"/>
          <!-- Animated blinking eyes -->
          <g class="ws-p-eyes">
            <circle cx="27.5" cy="29" r="2.8" fill="#fff"/>
            <circle cx="44.5" cy="29" r="2.8" fill="#fff"/>
            <circle cx="28.3" cy="28.2" r="1.1" fill="#1e1b29"/>
            <circle cx="45.3" cy="28.2" r="1.1" fill="#1e1b29"/>
            <circle cx="26.8" cy="28" r="1" fill="#fff"/>
            <circle cx="43.8" cy="28" r="1" fill="#fff"/>
          </g>
          <!-- Rosy cheeks -->
          <ellipse cx="20.5" cy="36.5" rx="4.2" ry="2.4" fill="#ff8fb1" opacity="0.7"/>
          <ellipse cx="51.5" cy="36.5" rx="4.2" ry="2.4" fill="#ff8fb1" opacity="0.7"/>
          <!-- Nose & happy smile -->
          <ellipse cx="36" cy="35" rx="3.4" ry="2.2" fill="#1e1b29"/>
          <path d="M31 38.8 Q36 43 41 38.8" fill="none" stroke="#1e1b29" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    <div class="ws-p-bubble" id="ws-panda-bubble"></div>
  `;
  wrap.querySelector('#ws-panda-bubble').textContent = bubbleText;

  let petIdx = 0;
  const lines = PET_LINES[hi ? 'hi' : 'en'];
  wrap.querySelector('#ws-panda-pet').addEventListener('click', () => {
    const line = lines[petIdx % lines.length];
    petIdx += 1;
    triggerMascotReaction('cheer', line, ['💖', '🐾', '✨']);
  });

  wrap.querySelector('#ws-panda-hide').addEventListener('click', (e) => {
    e.stopPropagation();
    try { sessionStorage.setItem(HIDE_KEY, '1'); } catch (_) {}
    if (activeRo) { try { activeRo.disconnect(); } catch (_) {} activeRo = null; }
    wrap.remove();
  });

  document.body.appendChild(wrap);
  positionAboveObstacles(wrap);
  requestAnimationFrame(() => positionAboveObstacles(wrap));
  setTimeout(() => positionAboveObstacles(wrap), 250);

  // React automatically when user clicks/interacts inside the chapter stage (blows candle, cuts cake, pops balloon, etc.)
  const stage = document.getElementById('stage');
  if (stage && !stage.dataset.pandaBound) {
    stage.dataset.pandaBound = '1';
    stage.addEventListener('click', (ev) => {
      if (ev.target && ev.target.closest('button, [role="button"], .cs-stage, .sl-env, .vw-box')) {
        const cur = document.getElementById('ws-panda-mascot');
        if (cur && cur.dataset.mood !== 'cheer') {
          triggerMascotReaction('cheer', '', cur.dataset.baseMood === 'love' ? ['💖', '✨', '💕'] : ['🎉', '⭐', '✨']);
        }
      }
    });
  }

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
