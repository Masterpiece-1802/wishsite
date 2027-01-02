/**
 * Step 25 — public/assets/js/core/motion.js
 * Smooth scroll reveals, subtle 3D pointer tilt on showcase cards, and ambient hero stardust canvas.
 */

export function initReveals(root = document) {
  const els = root.querySelectorAll('.ws-reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  els.forEach((el) => io.observe(el));
}

export function initCardTilt(selector = '.ws-tilt') {
  if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  document.querySelectorAll(selector).forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    let cachedRect = null;
    card.addEventListener('pointerenter', () => { cachedRect = card.getBoundingClientRect(); }, { passive: true });
    card.addEventListener('pointermove', (e) => {
      const r = cachedRect || card.getBoundingClientRect();
      cachedRect = r;
      const lx = e.clientX - r.left;
      const ly = e.clientY - r.top;
      const px = lx / r.width - 0.5;
      const py = ly / r.height - 0.5;
      card.style.setProperty('--mx', `${Math.round(lx)}px`);
      card.style.setProperty('--my', `${Math.round(ly)}px`);
      card.style.transform = `perspective(900px) rotateY(${(px * 5.5).toFixed(2)}deg) rotateX(${(-py * 5.5).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      cachedRect = null;
      card.style.transform = '';
    });
  });
}

export function initStardustCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = Math.min(window.innerHeight, 920);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  let raf = 0;
  let idleId = 0;
  let timerId = 0;
  let cancelled = false;
  let dots = [];
  const start = () => {
    if (cancelled) return;
    resize();
    dots = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.2,
      vy: -0.16 - Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.16,
      a: 0.25 + Math.random() * 0.55,
      hue: Math.random() < 0.7 ? '255, 224, 150' : '255, 160, 200',
    }));
    window.addEventListener('resize', resize, { passive: true });
    loop();
  };

  const loop = () => {
    if (cancelled) return;
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
      if (d.x < -10) d.x = w + 10;
      if (d.x > w + 10) d.x = -10;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${d.hue}, ${d.a})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(loop);
  };
  // Start stardust smoothly after initial paint / interaction so it never blocks TBT on mobile CPUs
  const onFirstInteract = () => {
    window.removeEventListener('scroll', onFirstInteract);
    window.removeEventListener('pointerdown', onFirstInteract);
    if (timerId) { clearTimeout(timerId); timerId = 0; }
    if (!raf && !cancelled) raf = requestAnimationFrame(start);
  };
  window.addEventListener('scroll', onFirstInteract, { passive: true, once: true });
  window.addEventListener('pointerdown', onFirstInteract, { passive: true, once: true });
  timerId = window.setTimeout(() => {
    window.removeEventListener('scroll', onFirstInteract);
    window.removeEventListener('pointerdown', onFirstInteract);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(start, { timeout: 600 });
    } else {
      raf = requestAnimationFrame(start);
    }
  }, 1200);
  return () => {
    cancelled = true;
    window.removeEventListener('scroll', onFirstInteract);
    window.removeEventListener('pointerdown', onFirstInteract);
    cancelAnimationFrame(raf);
    if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
    if (timerId) clearTimeout(timerId);
    window.removeEventListener('resize', resize);
  };
}
