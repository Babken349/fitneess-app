import {
    capitalize,
    formatDayMonth,
    formatLongDate,
    formatMinutes,
    formatMinutesOnly,
} from '../utils/format.js';

const EMPTY = '—';

/**
 * Подзаголовок главной (ТЗ 12.4): на mobile «Пятница, 16 октября · Привет, Саша»,
 * на desktop «Привет, Саша. Всё важное сегодня — в одном месте.»
 * @param {{desktop: boolean, name: string, date: string}} options - date в формате YYYY-MM-DD
 */
export function homeSubtitle({ desktop, name, date }) {
    if (desktop)
        return name
            ? `Привет, ${name}. Всё важное сегодня — в одном месте.`
            : 'Всё важное сегодня — в одном месте.';
    const day = capitalize(formatLongDate(date));
    return name ? `${day} · Привет, ${name}` : day;
}

const minutesOrDash = (value) =>
    typeof value === 'number' && value > 0 ? formatMinutesOnly(value) : EMPTY;

/**
 * Четыре карточки метрик. Нет данных: вместо числа «—», не ноль (ТЗ 12.4).
 * @param {object} dashboard - сводка за сегодня
 * @returns {{key: string, label: string, value: string}[]}
 */
export function metricCards(dashboard) {
    const { concentration, concentration_max: max = 5, last_test: test } = dashboard;
    return [
        {
            key: 'activity',
            label: 'Активность сегодня',
            value: minutesOrDash(dashboard.activity_minutes),
        },
        {
            key: 'study',
            label: 'Подготовка сегодня',
            value: minutesOrDash(dashboard.study_minutes),
        },
        {
            key: 'concentration',
            label: 'Концентрация',
            value: typeof concentration === 'number' ? `${concentration} из ${max}` : EMPTY,
        },
        {
            key: 'test',
            label: test ? `Тест · ${formatDayMonth(test.date)}` : 'Тест',
            value: test ? `${test.score} из ${test.max_score}` : EMPTY,
        },
    ];
}

/** Карточка «СОН · ПОСЛЕДНЯЯ НОЧЬ»: значение и дата, либо «—». */
export function sleepCard(sleep) {
    if (!sleep || !(sleep.minutes > 0)) return { value: EMPTY, date: '' };
    return { value: formatMinutes(sleep.minutes), date: formatDayMonth(sleep.date) };
}

/** Текст карточки «Результаты тестов» на desktop. */
export function testsCardText(test) {
    if (!test) return 'Пока нет результатов. Добавь первый, и здесь появится динамика.';
    return `${test.score} из ${test.max_score} · ${formatDayMonth(test.date)}`;
}

/** День без записей: блок «Сегодня» заменяется пустым состоянием. */
export const isEmptyDay = (dashboard) =>
    !Array.isArray(dashboard.records) || dashboard.records.length === 0;
