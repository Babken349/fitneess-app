import { api } from './http.js';
import { config } from '../config.js';
import { addDays, eachDay, parseApiDateTime, todayLocal, toIsoDate } from '../utils/dates.js';
import { formatMinutes } from '../utils/format.js';
import {
    mockActivityRange,
    mockSleepRange,
    mockDashboardToday,
    mockTestResults,
} from './stats-mock.js';

const SLEEP = '/api/v1/sleep/'; // у сна путь заканчивается на /
const TEST_RESULTS = '/api/v1/study-test-results';
const STUDY_STATES = '/api/v1/study-states';
const WORKOUT_SESSIONS_ME = '/api/v1/workout-sessions/me';
const SLEEP_PAGE = 100;
const SLEEP_MAX_PAGES = 5;
const LIST_PAGE = 100;
const LIST_MAX_PAGES = 10;
const CONCENTRATION_MAX = 5; // StudyStateCreate.concentration: 1–5

/**
 * Читает список-массив постранично (skip/limit) до неполной страницы.
 * У GET /study-states, /study-test-results и /workout-sessions/me нет фильтра по датам,
 * поэтому период отсекается на клиенте. Не больше LIST_PAGE * LIST_MAX_PAGES записей.
 */
async function fetchAllPages(path) {
    const all = [];
    for (let page = 0; page < LIST_MAX_PAGES; page += 1) {
        const chunk = await api.get(path, { params: { skip: all.length, limit: LIST_PAGE } });
        if (!Array.isArray(chunk)) throw new Error('Неожиданный формат списка.');
        all.push(...chunk);
        if (chunk.length < LIST_PAGE) break;
    }
    return all;
}

/** Локальный календарный день (YYYY-MM-DD) момента из ответа бэкенда. */
function localDay(value) {
    const date = parseApiDateTime(value);
    return Number.isNaN(date.getTime()) ? null : toIsoDate(date);
}

/** Длительность завершённой тренировки в целых минутах; null, если ещё идёт или данных нет. */
function sessionMinutes(session) {
    if (!session?.started_at || !session?.finished_at) return null;
    const ms = parseApiDateTime(session.finished_at) - parseApiDateTime(session.started_at);
    return Number.isFinite(ms) && ms >= 0 ? Math.round(ms / 60000) : null;
}

/**
 * Записи сна за период целиком: реальный GET /sleep/ с date_from и date_to (ТЗ 12.3).
 * @param {{from: string, to: string}} range - даты YYYY-MM-DD
 * @returns {Promise<object[]>} items ответа { items, total, skip, limit }
 */
export async function getSleepRange({ from, to }) {
    if (config.USE_MOCKS) return mockSleepRange({ from, to });
    const items = [];
    for (let page = 0; page < SLEEP_MAX_PAGES; page += 1) {
        const result = await api.get(SLEEP, {
            params: { date_from: from, date_to: to, skip: items.length, limit: SLEEP_PAGE },
        });
        items.push(...result.items);
        if (result.items.length === 0 || items.length >= result.total) break;
    }
    return items;
}

/** Последняя ночь: запись сна с самой поздней датой за последние 14 дней, либо null. */
export async function getLastSleep() {
    const today = todayLocal();
    const items = await getSleepRange({ from: addDays(today, -13), to: today });
    return items.reduce(
        (best, item) => (!best || item.sleep_date > best.sleep_date ? item : best),
        null
    );
}

/**
 * Минуты активности по дням = сумма длительностей завершённых тренировок за день
 * (GET /workout-sessions/me: started_at, finished_at). День без завершённых тренировок: null, не ноль.
 * Отдельного эндпоинта статистики активности в бэкенде нет.
 * @param {{from: string, to: string}} range
 * @returns {Promise<{from: string, to: string, items: {date: string, minutes: number|null}[]}>}
 */
export async function getActivityRange(range) {
    if (config.USE_MOCKS) return mockActivityRange(range);
    const sessions = await fetchAllPages(WORKOUT_SESSIONS_ME);
    const byDay = new Map();
    for (const session of sessions) {
        const day = localDay(session.started_at);
        const minutes = sessionMinutes(session);
        if (!day || minutes === null) continue;
        byDay.set(day, (byDay.get(day) ?? 0) + minutes);
    }
    return {
        from: range.from,
        to: range.to,
        items: eachDay(range.from, range.to).map((date) => ({
            date,
            minutes: byDay.has(date) && byDay.get(date) > 0 ? byDay.get(date) : null,
        })),
    };
}

/**
 * Сводка за сегодня для главной (ТЗ 12.4). Отдельного эндпоинта нет, поэтому собираем из:
 * GET /workout-sessions/me (активность), GET /study-states (подготовка, концентрация),
 * GET /study-test-results (последний тест), GET /sleep/ (последняя ночь).
 * Концентрация: значение последней сегодняшней записи подготовки.
 * Если любой из запросов упал, ошибка уходит странице (экран «Повторить»), частичных данных не показываем.
 */
export async function getDashboardToday() {
    if (config.USE_MOCKS) return mockDashboardToday();
    const today = todayLocal();
    const [sessions, studies, tests, lastSleep] = await Promise.all([
        fetchAllPages(WORKOUT_SESSIONS_ME),
        fetchAllPages(STUDY_STATES),
        fetchAllPages(TEST_RESULTS),
        getLastSleep(),
    ]);

    const todaySessions = sessions.filter((item) => localDay(item.started_at) === today);
    const todayStudies = studies
        .filter((item) => localDay(item.recorded_at) === today)
        .sort((a, b) => parseApiDateTime(b.recorded_at) - parseApiDateTime(a.recorded_at));
    const workoutMinutes = todaySessions.reduce((sum, item) => sum + (sessionMinutes(item) ?? 0), 0);
    const studyMinutes = todayStudies.reduce((sum, item) => sum + (item.duration_minutes ?? 0), 0);
    const latestTest = tests.reduce(
        (best, item) =>
            !best || parseApiDateTime(item.tested_at) > parseApiDateTime(best.tested_at) ? item : best,
        null
    );

    const records = [
        ...todayStudies.map((item) => ({
            id: `study-${item.id}`,
            type: 'study',
            title: `${item.subject || 'Без предмета'} · подготовка`,
            details: `${item.duration_minutes == null ? '—' : formatMinutes(item.duration_minutes)} · концентрация ${item.concentration} из ${CONCENTRATION_MAX}`,
        })),
        ...todaySessions.map((item) => {
            const minutes = sessionMinutes(item);
            return {
                id: `workout-${item.id}`,
                type: 'workout',
                title: 'Тренировка',
                details: minutes === null ? 'идёт сейчас' : `${formatMinutes(minutes)} · физическая активность`,
            };
        }),
    ];
    if (lastSleep && lastSleep.sleep_date === today) {
        records.push({
            id: `sleep-${lastSleep.id}`,
            type: 'sleep',
            title: 'Сон',
            details: `${formatMinutes(lastSleep.duration_minutes)} · последняя ночь`,
        });
    }

    return {
        date: today,
        activity_minutes: workoutMinutes > 0 ? workoutMinutes : null,
        study_minutes: studyMinutes > 0 ? studyMinutes : null,
        concentration: todayStudies.length ? todayStudies[0].concentration : null,
        concentration_max: CONCENTRATION_MAX,
        last_test: latestTest
            ? {
                  score: latestTest.score,
                  max_score: latestTest.max_score,
                  date: localDay(latestTest.tested_at),
              }
            : null,
        sleep: lastSleep
            ? {
                  minutes: lastSleep.duration_minutes,
                  date: lastSleep.sleep_date,
                  crossed_midnight: String(lastSleep.bedtime) > String(lastSleep.wake_time),
              }
            : null,
        records,
    };
}

/** Результаты тестов: реальный GET /study-test-results, ответ массивом (до 100 записей). */
export function getTestResults() {
    return config.USE_MOCKS
        ? mockTestResults()
        : api.get(TEST_RESULTS, { params: { skip: 0, limit: LIST_PAGE } });
}
