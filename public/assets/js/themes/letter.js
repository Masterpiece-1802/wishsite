/**
 * Step 23 — public/assets/js/themes/letter.js
 * Template 5: The Letter — luxury wax-sealed envelope unfolding into swipeable keepsake pages.
 */

const COPY = {
  en: {
    eyebrow: 'A sealed letter for',
    openPrompt: 'Tap the wax seal to break it open',
    prev: '← Previous',
    next: 'Next page →',
    pageOf: (a, b) => `Page ${a} of ${b}`,
    seal: 'LOVE',
    closing: 'With all my heart,',
    memoriesTitle: 'Keepsake Photos',
  },
  hi: {
    eyebrow: 'एक बंद लिफ़ाफ़ा',
    openPrompt: 'खोलने के लिए मोम की मुहर पर टैप करें',
    prev: '← पिछला पन्ना',
    next: 'अगला पन्ना →',
    pageOf: (a, b) => `पन्ना ${a} / ${b}`,
    seal: 'प्यार',
    closing: 'दिल की गहराइयों से,',
    memoriesTitle: 'यादगार तस्वीरें',
  },
};

function paginateMessage(msg) {
  const paras = String(msg || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (paras.length === 0) return [''];
  if (paras.length <= 2 && msg.length < 480) return [msg.trim()];
  const pages = [];
  let buf = '';
  for (const p of paras) {
    if (buf && (buf.length + p.length > 420)) {
      pages.push(buf);
      buf = p;
    } else {
      buf = buf ? `${buf}\n\n${p}` : p;
    }
  }
  if (buf) pages.push(buf);
  return pages;
}

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const sealWord = (site.custom && site.custom.sealText) || c.seal;
  const closing = (site.custom && site.custom.closingLine) || c.closing;
  const textPages = paginateMessage(site.message);
  const totalPages = textPages.length + (site.photos.length ? 1 : 0);

  const root = document.createElement('div');
  root.className = 'lt-root';
  root.innerHTML = `
    <section class="lt-sealed" id="lt-sealed">
      <p class="lt-eyebrow"></p>
      <h1 class="lt-name"></h1>
      <div class="lt-envelope">
        <div class="lt-flap" aria-hidden="true"></div>
        <button type="button" class="lt-seal" id="lt-open-btn" aria-label="Open sealed letter">
          <span></span>
        </button>
      </div>
      <p class="lt-hint">${c.openPrompt}</p>
    </section>

    <section class="lt-reader" id="lt-reader" hidden>
      <div class="lt-paper" id="lt-paper">
        <div class="lt-page-meta" id="lt-page-meta"></div>
        <h2 class="lt-heading" id="lt-heading"></h2>
        <div class="lt-body" id="lt-body"></div>
        <div class="lt-sig" id="lt-sig" hidden>
          <p class="lt-closing"></p>
          <p class="lt-sender"></p>
        </div>
      </div>
      <div class="lt-nav">
        <button type="button" class="lt-nav-btn" id="lt-prev">${c.prev}</button>
        <button type="button" class="lt-nav-btn lt-nav-btn--primary" id="lt-next">${c.next}</button>
      </div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.lt-eyebrow').textContent = c.eyebrow;
  root.querySelector('.lt-name').textContent = site.title || site.recipientName;
  root.querySelector('#lt-open-btn span').textContent = sealWord;
  root.querySelector('.lt-closing').textContent = closing;
  root.querySelector('.lt-sender').textContent = site.senderName || '';

  const sealed = root.querySelector('#lt-sealed');
  const reader = root.querySelector('#lt-reader');
  const paper = root.querySelector('#lt-paper');
  const pageMeta = root.querySelector('#lt-page-meta');
  const heading = root.querySelector('#lt-heading');
  const body = root.querySelector('#lt-body');
  const sig = root.querySelector('#lt-sig');
  const prevBtn = root.querySelector('#lt-prev');
  const nextBtn = root.querySelector('#lt-next');

  let page = 0;

  function paintPage() {
    pageMeta.textContent = c.pageOf(page + 1, totalPages);
    body.innerHTML = '';

    if (page < textPages.length) {
      heading.textContent = page === 0 ? `${site.recipientName},` : '';
      heading.hidden = page !== 0;
      const p = document.createElement('p');
      p.className = 'lt-text';
      p.textContent = textPages[page];
      body.appendChild(p);
      sig.hidden = page !== textPages.length - 1;
    } else {
      heading.hidden = false;
      heading.textContent = c.memoriesTitle;
      sig.hidden = true;
      const gal = api.createGallery(c.memoriesTitle);
      if (gal) body.appendChild(gal);
    }

    prevBtn.disabled = page === 0;
    nextBtn.disabled = page >= totalPages - 1;
  }

  root.querySelector('#lt-open-btn').addEventListener('click', () => {
    fx.playChime('flip');
    fx.vibrate(14);
    fx.burstConfetti({ count: 40, colors: ['#c8135b', '#ffcf6b', '#f8d7da', '#d4a373'] });
    sealed.hidden = true;
    reader.hidden = false;
    paintPage();
  });

  prevBtn.addEventListener('click', () => {
    if (page > 0) {
      page -= 1;
      fx.playChime('flip');
      paintPage();
    }
  });
  nextBtn.addEventListener('click', () => {
    if (page < totalPages - 1) {
      page += 1;
      fx.playChime('flip');
      paintPage();
    }
  });

  const unbind = fx.bindSwipe(paper, {
    onLeft: () => nextBtn.click(),
    onRight: () => prevBtn.click(),
  });
  return unbind;
}
