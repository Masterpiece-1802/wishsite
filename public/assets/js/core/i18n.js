/**
 * ✅ STEP 7 — public/assets/js/core/i18n.js
 * ---------------------------------------------------------------
 * WishSite internationalisation engine.
 *
 * Responsibilities:
 *   1. Load /assets/locales/{en,hi}.json on demand (cached in memory).
 *   2. Choose a starting language: saved choice → browser → English.
 *   3. Translate the DOM via data-i18n and data-i18n-attr attributes.
 *   4. Provide t(key, vars) with dot-paths and {placeholder} substitution.
 *   5. Notify subscribers when the language changes.
 *
 * No dependencies. No build step. ES module + window global.
 * ---------------------------------------------------------------
 */

const SUPPORTED_LANGS = ['en', 'hi'];
const DEFAULT_LANG = 'en';
const STORAGE_KEY = 'wishsite-lang';
const LOCALES_BASE = '/assets/locales';
const CHANGE_EVENT = 'wishsite:langchange';

/** @type {Map<string, object>} lang -> parsed dictionary */
const dictCache = new Map();

/** @type {Set<(lang: string) => void>} */
const listeners = new Set();

let currentLang = DEFAULT_LANG;
let dict = {};
let fallbackDict = {};
let initPromise = null;

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

/**
 * Turn "hi-IN", "HI", "hi" into "hi" — or null if we don't support it.
 * @param {unknown} value
 * @returns {string|null}
 */
function normalizeLang(value) {
  if (typeof value !== 'string') return null;
  const short = value.trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.includes(short) ? short : null;
}

/** @returns {string|null} */
function readStoredLang() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    return null;
  }
}

/** @param {string} lang */
function writeStoredLang(lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch (err) {
    /* Private mode / storage disabled — not fatal, we just forget the choice. */
  }
}

/** @returns {string} */
function detectLang() {
  const stored = normalizeLang(readStoredLang());
  if (stored) return stored;

  const candidates = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
  }

  for (const candidate of candidates) {
    const lang = normalizeLang(candidate);
    if (lang) return lang;
  }

  return DEFAULT_LANG;
}

/**
 * Fetch + cache a locale file.
 * @param {string} lang
 * @returns {Promise<object>}
 */
const LOCALE_CACHE_PREFIX = 'wishsite-locale-v18:';

async function fetchDict(lang) {
  if (dictCache.has(lang)) return dictCache.get(lang);

  try {
    const cached = window.sessionStorage.getItem(`${LOCALE_CACHE_PREFIX}${lang}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && typeof parsed === 'object') {
        dictCache.set(lang, parsed);
        return parsed;
      }
    }
  } catch (_) {}

  const res = await fetch(`${LOCALES_BASE}/${lang}.json?v=18.0`, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Failed to load locale "${lang}" (HTTP ${res.status})`);
  }

  const json = await res.json();
  if (!json || typeof json !== 'object') {
    throw new Error(`Locale "${lang}" is not a JSON object.`);
  }

  dictCache.set(lang, json);
  try {
    window.sessionStorage.setItem(`${LOCALE_CACHE_PREFIX}${lang}`, JSON.stringify(json));
  } catch (_) {}
  return json;
}

/**
 * Walk a dot-path into an object. Returns undefined if any step is missing.
 * @param {object} source
 * @param {string} path
 * @returns {unknown}
 */
function resolvePath(source, path) {
  if (!source || typeof source !== 'object' || !path) return undefined;

  const parts = path.split('.');
  let node = source;

  for (const part of parts) {
    if (node === null || typeof node !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(node, part)) return undefined;
    node = node[part];
  }

  return node;
}

/**
 * Replace {placeholder} tokens. Unmatched placeholders are left visible so
 * bugs are obvious instead of silently producing "Hi ,".
 * @param {string} str
 * @param {Record<string, unknown>|undefined} vars
 * @returns {string}
 */
function interpolate(str, vars) {
  if (!vars || typeof vars !== 'object') return str;

  return str.replace(/\{(\w+)\}/g, (match, name) => {
    const value = vars[name];
    return value === undefined || value === null ? match : String(value);
  });
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Translate a key.
 * @param {string} key            e.g. "home.hero.title"
 * @param {Record<string, unknown>} [vars]  e.g. { n: 3, total: 10 }
 * @param {string} [fallback]     returned if the key is missing everywhere
 * @returns {string}
 */
export function t(key, vars, fallback) {
  if (typeof key !== 'string' || !key) return fallback !== undefined ? fallback : '';

  let value = resolvePath(dict, key);
  if (value === undefined) value = resolvePath(fallbackDict, key);

  if (value === undefined || typeof value !== 'string') {
    if (fallback !== undefined) return interpolate(String(fallback), vars);
    if (typeof console !== 'undefined') {
      console.warn(`[i18n] Missing translation key: "${key}" (lang: ${currentLang})`);
    }
    return key;
  }

  return interpolate(value, vars);
}

/**
 * Apply translations to a subtree. Call this again after injecting
 * dynamic HTML so new nodes get translated too.
 * @param {ParentNode} [root]
 */
export function apply(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  /* Text content: <h1 data-i18n="home.hero.title">…</h1> */
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;

    const value = t(key);
    // If the key is missing, t() returns the key itself — don't overwrite
    // existing (hand-written) content with a raw key string.
    if (value !== key) el.textContent = value;
  });

  /* Attributes: data-i18n-attr="placeholder:form.name.placeholder;aria-label:…" */
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.getAttribute('data-i18n-attr');
    if (!spec) return;

    spec.split(';').forEach((pair) => {
      const trimmed = pair.trim();
      if (!trimmed) return;

      const sep = trimmed.indexOf(':');
      if (sep === -1) return;

      const attr = trimmed.slice(0, sep).trim();
      const key = trimmed.slice(sep + 1).trim();
      if (!attr || !key) return;

      const value = t(key);
      if (value !== key) el.setAttribute(attr, value);
    });
  });
}

/** @returns {string} The active language code. */
export function getLang() {
  return currentLang;
}

/** @returns {string[]} Copy of the supported language codes. */
export function getSupportedLangs() {
  return SUPPORTED_LANGS.slice();
}

/**
 * Subscribe to language changes.
 * @param {(lang: string) => void} callback
 * @returns {() => void} unsubscribe function
 */
export function onChange(callback) {
  if (typeof callback !== 'function') return () => {};
  listeners.add(callback);
  return () => listeners.delete(callback);
}

/** Push the language onto <html> for SEO, CSS hooks and screen readers. */
function reflectLangOnHtml() {
  const html = document.documentElement;
  html.setAttribute('lang', currentLang);
  html.setAttribute('data-lang', currentLang);
}

/** @param {string} lang */
function notifyChange(lang) {
  listeners.forEach((cb) => {
    try {
      cb(lang);
    } catch (err) {
      console.error('[i18n] onChange listener threw:', err);
    }
  });

  document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { lang } }));
}

/**
 * Load the chosen language and translate the page.
 * Safe to call multiple times — it runs once and returns the same promise.
 *
 * @param {{ lang?: string }} [options]
 * @returns {Promise<string>} the language that ended up active
 */
export function init(options = {}) {
  if (initPromise) return initPromise;

  const requested = normalizeLang(options.lang) || detectLang();

  initPromise = (async () => {
    // 1. English is always the safety net.
    try {
      fallbackDict = await fetchDict(DEFAULT_LANG);
    } catch (err) {
      console.error('[i18n] Could not load the English locale.', err);
      fallbackDict = {};
    }

    // 2. The requested language.
    if (requested === DEFAULT_LANG) {
      dict = fallbackDict;
      currentLang = DEFAULT_LANG;
    } else {
      try {
        dict = await fetchDict(requested);
        currentLang = requested;
      } catch (err) {
        console.error(`[i18n] Could not load "${requested}" — falling back to English.`, err);
        dict = fallbackDict;
        currentLang = DEFAULT_LANG;
      }
    }

    // 3. Paint the page.
    reflectLangOnHtml();
    apply(document);

    document.dispatchEvent(
      new CustomEvent('wishsite:i18nready', { detail: { lang: currentLang } })
    );

    return currentLang;
  })();

  return initPromise;
}

/**
 * Switch language, persist the choice, retranslate the page, notify listeners.
 * @param {string} lang
 * @returns {Promise<string>} the language actually applied
 */
export async function setLang(lang, options = {}) {
  const next = normalizeLang(lang);
  if (!next) {
    console.warn(`[i18n] Unsupported language: "${lang}"`);
    return currentLang;
  }

  const changed = next !== currentLang || Boolean(options && options.force);

  try {
    dict = await fetchDict(next);
    currentLang = next;
  } catch (err) {
    console.error(`[i18n] Could not switch to "${next}". Keeping "${currentLang}".`, err);
    return currentLang;
  }

  writeStoredLang(next);
  reflectLangOnHtml();
  apply(document);

  if (changed) notifyChange(next);

  return currentLang;
}

/* ------------------------------------------------------------------ */
/* Globals                                                             */
/* ------------------------------------------------------------------ */

const I18n = {
  init,
  setLang,
  t,
  getLang,
  getSupportedLangs,
  onChange,
  apply,
};

if (typeof window !== 'undefined') {
  window.I18n = I18n;
}

export default I18n;