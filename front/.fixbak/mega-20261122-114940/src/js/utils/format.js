/**
 * Форматирование данных.
 * Все числа и даты в проекте проходят только через эти функции.
 */

export function formatMinutes(minutes) {
    if (minutes < 60) return `${minutes} мин`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h} ч` : `${h} ч ${m} мин`;
}

export function formatKg(kg) {
    return `${kg.toString().replace('.', ',')} кг`;
}

export function formatSigned(value, unit) {
    const sign = value > 0 ? '+' : value < 0 ? '\u2212' : ''; // U+2212
    const absVal = Math.abs(value).toString().replace('.', ',');
    return `${sign}${absVal} ${unit}`;
}

export function formatDate(dateString) {
    // Превращает '2026-10-16' в '16 октября 2026'
    const d = new Date(dateString);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}