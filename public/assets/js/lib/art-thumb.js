/**
 * WishSite v13 — public/assets/js/lib/art-thumb.js
 * Maps full-size template cover WebPs (/assets/images/templates/*.webp) to responsive
 * 480w thumbnails (/assets/images/templates/thumbs/*.webp) for fast listing grids.
 */
const PREFIX = '/assets/images/templates/';

export function getThumbUrl(fullUrl) {
  if (typeof fullUrl !== 'string' || !fullUrl.startsWith(PREFIX) || !fullUrl.endsWith('.webp')) {
    return fullUrl;
  }
  const file = fullUrl.slice(PREFIX.length);
  if (file.includes('/')) return fullUrl;
  return `${PREFIX}thumbs/${file}`;
}

export function getCoverSrcSet(fullUrl) {
  const thumb = getThumbUrl(fullUrl);
  if (thumb === fullUrl) return '';
  return `${thumb} 480w, ${fullUrl} 800w`;
}
