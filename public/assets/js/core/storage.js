/**
 * ✅ STEP 8 — public/assets/js/core/storage.js
 * ---------------------------------------------------------------
 * Safe localStorage layer + debounced draft auto-save.
 *
 * Key layout (v1 namespace so a future v2 never corrupts old data):
 *   wishsite-lang                → "en" | "hi"     (shared with i18n.js)
 *   wishsite:v1:draft:{id}       → { v, updatedAt, data }
 *   wishsite:v1:last-draft       → draftId (plain string)
 *   wishsite:v1:draft-index      → [{ id, updatedAt }, …]  (newest first)
 *   wishsite:v1:recent-sites     → [{ slug, template, … }] (newest first)
 *
 * Everything degrades gracefully: quota errors, private mode, and
 * storage being blocked entirely all fall back to an in-memory Map.
 * ---------------------------------------------------------------
 */

const VERSION = 'v1';
const NS = `wishsite:${VERSION}`;

/** Public key map so other modules never hard-code strings. */
export const KEYS = {
  lang: 'wishsite-lang',
  draft: (draftId) => `${NS}:draft:${draftId}`,
  lastDraft: `${NS}:last-draft`,
  draftIndex: `${NS}:draft-index`,
  recentSites: `${NS}:recent-sites`,
};

const MAX_DRAFT_BYTES = 2 * 1024 * 1024; // ~2 MB soft warning threshold
const MAX_DRAFT_INDEX = 25;
const MAX_RECENT_SITES = 10;
const DEFAULT_SAVE_DELAY = 500;
const DRAFT_FORMAT_VERSION = 1;

/* ------------------------------------------------------------------ */
/* Backend selection: localStorage, or an in-memory Map as a fallback  */
/* ------------------------------------------------------------------ */

/** @type {Map<string, string>} */
const memory = new Map();
let usingMemory = false;

/**
 * Probe localStorage once. Safari private mode and some embedded webviews
 * throw on setItem even when the object exists.
 * @returns {Storage|null}
 */
function detectStorage() {
  try {
    const probe = '__wishsite_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch (err) {
    usingMemory = true;
    console.warn('[storage] localStorage unavailable — using in-memory fallback.', err);
    return null;
  }
}

const store = typeof window !== 'undefined' ? detectStorage() : null;

/** @returns {boolean} true when data survives a page reload. */
export function isAvailable() {
  return !usingMemory && store !== null;
}

/* ------------------------------------------------------------------ */
/* Raw read / write                                                    */
/* ------------------------------------------------------------------ */

/**
 * @param {unknown} err
 * @returns {boolean}
 */
function isQuotaError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

let pruning = false;

/**
 * @param {string} key
 * @returns {string|null}
 */
function rawGet(key) {
  if (store) {
    try {
      const value = store.getItem(key);
      if (value !== null) return value;
    } catch (err) {
      console.warn(`[storage] getItem failed for "${key}".`, err);
    }
  }
  return memory.has(key) ? memory.get(key) : null;
}

/**
 * @param {string} key
 * @param {string} value
 * @returns {boolean} true if persisted to localStorage
 */
function rawSet(key, value) {
  if (!store) {
    memory.set(key, value);
    return true;
  }

  try {
    store.setItem(key, value);
    memory.delete(key);
    return true;
  } catch (err) {
    if (isQuotaError(err) && !pruning) {
      // Free some space by dropping the oldest drafts, then retry exactly once.
      pruning = true;
      try {
        pruneOldDrafts(3);
      } catch (pruneErr) {
        console.warn('[storage] Pruning failed.', pruneErr);
      } finally {
        pruning = false;
      }

      try {
        store.setItem(key, value);
        memory.delete(key);
        return true;
      } catch (retryErr) {
        console.warn(`[storage] Quota still exceeded for "${key}".`, retryErr);
      }
    } else {
      console.warn(`[storage] setItem failed for "${key}".`, err);
    }

    // Keep the value usable for this session even if it can't be persisted.
    memory.set(key, value);
    return false;
  }
}

/** @param {string} key */
function rawRemove(key) {
  memory.delete(key);
  if (!store) return;
  try {
    store.removeItem(key);
  } catch (err) {
    console.warn(`[storage] removeItem failed for "${key}".`, err);
  }
}

/**
 * @param {string} key
 * @param {unknown} fallbackValue
 * @returns {any}
 */
export function getJSON(key, fallbackValue = null) {
  const raw = rawGet(key);
  if (raw === null) return fallbackValue;
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Corrupted JSON at "${key}" — ignoring.`, err);
    return fallbackValue;
  }
}

/**
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function setJSON(key, value) {
  let serialised;
  try {
    serialised = JSON.stringify(value);
  } catch (err) {
    console.warn(`[storage] Could not serialise value for "${key}".`, err);
    return false;
  }
  return rawSet(key, serialised);
}

/* ------------------------------------------------------------------ */
/* Draft index (so we know which drafts exist, oldest first)           */
/* ------------------------------------------------------------------ */

/** @returns {{id: string, updatedAt: string}[]} */
function readIndex() {
  const index = getJSON(KEYS.draftIndex, []);
  return Array.isArray(index) ? index.filter((e) => e && typeof e.id === 'string') : [];
}

/**
 * @param {string} draftId
 * @param {string} updatedAt
 */
function touchIndex(draftId, updatedAt) {
  const index = readIndex().filter((entry) => entry.id !== draftId);
  index.unshift({ id: draftId, updatedAt });
  setJSON(KEYS.draftIndex, index.slice(0, MAX_DRAFT_INDEX));
}

/**
 * Delete the N least-recently-updated drafts. Used only when storage is full.
 * @param {number} count
 */
function pruneOldDrafts(count) {
  const index = readIndex();
  if (index.length === 0) return;

  const victims = index.slice(-count);
  victims.forEach((entry) => {
    memory.delete(KEYS.draft(entry.id));
    if (store) {
      try {
        store.removeItem(KEYS.draft(entry.id));
      } catch (err) {
        /* ignore */
      }
    }
  });

  const survivors = index.slice(0, Math.max(0, index.length - victims.length));
  if (store) {
    try {
      store.setItem(KEYS.draftIndex, JSON.stringify(survivors));
    } catch (err) {
      /* ignore — the index is a convenience, not critical data */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Drafts                                                              */
/* ------------------------------------------------------------------ */

/**
 * Save a draft immediately.
 * @param {string} draftId
 * @param {object} data
 * @returns {boolean} true if written to localStorage
 */
export function saveDraft(draftId, data) {
  if (!draftId) {
    console.warn('[storage] saveDraft called without a draftId.');
    return false;
  }

  const record = {
    v: DRAFT_FORMAT_VERSION,
    updatedAt: new Date().toISOString(),
    data,
  };

  const serialised = JSON.stringify(record);
  if (serialised.length > MAX_DRAFT_BYTES) {
    console.warn(
      `[storage] Draft "${draftId}" is ${(serialised.length / 1024).toFixed(0)} KB. ` +
        'Photos must be stored in R2, never as base64 in a draft.'
    );
  }

  const ok = rawSet(KEYS.draft(draftId), serialised);
  if (ok) {
    touchIndex(draftId, record.updatedAt);
    setLastDraft(draftId);
  }
  return ok;
}

/**
 * Load a draft's `data` object.
 * @param {string} draftId
 * @returns {object|null}
 */
export function loadDraft(draftId) {
  if (!draftId) return null;

  const raw = rawGet(KEYS.draft(draftId));
  if (raw === null) return null;

  try {
    const parsed = JSON.parse(raw);
    // Current format: { v, updatedAt, data }
    if (parsed && typeof parsed === 'object' && 'data' in parsed && 'v' in parsed) {
      return parsed.data;
    }
    // Unknown/legacy shape: hand it back as-is rather than losing data.
    return parsed;
  } catch (err) {
    console.warn(`[storage] Could not parse draft "${draftId}".`, err);
    return null;
  }
}

/**
 * Load the full record (data + updatedAt). Useful for "resume editing" UI.
 * @param {string} draftId
 * @returns {{ data: object, updatedAt: string|null }|null}
 */
export function loadDraftRecord(draftId) {
  if (!draftId) return null;

  const raw = rawGet(KEYS.draft(draftId));
  if (raw === null) return null;

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'data' in parsed) {
      return { data: parsed.data, updatedAt: parsed.updatedAt || null };
    }
    return { data: parsed, updatedAt: null };
  } catch (err) {
    return null;
  }
}

/**
 * @param {string} draftId
 * @returns {boolean} true if a draft existed
 */
export function hasDraft(draftId) {
  return draftId ? rawGet(KEYS.draft(draftId)) !== null : false;
}

/**
 * @param {string} draftId
 */
export function clearDraft(draftId) {
  if (!draftId) return;

  rawRemove(KEYS.draft(draftId));

  const index = readIndex().filter((entry) => entry.id !== draftId);
  setJSON(KEYS.draftIndex, index);

  if (getLastDraft() === draftId) rawRemove(KEYS.lastDraft);

  cancelScheduledSave(draftId);
  pendingDrafts.delete(draftId);
}

/** @returns {{id: string, updatedAt: string}[]} Newest first. */
export function listDrafts() {
  return readIndex();
}

/* ------------------------------------------------------------------ */
/* "Last draft" pointer                                                */
/* ------------------------------------------------------------------ */

/** @param {string} draftId */
export function setLastDraft(draftId) {
  if (!draftId) return;
  rawSet(KEYS.lastDraft, draftId);
}

/** @returns {string|null} */
export function getLastDraft() {
  return rawGet(KEYS.lastDraft);
}

/* ------------------------------------------------------------------ */
/* Debounced auto-save                                                 */
/* ------------------------------------------------------------------ */

/** @type {Map<string, ReturnType<typeof setTimeout>>} */
const saveTimers = new Map();

/** @type {Map<string, object>} latest un-saved data per draft */
const pendingDrafts = new Map();

/**
 * Queue a draft save. Repeated calls within `delay` ms replace the previous
 * timer, so typing quickly writes to storage only once.
 *
 * @param {string} draftId
 * @param {object} data
 * @param {number} [delay=500]
 */
export function scheduleDraftSave(draftId, data, delay = DEFAULT_SAVE_DELAY) {
  if (!draftId) return;

  pendingDrafts.set(draftId, data);

  const existing = saveTimers.get(draftId);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(() => {
    saveTimers.delete(draftId);
    flushDraft(draftId);
  }, delay);

  saveTimers.set(draftId, timer);
}

/**
 * Write any pending data for a draft right now.
 * @param {string} draftId
 * @returns {boolean} true if something was written
 */
export function flushDraft(draftId) {
  const timer = saveTimers.get(draftId);
  if (timer) {
    clearTimeout(timer);
    saveTimers.delete(draftId);
  }

  if (!pendingDrafts.has(draftId)) return false;

  const data = pendingDrafts.get(draftId);
  pendingDrafts.delete(draftId);
  return saveDraft(draftId, data);
}

/** Write every pending draft immediately. */
export function flushAllDrafts() {
  Array.from(pendingDrafts.keys()).forEach((draftId) => flushDraft(draftId));
}

/** @param {string} draftId */
export function cancelScheduledSave(draftId) {
  const timer = saveTimers.get(draftId);
  if (timer) {
    clearTimeout(timer);
    saveTimers.delete(draftId);
  }
}

/* ------------------------------------------------------------------ */
/* Recently viewed live sites                                          */
/* ------------------------------------------------------------------ */

/**
 * @param {{slug: string, template?: string, occasion?: string, title?: string}} site
 */
export function addRecentSite(site) {
  if (!site || !site.slug) return;

  const entry = {
    slug: String(site.slug),
    template: site.template || null,
    occasion: site.occasion || null,
    title: site.title || null,
    viewedAt: new Date().toISOString(),
  };

  const existing = getRecentSites().filter((item) => item.slug !== entry.slug);
  existing.unshift(entry);
  setJSON(KEYS.recentSites, existing.slice(0, MAX_RECENT_SITES));
}

/** @returns {Array<{slug: string, template: string|null, occasion: string|null, title: string|null, viewedAt: string}>} */
export function getRecentSites() {
  const list = getJSON(KEYS.recentSites, []);
  return Array.isArray(list) ? list.filter((item) => item && typeof item.slug === 'string') : [];
}

export function clearRecentSites() {
  rawRemove(KEYS.recentSites);
}

/* ------------------------------------------------------------------ */
/* Language helpers (shared key with i18n.js)                          */
/* ------------------------------------------------------------------ */

/** @returns {string|null} */
export function getStoredLang() {
  return rawGet(KEYS.lang);
}

/** @param {string} lang */
export function setStoredLang(lang) {
  if (typeof lang !== 'string' || !lang) return;
  rawSet(KEYS.lang, lang);
}

/* ------------------------------------------------------------------ */
/* Housekeeping                                                        */
/* ------------------------------------------------------------------ */

/**
 * Remove every WishSite key from this browser. Handy for debugging.
 * Only touches keys we own — other localStorage data is left alone.
 */
export function clearAll() {
  memory.clear();

  if (!store) return;

  const doomed = [];
  try {
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key && (key.startsWith('wishsite:') || key === KEYS.lang)) doomed.push(key);
    }
  } catch (err) {
    console.warn('[storage] Could not enumerate localStorage.', err);
  }

  doomed.forEach((key) => {
    try {
      store.removeItem(key);
    } catch (err) {
      /* ignore */
    }
  });

  saveTimers.forEach((timer) => clearTimeout(timer));
  saveTimers.clear();
  pendingDrafts.clear();
}

/** @returns {{ bytes: number, drafts: number, persistent: boolean }} */
export function estimateUsage() {
  let bytes = 0;
  let drafts = 0;

  if (store) {
    try {
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (!key || !(key.startsWith('wishsite:') || key === KEYS.lang)) continue;
        const value = store.getItem(key) || '';
        bytes += key.length + value.length;
        if (key.startsWith(`${NS}:draft:`)) drafts += 1;
      }
    } catch (err) {
      /* ignore */
    }
  } else {
    memory.forEach((value, key) => {
      bytes += key.length + value.length;
      if (key.startsWith(`${NS}:draft:`)) drafts += 1;
    });
  }

  return { bytes, drafts, persistent: isAvailable() };
}

/* ------------------------------------------------------------------ */
/* Flush pending saves when the page is being hidden or unloaded       */
/* ------------------------------------------------------------------ */

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushAllDrafts);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushAllDrafts();
  });
}

/* ------------------------------------------------------------------ */
/* Globals                                                             */
/* ------------------------------------------------------------------ */

const Storage = {
  KEYS,
  isAvailable,
  getJSON,
  setJSON,
  saveDraft,
  loadDraft,
  loadDraftRecord,
  hasDraft,
  clearDraft,
  listDrafts,
  setLastDraft,
  getLastDraft,
  scheduleDraftSave,
  flushDraft,
  flushAllDrafts,
  cancelScheduledSave,
  addRecentSite,
  getRecentSites,
  clearRecentSites,
  getStoredLang,
  setStoredLang,
  clearAll,
  estimateUsage,
};

if (typeof window !== 'undefined') {
  window.Storage = Storage;
}

export default Storage;