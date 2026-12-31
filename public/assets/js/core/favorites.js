/**
 * WishSite v13 — public/assets/js/core/favorites.js
 * Client-side Favorites shortlist (localStorage) + shareable shortlist URL (?favs=a,b,c).
 */
const KEY = 'wishsite-favorites-v1';

export function getFavorites() {
  try {
    const qsFavs = new URLSearchParams(window.location.search).get('favs');
    if (qsFavs) {
      const parsed = qsFavs.split(',').map((s) => s.trim()).filter((s) => /^[a-z0-9-]+$/i.test(s)).slice(0, 20);
      if (parsed.length) return parsed;
    }
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch (_) {
    return [];
  }
}

export function isFavorite(expId) {
  return getFavorites().includes(expId);
}

export function toggleFavorite(expId) {
  const list = getFavorites();
  const idx = list.indexOf(expId);
  if (idx >= 0) list.splice(idx, 1);
  else list.unshift(expId);
  const capped = list.slice(0, 20);
  try { localStorage.setItem(KEY, JSON.stringify(capped)); } catch (_) {}
  return { added: idx < 0, list: capped };
}

export function buildShortlistUrl() {
  const list = getFavorites();
  if (!list.length) return window.location.origin + '/#experiences';
  return `${window.location.origin}/?favs=${encodeURIComponent(list.join(','))}#experiences`;
}
