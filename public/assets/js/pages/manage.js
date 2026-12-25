/**
 * Step 23 — public/assets/js/pages/manage.js
 * Bookmarkable owner dashboard logic (/manage/:token):
 * view stats, share/QR download, edit message/photos, moderate guestbook, or delete site.
 */

import I18n from '/assets/js/core/i18n.js?v=12.0';
import * as UI from '/assets/js/core/ui.js?v=12.0';
import { QR_THEMES, renderDesignerQRSvg, downloadStyledQRPng, downloadA5GiftCardPng } from '/assets/js/core/designer-qr.js?v=12.0';
import { downloadStoryReelVideo } from '/assets/js/core/story-video.js?v=12.0';
import { downloadKeepsakeBackup } from '/assets/js/core/keepsake-zip.js?v=12.0';
import { getTemplateById, PALETTES, MUSIC_MOODS } from '/assets/js/lib/registry.js?v=12.0';
import { resolveActiveStoryline } from '/assets/js/lib/storylines.js?v=12.0';

const COPY = {
  en: {
    heading: 'Manage your wish site',
    sub: 'Bookmark this private link — anyone with it can edit details or view stats.',
    views: 'Total views',
    photos: 'Photos',
    replies: 'Replies',
    dwellTitle: '⏱️ Chapter Dwell-Time Insights',
    shareTitle: 'Live link & share',
    copy: 'Copy',
    copied: 'Copied!',
    open: 'View live site →',
    qrDl: 'Download Styled QR',
    a5Dl: '🃏 A5 Gift Card PNG',
    reelDl: '🎬 Download 10s Share Video (9:16 Reel)',
    zipTitle: '📦 Offline Keepsake Backup (.zip)',
    zipDesc: 'Save a permanent offline copy with all photos, voice note, custom song, replies, guestbook notes & a standalone keepsake.html memory book.',
    zipBtn: '📦 Download Keepsake .zip',
    zipDone: 'Offline Keepsake .zip downloaded!',
    editTitle: 'Edit details',
    nameLabel: 'Recipient name',
    senderLabel: 'Your name (optional)',
    headlineLabel: 'Custom headline (optional)',
    msgLabel: 'Message',
    revealLabel: 'Reveal date (optional)',
    captionsLabel: 'Photo captions / remove photos',
    save: 'Save changes',
    saving: 'Saving…',
    saved: 'Changes saved live!',
    gbTitle: 'Guestbook wishes',
    gbEmpty: 'No wishes posted yet.',
    remove: 'Remove',
    dangerTitle: 'Delete wish site',
    dangerBody: 'Permanently removes this live link and all guestbook notes. This cannot be undone.',
    delBtn: 'Delete site',
    delTitle: 'Delete this wish site?',
    delMsg: 'This link will immediately stop working. Are you sure?',
    deleted: 'Wish site deleted.',
    errTitle: 'Manage link not found',
    errBody: 'Please check your saved bookmark link or contact ruprajtech@gmail.com.',
  },
  hi: {
    heading: 'अपनी विश-साइट प्रबंधित करें',
    sub: 'इस निजी लिंक को बुकमार्क करें — बाद में विवरण बदलने या व्यूज़ देखने का यही तरीका है।',
    views: 'कुल व्यूज़',
    photos: 'फ़ोटो',
    replies: 'जवाब',
    dwellTitle: '⏱️ किस अध्याय पर सबसे ज़्यादा समय बिताया',
    shareTitle: 'लाइव लिंक और शेयर',
    copy: 'कॉपी',
    copied: 'कॉपी हो गया!',
    open: 'लाइव साइट देखें →',
    qrDl: 'स्टाइल्ड QR डाउनलोड',
    a5Dl: '🃏 A5 गिफ़्ट कार्ड PNG',
    reelDl: '🎬 10s शेयर वीडियो (9:16 रील)',
    zipTitle: '📦 ऑफ़लाइन कीपसेक बैकअप (.zip)',
    zipDesc: 'सभी फ़ोटो, वॉइस नोट, गाना, जवाब, गेस्टबुक शुभकामनाएँ और ऑफ़लाइन keepsake.html एक .zip फ़ाइल में हमेशा के लिए सेव करें।',
    zipBtn: '📦 कीपसेक .zip डाउनलोड करें',
    zipDone: 'ऑफ़लाइन कीपसेक .zip डाउनलोड हो गया!',
    editTitle: 'विवरण बदलें',
    nameLabel: 'प्राप्तकर्ता का नाम',
    senderLabel: 'आपका नाम (वैकल्पिक)',
    headlineLabel: 'हेडलाइन (वैकल्पिक)',
    msgLabel: 'संदेश',
    revealLabel: 'रिवील तारीख (वैकल्पिक)',
    captionsLabel: 'फ़ोटो कैप्शन / फ़ोटो हटाएँ',
    save: 'बदलाव सहेजें',
    saving: 'सहेजा जा रहा है…',
    saved: 'बदलाव तुरंत लाइव हो गए!',
    gbTitle: 'गेस्टबुक शुभकामनाएँ',
    gbEmpty: 'अभी कोई शुभकामना नहीं आई है।',
    remove: 'हटाएँ',
    dangerTitle: 'विश-साइट हटाएँ',
    dangerBody: 'यह लाइव लिंक हमेशा के लिए हट जाएगा। इसे वापस नहीं लाया जा सकता।',
    delBtn: 'साइट हटाएँ',
    delTitle: 'क्या आप साइट हटाना चाहते हैं?',
    delMsg: 'यह लिंक तुरंत बंद हो जाएगा। क्या आप पक्का चाहते हैं?',
    deleted: 'साइट हटा दी गई।',
    errTitle: 'मैनेज लिंक नहीं मिला',
    errBody: 'कृपया अपना बुकमार्क किया लिंक जाँचें या ruprajtech@gmail.com पर संपर्क करें।',
  },
};

const copy = () => COPY[I18n.getLang()] || COPY.en;

let token = '';
let siteData = null;
let photos = [];
let guestbookEntries = [];
let repliesList = [];
let selectedQrTheme = 'gold-foil';
let clearPinNextSave = false;

function formatSecs(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}m ${r}s` : `${r}s`;
}

function getToken() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[0] === 'manage' && parts[1] ? decodeURIComponent(parts[1]) : '';
}

function applyCopy() {
  const c = copy();
  const map = {
    'mg-heading': c.heading,
    'mg-sub': c.sub,
    'mg-views-label': c.views,
    'mg-photos-label': c.photos,
    'mg-replies-label': c.replies,
    'mg-dwell-title': c.dwellTitle,
    'mg-share-title': c.shareTitle,
    'mg-copy': c.copy,
    'mg-open': c.open,
    'mg-qr-dl': c.qrDl,
    'mg-a5-dl': c.a5Dl,
    'mg-reel-dl': c.reelDl,
    'mg-zip-title': c.zipTitle,
    'mg-zip-desc': c.zipDesc,
    'mg-zip-btn': c.zipBtn,
    'mg-edit-title': c.editTitle,
    'mg-name-label': c.nameLabel,
    'mg-sender-label': c.senderLabel,
    'mg-headline-label': c.headlineLabel,
    'mg-msg-label': c.msgLabel,
    'mg-reveal-label': c.revealLabel,
    'mg-captions-label': c.captionsLabel,
    'mg-save-btn': c.save,
    'mg-gb-title': c.gbTitle,
    'mg-danger-title': c.dangerTitle,
    'mg-danger-body': c.dangerBody,
    'mg-delete-btn': c.delBtn,
    'mg-err-title': c.errTitle,
    'mg-err-body': c.errBody,
  };
  Object.entries(map).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });
  renderQrPills();
}

function renderQrPills() {
  const wrap = document.getElementById('mg-qr-pills');
  const box = document.getElementById('mg-qr-box');
  if (!wrap || !box || !siteData) return;
  const liveUrl = `${window.location.origin}/e/${encodeURIComponent(siteData.slug)}`;
  const hi = I18n.getLang() === 'hi';
  wrap.innerHTML = '';
  QR_THEMES.forEach((th) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `qr-pill${th.id === selectedQrTheme ? ' is-active' : ''}`;
    b.textContent = th.label[hi ? 'hi' : 'en'] || th.label.en;
    b.setAttribute('aria-pressed', th.id === selectedQrTheme ? 'true' : 'false');
    b.addEventListener('click', () => {
      selectedQrTheme = th.id;
      box.innerHTML = renderDesignerQRSvg(liveUrl, selectedQrTheme, 174);
      renderQrPills();
    });
    wrap.appendChild(b);
  });
  box.innerHTML = renderDesignerQRSvg(liveUrl, selectedQrTheme, 174);
}

function renderPhotos() {
  const wrap = document.getElementById('mg-photos-wrap');
  const list = document.getElementById('mg-photo-list');
  const countEl = document.getElementById('mg-photos-count');
  countEl.textContent = String(photos.length);
  list.innerHTML = '';

  if (photos.length === 0) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  photos.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = 'mg-photo-item';
    const img = document.createElement('img');
    img.src = p.url;
    img.alt = p.caption || `Photo ${idx + 1}`;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'form-input';
    inp.maxLength = 140;
    inp.value = p.caption || '';
    inp.placeholder = `Caption #${idx + 1}`;
    inp.addEventListener('input', () => {
      p.caption = inp.value.trim();
    });
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'btn btn-secondary btn-sm';
    rm.textContent = copy().remove;
    rm.addEventListener('click', () => {
      photos.splice(idx, 1);
      renderPhotos();
    });
    row.appendChild(img);
    row.appendChild(inp);
    row.appendChild(rm);
    list.appendChild(row);
  });
}

function renderGuestbook() {
  const card = document.getElementById('mg-gb-card');
  const box = document.getElementById('mg-gb-list');
  if (!siteData || siteData.template !== 'guestbook') {
    card.hidden = true;
    return;
  }
  card.hidden = false;
  box.innerHTML = '';
  if (guestbookEntries.length === 0) {
    const p = document.createElement('p');
    p.textContent = copy().gbEmpty;
    box.appendChild(p);
    return;
  }
  guestbookEntries.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'mg-gb-item';
    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${entry.emoji || '💝'} ${entry.name}`;
    const msg = document.createElement('p');
    msg.textContent = entry.message;
    info.appendChild(title);
    info.appendChild(msg);

    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'btn btn-secondary btn-sm';
    rm.textContent = copy().remove;
    rm.addEventListener('click', async () => {
      try {
        const res = await fetch(
          `/api/guestbook/${encodeURIComponent(siteData.slug)}?token=${encodeURIComponent(token)}&entryId=${encodeURIComponent(entry.id)}`,
          { method: 'DELETE' }
        );
        if (!res.ok) throw new Error('Could not remove wish');
        guestbookEntries = guestbookEntries.filter((x) => x.id !== entry.id);
        renderGuestbook();
        UI.toast('Wish removed', 'success');
      } catch (err) {
        UI.toast(err.message || 'Error', 'error');
      }
    });

    row.appendChild(info);
    row.appendChild(rm);
    box.appendChild(row);
  });
}

async function copyLink(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  return ok;
}

async function loadData() {
  token = getToken();
  if (!token) {
    document.getElementById('mg-loading').hidden = true;
    document.getElementById('mg-error').hidden = false;
    return;
  }

  try {
    const res = await fetch(`/api/manage/${encodeURIComponent(token)}`);
    if (!res.ok) throw new Error('Not found');
    const json = await res.json();
    siteData = json.site;
    photos = Array.isArray(siteData.photos) ? siteData.photos.map((p) => ({ ...p })) : [];
    guestbookEntries = Array.isArray(json.guestbookEntries) ? json.guestbookEntries : [];
    const replies = Array.isArray(json.replies) ? json.replies : [];
    repliesList = replies;

    const rCount = document.getElementById('mg-replies-count');
    if (rCount) rCount.textContent = String(replies.length);
    const openMeta = document.getElementById('mg-opened-meta');
    if (openMeta && siteData.firstOpenedAt) {
      const f = new Date(siteData.firstOpenedAt).toLocaleString('en-IN');
      const l = siteData.lastOpenedAt ? new Date(siteData.lastOpenedAt).toLocaleString('en-IN') : f;
      openMeta.textContent = I18n.getLang() === 'hi'
        ? `👀 पहली बार खुला: ${f} • आख़िरी बार: ${l}`
        : `👀 First opened: ${f} • Last opened: ${l}`;
    }

    // Per-chapter dwell-time analytics (AlwaysYou-inspired!)
    const dwellCard = document.getElementById('mg-dwell-card');
    const dwellTop = document.getElementById('mg-dwell-top');
    const dwellList = document.getElementById('mg-dwell-list');
    const dwellRows = Array.isArray(json.chapterDwell) ? json.chapterDwell : [];
    if (dwellCard && dwellList && dwellRows.length > 0) {
      const maxSec = Math.max(1, ...dwellRows.map((d) => Number(d.seconds) || 0));
      const topTpl = getTemplateById(dwellRows[0].chapter_id);
      const topName = topTpl ? (topTpl.name[I18n.getLang()] || topTpl.name.en) : dwellRows[0].chapter_id;
      dwellTop.textContent = I18n.getLang() === 'hi'
        ? `सबसे पसंदीदा अध्याय: ${topTpl ? topTpl.emoji + ' ' : ''}${topName} — ${formatSecs(dwellRows[0].seconds)}`
        : `Most loved chapter: ${topTpl ? topTpl.emoji + ' ' : ''}${topName} — ${formatSecs(dwellRows[0].seconds)}`;
      dwellList.innerHTML = '';
      dwellRows.forEach((d) => {
        const ch = getTemplateById(d.chapter_id);
        const pct = Math.max(6, Math.round(((Number(d.seconds) || 0) / maxSec) * 100));
        const row = document.createElement('div');
        row.style.cssText = 'display:grid;gap:4px';
        const lbl = document.createElement('div');
        lbl.style.cssText = 'display:flex;justify-content:space-between;font-size:0.84rem;font-weight:600';
        const left = document.createElement('span');
        left.textContent = ch ? `${ch.emoji} ${ch.name[I18n.getLang()] || ch.name.en}` : d.chapter_id;
        const right = document.createElement('span');
        right.textContent = `${formatSecs(d.seconds)} · ${Number(d.views) || 0}×`;
        lbl.appendChild(left); lbl.appendChild(right);
        const track = document.createElement('div');
        track.style.cssText = 'height:8px;border-radius:999px;background:rgba(27,14,36,0.08);overflow:hidden';
        const fill = document.createElement('div');
        fill.style.cssText = `height:100%;width:${pct}%;background:linear-gradient(90deg,#d61663,#f2c166);border-radius:999px`;
        track.appendChild(fill);
        row.appendChild(lbl); row.appendChild(track);
        dwellList.appendChild(row);
      });
      dwellCard.hidden = false;
    } else if (dwellCard) {
      dwellCard.hidden = true;
    }
    const rCard = document.getElementById('mg-replies-card');
    const rList = document.getElementById('mg-replies-list');
    if (rCard && rList) {
      rList.innerHTML = '';
      if (replies.length > 0) {
        rCard.hidden = false;
        replies.forEach((rep) => {
          const item = document.createElement('div');
          item.className = 'mg-gb-item';
          const info = document.createElement('div');
          const strong = document.createElement('strong');
          strong.textContent = `${rep.reaction || '❤️'} ${rep.name || 'Recipient'}`;
          const p = document.createElement('p');
          p.textContent = rep.message || 'Sent a heart reaction!';
          info.appendChild(strong);
          info.appendChild(p);
          item.appendChild(info);
          rList.appendChild(item);
        });
      } else {
        rCard.hidden = true;
      }
    }

    const tpl = getTemplateById(siteData.template);
    const liveUrl = `${window.location.origin}/e/${encodeURIComponent(siteData.slug)}`;

    document.getElementById('mg-tpl-badge').textContent = tpl
      ? `${tpl.emoji} ${tpl.name[I18n.getLang()] || tpl.name.en}`
      : siteData.template;
    document.getElementById('mg-views').textContent = String(siteData.views || 0);
    document.getElementById('mg-live-url').value = liveUrl;
    document.getElementById('mg-open').href = liveUrl;
    document.getElementById('mg-wa').href =
      'https://wa.me/?text=' + encodeURIComponent(`I made something special for you 💝 ${liveUrl}`);
    renderQrPills();

    document.getElementById('mg-name').value = siteData.recipientName || '';
    document.getElementById('mg-sender').value = siteData.senderName || '';
    document.getElementById('mg-title-inp').value = siteData.title || '';
    document.getElementById('mg-message').value = siteData.message || '';
    document.getElementById('mg-reveal').value = siteData.revealDate || '';
    const lang = I18n.getLang();
    const palSel = document.getElementById('mg-palette');
    if (palSel) {
      palSel.innerHTML = PALETTES.map((p) => `<option value="${p.id}">${p.label[lang] || p.label.en}</option>`).join('');
      palSel.value = siteData.palette || 'default';
    }
    const musSel = document.getElementById('mg-music');
    if (musSel) {
      musSel.innerHTML = MUSIC_MOODS.map((m) => `<option value="${m.id}">${m.label[lang] || m.label.en}</option>`).join('');
      musSel.value = MUSIC_MOODS.some((m) => m.id === siteData.musicMood) ? siteData.musicMood : 'romantic-piano';
    }
    const ritSel = document.getElementById('mg-ritual');
    if (ritSel) ritSel.value = (siteData.custom && siteData.custom.openingRitual) || 'wax-seal';
    const notifyInp = document.getElementById('mg-notify');
    if (notifyInp) notifyInp.value = (siteData.custom && siteData.custom.notifyEmail) || '';
    const pinHint = document.getElementById('mg-pin-hint');
    if (pinHint) pinHint.value = (siteData.custom && siteData.custom.passcodeHint) || '';
    const pinClear = document.getElementById('mg-pin-clear');
    if (pinClear) {
      pinClear.hidden = !siteData.hasPasscode;
      pinClear.onclick = () => {
        clearPinNextSave = true;
        document.getElementById('mg-pin').value = '';
        pinClear.hidden = true;
        UI.toast('Click Save changes to remove the passcode lock.', 'info');
      };
    }

    renderPhotos();
    renderGuestbook();

    document.getElementById('mg-loading').hidden = true;
    document.getElementById('mg-content').hidden = false;

    document.getElementById('mg-copy').onclick = async () => {
      const ok = await copyLink(liveUrl);
      UI.toast(ok ? copy().copied : 'Long-press URL to copy', ok ? 'success' : 'warning');
    };
    document.getElementById('mg-qr-dl').onclick = () => {
      downloadStyledQRPng(liveUrl, {
        themeId: selectedQrTheme,
        filename: `wishsite-${siteData.slug}-${selectedQrTheme}.png`,
        lang: I18n.getLang(),
      });
    };
    const a5Btn = document.getElementById('mg-a5-dl');
    if (a5Btn) {
      a5Btn.onclick = () => {
        downloadA5GiftCardPng(liveUrl, {
          themeId: selectedQrTheme,
          recipientName: siteData.recipientName || '',
          senderName: siteData.senderName || '',
          lang: I18n.getLang(),
          filename: `wishsite-${siteData.slug}-a5-card.png`,
        });
        UI.toast(I18n.getLang() === 'hi' ? 'A5 प्रिंटेबल गिफ़्ट कार्ड सेव हो गया!' : 'High-res A5 printable gift card saved!', 'success');
      };
    }
    const reelBtn = document.getElementById('mg-reel-dl');
    if (reelBtn) {
      reelBtn.onclick = async () => {
        const prog = document.getElementById('mg-reel-prog');
        const bar = document.getElementById('mg-reel-bar');
        const hi = I18n.getLang() === 'hi';
        reelBtn.disabled = true;
        prog.hidden = false;
        bar.style.width = '4%';
        try {
          const tplObj = getTemplateById(siteData.template);
          const chs = resolveActiveStoryline(siteData);
          const res = await downloadStoryReelVideo({
            url: liveUrl,
            recipientName: siteData.recipientName || '',
            senderName: siteData.senderName || '',
            message: siteData.message || '',
            photoUrl: (photos[0] && photos[0].url) || '',
            emoji: (tplObj && tplObj.emoji) || '✨',
            chapterCount: chs.length || 4,
            lang: I18n.getLang(),
            onProgress: (p) => {
              bar.style.width = `${Math.max(4, p)}%`;
              reelBtn.textContent = hi ? `वीडियो बन रहा है… ${p}%` : `Generating 10s Reel… ${p}%`;
            },
          });
          if (res && res.ok) {
            UI.toast(res.fallback ? '9:16 Story Card PNG saved!' : `10s Share Reel (.${res.format}) saved! ✨`, 'success');
          }
        } catch (err) {
          UI.toast(err.message || 'Video generation failed', 'error');
        } finally {
          reelBtn.disabled = false;
          prog.hidden = true;
          reelBtn.textContent = copy().reelDl;
        }
      };
    }
    const zipBtn = document.getElementById('mg-zip-btn');
    const zipStatus = document.getElementById('mg-zip-status');
    if (zipBtn) {
      zipBtn.onclick = async () => {
        zipBtn.disabled = true;
        try {
          const res = await downloadKeepsakeBackup({
            siteData: { ...siteData, photos, url: liveUrl },
            replies: repliesList,
            guestbookEntries,
            onStatus: (s) => { if (zipStatus) zipStatus.textContent = s; },
          });
          UI.toast(`${copy().zipDone} (${res.fileCount} files)`, 'success');
        } catch (err) {
          UI.toast(err.message || 'Could not create backup ZIP', 'error');
        } finally {
          zipBtn.disabled = false;
          if (zipStatus) zipStatus.textContent = '';
        }
      };
    }
  } catch (_) {
    document.getElementById('mg-loading').hidden = true;
    document.getElementById('mg-error').hidden = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await I18n.init();
  const yr = document.getElementById('footer-year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  const buttons = document.querySelectorAll('.lang-btn');
  const syncBtns = () => buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === I18n.getLang() ? 'true' : 'false'));
  syncBtns();
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => I18n.setLang(btn.dataset.lang));
  });
  I18n.onChange(() => {
    syncBtns();
    applyCopy();
    renderPhotos();
    renderGuestbook();
  });
  applyCopy();

  document.getElementById('mg-edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('mg-save-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = copy().saving;

    try {
      const patchBody = {
        recipientName: document.getElementById('mg-name').value.trim(),
        senderName: document.getElementById('mg-sender').value.trim(),
        title: document.getElementById('mg-title-inp').value.trim(),
        message: document.getElementById('mg-message').value.trim(),
        revealDate: document.getElementById('mg-reveal').value,
        palette: (document.getElementById('mg-palette') || {}).value || siteData.palette || 'default',
        musicMood: (document.getElementById('mg-music') || {}).value || siteData.musicMood || 'romantic-piano',
        photos,
        custom: {
          openingRitual: (document.getElementById('mg-ritual') || {}).value || 'wax-seal',
          notifyEmail: ((document.getElementById('mg-notify') || {}).value || '').trim(),
          passcodeHint: ((document.getElementById('mg-pin-hint') || {}).value || '').trim(),
        },
      };
      const newPin = ((document.getElementById('mg-pin') || {}).value || '').trim();
      if (clearPinNextSave) patchBody.passcode = '__clear__';
      else if (newPin) patchBody.passcode = newPin;

      const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patchBody),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not save changes');
      if (clearPinNextSave) clearPinNextSave = false;
      if (json.site) siteData = { ...siteData, ...json.site };
      UI.toast(copy().saved, 'success');
    } catch (err) {
      UI.toast(err.message || 'Could not save changes', 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = copy().save;
    }
  });

  document.getElementById('mg-delete-btn').addEventListener('click', async () => {
    const ok = await UI.confirm({
      title: copy().delTitle,
      message: copy().delMsg,
      confirmText: copy().delBtn,
      danger: true,
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete site');
      UI.toast(copy().deleted, 'success');
      setTimeout(() => { window.location.href = '/'; }, 700);
    } catch (err) {
      UI.toast(err.message || 'Could not delete site', 'error');
    }
  });

  await loadData();
});
