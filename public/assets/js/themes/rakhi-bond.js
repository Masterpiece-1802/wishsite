/**
 * WishSite v7 — public/assets/js/themes/rakhi-bond.js
 * Template 27: Rakhi & Sibling Vault — tie a golden Rakhi thread & unlock a fun Shagun voucher!
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const customLine = Array.isArray(site.custom && site.custom.lines) && site.custom.lines[0] ? String(site.custom.lines[0]).trim() : '';
  const coupon = (site.custom && site.custom.subtitle) || customLine || (hi ? '₹501 की ट्रीट / एक पिज़्ज़ा मेरी तरफ़ से!' : 'Redeem for 1 Treat / ₹501 Shagun Promise!');

  const root = document.createElement('div');
  root.className = 'rk-root';
  root.innerHTML = `
    <p class="rk-eyebrow">${hi ? 'रक्षा बंधन • प्यारा बंधन' : 'Raksha Bandhan • Eternal Bond'}</p>
    <h1 class="rk-title"></h1>
    <p class="rk-sub" id="rk-sub">${hi ? 'सुनहरी राखी बाँधने के लिए टैप करें 🎀' : 'Tap the sacred Rakhi to tie the knot 🎀'}</p>
    <button type="button" class="rk-stage" id="rk-tie" aria-label="Tie golden Rakhi">
      <span class="rk-thread"></span>
      <span class="rk-medallion"><img class="rk-medallion-img" src="/assets/images/demo/rakhi-interior.webp?v=20.6" alt="" width="110" height="110" decoding="async" draggable="false" /></span>
    </button>
    <section class="rk-reveal" id="rk-reveal" hidden>
      <div class="rk-voucher">
        <span class="rk-v-tag">${hi ? 'ऑफ़िशियल शगुन कूपन' : 'OFFICIAL SHAGUN VOUCHER'}</span>
        <strong class="rk-v-amt"></strong>
        <small>${hi ? 'बिना किसी बहाने के वैध • हमेशा के लिए' : 'Valid forever • No excuses allowed'}</small>
      </div>
      <article class="rk-card">
        <p class="rk-msg" id="rk-msg"></p>
        <p class="rk-from" id="rk-from"></p>
      </article>
      <div id="rk-gallery"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.rk-title').textContent = site.title || (hi ? `हैप्पी राखी, ${site.recipientName}!` : `Happy Rakhi, ${site.recipientName}!`);
  root.querySelector('.rk-v-amt').textContent = coupon;
  root.querySelector('#rk-msg').textContent = site.message;
  root.querySelector('#rk-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#rk-gallery').appendChild(gal);

  const btn = root.querySelector('#rk-tie');
  const reveal = root.querySelector('#rk-reveal');
  let dragStart = 0;
  const tie = () => {
    if (btn.classList.contains('is-tied')) return;
    btn.classList.add('is-tied');
    root.querySelector('#rk-sub').textContent = hi ? 'बंधन पक्का! आपका शगुन कूपन खुल गया 🎉' : 'Tied forever! Your Shagun voucher is unlocked 🎉';
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 80, colors: ['#f59e0b', '#e11d48', '#fef08a'] });
    window.WishSiteMascot?.react('happy', hi ? 'हैप्पी राखी! शगुन का वक़्त! 🎀✨' : 'Happy Rakhi! Shagun time! 🎀✨', 4200);
    reveal.hidden = false;
    setTimeout(() => reveal.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' }), 300);
  };
  btn.addEventListener('pointerdown', (e) => { dragStart = e.clientX; });
  btn.addEventListener('pointermove', (e) => { if (dragStart && Math.abs(e.clientX - dragStart) > 28) tie(); });
  btn.addEventListener('pointerup', () => { dragStart = 0; });
  btn.addEventListener('click', tie);
}
