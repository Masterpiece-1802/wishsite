/**
 * Step 23 — public/assets/js/themes/guestbook.js
 * Template 11: The Guestbook — live D1-backed wish wall where friends post real-time wishes.
 */

const COPY = {
  en: {
    eyebrow: 'Live Wish Wall for',
    formTitle: 'Leave a wish on the wall ✍️',
    namePh: 'Your name',
    msgPh: 'Write a short wish or favorite memory…',
    post: 'Post wish 🎉',
    posting: 'Posting…',
    posted: 'Your wish is on the wall!',
    wallTitle: 'Wishes from friends & family',
    empty: 'Be the first to pin a wish here!',
    demoBadge: 'Demo mode — wishes reset on refresh',
  },
  hi: {
    eyebrow: 'लाइव विश वॉल',
    formTitle: 'दीवार पर अपनी शुभकामना लिखें ✍️',
    namePh: 'आपका नाम',
    msgPh: 'छोटी सी शुभकामना या कोई प्यारी याद लिखें…',
    post: 'विश जोड़ें 🎉',
    posting: 'जुड़ रहा है…',
    posted: 'आपकी शुभकामना दीवार पर जुड़ गई!',
    wallTitle: 'दोस्तों और परिवार की शुभकामनाएँ',
    empty: 'सबसे पहले अपनी शुभकामना जोड़ें!',
    demoBadge: 'डेमो मोड — रिफ़्रेश पर विश रीसेट हो जाएँगी',
  },
};

const EMOJIS = ['💝', '🎉', '🎂', '✨', '❤️', '🥳', '💐', '🌟'];

export async function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const canPersist = !api.isDemo && !api.isPreview && Boolean(api.slug);

  const root = document.createElement('div');
  root.className = 'gb-root';
  root.innerHTML = `
    <header class="gb-hero">
      <p class="gb-eyebrow"></p>
      <h1 class="gb-title"></h1>
      <article class="gb-host-card">
        <p class="gb-message" id="gb-message"></p>
        <p class="gb-from" id="gb-from"></p>
      </article>
    </header>

    <div id="gb-gallery-slot"></div>

    <section class="gb-form-card">
      <h2>${c.formTitle}</h2>
      ${!canPersist ? `<p class="gb-note">${c.demoBadge}</p>` : ''}
      <form id="gb-form" class="gb-form">
        <input type="text" id="gb-name" maxlength="48" placeholder="${c.namePh}" required class="gb-input" />
        <textarea id="gb-msg" rows="3" maxlength="320" placeholder="${c.msgPh}" required class="gb-input"></textarea>
        <input type="text" name="website" id="gb-hp" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true" />
        <div class="gb-emojis" id="gb-emojis" role="group" aria-label="Pick reaction emoji"></div>
        ${canPersist ? '<div id="gb-turnstile" style="margin:4px 0"></div>' : ''}
        <button type="submit" class="gb-btn" id="gb-submit">${c.post}</button>
      </form>
    </section>

    <section class="gb-wall-section">
      <h2 class="gb-wall-title">${c.wallTitle}</h2>
      <div class="gb-wall" id="gb-wall"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.gb-eyebrow').textContent = c.eyebrow;
  root.querySelector('.gb-title').textContent = site.title || site.recipientName;
  root.querySelector('#gb-message').textContent = site.message;
  root.querySelector('#gb-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#gb-gallery-slot').appendChild(gallery);

  let selectedEmoji = '💝';
  const emojiWrap = root.querySelector('#gb-emojis');
  EMOJIS.forEach((em, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `gb-emoji-btn${idx === 0 ? ' is-active' : ''}`;
    b.textContent = em;
    b.addEventListener('click', () => {
      selectedEmoji = em;
      emojiWrap.querySelectorAll('.gb-emoji-btn').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
    });
    emojiWrap.appendChild(b);
  });

  const wall = root.querySelector('#gb-wall');
  let entries = [];

  if (canPersist) {
    try {
      const res = await fetch(`/api/guestbook/${encodeURIComponent(api.slug)}`);
      if (res.ok) {
        const json = await res.json();
        entries = Array.isArray(json.entries) ? json.entries : [];
      }
    } catch (_) {
      /* keep empty state */
    }
  } else {
    entries = api.lang === 'hi'
      ? [
          { name: 'रोहन', emoji: '🎉', message: 'आप हमेशा ऐसे ही हँसते और चमकते रहें! बहुत बधाई।' },
          { name: 'स्नेहा', emoji: '💝', message: 'सबसे प्यारे इंसान को ढेर सारा प्यार और आशीर्वाद!' },
        ]
      : [
          { name: 'Rohan', emoji: '🎉', message: 'Wishing you the absolute best year ahead — keep shining!' },
          { name: 'Sneha', emoji: '💝', message: 'So grateful for every laugh and memory we share. Cheers!' },
        ];
  }

  function paintWall() {
    wall.innerHTML = '';
    if (entries.length === 0) {
      const p = document.createElement('p');
      p.className = 'gb-empty';
      p.textContent = c.empty;
      wall.appendChild(p);
      return;
    }
    entries.forEach((entry, i) => {
      const card = document.createElement('article');
      card.className = 'gb-wish';
      card.style.setProperty('--tilt', `${i % 2 === 0 ? -1 : 1}deg`);
      const head = document.createElement('div');
      head.className = 'gb-wish__head';
      const em = document.createElement('span');
      em.textContent = entry.emoji || '💝';
      const nm = document.createElement('strong');
      nm.textContent = entry.name || 'Friend';
      head.appendChild(em);
      head.appendChild(nm);
      const body = document.createElement('p');
      body.textContent = entry.message || '';
      card.appendChild(head);
      card.appendChild(body);
      wall.appendChild(card);
    });
  }
  paintWall();

  const tsPromise = canPersist
    ? import('/assets/js/core/turnstile.js?v=20.7')
        .then((m) => m.mountTurnstile(root.querySelector('#gb-turnstile')))
        .catch(() => null)
    : Promise.resolve(null);

  const submitBtn = root.querySelector('#gb-submit');
  root.querySelector('#gb-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = root.querySelector('#gb-name').value.trim();
    const message = root.querySelector('#gb-msg').value.trim();
    const website = root.querySelector('#gb-hp').value;
    if (!name || !message) return;

    if (!canPersist) {
      entries.unshift({ name, message, emoji: selectedEmoji });
      paintWall();
      root.querySelector('#gb-form').reset();
      fx.playChime('sparkle');
      fx.burstConfetti({ count: 35 });
      api.toast(c.posted, 'success');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = c.posting;
    const ts = await tsPromise;
    try {
      const turnstileToken = ts ? await ts.waitForToken() : '';
      const res = await fetch(`/api/guestbook/${encodeURIComponent(api.slug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message, emoji: selectedEmoji, website, turnstileToken }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not post wish');
      if (json.entry) entries.unshift(json.entry);
      paintWall();
      root.querySelector('#gb-form').reset();
      fx.playChime('sparkle');
      fx.burstConfetti({ count: 35 });
      api.toast(c.posted, 'success');
    } catch (err) {
      api.toast(err.message || 'Could not post wish', 'error');
    } finally {
      if (ts && typeof ts.reset === 'function') ts.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = c.post;
    }
  });
}
