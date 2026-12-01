/**
 * Dev 3. Настройки экрана тренировки.
 *
 * ТЗ 11.2: целей по упражнению (число подходов, повторов, вес) в API нет,
 * поэтому значения по умолчанию берём «из config». Файл src/styles/js/config.js
 * принадлежит Dev 1 (ТЗ 4.3), сам его не правлю: читаю config.WORKOUT, если
 * Dev 1 его добавит, иначе работают локальные значения ниже.
 *
 * TODO Dev 1: перенести блок WORKOUT в config.js, этот файл тогда удалить.
 */
import { config } from '../config.js';
import { SET_LIMITS } from './workout-utils.js';

const LOCAL_DEFAULTS = {
    // MOCK: нет эндпоинта с целями по упражнению (ТЗ 8.3, строка «Тренировка A (C6)»).
    TARGET_SETS: 3,
    TARGET_REPS: 12,
    TARGET_WEIGHT: null,
    // Открытый вопрос № 9 из ТЗ 14.3, значения по умолчанию.
    REPS_MIN: SET_LIMITS.repsMin,
    REPS_MAX: SET_LIMITS.repsMax,
    WEIGHT_MIN: SET_LIMITS.weightMin,
    WEIGHT_MAX: SET_LIMITS.weightMax,
    ALLOW_EXTRA_SETS: true,
    // Сколько последних тренировок показываем на экране выбора.
    HISTORY_LIMIT: 5,
    // Сколько упражнений запрашиваем для свободной тренировки.
    EXERCISES_LIMIT: 50,
};

const overrides = config.WORKOUT ?? {};

/** Итоговые настройки экрана: значения Dev 1 важнее локальных. */
export const workoutConfig = { ...LOCAL_DEFAULTS, ...overrides };

/** Границы ввода подхода в формате validateSetInput. */
export const setLimits = {
    repsMin: workoutConfig.REPS_MIN,
    repsMax: workoutConfig.REPS_MAX,
    weightMin: workoutConfig.WEIGHT_MIN,
    weightMax: workoutConfig.WEIGHT_MAX,
};

/** Цель по умолчанию для одного упражнения. */
export const defaultTarget = {
    sets: workoutConfig.TARGET_SETS,
    reps: workoutConfig.TARGET_REPS,
    weight: workoutConfig.TARGET_WEIGHT,
};
