/**
 * ✅ STEP 11a — public/assets/js/photo/compress.js
 * ---------------------------------------------------------------
 * Client-side photo compression before upload.
 * ---------------------------------------------------------------
 */

const MAX_INPUT_BYTES = 10 * 1024 * 1024;   // 10 MB hard cap on the source
const MAX_DIMENSION = 1200;                 // px, long edge after resize
const TARGET_BYTES = 200 * 1024;            // 200 KB target
const START_QUALITY = 0.75;
const QUALITY_STEPS = [0.6, 0.5, 0.4];
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const HEIC_PATTERN = /heic|heif/i;

export class PhotoValidationError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'PhotoValidationError';
    this.code = code;
  }
}

export function validateFile(file) {
  if (!file) throw new PhotoValidationError('No photo selected.', 'no_file');
  if (typeof file.size === 'number' && file.size === 0) throw new PhotoValidationError('That file is empty.', 'empty');
  if (typeof file.size === 'number' && file.size > MAX_INPUT_BYTES) {
    throw new PhotoValidationError(`That photo is too large — please use one under 10 MB.`, 'too_large');
  }
  const type = (file.type || '').toLowerCase();
  if (type && !ACCEPTED_TYPES.includes(type) && !HEIC_PATTERN.test(type)) {
    throw new PhotoValidationError('Please choose a JPG, PNG, or WebP photo.', 'bad_type');
  }
  return true;
}

export async function compressImage(file, options = {}) {
  validateFile(file);

  const maxDim = options.maxDimension || MAX_DIMENSION;
  const targetBytes = options.targetBytes || TARGET_BYTES;
  const startQuality = options.quality || START_QUALITY;

  // 1. Decode the image (Using <img> instead of createImageBitmap to avoid Mac/Brave freezes)
  let source;
  try {
    source = await loadImageElement(file);
  } catch (err) {
    throw new PhotoValidationError('We couldn’t read that photo. Please try a JPG or PNG.', 'decode_failed');
  }

  const srcW = source.width;
  const srcH = source.height;
  if (!srcW || !srcH) throw new PhotoValidationError('That image appears to be blank.', 'decode_failed');

  // 2. Calculate resized dimensions
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  // 3. Draw onto a canvas
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { alpha: true });
  
  if (!ctx) throw new PhotoValidationError('Your browser couldn’t process that photo.', 'canvas_failed');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, targetW, targetH);

  // 4. Encode
  const mimeType = await pickEncoder();
  const blob = await encodeWithQuality(canvas, mimeType, startQuality, targetBytes);

  return {
    blob,
    width: targetW,
    height: targetH,
    size: blob.size,
    mimeType: blob.type || mimeType,
    originalSize: typeof file.size === 'number' ? file.size : 0,
  };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to load'));
    };
    img.src = url;
  });
}

async function pickEncoder() {
  if (typeof document === 'undefined') return 'image/jpeg';
  try {
    const probe = document.createElement('canvas');
    probe.width = 1; probe.height = 1;
    const blob = await new Promise((resolve) => probe.toBlob((b) => resolve(b), 'image/webp', 0.8));
    if (blob && blob.type === 'image/webp') return 'image/webp';
  } catch (err) { /* ignore */ }
  return 'image/jpeg';
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('toBlob failed')), mimeType, quality);
  });
}

async function encodeWithQuality(canvas, mimeType, startQuality, targetBytes) {
  let blob = await canvasToBlob(canvas, mimeType, startQuality);
  if (blob.size <= targetBytes) return blob;

  for (const q of QUALITY_STEPS) {
    if (q >= startQuality) continue;
    const attempt = await canvasToBlob(canvas, mimeType, q);
    if (attempt.size <= targetBytes) return attempt;
    blob = attempt; 
  }
  return blob;
}

const PhotoCompress = { compressImage, validateFile, PhotoValidationError };
if (typeof window !== 'undefined') window.PhotoCompress = PhotoCompress;
export default PhotoCompress;