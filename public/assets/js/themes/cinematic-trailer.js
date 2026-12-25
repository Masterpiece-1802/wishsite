/**
 * Step 23 — public/assets/js/themes/cinematic-trailer.js
 * Template 9: Cinematic Trailer — auto-playing Ken Burns widescreen title sequence & end credits.
 */

const COPY = {
  en: {
    studio: 'A WISHSITE ORIGINAL',
    play: '▶ Play Trailer',
    pause: '⏸ Pause',
    replay: '↺ Replay',
    skip: 'Skip to message →',
    lines: [
      'Some moments stay forever',
      'Some people make life magic',
      'And today belongs completely to you',
    ],
  },
  hi: {
    studio: 'एक ख़ास प्रस्तुति',
    play: '▶ ट्रेलर चलाएँ',
    pause: '⏸ रोकें',
    replay: '↺ फिर से देखें',
    skip: 'संदेश पर जाएँ →',
    lines: [
      'कुछ पल हमेशा याद रहते हैं',
      'कुछ लोग ज़िंदगी को ख़ास बना देते हैं',
      'और आज का दिन सिर्फ़ आपके नाम है',
    ],
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const captions = Array.isArray(site.custom && site.custom.lines) && site.custom.lines.length
    ? site.custom.lines
    : c.lines;

  const slides = [];
  slides.push({ type: 'title', text: c.studio, sub: site.title || site.recipientName });
  if (site.photos.length) {
    site.photos.slice(0, 6).forEach((p, idx) => {
      slides.push({ type: 'photo', url: p.url, text: p.caption || captions[idx % captions.length] });
    });
  } else {
    captions.forEach((line) => slides.push({ type: 'quote', text: line }));
  }
  slides.push({ type: 'finale', text: site.title || site.recipientName, sub: site.senderName ? `${api.fromLabel} ${site.senderName}` : '' });

  const root = document.createElement('div');
  root.className = 'ct-root';
  root.innerHTML = `
    <div class="ct-stage" id="ct-stage">
      <div class="ct-bar ct-bar--top" aria-hidden="true"></div>
      <div class="ct-bar ct-bar--bottom" aria-hidden="true"></div>
      <div class="ct-frame" id="ct-frame"></div>
      <div class="ct-progress"><span id="ct-prog"></span></div>
    </div>

    <div class="ct-controls">
      <button type="button" class="ct-btn ct-btn--primary" id="ct-play">${c.play}</button>
      <button type="button" class="ct-btn" id="ct-skip">${c.skip}</button>
    </div>

    <section class="ct-credits" id="ct-credits" hidden>
      <p class="ct-credit-eyebrow">${c.studio}</p>
      <h2 class="ct-credit-title"></h2>
      <article class="ct-letter">
        <p class="ct-message" id="ct-message"></p>
        <p class="ct-from" id="ct-from"></p>
      </article>
      <div id="ct-gallery-slot"></div>
      <button type="button" class="ct-btn ct-replay" id="ct-replay">${c.replay}</button>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.ct-credit-title').textContent = site.title || site.recipientName;
  root.querySelector('#ct-message').textContent = site.message;
  root.querySelector('#ct-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#ct-gallery-slot').appendChild(gallery);

  const frame = root.querySelector('#ct-frame');
  const prog = root.querySelector('#ct-prog');
  const playBtn = root.querySelector('#ct-play');
  const credits = root.querySelector('#ct-credits');

  let idx = 0;
  let playing = false;
  let timer = 0;

  function renderSlide(i) {
    const s = slides[i];
    prog.style.width = `${((i + 1) / slides.length) * 100}%`;
    frame.innerHTML = '';

    if (s.type === 'photo') {
      const img = document.createElement('img');
      img.src = s.url;
      img.alt = s.text || '';
      img.className = 'ct-bg-photo';
      const cap = document.createElement('p');
      cap.className = 'ct-caption';
      cap.textContent = s.text || '';
      frame.appendChild(img);
      frame.appendChild(cap);
    } else {
      const box = document.createElement('div');
      box.className = 'ct-title-card';
      const k = document.createElement('span');
      k.className = 'ct-kicker';
      k.textContent = s.type === 'title' ? s.text : '';
      const h = document.createElement('h1');
      h.className = 'ct-headline';
      h.textContent = s.type === 'title' ? s.sub : s.text;
      box.appendChild(k);
      box.appendChild(h);
      if (s.type === 'finale' && s.sub) {
        const sub = document.createElement('p');
        sub.className = 'ct-sub';
        sub.textContent = s.sub;
        box.appendChild(sub);
      }
      frame.appendChild(box);
    }
  }

  function showFinale() {
    clearTimeout(timer);
    playing = false;
    playBtn.textContent = c.play;
    credits.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 70, colors: ['#f4c76c', '#ffffff', '#e11d6b'] });
    credits.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  }

  function advance() {
    if (!playing) return;
    renderSlide(idx);
    if (idx + 1 >= slides.length) {
      timer = setTimeout(showFinale, 2600);
      return;
    }
    idx += 1;
    timer = setTimeout(advance, 2800);
  }

  playBtn.addEventListener('click', () => {
    if (playing) {
      playing = false;
      clearTimeout(timer);
      playBtn.textContent = c.play;
    } else {
      if (idx >= slides.length - 1) idx = 0;
      playing = true;
      playBtn.textContent = c.pause;
      fx.playChime('whoosh');
      advance();
    }
  });

  root.querySelector('#ct-skip').addEventListener('click', showFinale);
  root.querySelector('#ct-replay').addEventListener('click', () => {
    credits.hidden = true;
    idx = 0;
    playing = true;
    playBtn.textContent = c.pause;
    window.scrollTo({ top: 0, behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
    advance();
  });

  renderSlide(0);
  return () => clearTimeout(timer);
}
