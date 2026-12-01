/**
 * Конфигурация приложения.
 * Значения берутся из этого файла, а не хардкодятся в других местах.
 */
// Статические dev-серверы фронтенда (Live Server, python -m http.server) не проксируют API,
// поэтому там backend адресуется напрямую. На любом другом origin (Nginx из Docker, один
// origin для сайта и API) используются относительные пути /api/v1/...
const DEV_STATIC_PORTS = ['5500', '5501'];
const API_BASE_URL = DEV_STATIC_PORTS.includes(globalThis.location?.port) ? 'http://127.0.0.1:8000' : '';

export const config = {
    // Базовый URL бэкенда: '' = тот же origin (через Nginx), иначе FastAPI на порту 8000.
    API_BASE_URL,
    
    BRAND_NAME: 'Спорт и учёба',
    
    // false: страницы работают с настоящим backend. true: локальные демо-данные без сервера
    // (хранятся в sessionStorage вкладки). DEMO_MODE только показывает плашки «Демо» и
    // подставляет демонстрационные значения в формы.
    DEMO_MODE: false,
    USE_MOCKS: false,

    // Настройки пароля (из ТЗ 7.2)
    MIN_PASSWORD_LENGTH: 10,
    MAX_PASSWORD_LENGTH: 128,

    // Флаги для будущих фич
    FEATURES: {
        EDIT_PROFILE: false,
        DELETE_ACCOUNT: false
    }
};