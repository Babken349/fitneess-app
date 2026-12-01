/**
 * Работа с датами (без учета часовых поясов, только локальные).
 */

export function todayLocal() {
    const now = new Date();
    return toIsoDate(now);
}

export function toIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}