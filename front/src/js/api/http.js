import { config } from '../config.js';

export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message); this.name = 'ApiError'; this.status = status; this.fieldErrors = fieldErrors;
  }
}

let refreshPromise = null;
const readAccess = () => localStorage.getItem('vyra.access');
const readRefresh = () => localStorage.getItem('vyra.refresh');
const AUTH_NO_REFRESH = ['/api/v1/auth/login', '/api/v1/auth/refresh', '/api/v1/password-reset/reset-password'];

function withParams(path, params) {
  if (!params || typeof params !== 'object') return path;
  // new URL(path) без базы бросает TypeError, поэтому строку запроса собираем сами.
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  const search = query.toString();
  return search ? `${path}${path.includes('?') ? '&' : '?'}${search}` : path;
}

function loginRedirect() {
  localStorage.removeItem('vyra.access'); localStorage.removeItem('vyra.refresh');
  const inPages = window.location.pathname.includes('/pages/');
  window.location.replace(inPages ? 'login.html' : 'pages/login.html');
}

async function refreshOnce() {
  if (refreshPromise) return refreshPromise;
  const accessBeforeWait = readAccess();
  refreshPromise = (async () => {
    const perform = async () => {
      const currentAccess = readAccess();
      if (currentAccess && currentAccess !== accessBeforeWait) return true;
      const refresh = readRefresh();
      if (!refresh) return false;
      try {
        const response = await fetch(`${config.API_BASE_URL}/api/v1/auth/refresh`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ refresh_token: refresh }),
        });
        if (!response.ok) return false;
        const data = await response.json();
        if (!data?.access_token || !data?.refresh_token) return false;
        localStorage.setItem('vyra.access', data.access_token);
        localStorage.setItem('vyra.refresh', data.refresh_token);
        return true;
      } catch { return false; }
    };
    try {
      if (navigator.locks?.request) return await navigator.locks.request('vyra-refresh', perform);
      return await perform();
    } catch { return false; }
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

function normalizeError(status, data) {
  let message = 'Что-то пошло не так на нашей стороне. Попробуй ещё раз.';
  const fieldErrors = {};
  if (status === 0) message = 'Нет подключения. Проверь сеть и попробуй ещё раз.';
  else if (status === 401) message = 'Сессия закончилась. Войди снова.';
  else if (status === 403) message = 'Нет доступа к этому разделу.';
  else if (status === 404) message = 'Не нашли такую запись. Вернись на главную.';
  else if (status === 409) message = 'Запись за эту дату уже есть.';
  else if (status === 422) message = 'Проверь заполнение полей.';
  else if (status === 429) message = 'Слишком много попыток. Подожди немного и попробуй ещё раз.';
  else if (status >= 400 && status < 500 && typeof data?.detail === 'string' && /[А-Яа-яЁё]/.test(data.detail)) message = data.detail;
  // Бэкенд на 400/404/409 отдаёт осмысленный русский detail («Email … уже занят»).
  // Для 401/403/5xx текст сервера пользователю не показываем (ТЗ 6.2).
  if ((status === 400 || status === 404 || status === 409)
    && typeof data?.detail === 'string' && /[А-Яа-яЁё]/.test(data.detail)) message = data.detail;
  if (Array.isArray(data?.detail)) {
    for (const item of data.detail) {
      const field = Array.isArray(item.loc) ? String(item.loc[item.loc.length - 1]) : 'form';
      fieldErrors[field] = item.msg || 'Проверь это поле.';
    }
  }
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) if (item?.field) fieldErrors[item.field] = item.message || 'Проверь это поле.';
  }
  return new ApiError(status, message, fieldErrors);
}

async function request(method, path, body = undefined, options = {}, retried = false) {
  const requestPath = withParams(path, options?.params);
  const headers = { Accept: 'application/json' };
  const token = readAccess();
  if (token) headers.Authorization = `Bearer ${token}`;
  const init = { method, headers };
  if (body !== undefined && body !== null) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  let response;
  try { response = await fetch(`${config.API_BASE_URL}${requestPath}`, init); }
  catch { throw normalizeError(0); }

  if (response.status === 401 && !retried && !AUTH_NO_REFRESH.includes(path)) {
    if (await refreshOnce()) return request(method, path, body, options, true);
    loginRedirect(); throw normalizeError(401);
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw normalizeError(response.status, data);
  return data;
}

export const api = {
  get: (path, options = {}) => request('GET', path, undefined, options),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};
