/**
 * ✅ STEP 11b — public/assets/js/photo/crop.js
 * ---------------------------------------------------------------
 * Full-screen crop dialog built on Cropper.js (self-hosted).
 *
 * Cropper.js files required (see instructions in the batch message):
 *   public/assets/js/vendor/cropper.min.js
 *   public/assets/css/cropper.min.css
 *
 * If those files are missing, cropImage resolves with the ORIGINAL blob
 * (fallback:true) instead of throwing — the builder keeps working.
 *
 * Returns { blob, width, height, cropped, mimeType? }.
 * ---------------------------------------------------------------
 */

import { modal } from '../core/ui.js?v=11.0';

const CROPPER_JS_URL = '/assets/js/vendor/cropper.min.js';
const CROPPER_CSS_URL = '/assets/css/cropper.min.css';
const STYLE_ID = 'ws-crop-styles';

let cropperPromise = null;

/* ------------------------------------------------------------------ */
/* One-time style injection                                            */
/* ------------------------------------------------------------------ */

const CROP_STYLES = `
.ws-crop-container{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;background:#111;}
.ws-crop-stage{
  position:relative;width:100%;height:55vh;min-height:220px;max-height:60vh;
  background:#000;overflow:hidden;flex:0 0 auto;
}
@media (min-width:480px){.ws-crop-stage{height:60vh;}}
.ws-crop-stage .ws-crop-img{display:block;max-width:100%;max-height:100%;margin:auto;}
.ws-crop-controls{
  display:flex;gap:12px;padding:12px 16px;
  padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));
  background:var(--surface,#fff);
  border-top:1px solid var(--border,#e5e5e5);
}
.ws-crop-controls .ws-btn{flex:1 1 auto;}
@media (min-width:480px){
  .ws-crop-controls{justify-content:flex-end;}
  .ws-crop-controls .ws-btn{flex:0 0 auto;min-width:120px;}
}
`;

function injectCropStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CROP_STYLES;
  document.head.appendChild(style);
}

/* ------------------------------------------------------------------ */
/* Lazy-load Cropper.js + its CSS                                      */
/* ------------------------------------------------------------------ */

/**
 * Ensure window.Cropper exists. Loads the script + CSS once and caches
 * the promise so multiple concurrent crops share one network request.
 * @returns {Promise<any>} the Cropper constructor
 */
function ensureCropper() {
  if (typeof window !== 'undefined' && window.Cropper) {
    return Promise.resolve(window.Cropper);
  }

  if (cropperPromise) return cropperPromise;

  cropperPromise = new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('crop.js must run in a browser'));
      return;
    }

    if (!document.querySelector('link[data-cropper-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = CROPPER_CSS_URL;
      link.setAttribute('data-cropper-css', '');
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = CROPPER_JS_URL;
    script.async = true;
    script.onload = () => {
      if (window.Cropper) resolve(window.Cropper);
      else reject(new Error('Cropper.js loaded but window.Cropper was undefined'));
    };
    script.onerror = () => reject(new Error(`Could not load ${CROPPER_JS_URL}`));
    document.head.appendChild(script);
  });

  return cropperPromise;
}

/* ------------------------------------------------------------------ */
/* Public: cropImage                                                   */
/* ------------------------------------------------------------------ */

/**
 * Open a crop dialog for a photo. Resolves once the buyer is done.
 *
 * @param {Blob|File} fileOrBlob
 * @param {{
 *   aspectRatio?: number,
 *   outputWidth?: number,
 *   outputHeight?: number|null,
 *   mimeType?: string,
 *   quality?: number,
 *   labels?: {title?: string, cancel?: string, done?: string}
 * }} [options]
 * @returns {Promise<{
 *   blob: Blob|null,
 *   width: number,
 *   height: number,
 *   cropped: boolean,
 *   cancelled?: boolean,
 *   fallback?: boolean,
 *   mimeType?: string
 * }>}
 */
export async function cropImage(fileOrBlob, options = {}) {
  const {
    aspectRatio = 1,
    outputWidth = 1200,
    outputHeight = null,
    mimeType = 'image/jpeg',
    quality = 0.9,
    labels = {},
  } = options;

  const L = {
    title: labels.title || 'Crop your photo',
    cancel: labels.cancel || 'Cancel',
    done: labels.done || 'Use photo',
  };

  let Cropper;
  try {
    Cropper = await ensureCropper();
  } catch (err) {
    console.warn('[crop] Cropper.js not available; using the original photo.', err);
    return {
      blob: fileOrBlob,
      width: 0,
      height: 0,
      cropped: false,
      fallback: true,
    };
  }

  injectCropStyles();
  const url = URL.createObjectURL(fileOrBlob);

  return new Promise((resolve) => {
    let settled = false;

    const safeResolve = (value) => {
      if (settled) return;
      settled = true;
      try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
      resolve(value);
    };

    const container = document.createElement('div');
    container.className = 'ws-crop-container';
    container.innerHTML = `
      <div class="ws-crop-stage">
        <img src="${url}" alt="" class="ws-crop-img" />
      </div>
      <div class="ws-crop-controls">
        <button type="button" class="ws-btn ws-btn--ghost" data-crop-cancel>${L.cancel}</button>
        <button type="button" class="ws-btn ws-btn--primary" data-crop-done>${L.done}</button>
      </div>
    `;

    const modalInstance = modal(container, {
      title: L.title,
      size: 'lg',
      dismissible: true,
      bodyClass: 'ws-modal-body--flush',
      onClose: () =>
        safeResolve({ blob: null, width: 0, height: 0, cropped: false, cancelled: true }),
    });

    const img = container.querySelector('.ws-crop-img');
    const doneBtn = container.querySelector('[data-crop-done]');
    const cancelBtn = container.querySelector('[data-crop-cancel]');

    let cropper = null;

    img.addEventListener('load', () => {
      try {
        cropper = new Cropper(img, {
          aspectRatio,
          viewMode: 1,
          autoCropArea: 0.9,
          movable: true,
          zoomable: true,
          rotatable: false,
          scalable: false,
          background: false,
          modal: true,
          guides: true,
          responsive: true,
          checkOrientation: true,
        });
      } catch (err) {
        console.error('[crop] Cropper failed to initialise.', err);
        safeResolve({
          blob: fileOrBlob,
          width: 0,
          height: 0,
          cropped: false,
          fallback: true,
        });
        modalInstance.close(false);
      }
    });

    img.addEventListener('error', () => {
      console.error('[crop] Image failed to load in the crop dialog.');
      safeResolve({
        blob: fileOrBlob,
        width: 0,
        height: 0,
        cropped: false,
        fallback: true,
      });
      modalInstance.close(false);
    });

    cancelBtn.addEventListener('click', () => modalInstance.close(false));

    doneBtn.addEventListener('click', () => {
      if (!cropper) return;

      try {
        const height = outputHeight || Math.round(outputWidth / aspectRatio);

        const canvas = cropper.getCroppedCanvas({
          width: outputWidth,
          height,
          imageSmoothingEnabled: true,
          imageSmoothingQuality: 'high',
        });

        if (!canvas) {
          safeResolve({
            blob: fileOrBlob,
            width: 0,
            height: 0,
            cropped: false,
            fallback: true,
          });
          modalInstance.close(false);
          return;
        }

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              safeResolve({
                blob: fileOrBlob,
                width: canvas.width,
                height: canvas.height,
                cropped: false,
                fallback: true,
              });
            } else {
              safeResolve({
                blob,
                width: canvas.width,
                height: canvas.height,
                cropped: true,
                mimeType: blob.type || mimeType,
              });
            }
            modalInstance.close(true);
          },
          mimeType,
          quality
        );
      } catch (err) {
        console.error('[crop] Failed to extract cropped canvas.', err);
        safeResolve({
          blob: fileOrBlob,
          width: 0,
          height: 0,
          cropped: false,
          fallback: true,
        });
        modalInstance.close(false);
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/* Globals                                                             */
/* ------------------------------------------------------------------ */

const PhotoCrop = { cropImage };

if (typeof window !== 'undefined') {
  window.PhotoCrop = PhotoCrop;
}

export default PhotoCrop;