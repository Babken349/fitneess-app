/**
 * Конфигурация приложения.
 * Значения берутся из этого файла, а не хардкодятся в других местах.
 */
export const config = {
    // Базовый URL. Пока ставим localhost:8000 (стандартный порт FastAPI).
    API_BASE_URL: 'http://localhost:8000', 
    
    BRAND_NAME: 'Спорт и учёба',
    
    // Пока true, значит мы используем моки из папки mocks/
    DEMO_MODE: true,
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