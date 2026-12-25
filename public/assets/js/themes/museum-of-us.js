/**
 * Step 24 — public/assets/js/themes/museum-of-us.js
 * Template 24: 3D Museum of Us — beats OurMoments, HeartCraft & DilSeCraft!
 * Spotlighted 3D perspective gallery exhibits with curator plaques & exit promise letter.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';

  const root = document.createElement('div');
  root.className = 'mu-root';
  root.innerHTML = `
    <header class="mu-hero">
      <p class="mu-eyebrow">${site.custom.subtitle || (hi ? 'निजी प्रदर्शनी • सिर्फ़ आपके लिए' : 'Private Exhibition • Curated With Love')}</p>
      <h1 class="mu-title"></h1>
    </header>

    <div class="mu-hall" id="mu-hall"></div>

    <section class="mu-exit">
      <p class="mu-eyebrow">${hi ? 'अंतिम कक्ष • दिल की बात' : 'Final Wing • The Curator’s Note'}</p>
      <article class="mu-plaque">
        <p class="mu-message" id="mu-msg"></p>
        <p class="mu-from" id="mu-from"></p>
      </article>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.mu-title').textContent = site.title || (hi ? 'हमारा 3D म्यूज़ियम' : 'The Museum of Us');
  root.querySelector('#mu-msg').textContent = site.message;
  root.querySelector('#mu-from').textContent = site.senderName ? `Curated by ${site.senderName}` : '';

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
    wing.querySelector('p').textContent = p.caption || (hi ? 'अनमोल याद' : 'A priceless memory');
    wing.querySelector('.mu-art-btn').addEventListener('click', () => {
      fx.playChime('sparkle');
      api.openLightbox(i);
    });
    hall.appendChild(wing);
  });
}
