/**
 * Step 23 — public/assets/js/core/fx.js
 * Lightweight celebration FX: confetti, fireworks, sparkle bursts, subtle Web Audio chimes,
 * swipe detection, escaping, and reduced-motion utilities. Zero external dependencies.
 */

export function prefersReduced() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
}

export function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function vibrate(pattern = 14) {
  try {
    if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch (_) { /* ignore */ }
}

/* ---------- Web Audio Sound Effects (optional, user-toggled) ---------- */
let audioCtx = null;
let muted = false;

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

function getAudioCtx() {
  if (muted) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch (_) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type = 'sparkle') {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const tone = (freq, start, dur, vol = 0.08, wave = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  if (type === 'pop') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    return;
  }

  if (type === 'whoosh') {
    tone(180, now, 0.25, 0.05, 'triangle');
    tone(320, now + 0.08, 0.3, 0.04, 'sine');
    return;
  }

  if (type === 'fanfare') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, now + i * 0.085, 0.55, 0.075, 'triangle');
    });
    return;
  }

  if (type === 'flip') {
    tone(420, now, 0.12, 0.05, 'sine');
    tone(660, now + 0.05, 0.2, 0.045, 'triangle');
    return;
  }

  if (type === 'boom') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
    tone(880, now + 0.04, 0.25, 0.04, 'triangle');
    return;
  }

  // Default gentle sparkle chord
  tone(659.25, now, 0.28, 0.06, 'sine');
  tone(987.77, now + 0.06, 0.35, 0.05, 'sine');
}

/* ---------- Fullscreen Canvas FX Layer ---------- */
let fxCanvas = null;
let fxCtx = null;
let particles = [];
let rockets = [];
let rafId = 0;

function ensureCanvas() {
  if (fxCanvas && document.body.contains(fxCanvas)) return fxCanvas;
  fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'ws-fx-canvas';
  fxCanvas.setAttribute('aria-hidden', 'true');
  fxCanvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80;';
  document.body.appendChild(fxCanvas);
  fxCtx = fxCanvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  return fxCanvas;
}

function resizeCanvas() {
  if (!fxCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.floor(window.innerWidth * dpr);
  fxCanvas.height = Math.floor(window.innerHeight * dpr);
  if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureLoop() {
  if (rafId) return;
  const tick = () => {
    if (!fxCtx) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    fxCtx.clearRect(0, 0, W, H);

    // Update firework rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.08;
      fxCtx.fillStyle = r.color;
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      fxCtx.fill();
      if (r.y <= r.targetY || r.vy >= 0) {
        spawnRadialBurst(r.x, r.y, r.color, 44);
        rockets.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.rot += p.vrot;
      const lifeRatio = 1 - p.age / p.maxAge;
      if (lifeRatio <= 0 || p.y > H + 40) {
        particles.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, lifeRatio);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === 'rect') {
        fxCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    if (particles.length > 0 || rockets.length > 0) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
      fxCtx.clearRect(0, 0, W, H);
    }
  };
  rafId = window.requestAnimationFrame(tick);
}

const FESTIVE_COLORS = ['#ff6b9d', '#ffcf6b', '#ffd166', '#c084fc', '#6ee7b7', '#60a5fa', '#ff9d2e', '#ffffff'];

function spawnRadialBurst(x, y, baseColor, count = 32) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
    const speed = 2.2 + Math.random() * 5.2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 4.5,
      color: Math.random() < 0.65 ? baseColor : FESTIVE_COLORS[Math.floor(Math.random() * FESTIVE_COLORS.length)],
      gravity: 0.08,
      drag: 0.965,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.2,
      shape: 'circle',
      age: 0,
      maxAge: 55 + Math.floor(Math.random() * 40),
    });
  }
}

export function burstConfetti(options = {}) {
  if (prefersReduced()) return;
  ensureCanvas();
  const count = options.count || 75;
  const x = options.x !== undefined ? options.x : window.innerWidth / 2;
  const y = options.y !== undefined ? options.y : window.innerHeight * 0.35;
  const colors = options.colors || FESTIVE_COLORS;

  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
    const speed = 4 + Math.random() * 9;
    particles.push({
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 7 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.22,
      drag: 0.985,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.26,
      shape: Math.random() < 0.72 ? 'rect' : 'circle',
      age: 0,
      maxAge: 95 + Math.floor(Math.random() * 55),
    });
  }
  ensureLoop();
}

export function burstAt(x, y, color = '#ff6b9d', count = 22) {
  if (prefersReduced()) return;
  ensureCanvas();
  spawnRadialBurst(x, y, color, count);
  ensureLoop();
}

export function launchFireworks(rounds = 5) {
  if (prefersReduced()) return;
  ensureCanvas();
  const W = window.innerWidth;
  const H = window.innerHeight;
  for (let i = 0; i < rounds; i += 1) {
    window.setTimeout(() => {
      rockets.push({
        x: W * (0.18 + Math.random() * 0.64),
        y: H + 10,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(8.5 + Math.random() * 3.5),
        targetY: H * (0.18 + Math.random() * 0.32),
        color: FESTIVE_COLORS[Math.floor(Math.random() * (FESTIVE_COLORS.length - 1))],
      });
      ensureLoop();
    }, i * 380);
  }
}

export function bindSwipe(el, { onLeft, onRight, threshold = 48 }) {
  if (!el) return () => {};
  let startX = 0;
  let startY = 0;
  let active = false;

  const down = (e) => {
    const t = e.touches ? e.touches[0] : e;
    startX = t.clientX;
    startY = t.clientY;
    active = true;
  };
  const up = (e) => {
    if (!active) return;
    active = false;
    const t = e.changedTouches ? e.changedTouches[0] : e;
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && onLeft) onLeft();
      if (dx > 0 && onRight) onRight();
    }
  };
  el.addEventListener('touchstart', down, { passive: true });
  el.addEventListener('touchend', up, { passive: true });
  return () => {
    el.removeEventListener('touchstart', down);
    el.removeEventListener('touchend', up);
  };
}

export function clearFx() {
  particles = [];
  rockets = [];
  if (fxCtx && fxCanvas) {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}
