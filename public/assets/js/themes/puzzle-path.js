/**
 * Step 23 — public/assets/js/themes/puzzle-path.js
 * Template 12: Puzzle Path — 3 fun bite-sized mini-puzzles unlocking the secret wish vault.
 */

const COPY = {
  en: {
    eyebrow: 'Secret Vault for',
    step1: 'Step 1 of 3 — Tap the numbered stars in order (1 → 2 → 3)',
    step2: 'Step 2 of 3 — Solve the secret clue',
    step3: 'Step 3 of 3 — Tap the golden key to unlock!',
    defaultQ: 'What turns any ordinary day into a celebration?',
    defaultA: 'smile',
    defaultHint: 'Hint: You wear it on your face 😊 (type: smile)',
    wrong: 'Not quite — try again!',
    unlock: 'Unlock Vault 🔓',
    opened: 'Vault Unlocked! ✨',
  },
  hi: {
    eyebrow: 'गुप्त वॉल्ट',
    step1: 'चरण 1 / 3 — तारों को क्रम में टैप करें (1 → 2 → 3)',
    step2: 'चरण 2 / 3 — गुप्त पहेली सुलझाएँ',
    step3: 'चरण 3 / 3 — वॉल्ट खोलने के लिए सुनहरी चाबी टैप करें!',
    defaultQ: 'कौन सी चीज़ हर साधारण दिन को जश्न बना देती है?',
    defaultA: 'smile',
    defaultHint: 'संकेत: वह आपके चेहरे पर खिलती है 😊 (लिखें: smile)',
    wrong: 'करीब हैं — एक बार फिर कोशिश करें!',
    unlock: 'वॉल्ट खोलें 🔓',
    opened: 'वॉल्ट खुल गया! ✨',
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const riddleQ = (site.custom && site.custom.riddleQuestion) || c.defaultQ;
  const riddleA = ((site.custom && site.custom.riddleAnswer) || c.defaultA).trim().toLowerCase();
  const riddleHint = (site.custom && site.custom.riddleHint) || c.defaultHint;

  const root = document.createElement('div');
  root.className = 'pz-root';
  root.innerHTML = `
    <p class="pz-eyebrow"></p>
    <h1 class="pz-title"></h1>
    <div class="pz-orbs" id="pz-orbs">
      <span class="pz-orb is-current">1</span>
      <span class="pz-orb">2</span>
      <span class="pz-orb">3</span>
    </div>

    <div class="pz-panel" id="pz-step-1">
      <p class="pz-step-label">${c.step1}</p>
      <div class="pz-stars" id="pz-stars"></div>
      <p class="pz-err" id="pz-err-1"></p>
    </div>

    <div class="pz-panel" id="pz-step-2" hidden>
      <p class="pz-step-label">${c.step2}</p>
      <p class="pz-question"></p>
      <p class="pz-hint"></p>
      <form id="pz-riddle-form" class="pz-form">
        <input type="text" id="pz-answer" class="pz-input" autocomplete="off" />
        <button type="submit" class="pz-btn">${c.unlock}</button>
      </form>
      <p class="pz-err" id="pz-err-2"></p>
    </div>

    <div class="pz-panel" id="pz-step-3" hidden>
      <p class="pz-step-label">${c.step3}</p>
      <button type="button" class="pz-key-btn" id="pz-key-btn" aria-label="Unlock vault">🗝️</button>
    </div>

    <section class="pz-vault" id="pz-vault" hidden>
      <p class="pz-eyebrow">${c.opened}</p>
      <article class="pz-card">
        <p class="pz-message" id="pz-message"></p>
        <p class="pz-from" id="pz-from"></p>
      </article>
      <div id="pz-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.pz-eyebrow').textContent = c.eyebrow;
  root.querySelector('.pz-title').textContent = site.title || site.recipientName;
  root.querySelector('.pz-question').textContent = riddleQ;
  root.querySelector('.pz-hint').textContent = riddleHint;
  root.querySelector('#pz-message').textContent = site.message;
  root.querySelector('#pz-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#pz-gallery-slot').appendChild(gallery);

  const orbs = Array.from(root.querySelectorAll('.pz-orb'));
  const markOrb = (idx) => {
    orbs.forEach((o, i) => {
      o.classList.toggle('is-done', i < idx);
      o.classList.toggle('is-current', i === idx);
    });
  };

  // Step 1: Shuffled 1, 2, 3 stars
  const starsBox = root.querySelector('#pz-stars');
  const err1 = root.querySelector('#pz-err-1');
  const nums = [2, 3, 1];
  let expected = 1;
  nums.forEach((num) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pz-star';
    b.textContent = `⭐ ${num}`;
    b.addEventListener('click', () => {
      if (num === expected) {
        b.classList.add('is-lit');
        b.disabled = true;
        err1.textContent = '';
        fx.playChime('sparkle');
        expected += 1;
        if (expected > 3) {
          markOrb(1);
          root.querySelector('#pz-step-1').hidden = true;
          root.querySelector('#pz-step-2').hidden = false;
        }
      } else {
        err1.textContent = c.wrong;
        fx.vibrate([30, 30]);
      }
    });
    starsBox.appendChild(b);
  });

  // Step 2: Secret Riddle
  root.querySelector('#pz-riddle-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
    const val = norm(root.querySelector('#pz-answer').value);
    const ans = norm(riddleA);
    if (!val || val !== ans) {
      root.querySelector('#pz-err-2').textContent = c.wrong;
      return;
    }
    fx.playChime('flip');
    markOrb(2);
    root.querySelector('#pz-step-2').hidden = true;
    root.querySelector('#pz-step-3').hidden = false;
  });

  // Step 3: Key Unlock
  root.querySelector('#pz-key-btn').addEventListener('click', () => {
    markOrb(3);
    root.querySelector('#pz-step-3').hidden = true;
    root.querySelector('#pz-vault').hidden = false;
    fx.playChime('boom');
    fx.playChime('fanfare');
    fx.launchFireworks(4);
    fx.burstConfetti({ count: 95 });
  });
}
