/**
 * WishSite v5 — public/assets/js/core/ambient.js
 * 10 occasion-personalized procedural Web Audio soundtracks (zero MP3 dependencies).
 * Plays warm layered chords & melodies matched to Birthday, New Year, Romance, Sorry,
 * Best Friend, Nostalgia, Festive, Farewell & Lo-Fi.
 */

let ctx = null;
let timer = 0;
let playing = false;
let currentMood = 'none';

const SCALES = {
  'newyear-countdown': {
    tempo: 390,
    wave: 'triangle',
    padFreq: 130.81,
    vol: 0.036,
    notes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1046.5, 783.99, 659.25],
  },
  'birthday-sparkle': {
    tempo: 350,
    wave: 'triangle',
    padFreq: 196.0,
    vol: 0.035,
    notes: [392.0, 392.0, 440.0, 392.0, 523.25, 493.88, 392.0, 392.0, 440.0, 392.0, 587.33, 523.25, 392.0, 523.25, 659.25, 523.25],
  },
  'romantic-piano': {
    tempo: 580,
    wave: 'sine',
    padFreq: 130.81,
    vol: 0.042,
    notes: [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 293.66],
  },
  'apology-rain': {
    tempo: 720,
    wave: 'sine',
    padFreq: 110.0,
    vol: 0.038,
    notes: [220.0, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0, 196.0, 220.0, 246.94, 293.66, 261.63, 220.0, 196.0, 174.61, 196.0],
  },
  'friendship-upbeat': {
    tempo: 330,
    wave: 'triangle',
    padFreq: 174.61,
    vol: 0.032,
    notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 349.23, 440.0, 523.25, 587.33, 659.25, 523.25, 440.0, 392.0],
  },
  'nostalgic-musicbox': {
    tempo: 440,
    wave: 'triangle',
    padFreq: 261.63,
    vol: 0.033,
    notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25],
  },
  'festive-glow': {
    tempo: 380,
    wave: 'sine',
    padFreq: 146.83,
    vol: 0.038,
    notes: [293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 369.99, 440.0, 587.33, 659.25, 587.33, 440.0, 369.99, 329.63, 293.66, 440.0],
  },
  'farewell-warm': {
    tempo: 640,
    wave: 'sine',
    padFreq: 164.81,
    vol: 0.04,
    notes: [329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66, 329.63, 392.0, 493.88, 587.33, 493.88, 440.0, 392.0, 329.63, 293.66],
  },
  'lofi-chill': {
    tempo: 690,
    wave: 'sine',
    padFreq: 110.0,
    vol: 0.036,
    notes: [220.0, 261.63, 329.63, 392.0, 246.94, 293.66, 349.23, 440.0, 196.0, 246.94, 293.66, 392.0, 220.0, 261.63, 329.63, 392.0],
  },
};

// Backwards-compatibility aliases for existing saved drafts/sites
const ALIASES = {
  romantic: 'romantic-piano',
  'music-box': 'nostalgic-musicbox',
  lofi: 'lofi-chill',
  festive: 'festive-glow',
};

export function resolveMood(mood) {
  if (!mood || mood === 'none') return 'none';
  if (SCALES[mood]) return mood;
  if (ALIASES[mood]) return ALIASES[mood];
  return 'romantic-piano';
}

export function startAmbient(mood = 'romantic-piano') {
  stopAmbient();
  const key = resolveMood(mood);
  if (key === 'none' || !SCALES[key]) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;

  try {
    if (!ctx) ctx = new Ctx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (_) {
    return;
  }

  const preset = SCALES[key];
  currentMood = key;
  playing = true;
  let step = 0;

  const playNote = () => {
    if (!playing || !ctx) return;
    const freq = preset.notes[step % preset.notes.length];
    const isDownbeat = step % 4 === 0;
    step += 1;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = preset.wave;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(preset.vol, now + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (preset.tempo / 1000) * 1.95);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (preset.tempo / 1000) * 2.05);

    // Subtle warm bass pad harmonic on every 4th beat for emotional fullness
    if (isDownbeat && preset.padFreq) {
      const pad = ctx.createOscillator();
      const pg = ctx.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(preset.padFreq, now);
      pg.gain.setValueAtTime(0.0001, now);
      pg.gain.exponentialRampToValueAtTime(preset.vol * 0.42, now + 0.25);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + (preset.tempo / 1000) * 3.8);
      pad.connect(pg);
      pg.connect(ctx.destination);
      pad.start(now);
      pad.stop(now + (preset.tempo / 1000) * 4.0);
    }
  };

  playNote();
  timer = window.setInterval(playNote, preset.tempo);
}

export function previewAmbient(mood, durationMs = 4500) {
  startAmbient(mood);
  setTimeout(() => {
    if (currentMood === resolveMood(mood)) stopAmbient();
  }, durationMs);
}

export function stopAmbient() {
  playing = false;
  if (timer) {
    clearInterval(timer);
    timer = 0;
  }
}

export function isAmbientPlaying() {
  return playing;
}

export function getAmbientMood() {
  return currentMood;
}
