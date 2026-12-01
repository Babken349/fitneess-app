import { weekRange } from '../utils/dates.js';
import { formatDayMonth, formatMinutes, formatNumber, formatPeriodRange } from '../utils/format.js';

/** Малая выборка для пометки «Предварительный результат». Значение по умолчанию, вопрос лиду. */
export const SMALL_SAMPLE = 30;

export const INSUFFICIENT = 'Недостаточно данных для этой группы';
export const NO_CAUSALITY = 'Корреляция не доказывает причинность.';

/** Пункты левого меню ADM-1 (ТЗ 13.1). */
export const ADMIN_MENU = [
    { page: 'overview', label: 'Обзор' },
    { page: 'participants', label: 'Участники' },
    { page: 'activity', label: 'Активность' },
    { page: 'sleep', label: 'Сон' },
    { page: 'study', label: 'Подготовка' },
    { page: 'compare', label: 'Сравнения' },
    { page: 'correlations', label: 'Корреляции' },
    { page: 'quality', label: 'Качество данных' },
    { page: 'export', label: 'Экспорт CSV' },
];

export const ADMIN_PAGES = ADMIN_MENU.map((item) => item.page);

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Доступ: researcher и admin. null (токен не прочитать) пропускаем: решает бэкенд, ответом 403. */
export function canOpenPanel(role) {
    return role === null || role === 'researcher' || role === 'admin';
}

/** Проверка периода: начало не позже конца (ТЗ 13.1). */
export function validatePeriod(from, to) {
    if (!ISO.test(from ?? '') || !ISO.test(to ?? '')) return 'Укажи даты начала и конца периода.';
    if (from > to) return 'Начало периода не может быть позже конца.';
    return '';
}

/**
 * Период и страница из адреса (?page=&from=&to=). Без валидных дат берётся текущая неделя (ТЗ 13.2).
 * @param {string} search - location.search
 * @param {Date} [now]
 */
export function readQuery(search, now = new Date()) {
    const params = new URLSearchParams(search);
    const page = ADMIN_PAGES.includes(params.get('page')) ? params.get('page') : 'overview';
    const from = params.get('from');
    const to = params.get('to');
    const range = validatePeriod(from, to) ? weekRange(now) : { from, to };
    return { page, ...range };
}

/** Адрес страницы панели с периодом: ссылку можно отправить коллеге. */
export function adminUrl(page, { from, to }) {
    return `admin.html?page=${page}&from=${from}&to=${to}`;
}

/** «Период: 12–18 октября 2026». */
export function periodLine(from, to) {
    return `Период: ${formatPeriodRange(from, to)} ${to.slice(0, 4)}`;
}

/** «Демо-данные · 16 октября». */
export const demoBadge = (today) => `Демо-данные · ${formatDayMonth(today)}`;

/** Среднее время сна приходит с бэкенда в минутах (или null): только форматирование. */
export function averageSleepText(minutes) {
    return typeof minutes === 'number' ? formatMinutes(Math.round(minutes)) : '—';
}

/**
 * Корреляция из ответа бэкенда. rho и p_value могут быть null: так бэкенд помечает мало пар
 * или постоянные значения. Тогда «Недостаточно данных», а не ноль (ТЗ 13.1).
 * @param {{sample_size: number, rho: number|null, p_value: number|null}} correlation
 */
export function correlationView(correlation) {
    const size = correlation?.sample_size ?? 0;
    if (!correlation || correlation.rho === null || correlation.rho === undefined) {
        return { insufficient: true, message: INSUFFICIENT, size };
    }
    const p = correlation.p_value;
    return {
        insufficient: false,
        rho: formatNumber(Math.round(correlation.rho * 100) / 100),
        pValue:
            p === null || p === undefined
                ? '—'
                : formatNumber(p < 0.001 ? '< 0.001' : Math.round(p * 1000) / 1000),
        size,
        preliminary: size < SMALL_SAMPLE,
    };
}

/** Строка «Качество данных» (ТЗ 13.1): «Полнота: 78% · Пропуски: 22% · Записей с ошибками: 3». */
export function qualityLine(quality) {
    if (!quality) return '';
    return `Полнота: ${quality.completeness_percent}% · Пропуски: ${quality.missing_percent}% · Записей с ошибками: ${quality.error_records}`;
}

/** Шаг подписей оси X для произвольного периода: каждый день до 10 дней, затем 5 или 7. */
export function everyForDays(count) {
    if (count <= 10) return 1;
    return count <= 31 ? 5 : 7;
}

/** Текст CSV по заголовкам и строкам, с BOM, чтобы Excel не искажал кириллицу (ТЗ 13.4). */
export function toCsv(columns, rows) {
    const quote = (cell) =>
        /[",\n;]/.test(cell) ? `"${String(cell).replace(/"/g, '""')}"` : String(cell);
    const lines = [columns.map(quote).join(','), ...rows.map((row) => row.map(quote).join(','))];
    return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/** Имя файла выгрузки. */
export const csvFileName = (from, to) => `vyra-research-${from}_${to}.csv`;
