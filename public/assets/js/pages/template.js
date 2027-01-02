/**
 * WishSite v8 — public/assets/js/pages/template.js
 * Renders occasion-wise curated Story Experiences (4–10 chapters, ₹49–₹199) at the top
 * of /create/:occasion, with an expandable 37-scene custom-build section below.
 */

import I18n from '/assets/js/core/i18n.js?v=18.0';
import * as UI from '/assets/js/core/ui.js?v=18.0';
import { initCardTilt } from '/assets/js/core/motion.js?v=18.0';
import {
  TEMPLATES,
  MUSIC_MOODS,
  getOccasionById,
  getTemplateById,
  getRecommendedMusicForOccasion,
  formatPrice,
} from '/assets/js/lib/registry.js?v=20.0';
import { getExperiencesForOccasion } from '/assets/js/lib/experiences.js?v=18.0';
import { renderCardMedia } from '/assets/js/lib/card-previews.js?v=20.2';
import { getThumbUrl, getCoverSrcSet } from '/assets/js/lib/art-thumb.js?v=20.2';

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await I18n.init();
    const yr = document.getElementById('footer-year');
    if (yr) yr.textContent = String(new Date().getFullYear());
    I18n.onChange(() => loadAndRender());
    loadAndRender();
  } catch (err) {
    console.error('[template] init failed', err);
    UI.toast(I18n.t('errors.generic'), 'error');
  }
});

let selectedRel = '';

const REL_PRESETS = [
  { id: 'girlfriend', label: { en: '💕 Girlfriend', hi: '💕 गर्लफ्रेंड' } },
  { id: 'boyfriend',  label: { en: '💙 Boyfriend',  hi: '💙 बॉयफ्रेंड' } },
  { id: 'wife',       label: { en: '💐 Wife',       hi: '💐 पत्नी' } },
  { id: 'husband',    label: { en: '💍 Husband',    hi: '💍 पति' } },
  { id: 'best-friend',label: { en: '🤝 Best Friend',hi: '🤝 बेस्ट फ्रेंड' } },
  { id: 'mum',        label: { en: '🌷 Maa',        hi: '🌷 माँ' } },
  { id: 'dad',        label: { en: '👔 Papa',       hi: '👔 पापा' } },
  { id: 'sister',     label: { en: '🎀 Sister',     hi: '🎀 बहन' } },
  { id: 'brother',    label: { en: '👬 Brother',    hi: '👬 भाई' } },
];

function getOccasionId() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts[0] === 'create' && parts[1] ? decodeURIComponent(parts[1]) : '';
}

function experienceCardHtml(exp, occasionId, lang) {
  const title = esc(exp.title[lang] || exp.title.en);
  const tagline = esc(exp.tagline[lang] || exp.tagline.en);
  const bestFor = esc(exp.bestFor[lang] || exp.bestFor.en);
  const price = esc(formatPrice(exp.price, lang));
  const preName = new URLSearchParams(window.location.search).get('name');
  const qParams = new URLSearchParams();
  qParams.set('exp', exp.id);
  if (preName) qParams.set('name', preName);
  if (selectedRel) qParams.set('rel', selectedRel);
  const buildHref = `/create/${encodeURIComponent(occasionId)}/${encodeURIComponent(exp.primaryTemplate)}?${qParams.toString()}`;
  const emojis = exp.chapters.slice(0, 6).map((id) => (getTemplateById(id) || {}).emoji || '✨').join(' → ');
  const more = exp.chapters.length > 6 ? ` +${exp.chapters.length - 6}` : '';

  const thumb = getThumbUrl(exp.cover);
  const srcset = getCoverSrcSet(exp.cover);
  return `
    <article class="hv-card ws-tilt">
      <div class="hv-card__media">
        <img src="${esc(thumb)}"${srcset ? ` srcset="${esc(srcset)}" sizes="(max-width: 639px) 50vw, 400px"` : ''} alt="${title}" width="480" height="360" loading="lazy" decoding="async" />
        <div class="hv-card__badges">
          <span class="hv-badge-hot">${esc(exp.badge || 'CURATED')}</span>
          <span class="hv-badge-tier">${exp.chapterCount} ${lang === 'hi' ? 'अध्याय' : 'Chapters'}</span>
        </div>
      </div>
      <div class="hv-card__body">
        <div class="hv-card__head">
          <h3 class="hv-card__title">${title}</h3>
          <span class="hv-card__price">${price}</span>
        </div>
        <p class="hv-exp-best">${bestFor}</p>
        <p class="hv-card__desc">${tagline}</p>
        <div class="hv-story-trail">📖 ${emojis}${more}</div>
        <div class="hv-card__btns">
          <a href="${buildHref}" class="ws-btn ws-btn--gold">${lang === 'hi' ? 'कहानी बनाएँ →' : 'Build Story →'}</a>
          <a href="/e/demo-${encodeURIComponent(exp.primaryTemplate)}?exp=${encodeURIComponent(exp.id)}" target="_blank" rel="noopener" class="ws-btn ws-btn--glass">${lang === 'hi' ? 'डेमो' : 'Demo'}</a>
        </div>
      </div>
    </article>
  `;
}

function sceneCardHtml(tpl, occasionId, lang) {
  const name = esc(tpl.name[lang] || tpl.name.en);
  const desc = esc(tpl.description[lang] || tpl.description.en);
  const preName = new URLSearchParams(window.location.search).get('name');
  const buildHref = `/create/${encodeURIComponent(occasionId)}/${encodeURIComponent(tpl.id)}${preName ? `?name=${encodeURIComponent(preName)}` : ''}`;
  return `
    <article class="hv-card ws-tilt">
      <div class="hv-card__media" style="background:${tpl.gradient}">
        ${renderCardMedia(tpl, name)}
        <div class="hv-card__badges">
          <span class="hv-badge-hot">${esc(tpl.badge || 'SCENE')}</span>
          <span class="hv-badge-tier">${lang === 'hi' ? 'कस्टम' : 'Custom'}</span>
        </div>
      </div>
      <div class="hv-card__body">
        <div class="hv-card__head">
          <h3 class="hv-card__title">${name}</h3>
          <span class="hv-card__price">${lang === 'hi' ? '₹49 से' : 'from ₹49'}</span>
        </div>
        <p class="hv-card__desc">${desc}</p>
        <div class="hv-card__btns">
          <a href="${buildHref}" class="ws-btn ws-btn--gold">${lang === 'hi' ? 'यहाँ से शुरू करें →' : 'Start here →'}</a>
          <a href="/e/demo-${encodeURIComponent(tpl.id)}" target="_blank" rel="noopener" class="ws-btn ws-btn--glass">${lang === 'hi' ? 'डेमो' : 'Demo'}</a>
        </div>
      </div>
    </article>
  `;
}

function applyChooserLang(lang) {
  const isHi = lang === 'hi';
  const back = document.querySelector('.ch-back');
  if (back) back.textContent = isHi ? '← सभी 20 अवसर' : '← All 20 occasions';
  const step = document.getElementById('step-label');
  if (step) step.textContent = isHi ? 'चरण 2 / 3 · चुनी हुई स्टोरी कहानियाँ' : 'Step 2 of 3 · Curated Story Experiences';
  const sub = document.getElementById('page-sub');
  if (sub) {
    sub.textContent = isHi
      ? 'अपनी कहानी की लंबाई चुनें (4 से 10 अध्याय · ₹49 से ₹199)। अगले चरण में आप हर अध्याय बदल सकते हैं!'
      : 'Choose your story length (4 to 10 chapters · ₹49 to ₹199). You can customize every chapter in the next step!';
  }
  const other = document.getElementById('other-heading');
  if (other) {
    other.textContent = isHi
      ? `या किसी एक दृश्य से शुरू कर अपनी कहानी बनाएँ (${TEMPLATES.length} दृश्य) ▾`
      : `Or start from a single scene & build your own sequence (${TEMPLATES.length} scenes) ▾`;
  }
}

function loadAndRender() {
  const occasionId = getOccasionId();
  const occasion = getOccasionById(occasionId);
  const liveGrid = document.getElementById('live-templates');
  const otherSection = document.getElementById('other-templates-section');
  const otherGrid = document.getElementById('other-templates');
  const invalidState = document.getElementById('invalid-state');
  const titleEl = document.getElementById('page-title');
  const musicBadge = document.getElementById('music-badge');
  const lang = I18n.getLang();

  applyChooserLang(lang);

  if (!occasion) {
    titleEl.textContent = I18n.t('errors.notFound');
    invalidState.hidden = false;
    liveGrid.innerHTML = '';
    otherSection.hidden = true;
    return;
  }

  const occLabel = occasion.label[lang] || occasion.label.en;
  titleEl.textContent = `${occasion.emoji} ${occLabel}`;
  document.title = `${occLabel} Story Experiences — WishSite`;

  const recMusicId = getRecommendedMusicForOccasion(occasionId);
  const recMusic = MUSIC_MOODS.find((m) => m.id === recMusicId);
  if (musicBadge && recMusic) {
    musicBadge.textContent = `${lang === 'hi' ? 'अवसर के अनुसार संगीत' : 'Auto-matched soundtrack'}: ${recMusic.label[lang] || recMusic.label.en}`;
    musicBadge.hidden = false;
  }

  const relBar = document.getElementById('rel-presets');
  if (relBar) {
    relBar.innerHTML = '';
    REL_PRESETS.forEach((rp) => {
      const b = document.createElement('button');
      b.type = 'button';
      const active = selectedRel === rp.id;
      b.className = `ws-btn ws-btn--sm ${active ? 'ws-btn--gold' : 'ws-btn--glass'}`;
      b.style.minHeight = '36px';
      b.style.padding = '0 13px';
      b.style.fontSize = '0.78rem';
      b.textContent = rp.label[lang] || rp.label.en;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.addEventListener('click', () => {
        selectedRel = active ? '' : rp.id;
        loadAndRender();
      });
      relBar.appendChild(b);
    });
  }

  const exps = getExperiencesForOccasion(occasionId);
  liveGrid.innerHTML = exps.map((exp) => experienceCardHtml(exp, occasionId, lang)).join('');
  // Subtle WishSite <-> RoyalInvite cross-promo on Wedding occasion (#30)
  document.getElementById('ws-royalinvite-promo')?.remove();
  if (occasionId === 'wedding') {
    const banner = document.createElement('div');
    banner.id = 'ws-royalinvite-promo';
    banner.style.cssText = 'margin:24px auto 8px;padding:18px 22px;border-radius:20px;background:linear-gradient(135deg,#2a0b1d,#5f1526);border:1px solid rgba(242,193,102,0.45);color:#fff8ee;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px';
    banner.innerHTML = `
      <div>
        <strong style="display:block;font-family:var(--font-serif);font-size:1.15rem;color:#ffe39f">${lang === 'hi' ? '💍 पूरी शादी की वेबसाइट (22 भाषाएँ + Guest RSVP) चाहिए?' : '💍 Planning a full wedding with Guest RSVP & 22 Indian languages?'}</strong>
        <span style="font-size:0.86rem;color:rgba(255,244,224,0.8)">${lang === 'hi' ? 'हमारे दूसरे प्लेटफ़ॉर्म RoyalInvite पर शाही वेडिंग वेबसाइट बनाएँ — फ़्री प्रीव्यू!' : 'Try our sister platform RoyalInvite (by Rupraj) for full wedding websites, RSVP tracking & printable cards.'}</span>
      </div>
      <a href="https://royalinvite.in/?utm_source=wishsite&utm_medium=wedding_chooser" target="_blank" rel="noopener" class="ws-btn ws-btn--gold ws-btn--sm">${lang === 'hi' ? 'RoyalInvite देखें →' : 'Explore RoyalInvite →'}</a>
    `;
    liveGrid.after(banner);
  }
  otherGrid.innerHTML = TEMPLATES.map((tpl) => sceneCardHtml(tpl, occasionId, lang)).join('');
  otherSection.hidden = false;

  initCardTilt('.hv-card.ws-tilt');
}
