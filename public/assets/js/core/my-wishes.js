/**
 * WishSite v14 — public/assets/js/core/my-wishes.js
 * Zero-login browser vault ("My Published Wishes") stored in localStorage so returning buyers
 * can re-open their Live Link, /thanks receipt & QR, and /manage/:token dashboard in one tap.
 */
const STORAGE_KEY = 'wishsite:my-wishes:v1';
const MAX_ITEMS = 40;

export function getMyWishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((w) => w && typeof w.slug === 'string' && w.slug) : [];
  } catch (_) {
    return [];
  }
}

export function savePublishedWish(entry) {
  if (!entry || !entry.slug) return [];
  const cleanSlug = String(entry.slug).trim();
  const list = getMyWishes();
  const existingIdx = list.findIndex((w) => w.slug === cleanSlug);
  const existing = existingIdx >= 0 ? list[existingIdx] : {};
  const merged = {
    slug: cleanSlug,
    manageToken: String(entry.manageToken || existing.manageToken || '').trim(),
    recipientName: String(entry.recipientName || existing.recipientName || '').slice(0, 80),
    title: String(entry.title || existing.title || '').slice(0, 120),
    occasion: String(entry.occasion || existing.occasion || '').slice(0, 40),
    template: String(entry.template || existing.template || '').slice(0, 40),
    isForever: entry.isForever !== undefined ? Boolean(entry.isForever) : Boolean(existing.isForever),
    expiresAt: entry.expiresAt || existing.expiresAt || '',
    hostingLabel: entry.hostingLabel || existing.hostingLabel || '',
    createdAt: existing.createdAt || new Date().toISOString(),
  };
  if (existingIdx >= 0) list.splice(existingIdx, 1);
  list.unshift(merged);
  const capped = list.slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
  } catch (_) {}
  return capped;
}

export function removeMyWishLocal(slug) {
  const next = getMyWishes().filter((w) => w.slug !== slug);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}
