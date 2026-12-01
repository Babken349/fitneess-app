/**
 * MOCK Dev 3. Локальные демо-данные тренировки (ТЗ 8.2).
 * Формат ответов повторяет docs/openapi.json: те же поля и типы.
 * Данные живут в sessionStorage одной вкладки, сервер не трогаем.
 *
 * Отдельно помечено то, чего на бэкенде нет совсем:
 * // MOCK: нет эндпоинта целей по упражнению (ТЗ 8.3) — цели берём из workout-config.js.
 */

const STORAGE_KEY = 'vyra.dev3.workout.mock.v1';
let fallbackState = null;

/** Имитация сбоя для проверки состояний 6.1. Включается из ?demoError=. */
let demoFailure = null;

/**
 * Включает имитацию ошибки: 'load', 'start', 'set', 'finish' или null.
 * @param {string|null} kind
 */
export function setDemoFailure(kind) {
    demoFailure = kind || null;
}

function createError(status, message) {
    return Object.assign(new Error(message), { status, fieldErrors: {} });
}

function failIf(kind) {
    if (demoFailure === kind) {
        throw createError(0, 'Нет подключения. Проверь сеть и попробуй ещё раз.');
    }
}

/** Демо-программа и день, как их создаёт seed-скрипт (ТЗ 8.1). */
const PROGRAM = {
    id: 1,
    user_id: 1,
    name: 'Базовая',
    description: 'Демо-программа исследования',
    is_public: false,
    is_archived: false,
    created_at: '2026-10-01T08:00:00',
    updated_at: '2026-10-01T08:00:00',
};

const DAY = {
    id: 11,
    workout_program_id: PROGRAM.id,
    name: 'Тренировка A',
    day_order: 1,
    is_archived: false,
    created_at: '2026-10-01T08:00:00',
    updated_at: '2026-10-01T08:00:00',
};

const EXERCISES = [
    { id: 101, name: 'Разминка' },
    { id: 102, name: 'Приседания с гантелью' },
    { id: 103, name: 'Тяга гантелей' },
    { id: 104, name: 'Жим гантелей лёжа' },
    { id: 105, name: 'Планка' },
].map((item) => ({
    ...item,
    description: null,
    muscle_group_id: null,
    equipment_id: null,
    is_archived: false,
    created_at: '2026-10-01T08:00:00',
    updated_at: '2026-10-01T08:00:00',
}));

const DAY_EXERCISES = EXERCISES.map((exercise, index) => ({
    id: 200 + index,
    workout_day_id: DAY.id,
    exercise_id: exercise.id,
    exercise_order: index + 1,
    note: null,
}));

function initialState() {
    return { session: null, logs: [], sets: [], history: [], nextId: 1000 };
}

function readState() {
    try {
        const serialized = sessionStorage.getItem(STORAGE_KEY);
        if (serialized === null) {
            const state = fallbackState ?? initialState();
            writeState(state);
            return structuredClone(state);
        }
        const value = JSON.parse(serialized);
        if (value && typeof value === 'object') return value;
        throw new Error('Некорректные демонстрационные данные');
    } catch {
        if (fallbackState === null) fallbackState = initialState();
        return structuredClone(fallbackState);
    }
}

function writeState(state) {
    fallbackState = structuredClone(state);
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // В приватном режиме браузера и в тестах остаётся память модуля.
    }
}

/** Сбрасывает демо-данные (нужно тестам и кнопке «Начать заново» в демо). */
export function resetMockState() {
    fallbackState = initialState();
    writeState(fallbackState);
}

function nowIso() {
    // Бэкенд отдаёт эти колонки без пояса (ТЗ 7.2), мок повторяет формат.
    return new Date().toISOString().replace('Z', '');
}

/** @returns {Promise<object|null>} */
export async function getActiveSession() {
    failIf('load');
    const state = readState();
    return state.session ? { ...state.session } : null;
}

/** @returns {Promise<object>} */
export async function startSession(body) {
    failIf('start');
    const state = readState();
    if (state.session) throw createError(409, 'Тренировка уже начата.');
    state.nextId += 1;
    state.session = {
        id: state.nextId,
        user_id: 1,
        workout_day_id: body.workout_day_id ?? null,
        started_at: nowIso(),
        finished_at: null,
        notes: body.notes ?? null,
    };
    writeState(state);
    return { ...state.session };
}

/** @returns {Promise<object>} */
export async function finishSession(sessionId) {
    failIf('finish');
    const state = readState();
    if (!state.session || state.session.id !== Number(sessionId)) {
        throw createError(404, 'Тренировка не найдена.');
    }
    const finished = { ...state.session, finished_at: nowIso() };
    state.history = [finished, ...state.history];
    state.session = null;
    state.logs = [];
    state.sets = [];
    writeState(state);
    return finished;
}

/** @returns {Promise<Array<object>>} */
export async function getSessionExercises(sessionId) {
    failIf('load');
    const state = readState();
    return state.logs
        .filter((log) => log.workout_session_id === Number(sessionId))
        .map((log) => ({ ...log }));
}

/** @returns {Promise<object>} */
export async function addSessionExercise(sessionId, body) {
    failIf('set');
    const state = readState();
    const existing = state.logs.find(
        (log) =>
            log.workout_session_id === Number(sessionId) && log.exercise_id === body.exercise_id
    );
    if (existing) return { ...existing };
    state.nextId += 1;
    const log = {
        id: state.nextId,
        workout_session_id: Number(sessionId),
        exercise_id: body.exercise_id,
        exercise_order: body.exercise_order,
        notes: body.notes ?? null,
    };
    state.logs = [...state.logs, log];
    writeState(state);
    return { ...log };
}

/** @returns {Promise<Array<object>>} */
export async function getSets(exerciseLogId) {
    failIf('load');
    const state = readState();
    return state.sets
        .filter((set) => set.exercise_log_id === Number(exerciseLogId))
        .sort((a, b) => a.set_number - b.set_number)
        .map((set) => ({ ...set }));
}

/** @returns {Promise<object>} */
export async function createSet(exerciseLogId, body) {
    failIf('set');
    const state = readState();
    state.nextId += 1;
    const set = {
        id: state.nextId,
        exercise_log_id: Number(exerciseLogId),
        set_number: body.set_number,
        actual_weight: body.actual_weight,
        actual_reps: body.actual_reps,
        rir: null,
        completed: body.completed ?? true,
    };
    state.sets = [...state.sets, set];
    writeState(state);
    return { ...set };
}

/** @returns {Promise<object>} */
export async function updateSet(setId, body) {
    failIf('set');
    const state = readState();
    const index = state.sets.findIndex((set) => set.id === Number(setId));
    if (index === -1) throw createError(404, 'Подход не найден.');
    const updated = { ...state.sets[index], ...body };
    state.sets = state.sets.map((set, position) => (position === index ? updated : set));
    writeState(state);
    return { ...updated };
}

/** @returns {Promise<null>} */
export async function deleteSet(setId) {
    failIf('set');
    const state = readState();
    const remaining = state.sets.filter((set) => set.id !== Number(setId));
    if (remaining.length === state.sets.length) throw createError(404, 'Подход не найден.');
    state.sets = remaining;
    writeState(state);
    return null;
}

/** @returns {Promise<Array<object>>} */
export async function getActivePrograms() {
    failIf('load');
    return [{ ...PROGRAM }];
}

/** @returns {Promise<Array<object>>} */
export async function getProgramDays(programId) {
    failIf('load');
    return Number(programId) === PROGRAM.id ? [{ ...DAY }] : [];
}

/** @returns {Promise<Array<object>>} */
export async function getDayExercises(dayId) {
    failIf('load');
    return Number(dayId) === DAY.id ? DAY_EXERCISES.map((item) => ({ ...item })) : [];
}

/** @returns {Promise<Array<object>>} */
export async function getExercises({ skip = 0, limit = 50 } = {}) {
    failIf('load');
    return EXERCISES.slice(skip, skip + limit).map((item) => ({ ...item }));
}

/** @returns {Promise<Array<object>>} */
export async function searchExercises(name, { limit = 20 } = {}) {
    failIf('load');
    const key = String(name ?? '').trim().toLowerCase();
    return EXERCISES.filter((item) => item.name.toLowerCase().includes(key))
        .slice(0, limit)
        .map((item) => ({ ...item }));
}

/** @returns {Promise<object>} */
export async function createExercise({ name }) {
    failIf('load');
    const created = { id: Math.max(...EXERCISES.map((item) => item.id)) + 1, name };
    EXERCISES.push(created);
    return { ...created };
}

/** @returns {Promise<object>} */
export async function getExercise(exerciseId) {
    const exercise = EXERCISES.find((item) => item.id === Number(exerciseId));
    if (!exercise) throw createError(404, 'Упражнение не найдено.');
    return { ...exercise };
}

/** @returns {Promise<Array<object>>} */
export async function getSessionHistory({ skip = 0, limit = 5 } = {}) {
    failIf('load');
    const state = readState();
    return state.history.slice(skip, skip + limit).map((session) => ({ ...session }));
}
