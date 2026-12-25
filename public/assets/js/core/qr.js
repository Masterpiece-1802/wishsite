/**
 * Step 23 — public/assets/js/core/qr.js
 * Pure vanilla JS ISO/IEC 18004 QR Code generator (Byte mode, EC level M, Versions 1-6).
 * Zero external API calls — renders crisp SVG and downloadable PNG locally & offline.
 */

// GF(256) with primitive polynomial 0x11D
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
}

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const root = EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data);
  for (let i = 0; i < data.length; i += 1) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return Array.from(msg.slice(data.length));
}

// Version specs for EC level M: [version, size, totalDataBytes, ecPerBlock, numBlocks, alignPositions]
const VERSION_SPECS = [
  [1, 21, 16, 10, 1, []],
  [2, 25, 28, 16, 1, [6, 18]],
  [3, 29, 44, 26, 1, [6, 22]],
  [4, 33, 64, 18, 2, [6, 26]],
  [5, 37, 86, 24, 2, [6, 30]],
  [6, 41, 108, 16, 4, [6, 34]],
];

function chooseVersion(byteLen) {
  // Byte mode overhead: 4 bits mode + 8 bits len + 4 bits terminator (up to)
  const needed = byteLen + 2;
  for (const spec of VERSION_SPECS) {
    if (spec[2] >= needed) return spec;
  }
  throw new Error('URL too long for compact QR');
}

function buildCodewords(textBytes, spec) {
  const totalData = spec[2];
  const ecPerBlock = spec[3];
  const numBlocks = spec[4];
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(textBytes.length, 8);
  for (const b of textBytes) pushBits(b, 8);

  // Terminator
  const maxBits = totalData * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    dataBytes.push(byte);
  }

  let padIdx = 0;
  while (dataBytes.length < totalData) {
    dataBytes.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx += 1;
  }

  // Split into EC blocks (all 6 specs have equal-size blocks!)
  const blockSize = totalData / numBlocks;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < numBlocks; b += 1) {
    const slice = dataBytes.slice(b * blockSize, (b + 1) * blockSize);
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, ecPerBlock));
  }

  // Interleave
  const out = [];
  for (let i = 0; i < blockSize; i += 1) {
    for (let b = 0; b < numBlocks; b += 1) out.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < ecPerBlock; i += 1) {
    for (let b = 0; b < numBlocks; b += 1) out.push(ecBlocks[b][i]);
  }
  return out;
}

function makeMatrix(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function placeFinder(m, r0, c0, size) {
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      m[r][c] = inOuter && (isBorder || isCore) ? 1 : 0;
    }
  }
}

function placeAlignment(m, r0, c0) {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      m[r0 + dr][c0 + dc] = dist === 2 || dist === 0 ? 1 : 0;
    }
  }
}

function buildBaseMatrix(spec) {
  const size = spec[1];
  const aligns = spec[5];
  const m = makeMatrix(size);

  placeFinder(m, 0, 0, size);
  placeFinder(m, 0, size - 7, size);
  placeFinder(m, size - 7, 0, size);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    if (m[6][i] === -1) m[6][i] = i % 2 === 0 ? 1 : 0;
    if (m[i][6] === -1) m[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Alignment patterns (skip corners overlapping finder patterns)
  for (const r of aligns) {
    for (const c of aligns) {
      if (m[r][c] === -1) placeAlignment(m, r, c);
    }
  }

  // Dark module
  m[size - 8][8] = 1;

  // Reserve format info cells
  for (let i = 0; i < 9; i += 1) {
    if (m[8][i] === -1) m[8][i] = 0;
    if (m[i][8] === -1) m[i][8] = 0;
  }
  for (let i = 0; i < 8; i += 1) {
    if (m[8][size - 1 - i] === -1) m[8][size - 1 - i] = 0;
    if (m[size - 1 - i][8] === -1) m[size - 1 - i][8] = 0;
  }
  return m;
}

function formatBits(maskId) {
  // EC level M = 00
  const data = (0b00 << 3) | maskId;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function applyFormat(m, size, maskId) {
  const bits = formatBits(maskId);
  const bit = (i) => (bits >>> i) & 1;

  // Around top-left finder
  const seq1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  for (let i = 0; i < 15; i += 1) {
    const [r, c] = seq1[i];
    m[r][c] = bit(14 - i);
  }

  // Top-right and bottom-left copies
  for (let i = 0; i < 8; i += 1) {
    m[8][size - 1 - i] = bit(i);
  }
  for (let i = 0; i < 7; i += 1) {
    m[size - 1 - i][8] = bit(14 - i);
  }
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penalty(m, size) {
  let score = 0;
  // Run length penalty
  for (let r = 0; r < size; r += 1) {
    let run = 1;
    for (let c = 1; c < size; c += 1) {
      if (m[r][c] === m[r][c - 1]) run += 1;
      else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < size; c += 1) {
    let run = 1;
    for (let r = 1; r < size; r += 1) {
      if (m[r][c] === m[r - 1][c]) run += 1;
      else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  // 2x2 blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
    }
  }
  return score;
}

export function encodeQR(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  const spec = chooseVersion(bytes.length);
  const size = spec[1];
  const codewords = buildCodewords(bytes, spec);
  const base = buildBaseMatrix(spec);

  // Identify data module positions once (zig-zag upward/downward right-to-left)
  const isData = makeMatrix(size);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      isData[r][c] = base[r][c] === -1 ? 1 : 0;
    }
  }

  let bestMatrix = null;
  let bestScore = Infinity;

  for (let maskId = 0; maskId < 8; maskId += 1) {
    const m = base.map((row) => new Int8Array(row));
    const maskFn = MASKS[maskId];

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col -= 1;
      for (let i = 0; i < size; i += 1) {
        const r = upward ? size - 1 - i : i;
        for (let dx = 0; dx < 2; dx += 1) {
          const c = col - dx;
          if (!isData[r][c]) continue;
          const byteIdx = bitIdx >>> 3;
          let bitVal = byteIdx < codewords.length ? (codewords[byteIdx] >>> (7 - (bitIdx & 7))) & 1 : 0;
          if (maskFn(r, c)) bitVal ^= 1;
          m[r][c] = bitVal;
          bitIdx += 1;
        }
      }
      upward = !upward;
    }

    applyFormat(m, size, maskId);
    const s = penalty(m, size);
    if (s < bestScore) {
      bestScore = s;
      bestMatrix = m;
    }
  }

  return { matrix: bestMatrix, size };
}

export function renderQRSvg(text, { size = 220, fg = '#1e1029', bg = '#ffffff', quiet = 3 } = {}) {
  const { matrix, size: n } = encodeQR(text);
  const total = n + quiet * 2;
  const rects = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" />`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" role="img" aria-label="QR code"><rect width="${total}" height="${total}" fill="${bg}"/><g fill="${fg}">${rects.join('')}</g></svg>`;
}

export function downloadQRPng(text, filename = 'wishsite-qr.png', { size = 640, fg = '#1e1029', bg = '#ffffff', caption = 'Scan to open ✨ • wishsite.in' } = {}) {
  const { matrix, size: n } = encodeQR(text);
  const quiet = 4;
  const total = n + quiet * 2;
  const extraH = caption ? 88 : 0;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size + extraH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cell = size / total;
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c]) {
        ctx.fillRect(
          Math.floor((c + quiet) * cell),
          Math.floor((r + quiet) * cell),
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }
  }

  if (caption) {
    ctx.fillStyle = '#5b1163';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, size / 2, size + 36);
  }

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }, 'image/png');
}
