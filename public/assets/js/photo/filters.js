/**
 * WishSite v20 — public/assets/js/photo/filters.js
 * Client-side 1-tap photo film filters using Canvas 2D (zero uploads, zero deps).
 */

export const PHOTO_FILTERS = [
  { id: 'original', label: { en: 'Original', hi: 'ओरिजिनल' }, css: 'none' },
  { id: 'warm-gold', label: { en: '✨ Warm Gold', hi: '✨ वॉर्म गोल्ड' }, css: 'brightness(1.06) contrast(1.05) saturate(1.18) sepia(0.16)' },
  { id: 'vintage', label: { en: '🎞️ Vintage Film', hi: '🎞️ विंटेज फ़िल्म' }, css: 'contrast(1.08) saturate(0.84) sepia(0.28) brightness(1.02)' },
  { id: 'bw', label: { en: '🖤 Classic B&W', hi: '🖤 क्लासिक B&W' }, css: 'grayscale(1) contrast(1.14) brightness(1.03)' },
  { id: 'soft-rose', label: { en: '🌸 Soft Rose', hi: '🌸 सॉफ्ट रोज़' }, css: 'brightness(1.08) saturate(1.08) contrast(0.96) hue-rotate(-8deg)' },
];

export async function applyPhotoFilterToBlob(blob, filterId = 'original') {
  const f = PHOTO_FILTERS.find((x) => x.id === filterId);
  if (!f || f.id === 'original' || !blob) return blob;
  try {
    const bmp = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    const ctx = canvas.getContext('2d');
    if (typeof ctx.filter === 'string') {
      ctx.filter = f.css;
      ctx.drawImage(bmp, 0, 0);
      ctx.filter = 'none';
    } else {
      ctx.drawImage(bmp, 0, 0);
    }
    if (f.id === 'soft-rose') {
      ctx.fillStyle = 'rgba(255, 192, 203, 0.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (f.id === 'warm-gold') {
      ctx.fillStyle = 'rgba(242, 193, 102, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    bmp.close?.();
    const out = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    return out || blob;
  } catch (_) {
    return blob;
  }
}
