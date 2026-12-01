import { api } from './http.js';
import { config } from '../config.js';

/**
 * Авторизация (ТЗ 7.2, 9.3). Токены читают и пишут только auth.js и http.js.
 * Пути сверены с бэкендом: /api/v1/auth/*, /api/v1/users/register, /api/v1/users/me.
 */
const ACCESS_KEY = 'vyra.access';
const REFRESH_KEY = 'vyra.refresh';

let profileCache = null;

function loginUrl() {
  return window.location.pathname.includes('/pages/') ? 'login.html' : 'pages/login.html';
}

function storeTokens(data) {
  localStorage.setItem(ACCESS_KEY, data.access_token);
  localStorage.setItem(REFRESH_KEY, data.refresh_token);
}

function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  profileCache = null;
}

/**
 * Вход. identifier это email или логин.
 * @param {string} identifier
 * @param {string} password
 */
export async function login(identifier, password) {
  const data = await api.post('/api/v1/auth/login', { identifier, password });
  storeTokens(data);
  profileCache = null;
  return data;
}

/**
 * Регистрация. Ответ 201 без токенов: после успеха страница вызывает login() теми же данными.
 * Бэкенд ждёт поле login (не username), поэтому принимаем оба имени.
 * @param {{login?: string, username?: string, email: string, password: string}} fields
 */
export function register({ login, username, email, password }) {
  return api.post('/api/v1/users/register', { login: login ?? username, email, password });
}

/** Выход на этом устройстве. Токены очищаются в любом случае, даже если запрос не дошёл. */
export async function logout() {
  const refresh = localStorage.getItem(REFRESH_KEY);
  try {
    if (refresh) await api.post('/api/v1/auth/logout', { refresh_token: refresh });
  } catch {
    // Сервер недоступен или токен уже недействителен: выходим локально всё равно.
  } finally {
    clearSession();
    window.location.replace(loginUrl());
  }
}

/**
 * Выход на всех устройствах. Если запрос не удался, сессию не очищаем и ошибку отдаём странице:
 * иначе пользователь думал бы, что чужие устройства отключены.
 */
export async function logoutAll() {
  await api.post('/api/v1/auth/logout-all');
  clearSession();
  window.location.replace(loginUrl());
}

/**
 * Запрос письма для сброса пароля: POST /api/v1/password-reset/forgot-password { email }.
 * @param {string} email
 */
export function requestPasswordReset(email) {
  return api.post('/api/v1/password-reset/forgot-password', { email });
}

/**
 * Установка нового пароля по токену из письма: POST /api/v1/password-reset/reset-password { token, new_password }.
 * @param {string} token
 * @param {string} newPassword
 */
export function resetPassword(token, newPassword) {
  return api.post('/api/v1/password-reset/reset-password', { token, new_password: newPassword });
}

/** Профиль текущего пользователя (GET /users/me), кэшируется до выхода. */
export async function getProfile({ force = false } = {}) {
  if (!profileCache || force) profileCache = await api.get('/api/v1/users/me');
  return profileCache;
}

/**
 * Охранник страниц: первой строкой защищённой страницы. Возвращает false, если пользователя
 * отправили на вход. В режиме моков (демо без бэкенда) страница доступна без входа.
 */
export function guard() {
  if (config.USE_MOCKS || localStorage.getItem(ACCESS_KEY)) return true;
  window.location.replace(loginUrl());
  return false;
}

/** Проверяет наличие access-токена. */
export function isLoggedIn() {
  return Boolean(localStorage.getItem(ACCESS_KEY));
}

/** Access-токен для чтения claims (роль в панели исследователя). Только чтение, токен наружу не отправляется. */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}
