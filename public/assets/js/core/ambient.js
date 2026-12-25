/**
 * Step 24 — public/assets/js/core/ambient.js
 * Procedural royalty-free Web Audio background music synthesizer.
 * Zero MP3 downloads, instant playback on user interaction: romantic, music-box, lofi, festive.
 */

let ctx = null;
let timer = 0;
let playing = false;
let currentMood = 'none';

const SCALES = {
  romantic: {
    tempo: 560,
    wave: 'sine',
    vol: 0.042,
    notes: [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 293.66],
  },
  'music-box': {
    tempo: 420,
    wave: 'triangle',
    vol: 0.036,
    notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25],
  },
  lofi: {
    tempo: 680,
    wave: 'sine',
    vol: 0.04,
    notes: [220.0, 261.63, 329.63, 392.0, 246.94, 293.66, 349.23, 440.0, 196.0, 246.94, 293.66, 392.0, 220.0, 261.63, 329.63, 293.66],
  },
  festive: {
    tempo: 360,
    wave: 'triangle',
    vol: 0.038,
    notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 440.0, 392.0, 523.25],
  },
};

export function startAmbient(mood = 'romantic') {
  stopAmbient();
  if (!mood || mood === 'none' || !SCALES[mood]) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;

  try {
    if (!ctx) ctx = new Ctx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (_) {
    return;
  }

  const preset = SCALES[mood];
  currentMood = mood;
  playing = true;
  let step = 0;

  const playNote = () => {
    if (!playing || !ctx) return;
    const freq = preset.notes[step % preset.notes.length];
    step += 1;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = preset.wave;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(preset.vol, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.tempo / 1000 * 1.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (preset.tempo / 1000) * 2 + 0.05);
  };

  playNote();
  timer = window.setInterval(playNote, preset.tempo);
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
