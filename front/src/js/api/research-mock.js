import { eachDay } from '../utils/dates.js';
import { mockScenario } from './stats-mock.js';

// MOCK (Dev 4): демонстрационные агрегаты для панели исследователя, не данные исследования.
// Все числа приходят готовыми: клиент ничего не считает (ТЗ 13.2). Идентификаторы только псевдонимы.
// Сценарии: ?mock=empty (недостаточно данных) и ?mock=error (ошибка), как в api/stats-mock.js.

function failIfNeeded() {
    if (mockScenario() === 'error') {
        throw Object.assign(new Error('Что-то пошло не так на нашей стороне. Попробуй ещё раз.'), {
            status: 500,
            fieldErrors: {},
        });
    }
}

const hash = (text) => [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 11);
const ACTIVITY = [24, 28, 32, 36, 41];
const SLEEP_MINUTES = [420, 438, 450, 462, 480];

/** Средние по дням периода: активность (мин) и сон (минуты). Пропуск это null. */
export async function mockDailyAverages({ from, to }) {
    failIfNeeded();
    const empty = mockScenario() === 'empty';
    const days = eachDay(from, to);
    return {
        insufficient: empty,
        study: days.map((date) => ({
            date,
            minutes: empty || hash(`t${date}`) % 6 === 0 ? null : 60 + (hash(date) % 5) * 15,
        })),
        activity: days.map((date) => ({
            date,
            minutes: empty || hash(date) % 6 === 0 ? null : ACTIVITY[hash(date) % ACTIVITY.length],
        })),
        sleep: days
            .map((date) => ({
                sleep_date: date,
                duration_minutes:
                    empty || hash(`s${date}`) % 6 === 0
                        ? null
                        : SLEEP_MINUTES[hash(date) % SLEEP_MINUTES.length],
            }))
            .filter((entry) => entry.duration_minutes !== null),
    };
}

/** Сводные карточки обзора (активность и подготовка пока без эндпоинта). */
export async function mockOverviewCards() {
    failIfNeeded();
    if (mockScenario() === 'empty')
        return {
            activity_avg_minutes: null,
            study_avg_minutes: null,
            participants_total: null,
            participants_active: null,
        };
    return {
        activity_avg_minutes: 32,
        study_avg_minutes: 87,
        participants_total: 24,
        participants_active: 18,
    };
}

export async function mockParticipants() {
    failIfNeeded();
    if (mockScenario() === 'empty') return [];
    return Array.from({ length: 24 }, (_, index) => {
        const h = hash(`p${index}`);
        return {
            pseudonym: `P-${String(index + 1).padStart(3, '0')}`,
            active: h % 4 !== 0,
            entries: h % 4 === 0 ? 0 : 3 + (h % 9),
        };
    });
}

/** Сравнение по группам активности: число участников, среднее, медиана, разность средних с первой группой. */
export async function mockComparisons(kind) {
    failIfNeeded();
    if (mockScenario() === 'empty') return [];
    const unit = 'мин';
    return [
        {
            group: 'Группа 1 · до 20 мин в день',
            participants: 7,
            mean: kind === 'sleep' ? 432 : 14,
            median: kind === 'sleep' ? 435 : 15,
            diff_from_first: 0,
            unit,
        },
        {
            group: 'Группа 2 · 20–40 мин в день',
            participants: 9,
            mean: kind === 'sleep' ? 445 : 31,
            median: kind === 'sleep' ? 450 : 30,
            diff_from_first: kind === 'sleep' ? 13 : 17,
            unit,
        },
        {
            group: 'Группа 3 · от 40 мин в день',
            participants: 3,
            mean: kind === 'sleep' ? 452 : 52,
            median: kind === 'sleep' ? 450 : 50,
            diff_from_first: kind === 'sleep' ? 20 : 38,
            unit,
        },
    ];
}

/** Качество данных: полнота, пропуски, записи с ошибками и разбивка по полям. */
export async function mockQuality() {
    failIfNeeded();
    if (mockScenario() === 'empty') return null;
    return {
        completeness_percent: 78,
        missing_percent: 22,
        error_records: 3,
        fields: [
            { field: 'Сон', completeness_percent: 84 },
            { field: 'Активность', completeness_percent: 76 },
            { field: 'Подготовка', completeness_percent: 71 },
            { field: 'Вес', completeness_percent: 80 },
        ],
    };
}

/** Описание столбцов CSV (по ТЗ 13.3 описание даёт бэкенд). */
export async function mockExportInfo() {
    failIfNeeded();
    return {
        columns: [
            { name: 'participant', description: 'Псевдоним участника' },
            { name: 'date', description: 'Дата записи, YYYY-MM-DD' },
            { name: 'activity_minutes', description: 'Минуты физической активности' },
            { name: 'sleep_minutes', description: 'Продолжительность сна, минуты' },
            { name: 'study_minutes', description: 'Минуты подготовки' },
        ],
        rows: [
            ['P-001', '2026-10-12', '35', '450', '90'],
            ['P-002', '2026-10-12', '', '420', '60'],
        ],
    };
}
