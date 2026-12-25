/**
 * WishSite v7 — public/assets/js/themes/museum-of-us.js
 * Template 24: "The Museum After Dark" — beats BlushMoments!
 * Drag your finger/cursor to sweep a glowing flashlight beam through a pitch-dark
 * velvet museum, illuminating framed memories & brass curator plaques (+ Lights On toggle!).
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';

  const root = document.createElement('div');
  root.className = 'mu-root is-dark-tour';
  root.innerHTML = `
    <div class="mu-torch" id="mu-torch" aria-hidden="true"></div>
    <button type="button" class="mu-lights-btn" id="mu-lights-btn">
      ${hi ? '💡 रोशनी जलाएँ' : '💡 Turn Lights On'}
    </button>

    <header class="mu-hero">
      <p class="mu-eyebrow">${site.custom.subtitle || (hi ? 'अँधेरे में एक निजी प्रदर्शनी • टॉर्च घुमाएँ' : 'The Museum After Dark · Drag Your Light')}</p>
      <h1 class="mu-title"></h1>
      <p class="mu-hint" id="mu-hint">${hi ? 'अँधेरे में यादें देखने के लिए उंगली घुमाएँ 🔦' : 'Move your finger or mouse to sweep the spotlight beam 🔦'}</p>
    </header>

    <div class="mu-hall" id="mu-hall"></div>

    <section class="mu-exit">
      <p class="mu-eyebrow">${hi ? 'अंतिम कक्ष • दिल की बात' : 'Final Wing • The Curator’s Promise'}</p>
      <article class="mu-plaque">
        <p class="mu-message" id="mu-msg"></p>
        <p class="mu-from" id="mu-from"></p>
      </article>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.mu-title').textContent = site.title || (hi ? 'हमारा 3D म्यूज़ियम' : 'The Museum of Us');
  root.querySelector('#mu-msg').textContent = site.message;
  root.querySelector('#mu-from').textContent = site.senderName ? (hi ? `क्यूरेटर: ${site.senderName}` : `Curated by ${site.senderName}`) : '';

  const hall = root.querySelector('#mu-hall');
  site.photos.forEach((p, i) => {
    const wing = document.createElement('article');
    wing.className = 'mu-exhibit';
    wing.innerHTML = `
      <div class="mu-spotlight" aria-hidden="true"></div>
      <div class="mu-frame">
        <button type="button" class="mu-art-btn"><img src="${p.url}" alt="" loading="lazy"/></button>
      </div>
      <div class="mu-label">
        <small>EXHIBIT 0${i + 1}${p.year ? ` • ${p.year}` : ''}</small>
        <p></p>
      </div>
    `;
    wing.querySelector('p').textContent = p.caption || (hi ? 'एक अनमोल याद, हमेशा के लिए' : 'A frame worth keeping forever');
    wing.querySelector('.mu-art-btn').addEventListener('click', () => {
      fx.playChime('sparkle');
      api.openLightbox(i);
    });
    hall.appendChild(wing);
  });

  // Flashlight pointer tracking
  const onMove = (e) => {
    const pt = e.touches && e.touches[0] ? e.touches[0] : e;
    const x = pt.clientX;
    const y = pt.clientY;
    root.style.setProperty('--tx', `${x}px`);
    root.style.setProperty('--ty', `${y}px`);
  };
  root.addEventListener('pointermove', onMove, { passive: true });
  root.addEventListener('touchmove', onMove, { passive: true });
  root.addEventListener('pointerdown', onMove, { passive: true });

  // Center beam initially so visitors immediately see the title
  root.style.setProperty('--tx', '50vw');
  root.style.setProperty('--ty', '36vh');

  const lightsBtn = root.querySelector('#mu-lights-btn');
  const hint = root.querySelector('#mu-hint');
  lightsBtn.addEventListener('click', () => {
    const isDark = root.classList.toggle('is-dark-tour');
    lightsBtn.textContent = isDark
      ? (hi ? '💡 रोशनी जलाएँ' : '💡 Turn Lights On')
      : (hi ? '🔦 फ़्लैशलाइट मोड' : '🔦 Flashlight Mode');
    hint.textContent = isDark
      ? (hi ? 'अँधेरे में यादें देखने के लिए उंगली घुमाएँ 🔦' : 'Move your finger or mouse to sweep the spotlight beam 🔦')
      : (hi ? 'पूरी गैलरी जगमगा उठी ✨' : 'Gallery fully illuminated ✨');
    fx.playChime('pop');
  });

  return () => {
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('touchmove', onMove);
    root.removeEventListener('pointerdown', onMove);
  };
}
