/**
 * WishSite v20.6 — public/assets/js/core/mascot.js
 * Interactive Reactive Mini Panda Character Companion for wish recipients & previews.
 * Features 4 expressive poses (wave, love, happy, think), blinking eyes, waving paw,
 * sparkle/heart reaction bursts, tap-to-cheer + helpful contextual chapter guidance,
 * and automatic positioning above the sticky preview checkout banner / demo bar.
 * Default ON (sender can uncheck in Builder Step 4; recipient can hide with ×).
 */

const HIDE_KEY = 'wishsite:hide-mascot';
let activeRo = null;
let currentSite = null;
let currentChapter = '';
let currentMood = 'wave';
let moodTimer = 0;

// Photoreal 3D chibi Mini Panda sprites (happy/think alias wave/love until dedicated renders arrive)
const USE_WEBP_SPRITES = true;
const SPRITE_URLS = {
  wave: '/assets/images/mascot/panda-wave.webp?v=20.6',
  love: '/assets/images/mascot/panda-love.webp?v=20.6',
  happy: '/assets/images/mascot/panda-love.webp?v=20.6',
  think: '/assets/images/mascot/panda-wave.webp?v=20.6',
};

const MOOD_BY_CHAPTER = {
  'valentines-week': 'love',
  'digital-bouquet': 'love',
  'reasons-why': 'love',
  'runaway-proposal': 'love',
  'heart-catch': 'love',
  letter: 'love',
  'photo-jigsaw': 'think',
  'puzzle-path': 'think',
  'celestial-moon': 'think',
  'rain-apology': 'think',
  'darkroom-pact': 'think',
  'blow-candle': 'happy',
  'cake-slice': 'happy',
  'pop-balloons': 'happy',
  'shagun-lifafa': 'happy',
  'dussehra-victory': 'happy',
  'rakhi-bond': 'happy',
  'holi-splash': 'happy',
};

function getPoseSvg(mood) {
  const isLove = mood === 'love';
  const isHappy = mood === 'happy';
  const isThink = mood === 'think';

  const eyes = isLove
    ? `<path d="M20 33 c0-3 4-3 4 0 c0-3 4-3 4 0 c0 3-4 5-4 5 s-4-2-4-5z" fill="#ff4b8b"/>
       <path d="M36 33 c0-3 4-3 4 0 c0-3 4-3 4 0 c0 3-4 5-4 5 s-4-2-4-5z" fill="#ff4b8b"/>`
    : isHappy
      ? `<path d="M19 34 Q23 29 27 34" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
         <path d="M37 34 Q41 29 45 34" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`
      : `<g class="wsp-blink">
           <circle cx="24" cy="33" r="2.7" fill="#fff"/>
           <circle cx="24.9" cy="32.1" r="1.0" fill="#1f1f29"/>
           <circle cx="40" cy="33" r="2.7" fill="#fff"/>
           <circle cx="40.9" cy="32.1" r="1.0" fill="#1f1f29"/>
         </g>`;

  const mouth = isHappy || isLove
    ? `<path d="M26 42 Q32 49 38 42" fill="#fb7185" stroke="#1f1f29" stroke-width="1.8" stroke-linecap="round"/>`
    : isThink
      ? `<circle cx="34" cy="44" r="2.1" fill="#1f1f29"/>`
      : `<path d="M27 43 Q32 48 37 43" fill="none" stroke="#1f1f29" stroke-width="2" stroke-linecap="round"/>`;

  const pawLeft = isThink
    ? `<ellipse cx="22" cy="48" rx="6" ry="5" transform="rotate(-18 22 48)" fill="#1f1f29"/>`
    : `<g class="wsp-wave"><ellipse cx="11" cy="46" rx="5.6" ry="7.2" transform="rotate(-24 11 46)" fill="#1f1f29"/></g>`;

  const pawRight = isHappy
    ? `<ellipse cx="53" cy="38" rx="5.6" ry="7.2" transform="rotate(34 53 38)" fill="#1f1f29"/>`
    : `<ellipse cx="52" cy="49" rx="5.6" ry="6.2" transform="rotate(20 52 49)" fill="#1f1f29"/>`;

  const prop = isLove
    ? `<path d="M32 58 c-4-3-8-6-8-10 a4 4 0 0 1 8-1 a4 4 0 0 1 8 1 c0 4-4 7-8 10z" fill="#ff3b7f" stroke="#fff" stroke-width="1.2"/>`
    : isThink
      ? `<text x="51" y="18" font-size="14">❓</text>`
      : isHappy
        ? `<text x="48" y="16" font-size="14">🎉</text>`
        : `<text x="48" y="15" font-size="13">✨</text>`;

  return `<svg viewBox="0 0 64 64" width="60" height="60" role="img" aria-label="Mini Panda ${mood}">
    <circle cx="15" cy="18" r="9.5" fill="#1f1f29"/>
    <circle cx="15" cy="18" r="4.2" fill="#ff9bbd" opacity="0.5"/>
    <circle cx="49" cy="18" r="9.5" fill="#1f1f29"/>
    <circle cx="49" cy="18" r="4.2" fill="#ff9bbd" opacity="0.5"/>
    <ellipse cx="32" cy="53" rx="16" ry="10" fill="#1f1f29"/>
    <ellipse cx="32" cy="54" rx="10" ry="7" fill="#fff"/>
    ${pawLeft}
    ${pawRight}
    <ellipse cx="32" cy="34" rx="22" ry="18.5" fill="#ffffff" stroke="#1f1f29" stroke-width="2.5"/>
    <ellipse cx="23" cy="33" rx="6" ry="7" transform="rotate(-12 23 33)" fill="#1f1f29"/>
    <ellipse cx="41" cy="33" rx="6" ry="7" transform="rotate(12 41 33)" fill="#1f1f29"/>
    ${eyes}
    <ellipse cx="32" cy="39" rx="3.4" ry="2.2" fill="#1f1f29"/>
    ${mouth}
    <circle cx="16.5" cy="40" r="3.6" fill="#ff9bbd" opacity="0.65"/>
    <circle cx="47.5" cy="40" r="3.6" fill="#ff9bbd" opacity="0.65"/>
    ${prop}
  </svg>`;
}

function getTip(chapterId, site) {
  const hi = site && site.language === 'hi';
  const rawName = (site && site.recipientName) || '';
  const name = rawName ? rawName.split(' ')[0] : (hi ? 'दोस्त' : 'friend');
  const tips = {
    'blow-candle': hi ? `मोमबत्ती पर फूँक मारो या टैप करो, ${name}! 🎂` : `Blow into mic or tap candles, ${name}! 🎂`,
    'cake-slice': hi ? 'चाकू को केक पर स्वाइप या टैप करो! 🔪' : 'Swipe or tap across to slice the cake! 🍰',
    'heart-catch': hi ? '8 गिरते दिल पकड़कर संदेश खोलो! 💕' : 'Catch 8 falling hearts to unlock! 💕',
    'shagun-lifafa': hi ? 'सुनहरी मुहर टैप कर लिफ़ाफ़ा खोलो! 🧧' : 'Tap the golden seal to open your lifafa! 🧧',
    'valentines-week': hi ? 'हर मखमली बॉक्स पर टैप करो! 💘' : 'Tap each velvet box to unwrap! 💘',
    'rain-apology': hi ? 'उंगली से बारिश की बूँदें पोंछो! 🌧️' : 'Swipe gently to wipe the raindrops! 🌧️',
    'photo-jigsaw': hi ? 'दो टाइल्स टैप कर फ़ोटो जोड़ो! 🧩' : 'Tap two tiles to swap & solve! 🧩',
    'digital-bouquet': hi ? 'हर फूल पर टैप कर नोट पढ़ो! 💐' : 'Tap every flower for a hidden note! 💐',
    'pop-balloons': hi ? 'सारे गुब्बारे फोड़ो! 🎈' : 'Pop every balloon for a surprise! 🎈',
    'mystery-box': hi ? 'गोल्ड फ़ॉइल खरोंचकर सरप्राइज़ खोलो! 🎁' : 'Scratch the gold foil to reveal! 🎁',
  };
  return tips[chapterId] || (hi ? `तुम्हारे लिए ख़ास, ${name}! टैप करो ✨` : `Made with love for ${name}! Tap me ✨`);
}

function getCheers(hi) {
  return hi
    ? ['वाह! कितना प्यारा है! 🎉', 'तुम कमाल हो! 💖', 'आगे वाला अध्याय भी ज़रूर देखो →', 'मुझे टैप करने के लिए शुक्रिया! 🐼✨']
    : ['Yay! That looks awesome! 🎉', 'You’re seriously the best! 💖', 'Wait till you see the next chapter →', 'Hehe, thanks for the boop! 🐼✨'];
}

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

function paintAvatar(avatarEl, mood) {
  if (!avatarEl) return;
  if (USE_WEBP_SPRITES && SPRITE_URLS[mood]) {
    avatarEl.innerHTML = `<img src="${SPRITE_URLS[mood]}" alt="Mini Panda ${mood}" draggable="false" decoding="async" style="width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center 28%;border:2px solid #f2c166;background:#fff;box-shadow:0 8px 20px rgba(0,0,0,0.32);pointer-events:none" />`;
  } else {
    avatarEl.innerHTML = getPoseSvg(mood);
  }
}

function burstMiniEmoji(anchorEl, emo = '💖') {
  const r = anchorEl.getBoundingClientRect();
  for (let i = 0; i < 4; i += 1) {
    const s = document.createElement('span');
    s.textContent = i % 2 === 0 ? emo : '✨';
    s.style.cssText = `position:fixed;left:${r.left + 22 + (i - 1.5) * 12}px;top:${r.top + 8}px;z-index:130;font-size:15px;pointer-events:none;transition:transform 0.75s cubic-bezier(0.22,1,0.36,1),opacity 0.75s ease`;
    document.body.appendChild(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${(i - 1.5) * 20}px, -${36 + i * 8}px) scale(1.25)`;
      s.style.opacity = '0';
    });
    setTimeout(() => s.remove(), 800);
  }
}

let bubbleTimer = 0;
const isMobileCompact = () => typeof window !== 'undefined' && window.innerWidth < 520;

function syncMobileBubbleState(bubble, open, durationMs = 3400) {
  if (!bubble) return;
  clearTimeout(bubbleTimer);
  const ping = document.getElementById('ws-panda-ping');
  if (open) {
    bubble.hidden = false;
    if (ping) ping.hidden = true;
    if (isMobileCompact() && durationMs > 0) {
      bubbleTimer = setTimeout(() => {
        bubble.hidden = true;
        if (ping) ping.hidden = false;
      }, durationMs);
    }
  } else {
    bubble.hidden = true;
    if (ping) ping.hidden = !isMobileCompact();
  }
}

export function reactMascot(mood = 'happy', message = '', durationMs = 3600) {
  const wrap = document.getElementById('ws-panda-mascot');
  if (!wrap) return;
  const charBtn = wrap.querySelector('#ws-panda-char');
  const avatar = wrap.querySelector('#ws-panda-avatar');
  const bubble = wrap.querySelector('#ws-panda-bubble');
  currentMood = mood;
  paintAvatar(avatar, mood);
  if (bubble && message) {
    bubble.textContent = message;
    syncMobileBubbleState(bubble, true, durationMs);
  }
  if (charBtn) {
    charBtn.classList.remove('wsp-jump');
    void charBtn.offsetWidth;
    charBtn.classList.add('wsp-jump');
  }
  if (mood === 'happy' || mood === 'love') {
    burstMiniEmoji(wrap, mood === 'love' ? '💖' : '🎉');
  }
  clearTimeout(moodTimer);
  if (durationMs > 0 && currentSite) {
    moodTimer = setTimeout(() => {
      const baseMood = MOOD_BY_CHAPTER[currentChapter] || 'wave';
      paintAvatar(avatar, baseMood);
      if (bubble) bubble.textContent = getTip(currentChapter, currentSite);
    }, durationMs);
  }
}

export function mountMascot(site, chapterId = '') {
  if (activeRo) { try { activeRo.disconnect(); } catch (_) {} activeRo = null; }
  clearTimeout(moodTimer);
  clearTimeout(bubbleTimer);
  document.getElementById('ws-panda-mascot')?.remove();

  // Default ON unless sender explicitly turned it off
  if (site && site.custom && site.custom.mascot === 'none') return;
  try { if (sessionStorage.getItem(HIDE_KEY) === '1') return; } catch (_) {}

  currentSite = site;
  currentChapter = chapterId;
  currentMood = MOOD_BY_CHAPTER[chapterId] || 'wave';
  const hi = site && site.language === 'hi';
  const compact = isMobileCompact();
  const sz = compact ? 48 : 60;

  const wrap = document.createElement('aside');
  wrap.id = 'ws-panda-mascot';
  wrap.setAttribute('aria-label', hi ? 'मिनी पांडा साथी' : 'Mini Panda companion');
  wrap.style.cssText = 'position:fixed;left:10px;bottom:76px;z-index:125;display:flex;align-items:flex-end;gap:7px;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;transition:bottom 0.2s ease';
  wrap.innerHTML = `
    <div style="position:relative;pointer-events:auto;flex-shrink:0">
      <button type="button" id="ws-panda-hide" aria-label="${hi ? 'पांडा छिपाएँ' : 'Hide panda companion'}" title="${hi ? 'छिपाएँ' : 'Hide'}" style="position:absolute;top:-6px;right:-6px;width:21px;height:21px;border-radius:999px;border:1.5px solid #1b0e24;background:#fff;color:#1b0e24;font-size:11px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;z-index:3;box-shadow:0 2px 6px rgba(0,0,0,0.2)">✕</button>
      <button type="button" id="ws-panda-char" aria-label="${hi ? 'मिनी पांडा से बात करें' : 'Tap Mini Panda for a reaction'}" style="appearance:none;border:0;background:transparent;padding:0;cursor:pointer;display:block;animation:ws-panda-bob 2.6s ease-in-out infinite;filter:drop-shadow(0 8px 14px rgba(0,0,0,0.32))">
        <span id="ws-panda-avatar" style="display:block;width:${sz}px;height:${sz}px;pointer-events:none"></span>
      </button>
      <span id="ws-panda-ping" aria-hidden="true" ${compact ? '' : 'hidden'} style="position:absolute;bottom:1px;right:-4px;width:18px;height:18px;border-radius:999px;background:#fffdf8;border:1.5px solid #f2c166;box-shadow:0 2px 6px rgba(0,0,0,0.25);display:grid;place-items:center;font-size:10px;pointer-events:none">💬</span>
    </div>
    <div id="ws-panda-bubble" ${compact ? 'hidden' : ''} style="pointer-events:auto;max-width:${compact ? 'min(210px, calc(100vw - 88px))' : '186px'};padding:8px 12px;border-radius:15px 15px 15px 4px;background:rgba(255,253,248,0.97);color:#1b0e24;border:1.5px solid #f2c166;box-shadow:0 10px 24px rgba(0,0,0,0.32);font-size:0.74rem;font-weight:700;line-height:1.32;cursor:pointer"></div>
  `;

  if (!document.getElementById('ws-panda-style')) {
    const st = document.createElement('style');
    st.id = 'ws-panda-style';
    st.textContent = `
      @keyframes ws-panda-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
      @keyframes ws-panda-wave{0%,100%{transform:rotate(0deg)}50%{transform:rotate(-22deg)}}
      @keyframes ws-panda-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}
      @keyframes ws-panda-jump{0%{transform:translateY(0) scale(1)}30%{transform:translateY(-22px) scale(1.12)}65%{transform:translateY(-4px) scale(0.95)}100%{transform:translateY(0) scale(1)}}
      #ws-panda-mascot .wsp-wave{transform-origin:11px 49px;animation:ws-panda-wave 1.8s ease-in-out infinite}
      #ws-panda-mascot .wsp-blink{transform-origin:32px 33px;animation:ws-panda-blink 4.2s infinite}
      #ws-panda-mascot .wsp-jump{animation:ws-panda-jump 0.55s cubic-bezier(0.22,1,0.36,1)!important}
      #ws-panda-avatar svg,#ws-panda-avatar img{width:100%!important;height:100%!important;display:block}
      @media(prefers-reduced-motion:reduce){#ws-panda-mascot .wsp-wave,#ws-panda-mascot .wsp-blink,#ws-panda-char{animation:none!important}}
    `;
    document.head.appendChild(st);
  }

  paintAvatar(wrap.querySelector('#ws-panda-avatar'), currentMood);
  const bubbleEl = wrap.querySelector('#ws-panda-bubble');
  bubbleEl.textContent = getTip(chapterId, site);
  bubbleEl.addEventListener('click', () => {
    if (isMobileCompact()) syncMobileBubbleState(bubbleEl, false);
  });

  wrap.querySelector('#ws-panda-char').addEventListener('click', () => {
    const lines = getCheers(hi);
    const pick = lines[Math.floor(Math.random() * lines.length)];
    const moods = ['happy', 'love', 'wave'];
    const m = moods[Math.floor(Math.random() * moods.length)];
    reactMascot(m, pick, 3200);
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

const CHAPTER_CHEERS = {
  'balloon-release':     ['happy', 'Your wish is floating to the stars! 🏮✨', 'आपकी दुआ तारों की ओर उड़ गई! 🏮✨'],
  'celestial-moon':      ['love',  'That moon was shining just for you! 🌙💖', 'उस रात का चाँद सिर्फ़ तुम्हारे लिए था! 🌙💖'],
  'cinematic-trailer':   ['happy', 'Absolute blockbuster vibes! 🎬🍿', 'एकदम सुपरहिट फ़िल्मी वाइब्स! 🎬🍿'],
  'countdown-reveal':    ['happy', '3… 2… 1… Happy celebration! 🎆🎉', '3… 2… 1… जश्न शुरू! 🎆🎉'],
  'coupon-deck':         ['happy', 'Voucher stamped — no backing out now! 🎟️😄', 'कूपन रिडीम हुआ — अब कोई बहाना नहीं! 🎟️😄'],
  'darkroom-pact':       ['love',  'Pact sealed forever! 🎞️🤝', 'वादा हमेशा के लिए पक्का! 🎞️🤝'],
  'digital-bouquet':     ['love',  'Every flower holds a secret smile! 💐💗', 'हर फूल में एक प्यारा सा राज़ है! 💐💗'],
  'diwali-diyas':        ['happy', 'Shubh Deepavali! So bright! 🪔✨', 'शुभ दीपावली! कितनी प्यारी रोशनी! 🪔✨'],
  'fortune-card':        ['think', 'Good luck is coming your way! 🔮✨', 'शानदार किस्मत आपका इंतज़ार कर रही है! 🔮✨'],
  'friendship-contract': ['happy', 'Official bestie contract signed! 🤝🎉', 'पक्की दोस्ती का कॉन्ट्रैक्ट साइन! 🤝🎉'],
  'guestbook':           ['love',  'So much love on one wall! 📖💖', 'एक ही दीवार पर कितना सारा प्यार! 📖💖'],
  'holi-splash':         ['happy', 'Bura na mano Holi hai! 🎨🌈', 'बुरा न मानो होली है! 🎨🌈'],
  'jar-of-firsts':       ['love',  'Sweetest memory pulled! 🧸💛', 'कितनी मीठी याद निकली! 🧸💛'],
  'karwa-chauth-moon':   ['love',  'Blessings under the golden moon! 🌙✨', 'सुनहरे चाँद के नीचे ढेर सारा प्यार! 🌙✨'],
  'letter':              ['love',  'Straight from the heart! 💌🥹', 'सीधे दिल से लिखा ख़त! 💌🥹'],
  'loveflix':            ['happy', 'Best show of the year! 10/10! 📺❤️', 'साल का सबसे बेस्ट शो! 10/10! 📺❤️'],
  'makar-sankranti':     ['happy', 'Kai Po Che! Fly higher! 🪁🔥', 'काई पो चे! और ऊँचा उड़ाओ! 🪁🔥'],
  'memory-lane':         ['love',  'Oh I love this memory! 📸✨', 'वाह, यह याद कितनी प्यारी है! 📸✨'],
  'museum-of-us':        ['think', 'True masterpiece in the gallery! 🏛️🌟', 'गैलरी की सबसे अनमोल तस्वीर! 🏛️🌟'],
  'mystery-box':         ['happy', 'Surprise unlocked! 🎁🎉', 'सरप्राइज़ खुल गया! 🎁🎉'],
  'neon-arcade':         ['happy', 'High score! Love meter maxed! 🌃⚡', 'हाई स्कोर! लव मीटर फ़ुल! 🌃⚡'],
  'open-when':           ['love',  'Keep this note close always! ✉️💗', 'इस संदेश को हमेशा दिल के क़रीब रखना! ✉️💗'],
  'our-edition':         ['happy', 'Front-page icon energy! 📰✨', 'कवर पेज वाली रॉयल वाइब! 📰✨'],
  'our-wrapped':         ['happy', 'What a legendary recap! 📊🎉', 'कितनी यादगार कहानी है! 📊🎉'],
  'parents-tribune':     ['love',  'Lifetime Legend Award unlocked! 🗞️🏆', 'लाइफ़टाइम सम्मान मुबारक! 🗞️🏆'],
  'photo-jigsaw':        ['happy', 'Puzzle solved — pure genius! 🧩🎉', 'पहेली सुलझ गई — कमाल कर दिया! 🧩🎉'],
  'puzzle-path':         ['happy', 'Vault cracked open! 🧩🔓', 'सीक्रेट वॉल्ट खुल गया! 🧩🔓'],
  'rain-apology':        ['love',  'Forgiven? Sending the biggest hug! 🌧️🤗', 'माफ़ किया? सबसे बड़ी झप्पी! 🌧️🤗'],
  'reasons-why':         ['love',  'Every single reason is so sweet! 💝🥹', 'हर एक वजह कितनी प्यारी है! 💝🥹'],
  'roast':               ['happy', 'Ooh that burn had sparkles! 😅🔥', 'हाहा, यह रोस्ट तो ज़बरदस्त था! 😅🔥'],
  'runaway-proposal':    ['love',  'YES!! Cue the confetti! 💍🎉', 'हाँ!! कन्फ़ेटी उड़ाओ! 💍🎉'],
  'shaadi-invite':       ['happy', 'Shaadi bells ringing! Shubh Vivah! 💒✨', 'शहनाई बज उठी! शुभ विवाह! 💒✨'],
};

let lastCheerAt = 0;
export function triggerChapterCheer(chapterId, site) {
  if (Date.now() - lastCheerAt < 1800) return;
  const entry = CHAPTER_CHEERS[chapterId];
  if (!entry) return;
  lastCheerAt = Date.now();
  const hi = site && site.language === 'hi';
  reactMascot(entry[0], hi ? entry[2] : entry[1], 3600);
}

// Expose globally so any chapter theme can trigger real character reactions cleanly!
if (typeof window !== 'undefined') {
  window.WishSiteMascot = { react: reactMascot, reposition: repositionMascot, cheer: triggerChapterCheer };
}
