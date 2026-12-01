/**
 * Dev 3. Доступ к API тренировок. Пути и поля — строго по docs/openapi.json (ТЗ 7.6).
 * Все запросы идут через общий api/http.js (ТЗ 5.1), прямого fetch здесь нет.
 * При config.USE_MOCKS работаем на локальных моках (ТЗ 8.2).
 */
import { api } from './http.js';
import { config } from '../config.js';
import * as mock from './workouts-mock.js';

const SESSIONS = '/api/v1/workout-sessions';
const EXERCISE_LOGS = '/api/v1/exercise-logs';
const SETS = '/api/v1/sets';
const PROGRAMS_ME_ACTIVE = '/api/v1/workout-programs/me/active';
const PROGRAMS = '/api/v1/programs';
const DAYS = '/api/v1/days';
const EXERCISES = '/api/v1/exercises';
// Справочник для выбора: только неархивные упражнения (GET /api/v1/exercises/status/active).
const EXERCISES_ACTIVE = '/api/v1/exercises/status/active';

/** Кэш названий упражнений: ТЗ 11.2 просит их кэшировать. */
const exerciseCache = new Map();

/**
 * Собирает путь с query-параметрами.
 * Текущий http.js Dev 1 второй аргумент { params } пока не читает,
 * поэтому строку запроса собираем здесь. Контракт api.get(path, { params })
 * из ТЗ 4.4 это не нарушает: параметры уже в пути.
 * @param {string} path
 * @param {Record<string, string|number>} params
 * @returns {string}
 */
function withQuery(path, params = {}) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== null && value !== undefined && value !== '') search.set(key, String(value));
    }
    const query = search.toString();
    return query ? `${path}?${query}` : path;
}

/**
 * Активная сессия. Ответ 200 с телом null означает «сессии нет» (ТЗ 11.2).
 * @returns {Promise<object|null>}
 */
export async function getActiveSession() {
    if (config.USE_MOCKS) return mock.getActiveSession();
    return api.get(`${SESSIONS}/active`);
}

/**
 * Старт тренировки. Без workout_day_id это свободная тренировка.
 * @param {{workoutDayId?: number|null, notes?: string|null}} input
 * @returns {Promise<object>}
 */
export async function startSession({ workoutDayId = null, notes = null } = {}) {
    const body = { workout_day_id: workoutDayId, notes };
    if (config.USE_MOCKS) return mock.startSession(body);
    return api.post(SESSIONS, body);
}

/**
 * Завершение тренировки.
 * @param {number} sessionId
 * @returns {Promise<object>}
 */
export async function finishSession(sessionId) {
    if (config.USE_MOCKS) return mock.finishSession(sessionId);
    return api.patch(`${SESSIONS}/${encodeURIComponent(sessionId)}/finish`, {});
}

/**
 * Упражнения сессии (записи журнала).
 * @param {number} sessionId
 * @returns {Promise<Array<object>>}
 */
export async function getSessionExercises(sessionId) {
    if (config.USE_MOCKS) return mock.getSessionExercises(sessionId);
    return api.get(`${SESSIONS}/${encodeURIComponent(sessionId)}/exercises`);
}

/**
 * Создаёт запись упражнения в сессии. В ответе приходит id записи журнала,
 * по нему отмечаются подходы (ТЗ 11.2).
 * @param {number} sessionId
 * @param {{exerciseId: number, exerciseOrder: number, notes?: string|null}} input
 * @returns {Promise<object>}
 */
export async function addSessionExercise(sessionId, { exerciseId, exerciseOrder, notes = null }) {
    const body = { exercise_id: exerciseId, exercise_order: exerciseOrder, notes };
    if (config.USE_MOCKS) return mock.addSessionExercise(sessionId, body);
    return api.post(`${SESSIONS}/${encodeURIComponent(sessionId)}/exercises`, body);
}

/**
 * Подходы одного упражнения.
 * @param {number} exerciseLogId
 * @returns {Promise<Array<object>>}
 */
export async function getSets(exerciseLogId) {
    if (config.USE_MOCKS) return mock.getSets(exerciseLogId);
    return api.get(`${EXERCISE_LOGS}/${encodeURIComponent(exerciseLogId)}/sets`);
}

/**
 * Отметить подход.
 * @param {number} exerciseLogId
 * @param {{setNumber: number, reps: number, weight: number}} input
 * @returns {Promise<object>}
 */
export async function createSet(exerciseLogId, { setNumber, reps, weight }) {
    const body = {
        set_number: setNumber,
        actual_reps: reps,
        actual_weight: weight,
        completed: true,
    };
    if (config.USE_MOCKS) return mock.createSet(exerciseLogId, body);
    return api.post(`${EXERCISE_LOGS}/${encodeURIComponent(exerciseLogId)}/sets`, body);
}

/**
 * Исправить выполненный подход.
 * @param {number} setId
 * @param {{reps?: number, weight?: number}} input
 * @returns {Promise<object>}
 */
export async function updateSet(setId, { reps, weight }) {
    const body = {};
    if (reps !== undefined) body.actual_reps = reps;
    if (weight !== undefined) body.actual_weight = weight;
    if (config.USE_MOCKS) return mock.updateSet(setId, body);
    return api.patch(`${SETS}/${encodeURIComponent(setId)}`, body);
}

/**
 * Удалить выполненный подход.
 * @param {number} setId
 * @returns {Promise<null>}
 */
export async function deleteSet(setId) {
    if (config.USE_MOCKS) return mock.deleteSet(setId);
    return api.delete(`${SETS}/${encodeURIComponent(setId)}`);
}

/**
 * Активные программы пользователя (массив).
 * @returns {Promise<Array<object>>}
 */
export async function getActivePrograms() {
    if (config.USE_MOCKS) return mock.getActivePrograms();
    return api.get(PROGRAMS_ME_ACTIVE);
}

/**
 * Активные дни программы (массив).
 * @param {number} programId
 * @returns {Promise<Array<object>>}
 */
export async function getProgramDays(programId) {
    if (config.USE_MOCKS) return mock.getProgramDays(programId);
    return api.get(`${PROGRAMS}/${encodeURIComponent(programId)}/days/active`);
}

/**
 * Упражнения дня программы (массив).
 * @param {number} dayId
 * @returns {Promise<Array<object>>}
 */
export async function getDayExercises(dayId) {
    if (config.USE_MOCKS) return mock.getDayExercises(dayId);
    return api.get(`${DAYS}/${encodeURIComponent(dayId)}/exercises`);
}

/**
 * Справочник упражнений для свободной тренировки.
 * @param {{skip?: number, limit?: number}} input
 * @returns {Promise<Array<object>>}
 */
export async function getExercises({ skip = 0, limit = 50 } = {}) {
    if (config.USE_MOCKS) return mock.getExercises({ skip, limit });
    return api.get(withQuery(EXERCISES_ACTIVE, { skip, limit }));
}

/**
 * Поиск упражнений по названию: GET /api/v1/exercises/search/name?name=...
 * @param {string} name
 * @param {{limit?: number}} input
 * @returns {Promise<Array<object>>}
 */
export async function searchExercises(name, { limit = 20 } = {}) {
    if (config.USE_MOCKS) return mock.searchExercises(name, { limit });
    return api.get(withQuery(`${EXERCISES}/search/name`, { name, skip: 0, limit }));
}

/**
 * Создаёт упражнение в справочнике: POST /api/v1/exercises { name }.
 * На стороне бэкенда это пока доступно только администратору (require_admin),
 * остальные получают 403.
 * @param {{name: string}} input
 * @returns {Promise<object>}
 */
export async function createExercise({ name }) {
    if (config.USE_MOCKS) return mock.createExercise({ name });
    const created = await api.post(EXERCISES, { name });
    exerciseCache.set(String(created.id), created);
    return created;
}

/**
 * Название упражнения с кэшем. Если упражнения нет, страница показывает
 * «Упражнение №id» (ТЗ 11.2), поэтому ошибку здесь гасим осознанно.
 * @param {number} exerciseId
 * @returns {Promise<object|null>}
 */
export async function getExercise(exerciseId) {
    const key = String(exerciseId);
    if (exerciseCache.has(key)) return exerciseCache.get(key);
    try {
        const exercise = config.USE_MOCKS
            ? await mock.getExercise(exerciseId)
            : await api.get(`${EXERCISES}/${encodeURIComponent(exerciseId)}`);
        exerciseCache.set(key, exercise);
        return exercise;
    } catch {
        // Название не критично для записи подходов: показываем «Упражнение №id».
        exerciseCache.set(key, null);
        return null;
    }
}

/**
 * История тренировок (массив, ТЗ 7.1: «есть ли ещё» определяем по длине ответа).
 * @param {{skip?: number, limit?: number}} input
 * @returns {Promise<Array<object>>}
 */
export async function getSessionHistory({ skip = 0, limit = 5 } = {}) {
    if (config.USE_MOCKS) return mock.getSessionHistory({ skip, limit });
    return api.get(withQuery(`${SESSIONS}/me`, { skip, limit }));
}

/** Сбрасывает кэш названий упражнений (нужно тестам и после выхода). */
export function clearExerciseCache() {
    exerciseCache.clear();
}
