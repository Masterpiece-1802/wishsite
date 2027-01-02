/**
 * Step 23 — public/assets/js/themes/blow-candle.js
 * Template 1: Blow the Candle — mic blow detection + tap candles, smoke, confetti, typewriter letter.
 */

const COPY = {
  en: {
    eyebrow: 'Make a wish for',
    hintMic: 'Blow into your mic or tap every candle 🎤',
    hintTap: 'Tap the candles to blow them out 👆',
    enableMic: '🎤 Enable microphone',
    listening: 'Listening… take a deep breath & blow! 🌬️',
    tapAll: '🌬️ Blow them all out',
    micDenied: 'Mic blocked — no worries, tap the candles instead!',
    micUnsupported: 'Mic unavailable here — just tap the candles!',
    allOut: 'Wish made! 🎉',
    candleLit: (n) => `Candle ${n}, lit. Tap to blow out.`,
    candleOut: (n) => `Candle ${n}, blown out.`,
  },
  hi: {
    eyebrow: 'एक दुआ माँगें',
    hintMic: 'माइक में फूँक मारें या मोमबत्तियों को टैप करें 🎤',
    hintTap: 'मोमबत्तियों को टैप करके बुझाएँ 👆',
    enableMic: '🎤 माइक चालू करें',
    listening: 'सुन रहे हैं… अब गहरी साँस लें और फूँक मारें! 🌬️',
    tapAll: '🌬️ सब एक साथ बुझाएँ',
    micDenied: 'माइक बंद है — कोई बात नहीं, मोमबत्तियों को टैप करें!',
    micUnsupported: 'यहाँ माइक उपलब्ध नहीं — मोमबत्तियों को टैप करें!',
    allOut: 'मुबारक हो! सारी मोमबत्तियाँ बुझ गईं! 🎉',
    candleLit: (n) => `मोमबत्ती ${n}, जल रही है।`,
    candleOut: (n) => `मोमबत्ती ${n}, बुझ गई।`,
  },
};

export function render(stage, site, api) {
  const c = COPY[api.lang] || COPY.en;
  const { fx } = api;
  const count = Math.min(12, Math.max(1, Number(site.candleCount) || 5));

  const root = document.createElement('div');
  root.className = 'bc-root';
  root.innerHTML = `
    <section class="bc-screen" id="bc-cake-screen">
      <p class="bc-eyebrow"></p>
      <h1 class="bc-title"></h1>
      <div class="bc-stage">
        <div class="bc-light" id="bc-light" aria-hidden="true"></div>
        <div class="bc-cake" role="group" aria-label="Birthday cake with candles">
          <div class="bc-candles" id="bc-candles"></div>
          <div class="bc-body">
            <div class="bc-frosting bc-frosting--top" aria-hidden="true"></div>
            <div class="bc-layer bc-layer--top" aria-hidden="true"></div>
            <div class="bc-frosting" aria-hidden="true"></div>
            <div class="bc-layer bc-layer--bottom" aria-hidden="true"></div>
          </div>
          <div class="bc-plate" aria-hidden="true"></div>
        </div>
      </div>
      <p class="bc-hint" id="bc-hint"></p>
      <div class="bc-actions">
        <button type="button" class="bc-btn bc-btn--primary" id="bc-mic"></button>
        <button type="button" class="bc-btn bc-btn--ghost" id="bc-blow-all"></button>
      </div>
      <div class="bc-meter" id="bc-meter" hidden><span id="bc-meter-bar"></span></div>
      <p class="bc-status" id="bc-status" role="status" aria-live="polite"></p>
    </section>

    <section class="bc-screen bc-reveal" id="bc-reveal-screen" hidden>
      <p class="bc-eyebrow" id="bc-rev-eyebrow"></p>
      <h1 class="bc-title bc-title--glow" id="bc-rev-title" tabindex="-1"></h1>
      <article class="bc-letter">
        <p class="bc-message" id="bc-message"></p>
        <p class="bc-from" id="bc-from"></p>
      </article>
      <div id="bc-gallery-slot"></div>
      <button type="button" class="bc-btn bc-btn--ghost bc-replay" id="bc-replay">${api.lang === 'hi' ? '↺ मोमबत्तियाँ फिर जलाएँ' : '↺ Relight candles'}</button>
    </section>
  `;
  stage.appendChild(root);

  root.querySelector('.bc-eyebrow').textContent = c.eyebrow;
  root.querySelector('.bc-title').textContent = (api.chapterIndex === 0 && site.title) ? site.title : (site.recipientName || site.title);
  root.querySelector('#bc-rev-eyebrow').textContent = c.eyebrow;
  root.querySelector('#bc-rev-title').textContent = (api.chapterIndex === 0 && site.title) ? site.title : (site.recipientName || site.title);
  root.querySelector('#bc-hint').textContent = c.hintTap;
  root.querySelector('#bc-mic').textContent = c.enableMic;
  root.querySelector('#bc-blow-all').textContent = c.tapAll;
  root.querySelector('#bc-from').textContent = site.senderName ? `${api.fromLabel} ${site.senderName}` : '';

  const gallery = api.createGallery();
  if (gallery) root.querySelector('#bc-gallery-slot').appendChild(gallery);

  const candlesWrap = root.querySelector('#bc-candles');
  const lightEl = root.querySelector('#bc-light');
  const statusEl = root.querySelector('#bc-status');
  const micBtn = root.querySelector('#bc-mic');
  const blowAllBtn = root.querySelector('#bc-blow-all');
  const meterEl = root.querySelector('#bc-meter');
  const meterBar = root.querySelector('#bc-meter-bar');
  const cakeScreen = root.querySelector('#bc-cake-screen');
  const revealScreen = root.querySelector('#bc-reveal-screen');
  const msgEl = root.querySelector('#bc-message');

  let candles = [];
  let litCount = count;
  let finished = false;
  let typeTimer = 0;
  let audio = { ctx: null, stream: null, analyser: null, data: null, raf: 0, noise: 0.01, started: 0, blowStart: 0, lastOut: 0 };

  function buildCandles() {
    candlesWrap.innerHTML = '';
    candles = [];
    litCount = count;
    finished = false;
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'bc-candle';
      el.dataset.lit = '1';
      el.setAttribute('aria-label', c.candleLit(i + 1));
      el.innerHTML = '<span class="bc-flame" aria-hidden="true"><i></i></span><span class="bc-smoke" aria-hidden="true"></span><span class="bc-wax" aria-hidden="true"></span>';
      el.addEventListener('click', () => blowOut(i));
      candlesWrap.appendChild(el);
      candles.push(el);
    }
    lightEl.style.opacity = '1';
    statusEl.textContent = '';
  }

  function stopMic() {
    if (audio.raf) cancelAnimationFrame(audio.raf);
    if (audio.stream) audio.stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
    if (audio.ctx) { try { audio.ctx.close(); } catch (_) {} }
    audio = { ctx: null, stream: null, analyser: null, data: null, raf: 0, noise: 0.01, started: 0, blowStart: 0, lastOut: 0 };
    meterEl.hidden = true;
    micBtn.hidden = false;
    micBtn.disabled = false;
  }

  function blowOut(i) {
    const el = candles[i];
    if (!el || el.dataset.lit !== '1' || finished) return;
    el.dataset.lit = '0';
    el.classList.add('is-out');
    el.disabled = true;
    el.setAttribute('aria-label', c.candleOut(i + 1));
    litCount = Math.max(0, litCount - 1);
    lightEl.style.opacity = String(0.18 + 0.82 * (litCount / count));
    fx.vibrate(14);
    fx.playChime('whoosh');
    if (litCount === 0) {
      finished = true;
      statusEl.textContent = c.allOut;
      stopMic();
      fx.playChime('fanfare');
      fx.burstConfetti({ count: 95 });
      window.WishSiteMascot?.react('happy', api.lang === 'hi' ? 'वाह! दुआ माँगो! 🎂🎉' : 'Woohoo! Make a wish! 🎂🎉', 4200);
      setTimeout(() => {
        cakeScreen.hidden = true;
        revealScreen.hidden = false;
        startTypewriter();
        root.querySelector('#bc-rev-title').focus({ preventScroll: true });
      }, fx.prefersReduced() ? 180 : 850);
    }
  }

  function startTypewriter() {
    clearTimeout(typeTimer);
    const full = site.message || '';
    if (fx.prefersReduced() || full.length > 900) {
      msgEl.textContent = full;
      return;
    }
    msgEl.textContent = '';
    msgEl.classList.add('is-typing');
    let idx = 0;
    const step = () => {
      idx += 1;
      msgEl.textContent = full.slice(0, idx);
      if (idx < full.length) typeTimer = setTimeout(step, 20);
      else msgEl.classList.remove('is-typing');
    };
    typeTimer = setTimeout(step, 240);
  }

  async function startMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent = c.micUnsupported;
      micBtn.hidden = true;
      return;
    }
    try {
      micBtn.disabled = true;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      if (ctx.state === 'suspended') await ctx.resume();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      audio.ctx = ctx;
      audio.stream = stream;
      audio.analyser = analyser;
      audio.data = new Float32Array(analyser.fftSize);
      micBtn.hidden = true;
      meterEl.hidden = false;
      root.querySelector('#bc-hint').textContent = c.listening;

      const loop = (now) => {
        if (!audio.analyser) return;
        audio.analyser.getFloatTimeDomainData(audio.data);
        let sum = 0;
        for (let k = 0; k < audio.data.length; k += 1) sum += audio.data[k] * audio.data[k];
        const rms = Math.sqrt(sum / audio.data.length);
        if (!audio.started) audio.started = now;
        if (rms < 0.03) audio.noise = audio.noise * 0.96 + rms * 0.04;
        const threshold = Math.max(0.08, audio.noise * 4.4);
        meterBar.style.width = `${Math.min(100, Math.round((rms / 0.32) * 100))}%`;
        if (now - audio.started > 650 && rms > threshold) {
          if (!audio.blowStart) audio.blowStart = now;
          if (now - audio.blowStart > 100 && now - audio.lastOut > 150) {
            audio.lastOut = now;
            const next = candles.findIndex((el) => el.dataset.lit === '1');
            if (next !== -1) blowOut(next);
          }
        } else {
          audio.blowStart = 0;
        }
        audio.raf = requestAnimationFrame(loop);
      };
      audio.raf = requestAnimationFrame(loop);
    } catch (_) {
      micBtn.disabled = false;
      micBtn.hidden = true;
      statusEl.textContent = c.micDenied;
    }
  }

  micBtn.addEventListener('click', startMic);
  blowAllBtn.addEventListener('click', () => {
    const stagger = fx.prefersReduced() ? 0 : 140;
    candles.forEach((_, i) => setTimeout(() => blowOut(i), i * stagger));
  });
  root.querySelector('#bc-replay').addEventListener('click', () => {
    revealScreen.hidden = true;
    cakeScreen.hidden = false;
    buildCandles();
  });

  buildCandles();
  return () => {
    stopMic();
    clearTimeout(typeTimer);
  };
}
