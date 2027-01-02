/**
 * WishSite v19 — public/assets/js/core/partner-standee-pdf.js
 * Zero-dependency client-side printable PDF 1.4 generator for Partner Counter Standees (A5/A4)
 * and 6-up Cake Box / Gift Insert Sticker Sheets (A4 with dashed crop marks).
 * Reuses local encodeQR() with zero external API calls.
 */

import { encodeQR } from '/assets/js/core/qr.js?v=18.0';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawQrMatrix(ctx, url, x, y, boxSize, fg = '#1b0e24', bg = '#ffffff') {
  const { matrix, size: n } = encodeQR(url);
  const quiet = 3;
  const total = n + quiet * 2;
  drawRoundedRect(ctx, x, y, boxSize, boxSize, Math.round(boxSize * 0.055));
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

function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line) {
    // Append remaining words only if truncated at maxLines
    const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const rest = words.slice(used).join(' ');
    let finalLine = rest || line;
    while (finalLine.length > 3 && ctx.measureText(finalLine).width > maxWidth) {
      finalLine = `${finalLine.slice(0, -2)}…`;
    }
    lines.push(finalLine);
  }
  return lines.slice(0, maxLines);
}

const THEMES = {
  'gold-foil': {
    bg1: '#1d0d32',
    bg2: '#090414',
    accent: '#f2c166',
    accentSoft: '#ffe9b2',
    text: '#fff9f0',
    sub: 'rgba(255, 240, 214, 0.80)',
    badgeBg: 'rgba(242, 193, 102, 0.16)',
    badgeBorder: 'rgba(242, 193, 102, 0.65)',
    pillBg: '#27123d',
    qrFg: '#1b0e24',
    qrBg: '#fffdf8',
    border: '#f2c166',
    divider: 'rgba(242, 193, 102, 0.45)',
    stepBg: 'rgba(255, 255, 255, 0.06)',
  },
  'minimal-print': {
    bg1: '#fffdf9',
    bg2: '#f6eee2',
    accent: '#8a0c58',
    accentSoft: '#6d1249',
    text: '#1b0e24',
    sub: '#543f60',
    badgeBg: '#ffe8f0',
    badgeBorder: '#d61663',
    pillBg: '#f3e7d6',
    qrFg: '#1b0e24',
    qrBg: '#ffffff',
    border: '#bfa278',
    divider: 'rgba(138, 12, 88, 0.25)',
    stepBg: 'rgba(27, 14, 36, 0.04)',
  },
};

function getTheme(themeId) {
  return THEMES[themeId] || THEMES['gold-foil'];
}

function drawStandee(ctx, w, h, partner, themeId = 'gold-foil') {
  const th = getTheme(themeId);
  const code = String(partner.code || 'PARTNER').trim().toUpperCase();
  const shopName = String(partner.name || 'WishSite Partner').trim();
  const url = partner.referralUrl || `https://wishsite.in/?ref=${encodeURIComponent(code)}`;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative glow on dark theme
  if (themeId !== 'minimal-print') {
    const glow = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h * 0.42, w * 0.6);
    glow.addColorStop(0, 'rgba(214, 22, 99, 0.24)');
    glow.addColorStop(0.55, 'rgba(242, 193, 102, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  // Double luxury frame
  drawRoundedRect(ctx, 62, 62, w - 124, h - 124, 58);
  ctx.lineWidth = 8;
  ctx.strokeStyle = th.border;
  ctx.stroke();

  drawRoundedRect(ctx, 96, 96, w - 192, h - 192, 42);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = th.divider;
  ctx.stroke();

  ctx.textAlign = 'center';

  // Top badge
  drawRoundedRect(ctx, w / 2 - 390, 152, 780, 74, 37);
  ctx.fillStyle = th.badgeBg;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = th.badgeBorder;
  ctx.stroke();
  ctx.fillStyle = th.accent;
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('✦ OFFICIAL WISH SITE PARTNER ✦', w / 2, 200);

  // Shop name (auto-scaled / wrapped)
  ctx.fillStyle = th.sub;
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('A SPECIAL GIFT OFFER FROM', w / 2, 315);

  ctx.fillStyle = th.text;
  ctx.font = shopName.length > 22
    ? '700 72px Georgia, "Times New Roman", serif'
    : '700 92px Georgia, "Times New Roman", serif';
  const nameLines = wrapLines(ctx, shopName, w - 280, 2);
  let y = 415;
  for (const ln of nameLines) {
    ctx.fillText(ln, w / 2, y);
    y += nameLines.length === 2 ? 96 : 0;
  }
  const afterNameY = nameLines.length === 2 ? 545 : 475;

  // Divider line
  ctx.fillStyle = th.accent;
  ctx.fillRect(w / 2 - 140, afterNameY, 280, 6);

  // Main headline
  ctx.fillStyle = th.text;
  ctx.font = 'italic 600 54px Georgia, "Times New Roman", serif';
  ctx.fillText('Turn this gift into an interactive', w / 2, afterNameY + 95);
  ctx.fillText('website they’ll replay forever.', w / 2, afterNameY + 162);

  // 15% OFF hero pill
  const pillY = afterNameY + 216;
  drawRoundedRect(ctx, w / 2 - 430, pillY, 860, 118, 59);
  ctx.fillStyle = themeId === 'minimal-print' ? '#8a0c58' : '#f2c166';
  ctx.fill();
  ctx.fillStyle = themeId === 'minimal-print' ? '#ffffff' : '#1b0e24';
  ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SCAN FOR 15% OFF', w / 2, pillY + 76);

  // Big centered QR code
  const qrSize = 760;
  const qrY = pillY + 166;
  // Subtle frame around QR box
  drawRoundedRect(ctx, w / 2 - qrSize / 2 - 22, qrY - 22, qrSize + 44, qrSize + 44, 52);
  ctx.fillStyle = themeId === 'minimal-print' ? 'rgba(27,14,36,0.06)' : 'rgba(242,193,102,0.18)';
  ctx.fill();
  drawQrMatrix(ctx, url, w / 2 - qrSize / 2, qrY, qrSize, th.qrFg, th.qrBg);

  // Code + short URL strip
  const codeY = qrY + qrSize + 92;
  drawRoundedRect(ctx, w / 2 - 470, codeY - 56, 940, 128, 28);
  ctx.fillStyle = th.pillBg;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = th.badgeBorder;
  ctx.stroke();

  ctx.fillStyle = th.accentSoft;
  ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`CODE: ${code}`, w / 2, codeY);
  ctx.fillStyle = th.sub;
  ctx.font = '600 32px monospace';
  ctx.fillText(`wishsite.in/?ref=${code}`.slice(0, 40), w / 2, codeY + 48);

  // 3 mini steps
  const stepY = codeY + 128;
  const colW = (w - 280) / 3;
  const steps = [
    ['1. SCAN QR', 'Opens in WhatsApp\nno app needed'],
    ['2. ADD MEMORIES', 'Photos, music &\n30s voice note'],
    ['3. SHARE LINK', 'Ready in 2 min\nfrom ₹49 one-time'],
  ];
  steps.forEach(([title, desc], idx) => {
    const sx = 140 + idx * colW;
    drawRoundedRect(ctx, sx + 12, stepY, colW - 24, 154, 24);
    ctx.fillStyle = th.stepBg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = th.divider;
    ctx.stroke();

    ctx.fillStyle = th.accent;
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(title, sx + colW / 2, stepY + 52);

    const descLines = desc.split('\n');
    ctx.fillStyle = th.text;
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(descLines[0], sx + colW / 2, stepY + 95);
    ctx.fillText(descLines[1], sx + colW / 2, stepY + 130);
  });

  // Footer
  ctx.fillStyle = th.sub;
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('15% discount applies automatically · Valid across 20 occasions', w / 2, h - 190);
  ctx.fillStyle = th.accent;
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('WishSite · wishsite.in  |  By Rupraj (rupraj.co.in)', w / 2, h - 135);
}

function drawInsertCard(ctx, x, y, w, h, partner, themeId = 'gold-foil') {
  const th = getTheme(themeId);
  const code = String(partner.code || 'PARTNER').trim().toUpperCase();
  const shopName = String(partner.name || 'WishSite Partner').trim();
  const url = partner.referralUrl || `https://wishsite.in/?ref=${encodeURIComponent(code)}`;

  ctx.save();
  ctx.translate(x, y);

  // Card background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Inner gold border
  drawRoundedRect(ctx, 26, 26, w - 52, h - 52, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = th.border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = th.accent;
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('✦ GIFT BONUS • 15% OFF ✦', w / 2, 82);

  ctx.fillStyle = th.text;
  ctx.font = '700 42px Georgia, "Times New Roman", serif';
  const lines = wrapLines(ctx, shopName, w - 110, 1);
  ctx.fillText(lines[0], w / 2, 140);

  ctx.fillStyle = th.sub;
  ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
  ctx.fillText('Add a custom interactive wish website!', w / 2, 184);

  const qrSize = 400;
  drawQrMatrix(ctx, url, (w - qrSize) / 2, 214, qrSize, th.qrFg, th.qrBg);

  ctx.fillStyle = th.accentSoft;
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`CODE: ${code}`, w / 2, 668);

  ctx.fillStyle = th.sub;
  ctx.font = '600 22px monospace';
  ctx.fillText(`wishsite.in/?ref=${code}`.slice(0, 36), w / 2, 706);

  ctx.fillStyle = th.accent;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Scan to open · From ₹49 · WishSite', w / 2, 756);

  ctx.restore();
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * Pure PDF 1.4 binary builder wrapping a single full-bleed JPEG image.
 * Exported so Node unit tests can verify valid header, xref offsets, and trailer.
 */
export function buildPdfFromJpeg(jpegBytes, imgW, imgH, pageWpt = 420, pageHpt = 595) {
  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let cursor = 0;

  const pushBytes = (arr) => {
    chunks.push(arr);
    cursor += arr.length;
  };
  const pushStr = (s) => pushBytes(enc.encode(s));

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const writeObj = (num, bodyStr, rawTail = null, tailStr = '') => {
    offsets[num] = cursor;
    pushStr(`${num} 0 obj\n${bodyStr}`);
    if (rawTail) pushBytes(rawTail);
    if (tailStr) pushStr(tailStr);
    pushStr('\nendobj\n');
  };

  writeObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  writeObj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  writeObj(
    3,
    `<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageWpt} ${pageHpt}] /Contents 5 0 R >>`
  );
  writeObj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
    jpegBytes,
    '\nendstream'
  );
  const contentStream = `q\n${pageWpt} 0 0 ${pageHpt} 0 0 cm\n/Im0 Do\nQ\n`;
  writeObj(
    5,
    `<< /Length ${enc.encode(contentStream).length} >>\nstream\n${contentStream}endstream`
  );

  const xrefPos = cursor;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
  );

  const out = new Uint8Array(cursor);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function downloadBlob(bytes, mime, filename) {
  const blob = new Blob([bytes], { type: mime });
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

/**
 * Generates and downloads a print-ready A5 (default) or A4 Counter Standee PDF.
 */
export function downloadPartnerStandeePdf(partner, { themeId = 'gold-foil', size = 'a5' } = {}) {
  const w = 1748;
  const h = 2480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawStandee(ctx, w, h, partner, themeId);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const jpegBytes = base64ToBytes(dataUrl.split(',')[1]);
  const [pageWpt, pageHpt] = size === 'a4' ? [595, 842] : [420, 595];
  const pdfBytes = buildPdfFromJpeg(jpegBytes, w, h, pageWpt, pageHpt);
  const code = String(partner.code || 'PARTNER').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const suffix = themeId === 'minimal-print' ? '-white' : '-gold';
  downloadBlob(pdfBytes, 'application/pdf', `wishsite-standee-${code}${suffix}-${size}.pdf`);
}

/**
 * Generates and downloads an A4 sheet containing 6 cut-out cake-box / bouquet insert cards
 * with dashed cut lines — ideal for printing at any local print shop.
 */
export function downloadPartnerStickersSheetPdf(partner, { themeId = 'gold-foil' } = {}) {
  // A4 at 200 DPI (1654 x 2339? Use crisp 1800 x 2546 -> 2x3 grid)
  const w = 1800;
  const h = 2546;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const marginX = 72;
  const marginY = 86;
  const gapX = 36;
  const gapY = 36;
  const cardW = Math.floor((w - marginX * 2 - gapX) / 2);
  const cardH = Math.floor((h - marginY * 2 - gapY * 2 - 40) / 3);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5c4b66';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(
    `WishSite Partner Insert Sheet (${String(partner.code || '').toUpperCase()}) · Cut along dashed lines · 6 Cards / A4`,
    w / 2,
    52
  );

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const cx = marginX + col * (cardW + gapX);
      const cy = marginY + row * (cardH + gapY);
      drawInsertCard(ctx, cx, cy, cardW, cardH, partner, themeId);

      // Dashed crop border
      ctx.save();
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(cx - 2, cy - 2, cardW + 4, cardH + 4);
      ctx.restore();
    }
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const jpegBytes = base64ToBytes(dataUrl.split(',')[1]);
  const pdfBytes = buildPdfFromJpeg(jpegBytes, w, h, 595, 842);
  const code = String(partner.code || 'PARTNER').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const suffix = themeId === 'minimal-print' ? '-white' : '-gold';
  downloadBlob(pdfBytes, 'application/pdf', `wishsite-box-cards-${code}${suffix}-6up-a4.pdf`);
}

/**
 * Generates a foldable A4 Table Tent-Card PDF (fold in half horizontally — double-sided counter standee,
 * zero acrylic holder required!).
 */
export function downloadPartnerTentCardPdf(partner, { themeId = 'gold-foil' } = {}) {
  const w = 1800;
  const h = 2546;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // Top panel (rotated 180 deg so both faces sit upright once folded!)
  ctx.save();
  ctx.translate(w, h / 2);
  ctx.rotate(Math.PI);
  drawInsertCard(ctx, 40, 40, w - 80, h / 2 - 80, partner, themeId);
  ctx.restore();

  // Bottom panel (upright)
  drawInsertCard(ctx, 40, h / 2 + 40, w - 80, h / 2 - 80, partner, themeId);

  // Center fold line
  ctx.save();
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('✂ FOLD IN HALF HERE — DOUBLE-SIDED COUNTER TENT ✂', w / 2, h / 2 - 12);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const jpegBytes = base64ToBytes(dataUrl.split(',')[1]);
  const pdfBytes = buildPdfFromJpeg(jpegBytes, w, h, 595, 842);
  const code = String(partner.code || 'PARTNER').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  downloadBlob(pdfBytes, 'application/pdf', `wishsite-tent-standee-${code}.pdf`);
}

/**
 * Generates a 1080×1920 9:16 Instagram Story / WhatsApp Status promo PNG for partners.
 */
export function downloadPartnerStoryPng(partner, { themeId = 'gold-foil' } = {}) {
  const w = 1080;
  const h = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const th = getTheme(themeId);
  const code = String(partner.code || 'PARTNER').toUpperCase();
  const url = partner.referralUrl || `https://wishsite.in/?ref=${encodeURIComponent(code)}`;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawRoundedRect(ctx, 48, 48, w - 96, h - 96, 56);
  ctx.lineWidth = 6;
  ctx.strokeStyle = th.border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = th.accent;
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText('✦ EXCLUSIVE GIFT PERK ✦', w / 2, 220);

  ctx.fillStyle = th.text;
  ctx.font = '700 72px Georgia, serif';
  ctx.fillText('15% OFF', w / 2, 340);
  ctx.font = 'italic 44px Georgia, serif';
  ctx.fillText('Interactive Wish Websites', w / 2, 412);
  ctx.fillStyle = th.sub;
  ctx.font = '600 30px system-ui, sans-serif';
  ctx.fillText(`Courtesy of ${partner.name || code}`, w / 2, 476);

  drawQrMatrix(ctx, url, w / 2 - 280, 560, 560, th.qrFg, th.qrBg);

  drawRoundedRect(ctx, 180, 1210, w - 360, 120, 60);
  ctx.fillStyle = th.accent;
  ctx.fill();
  ctx.fillStyle = themeId === 'minimal-print' ? '#fff' : '#1b0e24';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(`CODE: ${code}`, w / 2, 1286);

  ctx.fillStyle = th.text;
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillText('Photos · Music · Voice Note · Candles', w / 2, 1440);
  ctx.fillStyle = th.accentSoft;
  ctx.font = '700 30px monospace';
  ctx.fillText(`wishsite.in/?ref=${code}`.slice(0, 34), w / 2, 1540);
  ctx.fillStyle = th.sub;
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText('Add to your next cake, bouquet or gift ✨', w / 2, 1660);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `wishsite-ig-story-${code}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }, 'image/png');
}
