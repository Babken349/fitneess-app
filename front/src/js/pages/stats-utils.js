import { addDays, eachDay, monthRange, weekRange } from '../utils/dates.js';
import {
    formatDayMonth,
    formatDayMonthShort,
    formatHours,
    formatMinutes,
    formatMinutesOnly,
    formatNumber,
    formatPeriodRange,
} from '../utils/format.js';

export const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

/** Варианты меню «Период» по режиму (ТЗ 12.3). */
export const PERIOD_OPTIONS = {
    week: [
        { value: 'this-week', label: 'Эта неделя' },
        { value: 'last-week', label: 'Прошлая неделя' },
    ],
    month: [
        { value: 'this-month', label: 'Этот месяц' },
        { value: 'last-month', label: 'Прошлый месяц' },
    ],
};

/** Режим по значению периода. */
export const modeOf = (period) => (period.endsWith('month') ? 'month' : 'week');

/**
 * Границы периода и режим по его названию.
 * @param {'this-week'|'last-week'|'this-month'|'last-month'} period
 * @param {Date} [now]
 * @returns {{from: string, to: string, mode: 'week'|'month'}}
 */
export function resolvePeriod(period, now = new Date()) {
    if (period === 'last-week') {
        const { from } = weekRange(now);
        const start = addDays(from, -7);
        return { from: start, to: addDays(start, 6), mode: 'week' };
    }
    if (period === 'this-month') return { ...monthRange(now), mode: 'month' };
    if (period === 'last-month') {
        return { ...monthRange(new Date(now.getFullYear(), now.getMonth() - 1, 1)), mode: 'month' };
    }
    return { ...weekRange(now), mode: 'week' };
}

/** Подзаголовок: «12–18 октября · неделя». */
export function periodSubtitle({ from, to, mode }) {
    return `${formatPeriodRange(from, to)} · ${mode === 'month' ? 'месяц' : 'неделя'}`;
}

/** Подписи оси X: ПН…ВС для недели, «5 окт» через каждые 5 дней для месяца. */
export function axisLabels(days, mode) {
    if (mode === 'week') return days.map((_, index) => WEEKDAYS[index % 7]);
    return days.map((day) => formatDayMonthShort(day));
}

export const labelEvery = (mode) => (mode === 'month' ? 5 : 1);

/** Ось активности: сетка 0, 30, 60; растёт кратно 30, если значения больше 60. */
export function activityAxis(values) {
    const max = Math.max(0, ...values.filter((v) => typeof v === 'number'));
    return { yMax: Math.max(60, Math.ceil(max / 30) * 30), step: 30 };
}

/** Ось сна: сетка 0, 4,5, 9; растёт кратно 4,5, если значения больше 9. */
export function sleepAxis(values) {
    const max = Math.max(0, ...values.filter((v) => typeof v === 'number'));
    return { yMax: Math.max(9, Math.ceil(max / 4.5) * 4.5), step: 4.5 };
}

/** Ряд активности по дням периода: минуты или null (нет записи). */
export function activitySeries(items, { from, to, mode, every }) {
    const byDate = new Map(items.map((item) => [item.date, item.minutes]));
    const days = eachDay(from, to);
    const values = days.map((day) =>
        typeof byDate.get(day) === 'number' ? byDate.get(day) : null
    );
    return {
        days,
        values,
        labels: axisLabels(days, mode),
        labelEvery: every ?? labelEvery(mode),
        tooltips: days.map((day, i) =>
            values[i] === null ? '' : `${formatMinutesOnly(values[i])} · ${formatDayMonth(day)}`
        ),
        ...activityAxis(values),
    };
}

/** Ряд сна по ночам: часы (из duration_minutes бэкенда) или null. Если за дату две записи, берём последнюю. */
export function sleepSeries(entries, { from, to, mode, every }) {
    const byDate = new Map();
    for (const entry of entries) byDate.set(entry.sleep_date, Number(entry.duration_minutes));
    const days = eachDay(from, to);
    const minutes = days.map((day) =>
        byDate.has(day) && byDate.get(day) > 0 ? byDate.get(day) : null
    );
    const values = minutes.map((m) => (m === null ? null : Math.round((m / 60) * 100) / 100));
    return {
        days,
        values,
        labels: axisLabels(days, mode),
        labelEvery: every ?? labelEvery(mode),
        tooltips: days.map((day, i) =>
            minutes[i] === null ? '' : `${formatMinutes(minutes[i])} · ${formatDayMonth(day)}`
        ),
        ...sleepAxis(values),
    };
}

/** Подпись графика активности. */
export const activityCaption = () => 'мин / день · — нет записи';

/** Подпись графика сна: «ч / ночь · максимум 8,5» (максимум по данным периода). */
export function sleepCaption(values) {
    const nums = values.filter((v) => typeof v === 'number');
    return nums.length
        ? `ч / ночь · максимум ${formatNumber(Math.max(...nums))}`
        : 'ч / ночь · нет записей';
}

/** Текстовое описание графика для скринридера. */
export function seriesDescription(title, series, formatValue) {
    const filled = series.days
        .map((day, i) =>
            series.values[i] === null
                ? null
                : `${formatDayMonth(day)} ${formatValue(series.values[i])}`
        )
        .filter(Boolean);
    return filled.length ? `${title}: ${filled.join(', ')}` : `${title}: записей за период нет`;
}

export const formatSleepValue = (hours) => formatHours(hours);
export const formatActivityValue = (minutes) => formatMinutesOnly(minutes);

/** Строка карточки «Результаты тестов» (ТЗ 12.3). */
export function testsSummary(results) {
    if (results.length === 0)
        return 'Пока нет результатов. Добавь первый, и здесь появится динамика.';
    if (results.length === 1)
        return 'Пока один результат. Добавь ещё записи, чтобы увидеть динамику.';
    return `Результатов: ${results.length}. Динамика доступна в разделе результатов.`;
}
