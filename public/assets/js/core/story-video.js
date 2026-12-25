/**
 * WishSite v12 — public/assets/js/core/story-video.js
 * Zero-cost client-side 10-second 9:16 vertical Reel / WhatsApp Status video generator.
 * Uses Canvas captureStream() + MediaRecorder (MP4 on Safari/modern Chrome, WebM fallback).
 * Gracefully falls back to crisp 9:16 PNG Story Card + QR when MediaRecorder is unsupported.
 */

import { encodeQR } from '/assets/js/core/qr.js?v=12.0';

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const m of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch (_) {}
  }
  return '';
}

function loadImgSafe(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawQrBox(ctx, url, x, y, boxSize) {
  const { matrix, size: n } = encodeQR(url);
  const quiet = 3;
  const total = n + quiet * 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, boxSize, boxSize, 18) : ctx.rect(x, y, boxSize, boxSize);
  ctx.fill();
  const cell = boxSize / total;
  ctx.fillStyle = '#1b0e24';
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) {
        ctx.fillRect(x + Math.floor((c + quiet) * cell), y + Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

function wrapLines(ctx, text, maxW, maxLines = 4) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines) return lines;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export async function downloadStoryReelVideo({
  url,
  recipientName = 'You',
  senderName = '',
  message = '',
  photoUrl = '',
  emoji = '✨',
  chapterCount = 4,
  lang = 'en',
  onProgress = () => {},
} = {}) {
  const hi = lang === 'hi';
  const W = 720;
  const H = 1280;
  const DURATION_MS = 10000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const photo = await loadImgSafe(photoUrl);

  // Pre-seed twinkling stars
  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 97) % 100) / 100 * W,
    y: ((i * 53) % 100) / 100 * H,
    r: 1.8 + (i % 4),
    sp: 0.4 + (i % 5) * 0.25,
    ph: i * 0.7,
  }));

  const drawFrame = (t) => {
    // Rich animated dark-velvet gradient
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1f0b36');
    g.addColorStop(0.52, '#3d0e33');
    g.addColorStop(1, '#090414');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle Ken Burns photo wash behind content (2s–8s)
    if (photo && t >= 0.14) {
      const pAlpha = t < 0.24 ? (t - 0.14) / 0.1 : t > 0.78 ? Math.max(0, (0.94 - t) / 0.16) : 0.42;
      const zoom = 1.0 + t * 0.14;
      const imgAspect = photo.width / Math.max(1, photo.height);
      let dw = W * zoom;
      let dh = dw / imgAspect;
      if (dh < H * zoom) {
        dh = H * zoom;
        dw = dh * imgAspect;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(0.45, pAlpha));
      ctx.drawImage(photo, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, 'rgba(10,5,20,0.68)');
      shade.addColorStop(0.5, 'rgba(18,8,30,0.48)');
      shade.addColorStop(1, 'rgba(10,5,20,0.92)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    }

    // Floating gold bokeh particles
    stars.forEach((s) => {
      const y = (s.y - t * 240 * s.sp + H * 3) % H;
      const a = 0.25 + 0.45 * Math.abs(Math.sin(t * 9 + s.ph));
      ctx.fillStyle = `rgba(253, 230, 138, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gold border frame
    ctx.strokeStyle = 'rgba(242, 193, 102, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.textAlign = 'center';

    // ACT 1 (0–2.5s): Opening crest + Recipient Name reveal
    const introIn = Math.min(1, t / 0.14);
    ctx.save();
    ctx.globalAlpha = introIn;
    ctx.font = '84px system-ui, sans-serif';
    ctx.fillText(emoji || '✨', W / 2, 230 + (1 - introIn) * 28);
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(hi ? 'एक ख़ास इंटरैक्टिव सरप्राइज़' : 'A PRIVATE INTERACTIVE STORY', W / 2, 308);
    ctx.fillStyle = '#fff8ee';
    ctx.font = '700 68px "Noto Sans Devanagari", Georgia, serif';
    ctx.fillText((recipientName || (hi ? 'आप' : 'You')).slice(0, 18), W / 2, 412);
    ctx.restore();

    // Gold divider
    const barW = Math.min(180, Math.max(0, (t - 0.08) * 900));
    ctx.fillStyle = '#f2c166';
    ctx.fillRect(W / 2 - barW / 2, 456, barW, 4);

    // ACT 2 (2s–7.2s): Message teaser snippet
    if (t >= 0.18 && t <= 0.85) {
      const mAlpha = t < 0.28 ? (t - 0.18) / 0.1 : t > 0.72 ? Math.max(0, (0.85 - t) / 0.13) : 1;
      ctx.save();
      ctx.globalAlpha = mAlpha;
      ctx.fillStyle = 'rgba(255, 248, 238, 0.94)';
      ctx.font = 'italic 36px "Noto Sans Devanagari", Georgia, serif';
      const lines = wrapLines(ctx, message || (hi ? 'सिर्फ़ तुम्हारे लिए एक यादगार सफ़र।' : 'A special keepsake made to replay forever.'), W - 130, 4);
      let y = 605 - lines.length * 10;
      lines.forEach((ln) => {
        ctx.fillText(ln, W / 2, y);
        y += 56;
      });
      if (senderName) {
        ctx.fillStyle = '#fbcfe8';
        ctx.font = '600 32px "Noto Sans Devanagari", Georgia, serif';
        ctx.fillText(`— ${senderName}`, W / 2, y + 24);
      }
      ctx.restore();
    }

    // ACT 3 (6.8s–10s): QR reveal + link CTA
    if (t >= 0.65) {
      const qAlpha = Math.min(1, (t - 0.65) / 0.14);
      ctx.save();
      ctx.globalAlpha = qAlpha;
      const qrSize = 230;
      drawQrBox(ctx, url, W / 2 - qrSize / 2, 760, qrSize);
      ctx.fillStyle = '#ffe39f';
      ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(hi ? 'स्कैन कर अपनी कहानी खोलें ✨' : 'Scan to Open the Story ✨', W / 2, 1055);
      ctx.restore();
    }

    // Bottom constant watermark pill
    ctx.fillStyle = 'rgba(255, 240, 220, 0.78)';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`${chapterCount} Chapters · wishsite.in`, W / 2, 1185);
    if (t < 0.65) {
      ctx.fillStyle = 'rgba(255, 240, 220, 0.56)';
      ctx.font = '600 20px monospace';
      ctx.fillText(url.replace(/^https?:\/\//i, '').slice(0, 38), W / 2, 1140);
    }
  };

  const mimeType = pickMime();
  const safeSlug = String(recipientName || 'wishsite').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28) || 'wishsite';

  // Fallback to crisp static 9:16 PNG when browser lacks MediaRecorder/captureStream
  if (!mimeType || typeof canvas.captureStream !== 'function') {
    drawFrame(0.75);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve({ ok: false, fallback: true });
        const dl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = dl;
        a.download = `wishsite-reel-${safeSlug}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(dl), 3500);
        onProgress(100);
        resolve({ ok: true, fallback: true, format: 'png' });
      }, 'image/png');
    });
  }

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
  const chunks = [];
  recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };

  const done = new Promise((resolve) => {
    recorder.onstop = () => {
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType });
      const dl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dl;
      a.download = `wishsite-reel-${safeSlug}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dl), 4000);
      stream.getTracks().forEach((tr) => tr.stop());
      resolve({ ok: true, fallback: false, format: ext, size: blob.size });
    };
  });

  recorder.start(250);
  const start = performance.now();
  await new Promise((resolveAnim) => {
    const step = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / DURATION_MS);
      drawFrame(t);
      onProgress(Math.round(t * 100));
      if (t < 1) requestAnimationFrame(step);
      else resolveAnim();
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  return done;
}
