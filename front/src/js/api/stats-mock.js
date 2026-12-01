import { addDays, eachDay, todayLocal } from '../utils/dates.js';

// MOCK (Dev 4): тестовые данные, не данные исследования. Формат повторяет будущий ответ API.
// Сценарии для проверки состояний: добавить к адресу страницы ?mock=empty (пустой ответ) или ?mock=error (ошибка).

/** Сценарий мока из адреса страницы: 'normal', 'empty' или 'error'. */
export function mockScenario() {
    const value = new URLSearchParams(globalThis.location?.search ?? '').get('mock');
    return value === 'empty' || value === 'error' ? value : 'normal';
}

function failIfNeeded() {
    if (mockScenario() === 'error') {
        throw Object.assign(new Error('Что-то пошло не так на нашей стороне. Попробуй ещё раз.'), {
            status: 500,
            fieldErrors: {},
        });
    }
}

const hash = (text) => [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7);

const ACTIVITY_MINUTES = [20, 35, 45, 60, 75];
const SLEEP_MINUTES = [405, 450, 480, 510, 540];

/** Минуты активности по дням, null там, где записи нет (не ноль). */
export async function mockActivityRange({ from, to }) {
    failIfNeeded();
    const empty = mockScenario() === 'empty';
    return {
        from,
        to,
        items: eachDay(from, to).map((date) => {
            const h = hash(date);
            return {
                date,
                minutes:
                    empty || h % 4 === 0 ? null : ACTIVITY_MINUTES[h % ACTIVITY_MINUTES.length],
            };
        }),
    };
}

/** Записи сна в формате GET /sleep/ (items), пропуски через день по хэшу. */
export async function mockSleepRange({ from, to }) {
    failIfNeeded();
    if (mockScenario() === 'empty') return [];
    return eachDay(from, to)
        .filter((date) => hash(`s${date}`) % 5 !== 0)
        .map((date, index) => {
            const minutes = SLEEP_MINUTES[hash(date) % SLEEP_MINUTES.length];
            return {
                id: index + 1,
                user_id: 0,
                sleep_date: date,
                bedtime: '23:00:00',
                wake_time: `${String(Math.floor(((23 * 60 + minutes) % 1440) / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`,
                duration_minutes: minutes,
                note: null,
            };
        });
}

/** Сводка за сегодня (ТЗ 12.4). Пустой сценарий возвращает день без записей. */
export async function mockDashboardToday() {
    failIfNeeded();
    const today = todayLocal();
    if (mockScenario() === 'empty') {
        return {
            date: today,
            activity_minutes: null,
            study_minutes: null,
            concentration: null,
            concentration_max: 5,
            last_test: null,
            sleep: null,
            records: [],
        };
    }
    return {
        date: today,
        activity_minutes: 35,
        study_minutes: 90,
        concentration: 4,
        concentration_max: 5,
        last_test: { score: 72, max_score: 100, date: addDays(today, -1) },
        sleep: { minutes: 450, date: today, crossed_midnight: true },
        records: [
            {
                id: 'study-1',
                type: 'study',
                title: 'Математика · подготовка',
                details: '45 мин · концентрация 4 из 5',
            },
            {
                id: 'workout-1',
                type: 'workout',
                title: 'Утренняя тренировка',
                details: '35 мин · физическая активность',
            },
            { id: 'sleep-1', type: 'sleep', title: 'Сон', details: '7 ч 30 мин · последняя ночь' },
        ],
    };
}

/** Результаты тестов в формате GET /study-test-results (массив). */
export async function mockTestResults() {
    failIfNeeded();
    if (mockScenario() === 'empty') return [];
    return [
        {
            id: 1,
            user_id: 0,
            exam_type: 'ЕГЭ',
            subject: 'Математика',
            score: 72,
            max_score: 100,
            duration_minutes: 90,
            notes: null,
            tested_at: `${addDays(todayLocal(), -1)}T10:00:00`,
        },
    ];
}
