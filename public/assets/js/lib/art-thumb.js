/**
 * WishSite v13 — public/assets/js/lib/art-thumb.js
 * Maps full-size template cover WebPs (/assets/images/templates/*.webp) to responsive
 * 480w thumbnails (/assets/images/templates/thumbs/*.webp) for fast listing grids.
 */
const PREFIX = '/assets/images/templates/';

export function getThumbUrl(fullUrl) {
  if (typeof fullUrl !== 'string' || !fullUrl.startsWith(PREFIX)) {
    return fullUrl;
  }
  const qIdx = fullUrl.indexOf('?');
  const base = qIdx >= 0 ? fullUrl.slice(0, qIdx) : fullUrl;
  const qs = qIdx >= 0 ? fullUrl.slice(qIdx) : '';
  if (!base.endsWith('.webp')) return fullUrl;
  const file = base.slice(PREFIX.length);
  if (file.includes('/')) return fullUrl;
  return `${PREFIX}thumbs/${file}${qs}`;
}

export function getCoverSrcSet(fullUrl) {
  const thumb = getThumbUrl(fullUrl);
  if (thumb === fullUrl) return '';
  return `${thumb} 480w, ${fullUrl} 800w`;
}
