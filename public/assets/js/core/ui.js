/**
 * ✅ STEP 10 — public/assets/js/core/ui.js
 * ---------------------------------------------------------------
 * Shared UI kit: toasts, modals, confirm dialogs, loading overlay,
 * haptics and smooth scrolling.
 *
 * Design notes:
 *   • Self-contained — injects one <style> block on first use.
 *     Uses base.css design tokens with hardcoded fallbacks.
 *   • Mobile-first: bottom sheet on phones, centred dialog ≥480px,
 *     safe-area padding under the notch/home-bar, 44px tap targets.
 *   • Accessible: focus trap, Esc to close, focus restored on close,
 *     role="dialog"/aria-modal, aria-live on toasts.
 *   • Respects prefers-reduced-motion everywhere.
 * ---------------------------------------------------------------
 */

const STYLE_ID = 'ws-ui-styles';
const TOAST_CONTAINER_ID = 'ws-toast-container';
const TOAST_MAX_VISIBLE = 3;
const TOAST_DURATION = 3000;
const TOAST_LEAVE_MS = 200;
const MODAL_LEAVE_MS = 200;

const TOAST_ICONS = {
  success: '✅',
  error: '⚠️',
  warning: '⚠️',
  info: '✨',
};

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const STYLES = `
#${TOAST_CONTAINER_ID}{
  position:fixed;
  top:calc(env(safe-area-inset-top,0px) + 12px);
  left:50%;
  transform:translateX(-50%);
  width:calc(100% - 32px);
  max-width:420px;
  z-index:9999;
  display:flex;
  flex-direction:column;
  gap:8px;
  pointer-events:none;
}
.ws-toast{
  pointer-events:auto;
  display:flex;
  align-items:flex-start;
  gap:10px;
  padding:12px 14px;
  border-radius:14px;
  background:var(--surface,#fff);
  color:var(--text,#1a1a1a);
  border:1px solid var(--border,#e6e6e6);
  border-left-width:4px;
  box-shadow:0 8px 24px rgba(0,0,0,.14);
  font-size:15px;
  line-height:1.4;
  animation:ws-toast-in .22s cubic-bezier(.2,.8,.2,1);
}
.ws-toast--out{animation:ws-toast-out .2s ease-in forwards;}
.ws-toast--success{border-left-color:var(--success,#16a34a);}
.ws-toast--error{border-left-color:var(--error,#dc2626);}
.ws-toast--warning{border-left-color:var(--warning,#d97706);}
.ws-toast--info{border-left-color:var(--brand-500,#ff6b6b);}
.ws-toast__icon{flex:0 0 auto;font-size:16px;line-height:1.4;}
.ws-toast__msg{flex:1 1 auto;overflow-wrap:anywhere;}

.ws-modal-root{
  position:fixed;
  inset:0;
  z-index:10000;
  display:flex;
  align-items:flex-end;
  justify-content:center;
  animation:ws-fade-in .18s ease-out;
}
.ws-modal-root--closing{animation:ws-fade-out .2s ease-in forwards;}
.ws-modal-backdrop{position:absolute;inset:0;background:rgba(17,17,17,.55);}
.ws-modal-panel{
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  max-height:calc(100dvh - 24px);
  max-height:calc(100vh - 24px);
  background:var(--surface,#fff);
  color:var(--text,#1a1a1a);
  border-radius:20px 20px 0 0;
  padding-bottom:env(safe-area-inset-bottom,0px);
  box-shadow:0 -8px 32px rgba(0,0,0,.24);
  outline:none;
  animation:ws-sheet-in .24s cubic-bezier(.2,.8,.2,1);
}
.ws-modal-panel--sm{max-width:380px;}
.ws-modal-panel--md{max-width:520px;}
.ws-modal-panel--lg{max-width:680px;}
.ws-modal-head{
  display:flex;
  align-items:flex-start;
  gap:12px;
  padding:16px 16px 0 20px;
}
.ws-modal-title{
  flex:1 1 auto;
  margin:0;
  padding-top:4px;
  font-size:var(--fs-lg,1.125rem);
  line-height:1.3;
  font-weight:700;
}
.ws-modal-close{
  flex:0 0 auto;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:44px;
  height:44px;
  margin:-8px -8px 0 0;
  border:0;
  border-radius:999px;
  background:transparent;
  color:var(--text-muted,#666);
  font-size:18px;
  line-height:1;
  cursor:pointer;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}
.ws-modal-close:hover{background:var(--neutral-100,#f3f3f3);}
.ws-modal-close:focus-visible{outline:2px solid var(--brand-500,#ff6b6b);outline-offset:2px;}
.ws-modal-body{
  flex:1 1 auto;
  overflow-y:auto;
  overscroll-behavior:contain;
  -webkit-overflow-scrolling:touch;
  padding:12px 20px 20px;
}
.ws-modal-body--flush{padding:0;}

.ws-confirm__msg{margin:0 0 20px;font-size:15px;line-height:1.55;color:var(--text-muted,#4a4a4a);}
.ws-confirm__actions{display:flex;flex-direction:column-reverse;gap:10px;}
.ws-confirm__actions .ws-btn{width:100%;}
.ws-btn{
  display:inline-flex;align-items:center;justify-content:center;
  min-height:44px;padding:0 20px;border-radius:999px;border:1px solid transparent;
  font-size:15px;font-weight:600;font-family:inherit;cursor:pointer;
  touch-action:manipulation;-webkit-tap-highlight-color:transparent;
}
.ws-btn:focus-visible{outline:2px solid var(--brand-500,#ff6b6b);outline-offset:2px;}
.ws-btn--primary{background:var(--brand-600,#e94f4f);color:#fff;}
.ws-btn--danger{background:var(--error,#dc2626);color:#fff;}
.ws-btn--ghost{background:transparent;border-color:var(--border,#dcdcdc);color:var(--text,#1a1a1a);}

#ws-loading-overlay{
  position:fixed;inset:0;z-index:10002;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
  background:rgba(255,255,255,.78);
  animation:ws-fade-in .15s ease-out;
}
[data-theme="dark"] #ws-loading-overlay{background:rgba(12,12,12,.78);}
.ws-spinner{
  width:36px;height:36px;border-radius:50%;
  border:3px solid rgba(0,0,0,.12);
  border-top-color:var(--brand-600,#e94f4f);
  animation:ws-spin .8s linear infinite;
}
.ws-loading-label{font-size:14px;color:var(--text-muted,#555);}

html.ws-scroll-locked,
html.ws-scroll-locked body{overflow:hidden;}
html.ws-scroll-locked body{position:fixed;left:0;right:0;width:100%;}

@keyframes ws-spin{to{transform:rotate(360deg);}}
@keyframes ws-toast-in{from{opacity:0;transform:translateY(-10px);}to{opacity:1;transform:translateY(0);}}
@keyframes ws-toast-out{to{opacity:0;transform:translateY(-10px);}}
@keyframes ws-fade-in{from{opacity:0;}to{opacity:1;}}
@keyframes ws-fade-out{to{opacity:0;}}
@keyframes ws-sheet-in{from{transform:translateY(100%);}to{transform:translateY(0);}}
@keyframes ws-modal-in{from{opacity:0;transform:translateY(8px) scale(.98);}to{opacity:1;transform:translateY(0) scale(1);}}

@media (min-width:480px){
  .ws-modal-root{align-items:center;padding:16px;}
  .ws-modal-panel{
    border-radius:20px;
    padding-bottom:0;
    max-height:calc(100dvh - 48px);
    max-height:calc(100vh - 48px);
    animation:ws-modal-in .2s ease-out;
  }
  .ws-confirm__actions{flex-direction:row-reverse;justify-content:flex-start;}
  .ws-confirm__actions .ws-btn{width:auto;min-width:120px;}
}

@media (prefers-reduced-motion:reduce){
  .ws-toast,.ws-toast--out,.ws-modal-root,.ws-modal-root--closing,
  .ws-modal-panel,#ws-loading-overlay{animation:none!important;}
  .ws-spinner{animation-duration:2s;}
}
`;

function ensureStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = STYLES;
  document.head.appendChild(style);
}

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

/** @returns {boolean} */
function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) {
    return false;
  }
}

/**
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
function getFocusable(container) {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll(selector)).filter(
    (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

/** @returns {HTMLElement} */
function getToastContainer() {
  ensureStyles();

  let container = document.getElementById(TOAST_CONTAINER_ID);

  if (!container) {
    container = document.createElement('div');
    container.id = TOAST_CONTAINER_ID;
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'false');
    document.body.appendChild(container);
  }

  return container;
}

/**
 * @param {HTMLElement} toast
 */
function removeToast(toast) {
  if (!toast || !toast.parentNode) return;

  toast.classList.add('ws-toast--out');
  const delayMs = prefersReducedMotion() ? 0 : TOAST_LEAVE_MS;

  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, delayMs);
}

/**
 * Show a toast at the top of the screen.
 *
 * @param {string} message
 * @param {'info'|'success'|'error'|'warning'} [type='info']
 * @param {{duration?: number}} [options]  duration in ms; 0 = stay until tapped
 * @returns {HTMLElement}
 */
export function toast(message, type = 'info', options = {}) {
  if (typeof document === 'undefined') return null;

  const safeType = TOAST_ICONS[type] ? type : 'info';
  const duration = options.duration === undefined ? TOAST_DURATION : options.duration;

  const container = getToastContainer();

  const el = document.createElement('div');
  el.className = `ws-toast ws-toast--${safeType}`;
  el.setAttribute('role', safeType === 'error' ? 'alert' : 'status');

  const icon = document.createElement('span');
  icon.className = 'ws-toast__icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = TOAST_ICONS[safeType];

  const text = document.createElement('span');
  text.className = 'ws-toast__msg';
  text.textContent = String(message ?? '');

  el.appendChild(icon);
  el.appendChild(text);
  container.appendChild(el);

  // Keep the stack short so it never covers the whole screen.
  while (container.children.length > TOAST_MAX_VISIBLE) {
    container.removeChild(container.firstElementChild);
  }

  if (duration > 0) {
    setTimeout(() => removeToast(el), duration);
  }

  // Tap to dismiss early.
  el.addEventListener('click', () => removeToast(el));

  return el;
}

/* ------------------------------------------------------------------ */
/* Scroll lock (shared by modals and the loading overlay)              */
/* ------------------------------------------------------------------ */

let scrollLockCount = 0;
let savedScrollY = 0;

function lockScroll() {
  if (scrollLockCount === 0) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add('ws-scroll-locked');
    document.body.style.top = `-${savedScrollY}px`;
  }
  scrollLockCount += 1;
}

function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount > 0) return;

  document.documentElement.classList.remove('ws-scroll-locked');
  document.body.style.top = '';
  window.scrollTo(0, savedScrollY);
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

/**
 * Open a modal.
 *
 * @param {string|Node} content  HTML string or a DOM node
 * @param {{
 *   title?: string,
 *   size?: 'sm'|'md'|'lg',
 *   dismissible?: boolean,
 *   className?: string,
 *   ariaLabel?: string,
 *   initialFocus?: string,
 *   bodyClass?: string,
 *   onClose?: (result: any) => void
 * }} [options]
 * @returns {{root: HTMLElement, panel: HTMLElement, close: (result?: any) => void, closed: Promise<any>}}
 */
export function modal(content, options = {}) {
  ensureStyles();

  const {
    title = '',
    size = 'md',
    dismissible = true,
    className = '',
    ariaLabel = '',
    initialFocus = '',
    bodyClass = '',
    onClose = null,
  } = options;

  const previouslyFocused = document.activeElement;
  const panelSize = ['sm', 'md', 'lg'].includes(size) ? size : 'md';

  const root = document.createElement('div');
  root.className = 'ws-modal-root';

  const backdrop = document.createElement('div');
  backdrop.className = 'ws-modal-backdrop';
  backdrop.setAttribute('data-ws-backdrop', '');

  const panel = document.createElement('div');
  panel.className = `ws-modal-panel ws-modal-panel--${panelSize}${className ? ` ${className}` : ''}`;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('tabindex', '-1');
  if (ariaLabel) panel.setAttribute('aria-label', ariaLabel);
  else if (title) panel.setAttribute('aria-labelledby', 'ws-modal-title');

  const head = document.createElement('div');
  head.className = 'ws-modal-head';

  const heading = document.createElement('h2');
  heading.className = 'ws-modal-title';
  heading.id = 'ws-modal-title';
  heading.textContent = title;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ws-modal-close';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.textContent = '✕';

  head.appendChild(heading);
  head.appendChild(closeBtn);

  const body = document.createElement('div');
  body.className = `ws-modal-body${bodyClass ? ` ${bodyClass}` : ''}`;

  if (content instanceof Node) {
    body.appendChild(content);
  } else {
    body.innerHTML = String(content ?? '');
  }

  panel.appendChild(head);
  panel.appendChild(body);
  root.appendChild(backdrop);
  root.appendChild(panel);

  document.body.appendChild(root);
  lockScroll();

  let closedAlready = false;
  let resolveClosed;
  const closed = new Promise((resolve) => {
    resolveClosed = resolve;
  });

  /** @param {any} [result] */
  function close(result) {
    if (closedAlready) return;
    closedAlready = true;

    document.removeEventListener('keydown', onKeydown, true);
    root.removeEventListener('click', onRootClick);

    const finish = () => {
      if (root.parentNode) root.parentNode.removeChild(root);
      unlockScroll();

      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        try {
          previouslyFocused.focus();
        } catch (err) {
          /* element may be gone */
        }
      }

      if (typeof onClose === 'function') {
        try {
          onClose(result);
        } catch (err) {
          console.error('[ui] modal onClose threw:', err);
        }
      }

      resolveClosed(result);
    };

    if (prefersReducedMotion()) {
      finish();
    } else {
      root.classList.add('ws-modal-root--closing');
      setTimeout(finish, MODAL_LEAVE_MS);
    }
  }

  /** @param {KeyboardEvent} event */
  function onKeydown(event) {
    if (event.key === 'Escape') {
      if (!dismissible) return;
      event.preventDefault();
      event.stopPropagation();
      close(undefined);
      return;
    }

    if (event.key !== 'Tab') return;

    const focusables = getFocusable(panel);

    if (focusables.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /** @param {MouseEvent} event */
  function onRootClick(event) {
    if (!dismissible) return;
    const target = /** @type {HTMLElement} */ (event.target);
    if (target && target.hasAttribute('data-ws-backdrop')) close(undefined);
  }

  closeBtn.addEventListener('click', () => close(undefined));
  root.addEventListener('click', onRootClick);
  document.addEventListener('keydown', onKeydown, true);

  // Move focus inside the dialog.
  setTimeout(() => {
    let target = null;

    if (initialFocus) {
      target = panel.querySelector(initialFocus);
    }

    if (!target) {
      const focusables = getFocusable(panel);
      target = focusables[0] || panel;
    }

    if (target && typeof target.focus === 'function') {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    }
  }, 0);

  return { root, panel, close, closed };
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

/**
 * Ask the buyer a yes/no question.
 *
 * @param {{title?: string, message?: string, confirmText?: string,
 *          cancelText?: string, danger?: boolean}} [options]
 * @returns {Promise<boolean>} true if confirmed
 */
export function confirm(options = {}) {
  const {
    title = 'Are you sure?',
    message = '',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    danger = false,
  } = options;

  return new Promise((resolve) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'ws-confirm';

    const msg = document.createElement('p');
    msg.className = 'ws-confirm__msg';
    msg.textContent = message;

    const actions = document.createElement('div');
    actions.className = 'ws-confirm__actions';

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = `ws-btn ${danger ? 'ws-btn--danger' : 'ws-btn--primary'}`;
    okBtn.textContent = confirmText;

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'ws-btn ws-btn--ghost';
    cancelBtn.textContent = cancelText;

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);

    if (message) wrapper.appendChild(msg);
    wrapper.appendChild(actions);

    const instance = modal(wrapper, {
      title,
      size: 'sm',
      dismissible: true,
      onClose: () => resolve(false),
    });

    okBtn.addEventListener('click', () => {
      resolve(true);
      instance.close(true);
    });

    cancelBtn.addEventListener('click', () => instance.close(false));

    setTimeout(() => {
      try {
        okBtn.focus({ preventScroll: true });
      } catch (err) {
        okBtn.focus();
      }
    }, 0);
  });
}

/* ------------------------------------------------------------------ */
/* Loading overlay                                                     */
/* ------------------------------------------------------------------ */

let loadingEl = null;
let loadingLabel = null;
let loadingCount = 0;

/**
 * Show or hide the full-screen loading overlay.
 * Reference-counted, so nested calls behave predictably.
 *
 * @param {boolean} [show=true]
 * @param {string} [message]
 */
export function loading(show = true, message = '') {
  if (typeof document === 'undefined') return;

  if (!show) {
    loadingCount = Math.max(0, loadingCount - 1);
    if (loadingCount > 0) return;

    if (loadingEl && loadingEl.parentNode) {
      loadingEl.parentNode.removeChild(loadingEl);
    }
    loadingEl = null;
    loadingLabel = null;
    document.documentElement.removeAttribute('aria-busy');
    unlockScroll();
    return;
  }

  loadingCount += 1;
  ensureStyles();

  if (!loadingEl) {
    loadingEl = document.createElement('div');
    loadingEl.id = 'ws-loading-overlay';
    loadingEl.setAttribute('role', 'status');
    loadingEl.setAttribute('aria-live', 'polite');

    const spinner = document.createElement('div');
    spinner.className = 'ws-spinner';
    spinner.setAttribute('aria-hidden', 'true');

    loadingLabel = document.createElement('div');
    loadingLabel.className = 'ws-loading-label';

    loadingEl.appendChild(spinner);
    loadingEl.appendChild(loadingLabel);
    document.body.appendChild(loadingEl);

    document.documentElement.setAttribute('aria-busy', 'true');
    lockScroll();
  }

  if (loadingLabel) {
    loadingLabel.textContent = message || 'Loading…';
    loadingLabel.style.display = message ? '' : 'none';
  }
}

/* ------------------------------------------------------------------ */
/* Haptics                                                             */
/* ------------------------------------------------------------------ */

/**
 * Short vibration on supported Android devices. Silent no-op on iOS.
 * @param {number|number[]} [pattern=10] milliseconds, or a pattern array
 * @returns {boolean} true if the device accepted it
 */
export function haptic(pattern = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return navigator.vibrate(pattern);
    }
  } catch (err) {
    /* permission or unsupported — ignore */
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */

/**
 * Scroll an element into view, compensating for the sticky header.
 * @param {string|HTMLElement} target  selector or element
 * @param {{offset?: number, behavior?: ScrollBehavior}} [options]
 */
export function scrollToEl(target, options = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;

  const offset = options.offset || 0;
  const behavior = prefersReducedMotion() ? 'auto' : options.behavior || 'smooth';

  let headerHeight = 64;
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed) && parsed > 0) headerHeight = parsed;
  } catch (err) {
    /* keep default */
  }

  const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - offset;
  window.scrollTo({ top: Math.max(0, top), behavior });
}

/** Scroll back to the top of the page. */
export function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

/* ------------------------------------------------------------------ */
/* Globals                                                             */
/* ------------------------------------------------------------------ */

const UI = {
  toast,
  modal,
  confirm,
  loading,
  haptic,
  scrollToEl,
  scrollToTop,
};

if (typeof window !== 'undefined') {
  window.UI = UI;
}

export default UI;