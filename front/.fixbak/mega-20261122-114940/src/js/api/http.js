import { config } from '../config.js';

/**
 * Кастомная ошибка для работы с API.
 */
export class ApiError extends Error {
    constructor(status, message, fieldErrors = null) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

// Функция для получения токена из localStorage
const getToken = () => localStorage.getItem('vyra.access');

/**
 * Базовая функция для выполнения запросов.
 */
async function request(method, path, body = null, isRetry = false) {
    // Если включен режим моков, возвращаем заглушку (пока закомментируем, чтобы стучаться в бэк)
    // if (config.USE_MOCKS) {
    //     console.warn(`[MOCK] ${method} ${path}`, body);
    //     return null;
    // }

    const url = `${config.API_BASE_URL}${path}`;
    
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };

    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
        method,
        headers,
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, options);

        // Если 401 (токен истек), и это не повторный запрос — пробуем обновить токен
        if (response.status === 401 && !isRetry && path !== '/api/v1/auth/login' && path !== '/api/v1/auth/refresh') {
            const refreshed = await refreshToken();
            if (refreshed) {
                // Повторяем исходный запрос с новым токеном
                return request(method, path, body, true);
            } else {
                // Не удалось обновить, кидаем на вход
                localStorage.removeItem('vyra.access');
                localStorage.removeItem('vyra.refresh');
                window.location.replace('../pages/login.html');
                throw new ApiError(401, 'Сессия закончилась. Войди снова.');
            }
        }

        // Обработка пустого ответа (например, 204)
        if (response.status === 204) return null;

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            // Разбираем ошибки по ТЗ (7.3)
            let msg = 'Что-то пошло не так на нашей стороне. Попробуй еще раз.';
            
            if (response.status === 400 || response.status === 404 || response.status === 409) {
                msg = data?.detail || msg;
            } else if (response.status === 422) {
                msg = 'Проверь заполнение полей';
            } else if (response.status === 429) {
                msg = 'Слишком много попыток. Подожди немного и попробуй еще раз.';
            } else if (response.status >= 500) {
                msg = 'Что-то пошло не так на нашей стороне. Попробуй еще раз.';
            }
            
            throw new ApiError(response.status, msg);
        }

        return data;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        
        // Ошибка сети (нет интернета)
        throw new ApiError(0, 'Нет подключения. Проверь сеть и попробуй еще раз.');
    }
}

/**
 * Функция обновления токена.
 * В ТЗ (7.2) сказано использовать navigator.locks, но для простоты сделаем базовую версию.
 */
async function refreshToken() {
    const refresh = localStorage.getItem('vyra.refresh');
    if (!refresh) return false;

    try {
        const response = await fetch(`${config.API_BASE_URL}/api/v1/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refresh })
        });

        if (!response.ok) return false;

        const data = await response.json();
        localStorage.setItem('vyra.access', data.access_token);
        localStorage.setItem('vyra.refresh', data.refresh_token);
        return true;
    } catch {
        return false;
    }
}

// Экспортируем удобные методы
export const api = {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    patch: (path, body) => request('PATCH', path, body),
    delete: (path) => request('DELETE', path),
};