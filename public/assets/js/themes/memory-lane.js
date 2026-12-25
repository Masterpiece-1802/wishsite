/**
 * Step 23 — public/assets/js/themes/memory-lane.js
 * Template 6: Memory Lane — warm scrapbook photo timeline with year pills & love note.
 */

const COPY = {
  en: {
    eyebrow: 'Walking down memory lane with',
    start: 'Explore our story ↓',
    chapter: (n) => `Memory #${n}`,
    noteTitle: 'And today…',
  },
  hi: {
    eyebrow: 'यादों की गली में',
    start: 'हमारी कहानी देखें ↓',
    chapter: (n) => `याद #${n}`,
    noteTitle: 'और आज…',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;

  const root = document.createElement('div');
  root.className = 'ml-root';
  root.innerHTML = `
    <header class="ml-hero">
      <p class="ml-eyebrow"></p>
      <h1 class="ml-title"></h1>
      <button type="button" class="ml-start" id="ml-start">${c.start}</button>
    </header>

    <div class="ml-timeline" id="ml-timeline"></div>

    <section class="ml-note">
      <h2>${c.noteTitle}</h2>
      <p class="ml-message" id="ml-message"></p>
      <p class="ml-from" id="ml-from"></p>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.ml-eyebrow').textContent = c.eyebrow;
  root.querySelector('.ml-title').textContent = site.title || site.recipientName;
  root.querySelector('#ml-message').textContent = site.message;
  root.querySelector('#ml-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const timeline = root.querySelector('#ml-timeline');
  site.photos.forEach((p, i) => {
    const item = document.createElement('article');
    item.className = `ml-item ${i % 2 === 0 ? 'ml-item--left' : 'ml-item--right'}`;

    const badge = document.createElement('span');
    badge.className = 'ml-badge';
    badge.textContent = p.year || c.chapter(i + 1);

    const card = document.createElement('div');
    card.className = 'ml-polaroid';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ml-img-btn';
    btn.setAttribute('aria-label', p.caption || c.chapter(i + 1));

    const img = document.createElement('img');
    img.src = p.url;
    img.alt = p.caption || c.chapter(i + 1);
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.addEventListener('click', () => api.openLightbox(i));
    card.appendChild(btn);

    if (p.caption) {
      const cap = document.createElement('p');
      cap.className = 'ml-cap';
      cap.textContent = p.caption;
      card.appendChild(cap);
    }

    item.appendChild(badge);
    item.appendChild(card);
    timeline.appendChild(item);
  });

  if (site.photos.length === 0) timeline.hidden = true;

  root.querySelector('#ml-start').addEventListener('click', () => {
    fx.playChime('sparkle');
    const target = site.photos.length ? timeline : root.querySelector('.ml-note');
    target.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  });
}
