import { api } from './http.js';

/**
 * Логин пользователя.
 * @param {string} identifier - Email или логин
 * @param {string} password - Пароль
 */
export async function login(identifier, password) {
    const data = await api.post('/api/v1/auth/login', { identifier, password });
    
    // Сохраняем токены
    localStorage.setItem('vyra.access', data.access_token);
    localStorage.setItem('vyra.refresh', data.refresh_token);
    
    return data;
}

/**
 * Выход из системы.
 */
export async function logout() {
    const refresh = localStorage.getItem('vyra.refresh');
    
    try {
        if (refresh) {
            await api.post('/api/v1/auth/logout', { refresh_token: refresh });
        }
    } finally {
        // Очищаем токены в любом случае (даже если запрос упал)
        localStorage.removeItem('vyra.access');
        localStorage.removeItem('vyra.refresh');
        window.location.replace('../pages/login.html');
    }
}

/**
 * Охранник страниц.
 * Если токена нет — кидает на вход.
 */
export function guard() {
    if (!localStorage.getItem('vyra.access')) {
        window.location.replace('../pages/login.html');
    }
}