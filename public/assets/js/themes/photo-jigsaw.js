/**
 * Step 24 — public/assets/js/themes/photo-jigsaw.js
 * Template 19: Photo Jigsaw Puzzle — beats OurMoments! Real playable 3×3 swap puzzle from uploaded photo.
 */

export function render(stage, site, api) {
  const { fx } = api;
  const hi = api.lang === 'hi';
  const fallbackImg = '/assets/images/demo/jigsaw-fallback.webp';
  const imgUrl = (site.photos[0] && site.photos[0].url) || fallbackImg;

  const root = document.createElement('div');
  root.className = 'pj-root';
  root.innerHTML = `
    <p class="pj-eyebrow">${hi ? 'याद सुलझाओ और संदेश खोलो' : 'Swap tiles to solve the memory'}</p>
    <h1 class="pj-title"></h1>
    <p class="pj-moves" id="pj-moves">${hi ? 'चालें: 0' : 'Moves: 0'}</p>
    <div class="pj-board" id="pj-board" role="group" aria-label="3 by 3 photo puzzle"></div>
    <div class="pj-actions">
      <button type="button" class="pj-btn pj-btn--ghost" id="pj-solve">${hi ? 'सीधे पूरा करें' : 'Auto-complete ✨'}</button>
    </div>
    <section class="pj-win" id="pj-win" hidden>
      <p class="pj-win-lbl">${hi ? 'वाह! पहेली हल हो गई 🎉' : 'Memory Unlocked! 🎉'}</p>
      <article class="pj-card">
        <p class="pj-message" id="pj-msg"></p>
        <p class="pj-from" id="pj-from"></p>
      </article>
      <div id="pj-gallery-slot"></div>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.pj-title').textContent = site.title || site.recipientName;
  root.querySelector('#pj-msg').textContent = site.message;
  root.querySelector('#pj-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';
  const gal = api.createGallery();
  if (gal) root.querySelector('#pj-gallery-slot').appendChild(gal);

  const board = root.querySelector('#pj-board');
  const movesEl = root.querySelector('#pj-moves');
  let order = [2, 0, 5, 1, 7, 3, 4, 8, 6]; // Guaranteed unsolved
  let selected = null;
  let moves = 0;
  let done = false;

  function renderBoard() {
    board.innerHTML = '';
    order.forEach((tileIdx, pos) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pj-tile${selected === pos ? ' is-selected' : ''}`;
      const r = Math.floor(tileIdx / 3);
      const c = tileIdx % 3;
      btn.style.backgroundImage = `url("${imgUrl}")`;
      btn.style.backgroundPosition = `${c * 50}% ${r * 50}%`;
      btn.setAttribute('aria-label', `Tile ${pos + 1}`);
      btn.addEventListener('click', () => {
        if (done) return;
        if (selected === null) {
          selected = pos;
          renderBoard();
        } else if (selected === pos) {
          selected = null;
          renderBoard();
        } else {
          const tmp = order[selected];
          order[selected] = order[pos];
          order[pos] = tmp;
          selected = null;
          moves += 1;
          movesEl.textContent = hi ? `चालें: ${moves}` : `Moves: ${moves}`;
          fx.playChime('pop');
          renderBoard();
          checkWin();
        }
      });
      board.appendChild(btn);
    });
  }

  function finish() {
    done = true;
    order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    selected = null;
    renderBoard();
    root.querySelector('#pj-solve').hidden = true;
    const win = root.querySelector('#pj-win');
    win.hidden = false;
    fx.playChime('fanfare');
    fx.burstConfetti({ count: 95 });
    win.scrollIntoView({ behavior: fx.prefersReduced() ? 'auto' : 'smooth' });
  }

  function checkWin() {
    if (order.every((v, i) => v === i)) finish();
  }

  root.querySelector('#pj-solve').addEventListener('click', finish);
  renderBoard();
}
