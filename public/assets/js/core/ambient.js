/**
 * WishSite v12 — public/assets/js/core/ambient.js
 * Real stereo studio AAC (.m4a) music loop engine (16 royalty-free original tracks!)
 * + per-template auto-matching + smooth crossfades + custom MP3/M4A song support.
 */

const STUDIO_TRACKS = new Set([
  'romantic-piano',
  'violin-serenade',
  'candlelight-guitar',
  'birthday-sparkle',
  'newyear-countdown',
  'apology-rain',
  'friendship-upbeat',
  'nostalgic-musicbox',
  'sitar-ambient',
  'bansuri-flute',
  'shehnai-wedding',
  'festive-dhol',
  'temple-bells',
  'celebratory-pop',
  'dreamy-orchestral',
  'farewell-warm',
]);

export const TEMPLATE_MUSIC_MAP = {
  'blow-candle':         'birthday-sparkle',
  'runaway-proposal':    'romantic-piano',
  'digital-bouquet':     'candlelight-guitar',
  'reasons-why':         'violin-serenade',
  'pop-balloons':        'celebratory-pop',
  'fortune-card':        'sitar-ambient',
  'letter':              'nostalgic-musicbox',
  'rain-apology':        'apology-rain',
  'photo-jigsaw':        'friendship-upbeat',
  'friendship-contract': 'friendship-upbeat',
  'roast':               'celebratory-pop',
  'memory-lane':         'nostalgic-musicbox',
  'jar-of-firsts':       'candlelight-guitar',
  'balloon-release':     'bansuri-flute',
  'loveflix':            'dreamy-orchestral',
  'celestial-moon':      'violin-serenade',
  'our-wrapped':         'celebratory-pop',
  'neon-arcade':         'newyear-countdown',
  'museum-of-us':        'dreamy-orchestral',
  'mystery-box':         'birthday-sparkle',
  'cinematic-trailer':   'dreamy-orchestral',
  'countdown-reveal':    'newyear-countdown',
  'guestbook':           'friendship-upbeat',
  'puzzle-path':         'sitar-ambient',
  'diwali-diyas':        'festive-dhol',
  'karwa-chauth-moon':   'sitar-ambient',
  'rakhi-bond':          'celebratory-pop',
  'shaadi-invite':       'shehnai-wedding',
  'holi-splash':         'festive-dhol',
  'our-edition':         'dreamy-orchestral',
  'open-when':           'farewell-warm',
  'darkroom-pact':       'candlelight-guitar',
  'coupon-deck':         'friendship-upbeat',
  'dussehra-victory':    'temple-bells',
  'makar-sankranti':     'festive-dhol',
  'valentines-week':     'violin-serenade',
  'parents-tribune':     'bansuri-flute',
  'shagun-lifafa':       'temple-bells',
  'cake-slice':          'birthday-sparkle',
  'heart-catch':         'romantic-piano',
};

export const TRACK_LABELS = {
  'newyear-countdown':  { en: 'NY Shimmer', hi: 'नया साल' },
  'birthday-sparkle':   { en: 'Birthday Box', hi: 'जन्मदिन' },
  'romantic-piano':     { en: 'Piano', hi: 'पियानो' },
  'violin-serenade':    { en: 'Violin', hi: 'वायलिन' },
  'candlelight-guitar': { en: 'Guitar', hi: 'गिटार' },
  'apology-rain':       { en: 'Rain Piano', hi: 'बारिश धुन' },
  'sitar-ambient':      { en: 'Sitar', hi: 'सितार' },
  'bansuri-flute':      { en: 'Bansuri', hi: 'बाँसुरी' },
  'shehnai-wedding':    { en: 'Shehnai', hi: 'शहनाई' },
  'festive-dhol':       { en: 'Festive Dhol', hi: 'ढोल' },
  'temple-bells':       { en: 'Temple Bells', hi: 'घंटियाँ' },
  'friendship-upbeat':  { en: 'Lo-Fi Rhodes', hi: 'लो-फ़ाई' },
  'celebratory-pop':    { en: 'Pop Beat', hi: 'पॉप धुन' },
  'dreamy-orchestral':  { en: 'Orchestral', hi: 'ऑर्केस्ट्रा' },
  'nostalgic-musicbox': { en: 'Music Box', hi: 'म्यूज़िक बॉक्स' },
  'farewell-warm':      { en: 'Warm Strings', hi: 'स्ट्रिंग्स' },
};

const ALIASES = {
  romantic: 'romantic-piano',
  'music-box': 'nostalgic-musicbox',
  lofi: 'friendship-upbeat',
  'lofi-chill': 'friendship-upbeat',
  festive: 'festive-dhol',
  'festive-glow': 'sitar-ambient',
};

let audioEl = null;
let playing = false;
let currentMood = 'none';
let currentSrc = '';
let fadeTimer = 0;

export function getTrackForTemplate(templateId, fallbackMood = 'romantic-piano') {
  if (templateId && TEMPLATE_MUSIC_MAP[templateId]) return TEMPLATE_MUSIC_MAP[templateId];
  return resolveMood(fallbackMood);
}

export function getTrackLabel(mood, lang = 'en') {
  const key = resolveMood(mood);
  const entry = TRACK_LABELS[key];
  if (!entry) return lang === 'hi' ? 'संगीत' : 'Music';
  return entry[lang === 'hi' ? 'hi' : 'en'] || entry.en;
}

export function resolveMood(mood, templateId = '') {
  if (!mood || mood === 'none') return 'none';
  if (mood === 'auto') return getTrackForTemplate(templateId, 'romantic-piano');
  if (STUDIO_TRACKS.has(mood)) return mood;
  if (ALIASES[mood]) return ALIASES[mood];
  return getTrackForTemplate(templateId, 'romantic-piano');
}

export function startAmbient(mood = 'romantic-piano', customUrl = '', templateId = '') {
  const isCustom = typeof customUrl === 'string' && /^(\/api\/media\/aud_|https:\/\/)/.test(customUrl.trim());
  const key = isCustom ? 'custom' : resolveMood(mood, templateId);
  if (key === 'none') {
    stopAmbient();
    return;
  }

  const src = isCustom ? customUrl.trim() : `/assets/audio/${key}.m4a?v=20.0`;
  // Avoid restarting the same track abruptly when changing chapters with matching music
  if (playing && audioEl && currentSrc === src && !audioEl.paused) {
    currentMood = key;
    return;
  }

  const swapAndPlay = () => {
    try {
      if (!audioEl) {
        audioEl = new Audio();
        audioEl.loop = true;
        audioEl.preload = 'auto';
        audioEl.crossOrigin = 'anonymous';
      }
      audioEl.src = src;
      audioEl.volume = 0.04;
      currentMood = key;
      currentSrc = src;
      playing = true;

      const p = audioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => fadeVolumeTo(0.45, 700)).catch(() => { playing = false; });
      } else {
        fadeVolumeTo(0.45, 700);
      }
    } catch (_) {
      playing = false;
    }
  };

  if (playing && audioEl && !audioEl.paused && currentSrc && currentSrc !== src) {
    // Smooth crossfade out before switching to the next chapter's theme track
    fadeVolumeTo(0.02, 260, () => {
      try { audioEl.pause(); audioEl.currentTime = 0; } catch (_) {}
      swapAndPlay();
    });
  } else {
    stopAmbient();
    swapAndPlay();
  }
}

function fadeVolumeTo(target, ms = 600, onDone = null) {
  if (!audioEl) { if (onDone) onDone(); return; }
  clearInterval(fadeTimer);
  const start = audioEl.volume;
  const steps = Math.max(4, Math.round(ms / 40));
  let i = 0;
  fadeTimer = window.setInterval(() => {
    i += 1;
    if (!audioEl) { clearInterval(fadeTimer); if (onDone) onDone(); return; }
    audioEl.volume = Math.max(0, Math.min(1, start + ((target - start) * i) / steps));
    if (i >= steps) {
      clearInterval(fadeTimer);
      if (onDone) onDone();
    }
  }, ms / steps);
}

export function previewAmbient(mood, customUrl = '', durationMs = 6000) {
  startAmbient(mood, customUrl);
  const snap = currentMood;
  setTimeout(() => {
    if (currentMood === snap) stopAmbient();
  }, durationMs);
}

export function stopAmbient() {
  playing = false;
  currentSrc = '';
  clearInterval(fadeTimer);
  if (audioEl) {
    try { audioEl.pause(); audioEl.currentTime = 0; } catch (_) {}
  }
}

export function isAmbientPlaying() {
  return playing;
}

export function getAmbientMood() {
  return currentMood;
}
