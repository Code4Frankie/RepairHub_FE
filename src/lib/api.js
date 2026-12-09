// Base URL of the RepairHub backend, including /api/v1 (no trailing slash).
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, errors, code) {
    super(message);
    this.status = status;
    this.errors = errors || null; // [{ field, message }] for validation errors
    this.code = code || null;
  }
}

const TOKEN_KEY = 'repairhub_token';
const USER_KEY = 'repairhub_user';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/**
 * @param {string} path - e.g. '/requests'
 * @param {object} opts - { method, body, query }
 * Backend shape: { success: true, data, meta? } or { success: false, error: { code, message, details? } }
 */
export async function request(path, opts = {}) {
  const { method = 'GET', body, query } = opts;

  let url = `${API_BASE_URL}${path}`;
  if (query && Object.keys(query).length) {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== ''))
    );
    if ([...qs].length) url += `?${qs}`;
  }

  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  // For FormData the browser sets the multipart Content-Type (with boundary) itself.
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Could not reach the server. Check your connection, and that VITE_API_BASE_URL is correct and the site is allowed by the backend (CORS).',
      0
    );
  }

  let json;
  try {
    json = await res.json();
  } catch {
    throw new ApiError(`Server returned an unexpected response (${res.status}).`, res.status);
  }

  if (!json.success) {
    const err = json.error || {};
    if (res.status === 401 && !path.startsWith('/auth/')) {
      // Expired or invalid session: clear it and send the person to the login screen.
      clearToken();
      localStorage.removeItem(USER_KEY);
      window.location.assign('/login');
    }
    throw new ApiError(err.message || 'Request failed', res.status, err.details, err.code);
  }

  return { data: json.data, meta: json.meta };
}

export const api = {
  get: (path, query) => request(path, { method: 'GET', query }),
  post: (path, body = {}) => request(path, { method: 'POST', body }),
  patch: (path, body = {}) => request(path, { method: 'PATCH', body }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
