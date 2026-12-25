/**
 * Step 23 — public/assets/js/core/api.js
 * Unified fetch wrapper matching WishSite's real Cloudflare Pages Functions routes.
 */

const DEFAULT_TIMEOUT = 12000;
const UPLOAD_TIMEOUT = 35000;
const RETRY_DELAY_MS = 350;

const FRIENDLY_MESSAGES = {
  400: 'Please check your details and try again.',
  401: 'Your session expired. Please refresh.',
  403: 'This action is not allowed right now.',
  404: 'We could not find what you were looking for.',
  413: 'That image is too large. Please pick a smaller photo.',
  415: 'Please upload a JPG, PNG, or WebP photo.',
  429: 'Too many requests — please wait a moment.',
  500: 'Something went wrong on our side. Please retry.',
  503: 'This feature is temporarily unavailable. Please try again shortly.',
};

export class ApiError extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = typeof opts.status === 'number' ? opts.status : 0;
    this.code = opts.code || 'unknown';
    this.details = opts.details === undefined ? null : opts.details;
    this.kind = opts.kind || 'unknown';
  }
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function extractMessage(data, status) {
  if (data && typeof data === 'object') {
    if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
    if (data.error && typeof data.error.message === 'string') return data.error.message;
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
  }
  return FRIENDLY_MESSAGES[status] || `Request failed (HTTP ${status})`;
}

export async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    timeout = DEFAULT_TIMEOUT,
    retries,
  } = options;
  const upper = method.toUpperCase();
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = { Accept: 'application/json', ...headers };
  let payload = body;

  if (body !== undefined && body !== null && !isForm && typeof body !== 'string') {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const maxRetries = typeof retries === 'number' ? retries : upper === 'GET' ? 1 : 0;
  let attempt = 0;

  for (;;) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeout);

    try {
      const res = await fetch(path, {
        method: upper,
        headers: finalHeaders,
        body: payload,
        signal: controller.signal,
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const ct = res.headers.get('content-type') || '';
      const data = ct.includes('application/json') ? await res.json().catch(() => null) : await res.text().catch(() => null);
      if (!res.ok) {
        throw new ApiError(extractMessage(data, res.status), {
          status: res.status,
          code: (data && data.code) || `http_${res.status}`,
          details: data,
          kind: 'http',
        });
      }
      return data;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      const isAbort = err && err.name === 'AbortError';
      if (isAbort && timedOut) {
        throw new ApiError('Request timed out. Please check your internet and retry.', { kind: 'timeout' });
      }
      if (!isAbort && attempt < maxRetries) {
        attempt += 1;
        await delay(RETRY_DELAY_MS * attempt);
        continue;
      }
      throw new ApiError('Network error — please check your internet connection.', { kind: 'network', details: err });
    } finally {
      clearTimeout(timer);
    }
  }
}

export const saveDraft = (payload) => request('/api/drafts', { method: 'POST', body: payload });
export const getDraft = (draftId) => request(`/api/drafts/${encodeURIComponent(draftId)}`);
export const getSite = (slug) => request(`/api/site/${encodeURIComponent(slug)}`);
export const publishDraftDev = (draftId) => request('/api/publish', { method: 'POST', body: { draftId } });
export const createPayOrder = (draftId, promoCode = '') => request('/api/pay/order', { method: 'POST', body: { draftId, promoCode } });
export const verifyPayment = (payload) => request('/api/pay/verify', { method: 'POST', body: payload });
export const getManagedSite = (token) => request(`/api/manage/${encodeURIComponent(token)}`);
export const updateManagedSite = (token, patch) => request(`/api/manage/${encodeURIComponent(token)}`, { method: 'PATCH', body: patch });
export const deleteManagedSite = (token) => request(`/api/manage/${encodeURIComponent(token)}`, { method: 'DELETE' });
export const getGuestbook = (slug) => request(`/api/guestbook/${encodeURIComponent(slug)}`);
export const postGuestbook = (slug, entry) => request(`/api/guestbook/${encodeURIComponent(slug)}`, { method: 'POST', body: entry });
export const deleteGuestbookEntry = (slug, token, entryId) =>
  request(`/api/guestbook/${encodeURIComponent(slug)}?token=${encodeURIComponent(token)}&entryId=${encodeURIComponent(entryId)}`, { method: 'DELETE' });

export function uploadPhoto(blob, filename = 'photo.jpg') {
  const form = new FormData();
  form.append('file', blob, filename);
  return request('/api/photos', { method: 'POST', body: form, timeout: UPLOAD_TIMEOUT });
}

const Api = {
  request,
  ApiError,
  saveDraft,
  getDraft,
  getSite,
  publishDraftDev,
  createPayOrder,
  verifyPayment,
  getManagedSite,
  updateManagedSite,
  deleteManagedSite,
  getGuestbook,
  postGuestbook,
  deleteGuestbookEntry,
  uploadPhoto,
};

if (typeof window !== 'undefined') window.Api = Api;
export default Api;
