/**
 * WishSite v4 — public/assets/js/lib/storylines.js
 * Curated multi-chapter interactive Storylines so every WishSite link unfolds like
 * a 4-to-10 chapter experience ("Next →") instead of a single one-off page.
 */

import { TEMPLATES, getTemplateById } from '/assets/js/lib/registry.js?v=20.0';

// Best-paced default arcs: Opening Hook → Interactive Moment → Memory/Reveal → Keepsake Finale
export const OCCASION_ARCS = {
  birthday:     ['blow-candle', 'pop-balloons', 'memory-lane', 'letter'],
  anniversary:  ['celestial-moon', 'loveflix', 'our-wrapped', 'letter'],
  proposal:     ['reasons-why', 'runaway-proposal', 'digital-bouquet', 'letter'],
  valentines:   ['digital-bouquet', 'loveflix', 'reasons-why', 'letter'],
  sorry:        ['rain-apology', 'digital-bouquet', 'reasons-why', 'letter'],
  friendship:   ['roast', 'friendship-contract', 'our-wrapped', 'guestbook'],
  'new-year':   ['countdown-reveal', 'fortune-card', 'balloon-release', 'our-wrapped'],
  'mothers-day':['digital-bouquet', 'memory-lane', 'reasons-why', 'letter'],
  'fathers-day':['our-wrapped', 'memory-lane', 'reasons-why', 'letter'],
  festivals:    ['balloon-release', 'fortune-card', 'mystery-box', 'guestbook'],
  'miss-you':   ['celestial-moon', 'jar-of-firsts', 'balloon-release', 'letter'],
  milestones:   ['jar-of-firsts', 'memory-lane', 'pop-balloons', 'guestbook'],
};

// Specific curated 4-chapter arcs keyed by flagship template so each story flows naturally
export const TEMPLATE_ARCS = {
  'blow-candle':         ['blow-candle', 'pop-balloons', 'memory-lane', 'letter'],
  'runaway-proposal':    ['runaway-proposal', 'reasons-why', 'digital-bouquet', 'letter'],
  'digital-bouquet':     ['digital-bouquet', 'reasons-why', 'memory-lane', 'letter'],
  'reasons-why':         ['reasons-why', 'digital-bouquet', 'memory-lane', 'letter'],
  'pop-balloons':        ['pop-balloons', 'blow-candle', 'memory-lane', 'letter'],
  'fortune-card':        ['fortune-card', 'balloon-release', 'our-wrapped', 'letter'],
  'letter':              ['digital-bouquet', 'memory-lane', 'reasons-why', 'letter'],
  'rain-apology':        ['rain-apology', 'reasons-why', 'digital-bouquet', 'letter'],
  'photo-jigsaw':        ['photo-jigsaw', 'memory-lane', 'mystery-box', 'letter'],
  'friendship-contract': ['friendship-contract', 'roast', 'our-wrapped', 'guestbook'],
  'roast':               ['roast', 'friendship-contract', 'our-wrapped', 'memory-lane'],
  'memory-lane':         ['memory-lane', 'jar-of-firsts', 'our-wrapped', 'letter'],
  'jar-of-firsts':       ['jar-of-firsts', 'memory-lane', 'reasons-why', 'letter'],
  'balloon-release':     ['balloon-release', 'fortune-card', 'memory-lane', 'letter'],
  'loveflix':            ['loveflix', 'celestial-moon', 'our-wrapped', 'letter'],
  'celestial-moon':      ['celestial-moon', 'loveflix', 'memory-lane', 'letter'],
  'our-wrapped':         ['our-wrapped', 'memory-lane', 'reasons-why', 'letter'],
  'neon-arcade':         ['neon-arcade', 'photo-jigsaw', 'our-wrapped', 'letter'],
  'museum-of-us':        ['museum-of-us', 'celestial-moon', 'reasons-why', 'letter'],
  'mystery-box':         ['mystery-box', 'photo-jigsaw', 'blow-candle', 'letter'],
  'cinematic-trailer':   ['cinematic-trailer', 'museum-of-us', 'loveflix', 'letter'],
  'countdown-reveal':    ['countdown-reveal', 'balloon-release', 'fortune-card', 'letter'],
  'guestbook':           ['guestbook', 'memory-lane', 'blow-candle', 'letter'],
  'puzzle-path':         ['puzzle-path', 'photo-jigsaw', 'mystery-box', 'letter'],
  'diwali-diyas':        ['diwali-diyas', 'balloon-release', 'fortune-card', 'mystery-box', 'guestbook', 'letter'],
  'karwa-chauth-moon':   ['karwa-chauth-moon', 'open-when', 'digital-bouquet', 'museum-of-us', 'loveflix', 'letter'],
  'rakhi-bond':          ['rakhi-bond', 'roast', 'friendship-contract', 'memory-lane', 'letter'],
  'shaadi-invite':       ['shaadi-invite', 'our-edition', 'celestial-moon', 'museum-of-us', 'diwali-diyas', 'guestbook', 'letter'],
  'holi-splash':         ['holi-splash', 'pop-balloons', 'memory-lane', 'letter'],
  'our-edition':         ['our-edition', 'museum-of-us', 'open-when', 'loveflix', 'digital-bouquet', 'celestial-moon', 'letter'],
  'open-when':           ['open-when', 'digital-bouquet', 'reasons-why', 'jar-of-firsts', 'letter'],
  'darkroom-pact':       ['darkroom-pact', 'museum-of-us', 'open-when', 'coupon-deck', 'letter'],
  'coupon-deck':         ['coupon-deck', 'roast', 'memory-lane', 'letter'],
  'dussehra-victory':    ['dussehra-victory', 'diwali-diyas', 'fortune-card', 'balloon-release', 'letter'],
  'makar-sankranti':     ['makar-sankranti', 'balloon-release', 'fortune-card', 'letter'],
  'valentines-week':     ['valentines-week', 'digital-bouquet', 'reasons-why', 'celestial-moon', 'letter'],
  'parents-tribune':     ['parents-tribune', 'memory-lane', 'jar-of-firsts', 'letter'],
  'shagun-lifafa':       ['shagun-lifafa', 'diwali-diyas', 'memory-lane', 'letter'],
  'cake-slice':          ['cake-slice', 'blow-candle', 'pop-balloons', 'letter'],
  'heart-catch':         ['heart-catch', 'reasons-why', 'digital-bouquet', 'letter'],
};

const VALID_IDS = new Set(TEMPLATES.map((t) => t.id));
export const MAX_STORY_CHAPTERS = 10;

export function sanitizeStoryChapters(rawList, primaryTemplateId) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  for (const id of rawList) {
    const clean = String(id || '').trim();
    if (!VALID_IDS.has(clean) || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= MAX_STORY_CHAPTERS) break;
  }
  if (out.length === 0 && VALID_IDS.has(primaryTemplateId)) {
    return [primaryTemplateId];
  }
  return out;
}

export function getDefaultStoryline(templateId, occasionId = 'birthday') {
  const fromTpl = TEMPLATE_ARCS[templateId];
  if (Array.isArray(fromTpl) && fromTpl.length) {
    return fromTpl.slice(0, 4);
  }
  const fromOcc = OCCASION_ARCS[occasionId] || OCCASION_ARCS.birthday;
  const list = [templateId, ...fromOcc.filter((id) => id !== templateId)];
  return sanitizeStoryChapters(list, templateId).slice(0, 4);
}

export function resolveActiveStoryline(site) {
  const primary = (site && site.template) || 'blow-candle';
  const occ = (site && site.occasion) || 'birthday';
  const custom = site && site.custom && site.custom.storyChapters;
  if (Array.isArray(custom) && custom.length >= 1) {
    return sanitizeStoryChapters(custom, primary);
  }
  // If user explicitly turned off multi-chapter mode
  if (site && site.custom && site.custom.singleMode === true) {
    return [primary];
  }
  return getDefaultStoryline(primary, occ);
}

export function getStorylinePreviewChips(templateId, occasionId = 'birthday', lang = 'en') {
  const ids = getDefaultStoryline(templateId, occasionId);
  return ids.map((id) => {
    const t = getTemplateById(id);
    if (!t) return null;
    const shortName = (t.name[lang] || t.name.en).split(' ')[0];
    return { id: t.id, emoji: t.emoji, shortName, fullName: t.name[lang] || t.name.en };
  }).filter(Boolean);
}

export function getRandomCuratedStory(primaryTemplateId, occasionId = 'birthday', targetLen = 6) {
  const desired = Math.max(4, Math.min(MAX_STORY_CHAPTERS, Number(targetLen) || 6));
  const pool = TEMPLATES
    .filter((t) => t.id !== primaryTemplateId && t.id !== 'letter')
    .sort((a, b) => {
      const am = (a.occasion || []).includes(occasionId) ? 0 : 1;
      const bm = (b.occasion || []).includes(occasionId) ? 0 : 1;
      return am - bm || Math.random() - 0.5;
    });
  const picks = pool.slice(0, Math.max(2, desired - 2)).map((t) => t.id);
  const finale = primaryTemplateId === 'letter' ? 'digital-bouquet' : 'letter';
  return sanitizeStoryChapters([primaryTemplateId, ...picks, finale], primaryTemplateId).slice(0, desired);
}
