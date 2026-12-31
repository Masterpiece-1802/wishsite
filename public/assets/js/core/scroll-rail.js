/**
 * WishSite v13 — public/assets/js/core/scroll-rail.js
 * Draggable right-edge mobile fast-scroll thumb (with live % + Section bubble)
 * and floating Back-to-Top button for long discovery pages.
 */

export function initScrollUtilities() {
  if (document.getElementById('ws-back-top')) return;
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  // Back-to-Top button
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.id = 'ws-back-top';
  topBtn.className = 'ws-back-top';
  topBtn.setAttribute('aria-label', 'Back to top');
  topBtn.textContent = '↑';
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(topBtn);

  // Mobile draggable fast-scroll thumb
  const thumb = document.createElement('div');
  thumb.id = 'ws-scroll-thumb';
  thumb.className = 'ws-scroll-thumb';
  thumb.setAttribute('aria-hidden', 'true');
  thumb.innerHTML = '<span class="ws-scroll-grip">⋮</span>';

  const bubble = document.createElement('div');
  bubble.id = 'ws-scroll-bubble';
  bubble.className = 'ws-scroll-bubble';
  bubble.hidden = true;
  document.body.appendChild(thumb);
  document.body.appendChild(bubble);

  let dragging = false;
  let hideTimer = 0;

  const currentSectionLabel = () => {
    const secs = document.querySelectorAll('section[id]');
    let best = '';
    const mid = window.scrollY + window.innerHeight * 0.35;
    secs.forEach((s) => {
      if (s.offsetTop <= mid) best = s.id.replace(/-/g, ' ');
    });
    return best ? best.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Top';
  };

  const syncThumb = () => {
    const total = maxScroll();
    const y = window.scrollY;
    topBtn.classList.toggle('is-visible', y > 460);
    if (total < 600 || window.innerWidth > 900) {
      thumb.classList.remove('is-visible');
      bubble.hidden = true;
      return;
    }
    const pct = Math.min(1, Math.max(0, y / total));
    const usable = Math.max(120, window.innerHeight - 160);
    thumb.style.top = `${80 + pct * usable}px`;
    if (dragging) {
      bubble.style.top = `${80 + pct * usable}px`;
      bubble.textContent = `${Math.round(pct * 100)}% · ${currentSectionLabel()}`;
      bubble.hidden = false;
    }
    thumb.classList.add('is-visible');
    clearTimeout(hideTimer);
    if (!dragging) {
      hideTimer = setTimeout(() => { thumb.classList.remove('is-visible'); bubble.hidden = true; }, 1600);
    }
  };

  const jumpFromPointer = (clientY) => {
    const total = maxScroll();
    const usable = Math.max(120, window.innerHeight - 160);
    const pct = Math.min(1, Math.max(0, (clientY - 80) / usable));
    window.scrollTo({ top: pct * total, behavior: 'auto' });
  };

  thumb.addEventListener('pointerdown', (e) => {
    dragging = true;
    thumb.setPointerCapture(e.pointerId);
    jumpFromPointer(e.clientY);
    syncThumb();
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    jumpFromPointer(e.clientY);
    syncThumb();
  });
  const endDrag = () => {
    dragging = false;
    bubble.hidden = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => thumb.classList.remove('is-visible'), 1200);
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);

  let scrollRaf = 0;
  const scheduleSync = () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      syncThumb();
    });
  };
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
  // Defer initial geometric read out of critical paint frame to avoid forced reflow
  requestAnimationFrame(() => requestAnimationFrame(syncThumb));
}
