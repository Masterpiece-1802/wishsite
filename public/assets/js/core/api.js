/**
 * ✅ STEP 9 — public/assets/js/core/api.js
 * ---------------------------------------------------------------
 * Single fetch wrapper for every call to the Cloudflare backend.
 *
 * Backend routes this file expects (built in Step 19):
 *   POST   /api/create-draft          → { id, … }
 *   GET    /api/draft/:id             → { id, data, … }      functions/api/draft/[id].js
 *   PATCH  /api/draft/:id             → { ok: true }         functions/api/draft/[id].js
 *   POST   /api/upload-photo          → { key, url, … }      (multipart/form-data)
 *   POST   /api/checkout              → { orderId, amount, currency, keyId }
 *   GET    /api/site/:slug            → { site }
 *
 * Behaviour:
 *   • 10 s timeout (30 s for uploads) via AbortController.
 *   • JSON in / JSON out by default; FormData is sent untouched.
 *   • One automatic retry on network failure — GET/HEAD only, because
 *     retrying a POST could create a duplicate draft.
 *   • Every failure is an ApiError with .status, .code, .kind and a
 *     friendly .message you can show directly in a toast.
 * ---------------------------------------------------------------
 */

const DEFAULT_TIMEOUT = 10000;
const UPLOAD_TIMEOUT = 30000;
const RETRY_DELAY_MS = 400;

let baseUrl = ''; // '' means "same origin" — correct for Cloudflare Pages

/** Fallback copy when the server sends no useful message. */
const FRIENDLY_MESSAGES = {
  400: 'Something in that request did not look right. Please check and try again.',
  401: 'Your session has expired. Please refresh the page.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you were looking for.',
  409: 'That action conflicts with something that already exists.',
  413: 'That file is too large. Please use a smaller one.',
  422: 'Some of the details are invalid. Please check the form.',
  429: 'Too many requests — please wait a moment and try again.',
  500: 'Something went wrong on our side. Please try again.',
  502: 'Our server is having a moment. Please try again.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
  504: 'The request took too long on our side. Please try again.',
};

/* ------------------------------------------------------------------ */
/* ApiError                                                            */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  /**
   * @param {string} message  Human-readable, safe to show in a toast.
   * @param {{status?: number, code?: string, details?: unknown, url?: string,
   *          kind?: 'network'|'timeout'|'http'|'parse'|'abort'|'unknown'}} [opts]
   */
  constructor(message, opts = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = typeof opts.status === 'number' ? opts.status : 0;
    this.code = opts.code || 'unknown';
    this.details = opts.details === undefined ? null : opts.details;
    this.url = opts.url || '';
    this.kind = opts.kind || 'unknown';

    this.isNetwork = this.kind === 'network';
    this.isTimeout = this.kind === 'timeout';
    this.isAbort = this.kind === 'abort';
    this.isServer = this.status >= 500;
    this.isValidation = this.status === 400 || this.status === 422;
    this.isAuth = this.status === 401 || this.status === 403;
    this.isNotFound = this.status === 404;
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** @param {number} ms */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @param {string} path
 * @returns {string}
 */
function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${clean}`;
}

/**
 * Pull the most useful human message out of an error response body.
 * @param {unknown} data
 * @param {number} status
 * @returns {string}
 */
function extractMessage(data, status) {
  if (typeof data === 'string' && data.trim()) {
    return data.trim().slice(0, 300);
  }

  if (data && typeof data === 'object') {
    const candidates = [
      data.message,
      data.error && data.error.message,
      data.error,
      data.detail,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim()) return candidate;
    }
  }

  return FRIENDLY_MESSAGES[status] || `Request failed (HTTP ${status}).`;
}

/**
 * @param {unknown} data
 * @param {number} status
 * @returns {string}
 */
function extractCode(data, status) {
  if (data && typeof data === 'object') {
    if (typeof data.code === 'string') return data.code;
    if (data.error && typeof data.error.code === 'string') return data.error.code;
  }
  return `http_${status}`;
}

/* ------------------------------------------------------------------ */
/* The actual request                                                  */
/* ------------------------------------------------------------------ */

/**
 * Perform one fetch attempt with a timeout and abort support.
 * @param {string} url
 * @param {{method: string, headers: Record<string,string>, body: any,
 *          timeout: number, signal?: AbortSignal}} config
 * @returns {Promise<{response: Response, data: any}>}
 */
async function attempt(url, config) {
  const { method, headers, body, timeout, signal } = config;

  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeout);

  const onExternalAbort = () => controller.abort();

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new ApiError('Request cancelled.', { kind: 'abort', url });
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
      signal: controller.signal,
      credentials: 'same-origin',
      cache: 'no-store',
    });

    let data = null;

    if (response.status !== 204) {
      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (parseErr) {
          data = null;
        }
      } else {
        try {
          data = await response.text();
        } catch (readErr) {
          data = null;
        }
      }
    }

    if (!response.ok) {
      throw new ApiError(extractMessage(data, response.status), {
        status: response.status,
        code: extractCode(data, response.status),
        details: data,
        url,
        kind: 'http',
      });
    }

    return { response, data };
  } catch (err) {
    if (err instanceof ApiError) throw err;

    if (err && err.name === 'AbortError') {
      if (timedOut) {
        throw new ApiError(
          'That took too long. Please check your connection and try again.',
          { kind: 'timeout', url }
        );
      }
      throw new ApiError('Request cancelled.', { kind: 'abort', url });
    }

    // Anything else from fetch is a network-level failure.
    throw new ApiError('Network error — please check your internet connection.', {
      kind: 'network',
      url,
      details: err,
    });
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

/**
 * Core request function. Everything else in this file calls it.
 *
 * @param {string} path
 * @param {{
 *   method?: string,
 *   body?: any,
 *   headers?: Record<string,string>,
 *   timeout?: number,
 *   retries?: number,
 *   signal?: AbortSignal,
 *   raw?: boolean
 * }} [options]
 * @returns {Promise<any>}
 */
export async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    timeout = DEFAULT_TIMEOUT,
    signal,
    raw = false,
  } = options;

  const upperMethod = method.toUpperCase();
  const url = buildUrl(path);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = { Accept: 'application/json', ...headers };

  let payload = body;

  if (body !== undefined && body !== null && !isFormData) {
    const isBinary = typeof Blob !== 'undefined' && body instanceof Blob;
    const isString = typeof body === 'string';

    if (!isBinary && !isString) {
      finalHeaders['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
  }

  // Automatic retry is only safe for idempotent reads.
  const automaticRetries = upperMethod === 'GET' || upperMethod === 'HEAD' ? 1 : 0;
  const maxRetries =
    typeof options.retries === 'number' ? options.retries : automaticRetries;

  let attempts = 0;

  for (;;) {
    try {
      const { response, data } = await attempt(url, {
        method: upperMethod,
        headers: finalHeaders,
        body: payload,
        timeout,
        signal,
      });

      return raw ? response : data;
    } catch (err) {
      const retryable = err instanceof ApiError && err.isNetwork && !signal?.aborted;

      if (retryable && attempts < maxRetries) {
        attempts += 1;
        await delay(RETRY_DELAY_MS * attempts);
        continue;
      }

      throw err;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Verb shorthands                                                     */
/* ------------------------------------------------------------------ */

/** @param {string} path @param {object} [options] */
export function apiGet(path, options = {}) {
  return request(path, { ...options, method: 'GET' });
}

/** @param {string} path @param {any} [body] @param {object} [options] */
export function apiPost(path, body, options = {}) {
  return request(path, { ...options, method: 'POST', body });
}

/** @param {string} path @param {any} [body] @param {object} [options] */
export function apiPatch(path, body, options = {}) {
  return request(path, { ...options, method: 'PATCH', body });
}

/** @param {string} path @param {any} [body] @param {object} [options] */
export function apiDelete(path, body, options = {}) {
  return request(path, { ...options, method: 'DELETE', body });
}

/* ------------------------------------------------------------------ */
/* Endpoint wrappers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Create a new draft on the server.
 * @param {{occasion?: string, template?: string, relationship?: string,
 *          data?: object, tier?: string}} payload
 * @returns {Promise<{id: string, [key: string]: any}>}
 */
export function createDraft(payload) {
  return apiPost('/api/create-draft', payload);
}

/**
 * Fetch a draft (used by the preview page and by resume-editing).
 * @param {string} draftId
 * @returns {Promise<object>}
 */
export function getDraft(draftId) {
  return apiGet(`/api/draft/${encodeURIComponent(draftId)}`);
}

/**
 * Update an existing draft.
 * @param {string} draftId
 * @param {object} patch
 * @returns {Promise<object>}
 */
export function updateDraft(draftId, patch) {
  return apiPatch(`/api/draft/${encodeURIComponent(draftId)}`, patch);
}

/**
 * Upload one already-compressed photo (<200 KB) to R2.
 * @param {Blob} file   Output of compress.js
 * @param {{draftId?: string, index?: number, filename?: string}} [meta]
 * @returns {Promise<{key: string, url: string, [k: string]: any}>}
 */
export function uploadPhoto(file, meta = {}) {
  const form = new FormData();
  form.append('file', file, meta.filename || file.name || 'photo.jpg');

  if (meta.draftId) form.append('draftId', meta.draftId);
  if (meta.index !== undefined) form.append('index', String(meta.index));

  return request('/api/upload-photo', {
    method: 'POST',
    body: form,
    timeout: UPLOAD_TIMEOUT,
  });
}

/**
 * Start a Razorpay checkout for a draft.
 * @param {string} draftId
 * @param {'basic'|'standard'|'premium'} tier
 * @returns {Promise<{orderId: string, amount: number, currency: string, keyId: string}>}
 */
export function createCheckout(draftId, tier) {
  return apiPost('/api/checkout', { draftId, tier });
}

/**
 * Fetch a live site's public data.
 * @param {string} slug
 * @returns {Promise<object>}
 */
export function getSite(slug) {
  return apiGet(`/api/site/${encodeURIComponent(slug)}`);
}

/* ------------------------------------------------------------------ */
/* Configuration                                                       */
/* ------------------------------------------------------------------ */

/**
 * Point the client at a different origin (e.g. a staging Worker).
 * @param {{baseUrl?: string}} config
 */
export function configure(config = {}) {
  if (typeof config.baseUrl === 'string') {
    baseUrl = config.baseUrl.replace(/\/+$/, '');
  }
}

/* ------------------------------------------------------------------ */
/* Globals                                                             */
/* ------------------------------------------------------------------ */

const Api = {
  request,
  get: apiGet,
  post: apiPost,
  patch: apiPatch,
  delete: apiDelete,
  configure,
  ApiError,
  createDraft,
  getDraft,
  updateDraft,
  uploadPhoto,
  createCheckout,
  getSite,
};

if (typeof window !== 'undefined') {
  window.Api = Api;
}

export default Api;