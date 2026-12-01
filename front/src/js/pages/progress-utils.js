import { parseApiDateTime, toIsoDate, weekRange } from '../utils/dates.js';
import {
    formatDayMonth,
    formatKg,
    formatMinutes,
    formatNumber,
    formatSigned,
} from '../utils/format.js';

/** Границы веса: ТЗ 12.2 (вопрос лиду, по умолчанию 30–300 кг). */
export const WEIGHT_LIMITS = { min: 30, max: 300 };

/** Границы замеров в см. В ТЗ и API их нет: значения по умолчанию, вопрос лиду. */
export const MEASUREMENT_LIMITS = { min: 10, max: 300 };

/** Семь необязательных полей замеров (ТЗ 12.2). Единицы: сантиметры (вопрос лиду). */
export const MEASUREMENT_FIELDS = [
    { key: 'chest', label: 'Грудь' },
    { key: 'waist', label: 'Талия' },
    { key: 'hips', label: 'Бёдра' },
    { key: 'biceps', label: 'Бицепс' },
    { key: 'thigh', label: 'Бедро' },
    { key: 'forearm', label: 'Предплечье' },
    { key: 'calf', label: 'Голень' },
];

export const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

const round1 = (n) => {
    const r = Math.round(n * 10) / 10;
    return Object.is(r, -0) ? 0 : r;
};

/** Число с запятой или точкой, до двух знаков. На сервер уходит число с точкой (ТЗ 7.4). */
export function parseNumber(text) {
    const raw = String(text ?? '')
        .trim()
        .replace(/\s/g, '');
    if (!raw) return { empty: true, value: NaN };
    if (!/^\d+([.,]\d{1,2})?$/.test(raw)) return { empty: false, value: NaN };
    return { empty: false, value: Number(raw.replace(',', '.')) };
}

/** Проверка поля «Вес, кг». */
export function validateWeight(text) {
    const { empty, value } = parseNumber(text);
    if (empty) return { value: NaN, error: 'Введи вес.' };
    if (Number.isNaN(value)) return { value: NaN, error: 'Введи вес числом, например 68,4.' };
    if (value < WEIGHT_LIMITS.min || value > WEIGHT_LIMITS.max) {
        return { value: NaN, error: `Вес от ${WEIGHT_LIMITS.min} до ${WEIGHT_LIMITS.max} кг.` };
    }
    return { value, error: '' };
}

/**
 * Проверка формы замеров: поля необязательные, но заполнено должно быть хотя бы одно.
 * @param {Record<string, string>} values - сырой ввод по ключам полей
 * @returns {{payload: object, errors: Record<string, string>, formError: string}}
 */
export function validateMeasurements(values) {
    const payload = {};
    const errors = {};
    for (const { key } of MEASUREMENT_FIELDS) {
        const { empty, value } = parseNumber(values[key]);
        if (empty) continue;
        if (Number.isNaN(value)) errors[key] = 'Введи число, например 82,5.';
        else if (value < MEASUREMENT_LIMITS.min || value > MEASUREMENT_LIMITS.max) {
            errors[key] = `От ${MEASUREMENT_LIMITS.min} до ${MEASUREMENT_LIMITS.max} см.`;
        } else payload[key] = value;
    }
    const formError =
        Object.keys(errors).length === 0 && Object.keys(payload).length === 0
            ? 'Заполни хотя бы одно измерение.'
            : '';
    return { payload, errors, formError };
}

/** Запись веса из ответа API в удобную форму. Вес может прийти строкой (Decimal). */
export function normalizeWeight(item) {
    const at = parseApiDateTime(item.recorded_at ?? item.created_at);
    return {
        id: item.id,
        weight: Number(item.weight),
        at,
        day: Number.isNaN(at.getTime()) ? '' : toIsoDate(at),
    };
}

/** Запись замеров: только числовые поля, дата по локальному дню. */
export function normalizeMeasurement(item) {
    const at = parseApiDateTime(item.recorded_at ?? item.created_at);
    const values = {};
    for (const { key } of MEASUREMENT_FIELDS) {
        const number = Number(item[key]);
        if (
            item[key] !== null &&
            item[key] !== undefined &&
            item[key] !== '' &&
            !Number.isNaN(number)
        ) {
            values[key] = number;
        }
    }
    return { id: item.id, at, day: Number.isNaN(at.getTime()) ? '' : toIsoDate(at), values };
}

/** Порядок сортировки списка бэкендом не гарантирован (вопрос ТЗ), поэтому сортируем сами. */
export function sortNewestFirst(list) {
    return [...list].sort((a, b) => b.at - a.at || Number(b.id) - Number(a.id));
}

/** Изменение: последняя запись минус предыдущая, null если записей меньше двух. */
export function weightDelta(sorted) {
    if (sorted.length < 2) return null;
    return round1(sorted[0].weight - sorted[1].weight);
}

/** Ось графика: шаг 0,5, границы по данным с округлением наружу (ТЗ 12.2). */
export function axisRange(values) {
    const nums = values.filter((v) => typeof v === 'number' && !Number.isNaN(v));
    if (nums.length === 0) return { yMin: null, yMax: null, step: 0.5 };
    let yMin = Math.floor(Math.min(...nums) / 0.5) * 0.5;
    let yMax = Math.ceil(Math.max(...nums) / 0.5) * 0.5;
    if (yMin === yMax) {
        yMin -= 0.5;
        yMax += 0.5;
    }
    return { yMin, yMax, step: 0.5 };
}

/** Подпись графика: «кг · диапазон 68–69 · демо» (суффикс только в демо-режиме). */
export function rangeCaption({ yMin, yMax }, { demo = false } = {}) {
    const base = yMin === null ? 'кг' : `кг · диапазон ${formatNumber(yMin)}–${formatNumber(yMax)}`;
    return demo ? `${base} · демо` : base;
}

/** Подзаголовок экрана: на desktop и mobile тексты разные (ТЗ 12.2). */
export function progressSubtitle({ desktop, demo }) {
    if (desktop) return 'Вес и измерения · изменения без оценочных суждений';
    return demo ? 'Вес и измерения · демо-данные' : 'Вес и измерения';
}

/** Карточка «ПРОДОЛЖИТЕЛЬНОСТЬ»: последняя ночь из записи сна бэкенда (длительность считает бэкенд). */
export function durationCardView(sleep) {
    if (!sleep) return { value: '—', note: 'Записей сна пока нет' };
    const crossed = String(sleep.bedtime) > String(sleep.wake_time);
    return {
        value: formatMinutes(Number(sleep.duration_minutes)),
        note: crossed
            ? 'Рассчитана с переходом через полночь'
            : 'Рассчитана по времени отбоя и подъёма',
    };
}

/** Ряд за текущую неделю (пн–вс): по последней записи каждого дня, null там, где записи нет. */
export function weeklySeries(sorted, now = new Date()) {
    const { from } = weekRange(now);
    const [y, m, d] = from.split('-').map(Number);
    const days = Array.from({ length: 7 }, (_, i) => toIsoDate(new Date(y, m - 1, d + i)));
    const latest = new Map();
    for (const entry of sorted)
        if (entry.day && !latest.has(entry.day)) latest.set(entry.day, entry);
    const values = days.map((day) => (latest.has(day) ? latest.get(day).weight : null));
    const tooltips = days.map((day, i) =>
        values[i] === null ? '' : `${formatKg(values[i])} · ${formatDayMonth(day)}`
    );
    return { labels: WEEKDAYS, days, values, tooltips, ...axisRange(values) };
}

/** Текстовая замена графика для скринридера и для случая без Chart.js. */
export function seriesSummary({ labels, values }) {
    const parts = labels.map((label, i) =>
        values[i] === null ? null : `${label} ${formatKg(values[i])}`
    );
    const filled = parts.filter(Boolean);
    return filled.length ? `Вес за неделю: ${filled.join(', ')}` : 'За эту неделю записей веса нет';
}

export function lastWeightTitle(entry) {
    return `ПОСЛЕДНИЙ ВЕС · ${formatDayMonth(entry.day).toUpperCase()}`;
}

/** Изменение подаётся нейтрально, без цвета и стрелок (ТЗ 12.2). */
export function deltaText(delta) {
    return `${formatSigned(delta, 'кг')} к предыдущей записи`;
}

export function weightRowText(entry) {
    return `${formatDayMonth(entry.day)} · ${formatKg(entry.weight)}`;
}

export function formatCm(value) {
    return `${formatNumber(value)} см`;
}

/** «Грудь 98 см · Талия 82 см» по заполненным полям. */
export function measurementSummary(measurement) {
    return MEASUREMENT_FIELDS.filter(({ key }) => key in measurement.values)
        .map(({ key, label }) => `${label} ${formatCm(measurement.values[key])}`)
        .join(' · ');
}
