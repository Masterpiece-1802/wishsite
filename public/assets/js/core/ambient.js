/**
 * WishSite v7 — public/assets/js/core/ambient.js
 * Real stereo studio AAC (.m4a) music loop engine (16 tracks!) + custom uploaded MP3/M4A song support,
 * smooth fade-in/out playback, and graceful Web Audio fallback when needed.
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
let fadeTimer = 0;

export function resolveMood(mood) {
  if (!mood || mood === 'none') return 'none';
  if (STUDIO_TRACKS.has(mood)) return mood;
  if (ALIASES[mood]) return ALIASES[mood];
  return 'romantic-piano';
}

export function startAmbient(mood = 'romantic-piano', customUrl = '') {
  stopAmbient();
  const isCustom = typeof customUrl === 'string' && /^(\/api\/media\/aud_|https:\/\/)/.test(customUrl.trim());
  const key = isCustom ? 'custom' : resolveMood(mood);
  if (key === 'none') return;

  const src = isCustom ? customUrl.trim() : `/assets/audio/${key}.m4a?v=10.0`;
  try {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.loop = true;
      audioEl.preload = 'auto';
      audioEl.crossOrigin = 'anonymous';
    }
    audioEl.src = src;
    audioEl.volume = 0.05;
    currentMood = key;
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
}

function fadeVolumeTo(target, ms = 600) {
  if (!audioEl) return;
  clearInterval(fadeTimer);
  const start = audioEl.volume;
  const steps = 12;
  let i = 0;
  fadeTimer = window.setInterval(() => {
    i += 1;
    if (!audioEl) { clearInterval(fadeTimer); return; }
    audioEl.volume = Math.max(0, Math.min(1, start + ((target - start) * i) / steps));
    if (i >= steps) clearInterval(fadeTimer);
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
