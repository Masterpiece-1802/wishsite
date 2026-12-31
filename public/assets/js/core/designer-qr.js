/**
 * WishSite v12 — public/assets/js/core/designer-qr.js
 * 4 luxury designer QR card themes (Gold Foil, Velvet Rose, Minimal Print, Birthday Confetti)
 * + downloadable Styled QR PNG & high-res A5 printable gift-card PNG (1480×2100).
 * Zero external API calls.
 */

import { encodeQR } from '/assets/js/core/qr.js?v=16.0';

export const QR_THEMES = [
  {
    id: 'gold-foil',
    label: { en: 'Gold Foil', hi: 'गोल्ड फ़ॉइल' },
    bg1: '#1c0c2e',
    bg2: '#090414',
    accent: '#f2c166',
    accentSoft: '#ffe8a8',
    text: '#fff8ee',
    sub: 'rgba(255,232,186,0.78)',
    qrFg: '#1b0e24',
    qrBg: '#fffdf7',
    cardBorder: '#f2c166',
    confetti: false,
  },
  {
    id: 'velvet-rose',
    label: { en: 'Velvet Rose', hi: 'वेलवेट रोज़' },
    bg1: '#5c0c30',
    bg2: '#230614',
    accent: '#fb7185',
    accentSoft: '#ffe4e6',
    text: '#fff5f7',
    sub: 'rgba(255,228,230,0.82)',
    qrFg: '#4c0519',
    qrBg: '#fff8f9',
    cardBorder: '#fda4af',
    confetti: false,
  },
  {
    id: 'minimal-print',
    label: { en: 'Minimal Print', hi: 'मिनिमल प्रिंट' },
    bg1: '#fffdf8',
    bg2: '#f7efe3',
    accent: '#8a0c58',
    accentSoft: '#1b0e24',
    text: '#1b0e24',
    sub: '#5b4768',
    qrFg: '#1b0e24',
    qrBg: '#ffffff',
    cardBorder: '#d6c3aa',
    confetti: false,
  },
  {
    id: 'confetti',
    label: { en: 'Confetti', hi: 'कॉनफ़ेटी' },
    bg1: '#2e1065',
    bg2: '#831843',
    accent: '#fde047',
    accentSoft: '#ffffff',
    text: '#fff9f0',
    sub: 'rgba(255,248,230,0.84)',
    qrFg: '#2e1065',
    qrBg: '#ffffff',
    cardBorder: '#fde047',
    confetti: true,
  },
];

export function getQrTheme(themeId) {
  return QR_THEMES.find((t) => t.id === themeId) || QR_THEMES[0];
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawQrMatrix(ctx, url, x, y, boxSize, fg, bg) {
  const { matrix, size: n } = encodeQR(url);
  const quiet = 3;
  const total = n + quiet * 2;
  drawRoundedRect(ctx, x, y, boxSize, boxSize, Math.round(boxSize * 0.06));
  ctx.fillStyle = bg;
  ctx.fill();

  const cell = boxSize / total;
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) {
        ctx.fillRect(
          x + Math.floor((c + quiet) * cell),
          y + Math.floor((r + quiet) * cell),
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }
  }
}

function drawConfettiDots(ctx, w, h) {
  const cols = ['#fde047', '#fb7185', '#38bdf8', '#a7f3d0', '#f9a8d4', '#fbbf24'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 64; i += 1) {
    const cx = rand() * w;
    const cy = rand() * h;
    if (cx > w * 0.16 && cx < w * 0.84 && cy > h * 0.22 && cy < h * 0.78) continue;
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.35 + rand() * 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 4 + rand() * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function renderDesignerQRSvg(url, themeId = 'gold-foil', size = 210) {
  const th = getQrTheme(themeId);
  const { matrix, size: n } = encodeQR(url);
  const quiet = 3;
  const total = n + quiet * 2;
  const rects = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
    }
  }
  const pad = 16;
  const full = size + pad * 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full + 32}" width="${full}" height="${full + 32}" role="img" aria-label="Styled QR code (${th.label.en})">` +
    `<defs><linearGradient id="qbg-${th.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${th.bg1}"/><stop offset="100%" stop-color="${th.bg2}"/></linearGradient></defs>` +
    `<rect x="1" y="1" width="${full - 2}" height="${full + 30}" rx="20" fill="url(#qbg-${th.id})" stroke="${th.cardBorder}" stroke-width="2.5"/>` +
    `<rect x="${pad}" y="${pad}" width="${size}" height="${size}" rx="12" fill="${th.qrBg}"/>` +
    `<svg x="${pad}" y="${pad}" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}"><g fill="${th.qrFg}">${rects.join('')}</g></svg>` +
    `<text x="${full / 2}" y="${full + 13}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${Math.max(8, Math.min(11, (full * 0.048))).toFixed(1)}" font-weight="800" letter-spacing="0.8" fill="${th.accent}">SCAN TO OPEN • WISHSITE.IN</text>` +
    `</svg>`
  );
}

function triggerDownload(canvas, filename) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
  }, 'image/png');
}

export function downloadStyledQRPng(url, { themeId = 'gold-foil', filename = 'wishsite-styled-qr.png', lang = 'en' } = {}) {
  const th = getQrTheme(themeId);
  const w = 840;
  const h = 1020;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, th.bg1);
  g.addColorStop(1, th.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (th.confetti) drawConfettiDots(ctx, w, h);

  drawRoundedRect(ctx, 28, 28, w - 56, h - 56, 48);
  ctx.lineWidth = 6;
  ctx.strokeStyle = th.cardBorder;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = th.accent;
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'hi' ? '✦ एक ख़ास सरप्राइज़ ✦' : '✦ A PRIVATE WISH ✦', w / 2, 108);

  drawQrMatrix(ctx, url, 130, 155, 580, th.qrFg, th.qrBg);

  ctx.fillStyle = th.text;
  ctx.font = '700 40px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText(lang === 'hi' ? 'खोलने के लिए स्कैन करें ✨' : 'Scan to Open ✨', w / 2, 825);

  ctx.fillStyle = th.sub;
  ctx.font = '600 24px monospace';
  ctx.fillText(url.replace(/^https?:\/\//i, '').slice(0, 44), w / 2, 892);

  ctx.fillStyle = th.accent;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('WishSite · wishsite.in', w / 2, 952);

  triggerDownload(canvas, filename);
}

export function downloadA5GiftCardPng(url, { themeId = 'gold-foil', recipientName = '', senderName = '', lang = 'en', filename = 'wishsite-a5-gift-card.png' } = {}) {
  const th = getQrTheme(themeId);
  const hi = lang === 'hi';
  // High-resolution A5 portrait ratio (~148mm × 210mm)
  const w = 1480;
  const h = 2100;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, th.bg1);
  g.addColorStop(1, th.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (th.confetti) drawConfettiDots(ctx, w, h);

  // Double frame for print-ready luxury feel
  drawRoundedRect(ctx, 56, 56, w - 112, h - 112, 60);
  ctx.lineWidth = 8;
  ctx.strokeStyle = th.cardBorder;
  ctx.stroke();
  drawRoundedRect(ctx, 88, 88, w - 176, h - 176, 44);
  ctx.lineWidth = 2;
  ctx.strokeStyle = th.accent;
  ctx.globalAlpha = 0.45;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.fillStyle = th.accent;
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(hi ? '✦ ख़ास आपके लिए एक इंटरैक्टिव कहानी ✦' : '✦ A PRIVATE INTERACTIVE STORY ✦', w / 2, 235);

  ctx.fillStyle = th.text;
  ctx.font = '700 112px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText((recipientName || (hi ? 'आप' : 'You')).slice(0, 18), w / 2, 415);

  ctx.fillStyle = th.accent;
  ctx.fillRect(w / 2 - 150, 470, 300, 6);

  ctx.fillStyle = th.sub;
  ctx.font = 'italic 44px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText(
    hi ? 'आवाज़ ऑन करें और नीचे दिया QR कोड स्कैन करें' : 'Turn your sound ON & scan below to open your surprise',
    w / 2,
    575
  );

  // Centered crisp QR code
  drawQrMatrix(ctx, url, w / 2 - 360, 695, 720, th.qrFg, th.qrBg);

  ctx.fillStyle = th.text;
  ctx.font = '700 46px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText(hi ? 'यह याद हमेशा के लिए है ✨' : 'A Keepsake Made to Last Forever ✨', w / 2, 1560);

  if (senderName) {
    ctx.fillStyle = th.accentSoft;
    ctx.font = '600 46px "Noto Sans Devanagari", Georgia, serif';
    ctx.fillText(hi ? `प्यार के साथ, ${senderName}` : `With love, ${senderName}`, w / 2, 1665);
  }

  ctx.fillStyle = th.sub;
  ctx.font = '600 30px monospace';
  ctx.fillText(url.replace(/^https?:\/\//i, '').slice(0, 52), w / 2, 1815);

  ctx.fillStyle = th.accent;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('Crafted with WishSite · wishsite.in', w / 2, 1920);

  triggerDownload(canvas, filename);
}
