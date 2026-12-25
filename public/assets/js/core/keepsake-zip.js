/**
 * WishSite v12 — public/assets/js/core/keepsake-zip.js
 * Pure zero-dependency vanilla JS offline keepsake .zip exporter (CRC-32 + STORE method).
 * Bundles original photos, voice note/custom song, replies, guestbook wishes, data.json
 * AND a standalone double-clickable keepsake.html memory book with zero server cost!
 */

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u16(v) { return [v & 0xff, (v >>> 8) & 0xff]; }
function u32(v) { return [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff]; }

export function buildZipBlob(entries) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const data = entry.data instanceof Uint8Array ? entry.data : enc.encode(String(entry.data || ''));
    const crc = crc32(data);
    const len = data.length;

    const localHeader = new Uint8Array([
      0x50, 0x4b, 0x03, 0x04, // signature
      ...u16(20),             // version needed
      ...u16(0x0800),         // UTF-8 filename flag
      ...u16(0),              // STORE (uncompressed — photos/m4a already compressed!)
      ...u16(0), ...u16(0),   // time/date
      ...u32(crc),
      ...u32(len),
      ...u32(len),
      ...u16(nameBytes.length),
      ...u16(0),
    ]);

    localParts.push(localHeader, nameBytes, data);

    const centralHeader = new Uint8Array([
      0x50, 0x4b, 0x01, 0x02, // signature
      ...u16(20), ...u16(20), // versions
      ...u16(0x0800),         // UTF-8
      ...u16(0),              // STORE
      ...u16(0), ...u16(0),
      ...u32(crc),
      ...u32(len),
      ...u32(len),
      ...u16(nameBytes.length),
      ...u16(0), ...u16(0),
      ...u16(0), ...u16(0),
      ...u32(0),
      ...u32(offset),
    ]);
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + len;
  }

  let cdSize = 0;
  for (const p of centralParts) cdSize += p.length;

  const endRecord = new Uint8Array([
    0x50, 0x4b, 0x05, 0x06,
    ...u16(0), ...u16(0),
    ...u16(entries.length),
    ...u16(entries.length),
    ...u32(cdSize),
    ...u32(offset),
    ...u16(0),
  ]);

  return new Blob([...localParts, ...centralParts, endRecord], { type: 'application/zip' });
}

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function guessExt(url, mime, fallback = 'bin') {
  const cleanUrl = String(url || '').split('?')[0].toLowerCase();
  const m = /\.([a-z0-9]{2,5})$/.exec(cleanUrl);
  if (m) return m[1];
  if (/jpeg|jpg/.test(mime)) return 'jpg';
  if (/png/.test(mime)) return 'png';
  if (/webp/.test(mime)) return 'webp';
  if (/mp3|mpeg/.test(mime)) return 'mp3';
  if (/mp4|m4a/.test(mime)) return 'm4a';
  if (/webm/.test(mime)) return 'webm';
  return fallback;
}

async function fetchBytesSafe(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return { bytes: new Uint8Array(buf), mime: res.headers.get('content-type') || '' };
  } catch (_) {
    return null;
  }
}

export async function downloadKeepsakeBackup({ siteData, replies = [], guestbookEntries = [], onStatus = () => {} }) {
  const entries = [];
  const savedPhotos = [];
  const photos = Array.isArray(siteData.photos) ? siteData.photos : [];

  for (let i = 0; i < photos.length; i += 1) {
    onStatus(`Packing photo ${i + 1} / ${photos.length}…`);
    const p = photos[i];
    const got = await fetchBytesSafe(p.url);
    if (got) {
      const ext = guessExt(p.url, got.mime, 'jpg');
      const path = `photos/photo-${String(i + 1).padStart(2, '0')}.${ext}`;
      entries.push({ name: path, data: got.bytes });
      savedPhotos.push({ file: path, caption: p.caption || '', year: p.year || '' });
    }
  }

  const audioItems = [];
  const custom = siteData.custom || {};
  if (custom.voiceNoteUrl) {
    onStatus('Packing voice note…');
    const got = await fetchBytesSafe(custom.voiceNoteUrl);
    if (got) {
      const path = `audio/voice-note.${guessExt(custom.voiceNoteUrl, got.mime, 'webm')}`;
      entries.push({ name: path, data: got.bytes });
      audioItems.push({ label: 'Voice Note', file: path });
    }
  }
  if (custom.bgMusicUrl) {
    onStatus('Packing custom song…');
    const got = await fetchBytesSafe(custom.bgMusicUrl);
    if (got) {
      const path = `audio/custom-song.${guessExt(custom.bgMusicUrl, got.mime, 'mp3')}`;
      entries.push({ name: path, data: got.bytes });
      audioItems.push({ label: 'Background Song', file: path });
    }
  }

  const backupJson = {
    exportedAt: new Date().toISOString(),
    slug: siteData.slug,
    liveUrl: siteData.url,
    occasion: siteData.occasion,
    template: siteData.template,
    recipientName: siteData.recipientName,
    senderName: siteData.senderName,
    title: siteData.title,
    message: siteData.message,
    revealDate: siteData.revealDate,
    chapters: (custom && custom.storyChapters) || [siteData.template],
    photos: savedPhotos,
    audio: audioItems,
    replies,
    guestbookEntries,
  };
  entries.push({ name: 'data.json', data: JSON.stringify(backupJson, null, 2) });

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>WishSite Keepsake — ${esc(siteData.recipientName)}</title>
<style>
body{margin:0;padding:32px 16px;background:#12081f;color:#fff8ee;font-family:Georgia,serif;line-height:1.7}
.wrap{max-width:760px;margin:0 auto;background:rgba(255,255,255,0.06);border:1px solid rgba(242,193,102,0.35);border-radius:24px;padding:clamp(22px,5vw,42px)}
h1{color:#fde68a;margin:0 0 6px;font-size:2.2rem}
.meta{color:#e9d5ff;font-family:system-ui,sans-serif;font-size:0.86rem;margin:0 0 24px}
.msg{white-space:pre-line;font-size:1.1rem;padding:20px;background:rgba(0,0,0,0.22);border-radius:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;margin-top:24px}
figure{margin:0;background:#fff;color:#1b0e24;padding:8px 8px 12px;border-radius:10px}
figure img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:6px;display:block}
figcaption{font-family:system-ui,sans-serif;font-size:0.82rem;margin-top:6px;text-align:center}
.list{display:grid;gap:10px;margin-top:14px;font-family:system-ui,sans-serif}
.item{background:rgba(255,255,255,0.07);border-radius:12px;padding:12px 14px}
</style>
</head>
<body>
<div class="wrap">
  <h1>${esc(siteData.title || `For ${siteData.recipientName}`)}</h1>
  <p class="meta">From ${esc(siteData.senderName || 'Someone special')} · ${esc(siteData.occasion)} · Saved ${esc(new Date().toLocaleDateString('en-IN'))}</p>
  <div class="msg">${esc(siteData.message)}</div>
  ${audioItems.map((a) => `<p style="margin-top:18px;font-family:system-ui,sans-serif"><strong>${esc(a.label)}:</strong><br/><audio controls src="./${esc(a.file)}" style="width:100%;margin-top:6px"></audio></p>`).join('')}
  ${savedPhotos.length ? `<div class="grid">${savedPhotos.map((p) => `<figure><img src="./${esc(p.file)}" alt="${esc(p.caption)}"/><figcaption>${esc(p.caption)}${p.year ? ` (${esc(p.year)})` : ''}</figcaption></figure>`).join('')}</div>` : ''}
  ${replies.length ? `<h2 style="color:#fde68a;margin-top:28px">Replies</h2><div class="list">${replies.map((r) => `<div class="item"><strong>${esc(r.reaction || '❤️')} ${esc(r.name || 'Recipient')}</strong><p style="margin:4px 0 0">${esc(r.message)}</p></div>`).join('')}</div>` : ''}
  ${guestbookEntries.length ? `<h2 style="color:#fde68a;margin-top:28px">Guestbook Wishes</h2><div class="list">${guestbookEntries.map((g) => `<div class="item"><strong>${esc(g.emoji || '💝')} ${esc(g.name)}</strong><p style="margin:4px 0 0">${esc(g.message)}</p></div>`).join('')}</div>` : ''}
  <p class="meta" style="margin:28px 0 0;text-align:center">Offline Keepsake Backup · WishSite (wishsite.in)</p>
</div>
</body>
</html>`;
  entries.push({ name: 'keepsake.html', data: html });

  onStatus('Packaging ZIP…');
  const blob = buildZipBlob(entries);
  const dl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = dl;
  a.download = `wishsite-keepsake-${String(siteData.slug || 'backup').replace(/[^a-z0-9_-]+/gi, '')}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(dl), 4000);
  onStatus('');
  return { fileCount: entries.length, bytes: blob.size };
}
