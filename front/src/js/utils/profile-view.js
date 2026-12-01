/**
 * Отображение данных профиля (UserResponse: login, display_name, role).
 * Файл нужен chrome.js и home.js; раньше его в проекте не было, из-за чего эти страницы не загружались.
 */

// Подписи для ролей. Точные значения UserRole в отчёте бэкенда не перечислены,
// поэтому сравниваем без учёта регистра, а всё незнакомое показываем как участника.
const ROLE_LABELS = {
    admin: 'Администратор',
    researcher: 'Исследователь',
};
const DEFAULT_ROLE_LABEL = 'Участник исследования';

/**
 * Имя для приветствия и сайдбара: display_name, если задан, иначе login.
 * @param {{display_name?: string|null, login?: string}|null|undefined} profile
 * @returns {string}
 */
export function displayName(profile) {
    const name = String(profile?.display_name ?? '').trim();
    return name || String(profile?.login ?? '').trim();
}

/**
 * Подпись роли в сайдбаре.
 * @param {string|null|undefined} role
 * @returns {string}
 */
export function roleLabel(role) {
    return ROLE_LABELS[String(role ?? '').toLowerCase()] ?? DEFAULT_ROLE_LABEL;
}
