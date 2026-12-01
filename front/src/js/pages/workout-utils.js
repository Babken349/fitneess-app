/**
 * Dev 3 · C6 «Активная тренировка». Чистые функции экрана тренировки.
 * Здесь нет обращений к DOM и к сети: всё можно проверить юнит-тестами
 * (tests/workout-utils.test.mjs). ТЗ: разделы 6.1, 6.2, 7.4, 11.1, 11.2.
 */

/** Границы ввода из ТЗ 11.2 (открытый вопрос № 9, значения по умолчанию). */
export const SET_LIMITS = {
    repsMin: 1,
    repsMax: 200,
    weightMin: 0,
    weightMax: 500,
};

const CYRILLIC = /[Ѐ-ӿ]/;

/**
 * Разбирает целое число (повторы). Пустая строка и мусор дают null.
 * @param {string|number|null} value
 * @returns {number|null}
 */
export function parseInteger(value) {
    const text = String(value ?? '').trim();
    if (!/^[0-9]+$/.test(text)) return null;
    const parsed = Number(text);
    return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Разбирает число с запятой или точкой (вес). На сервер уходит число с точкой (ТЗ 7.4).
 * @param {string|number|null} value
 * @returns {number|null}
 */
export function parseDecimal(value) {
    const text = String(value ?? '')
        .trim()
        .replace(',', '.');
    if (!/^[0-9]+(\.[0-9]+)?$/.test(text)) return null;
    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Проверяет ввод подхода: повторы целые, вес с запятой или точкой.
 * Пустой вес = 0 кг: так вводятся упражнения с собственным весом (подтягивания, отжимания
 * на брусьях, скручивания). Бэкенд принимает actual_weight >= 0 и требует поле всегда.
 * Непустое значение, которое не число (буквы, минус), остаётся ошибкой.
 * @param {{reps: string|number, weight: string|number}} input
 * @param {typeof SET_LIMITS} limits
 * @returns {{valid: boolean, fieldErrors: Record<string, string>, reps: number|null, weight: number|null}}
 */
export function validateSetInput({ reps, weight }, limits = SET_LIMITS) {
    const fieldErrors = {};
    const parsedReps = parseInteger(reps);
    const weightBlank = String(weight ?? '').trim() === '';
    const parsedWeight = weightBlank ? 0 : parseDecimal(weight);

    if (parsedReps === null) {
        fieldErrors.reps = 'Введи число повторений.';
    } else if (parsedReps < limits.repsMin || parsedReps > limits.repsMax) {
        fieldErrors.reps = `Повторы от ${limits.repsMin} до ${limits.repsMax}.`;
    }

    if (parsedWeight === null) {
        fieldErrors.weight = 'Вес числом, например 8,5. Для упражнений с собственным весом оставь поле пустым.';
    } else if (parsedWeight < limits.weightMin || parsedWeight > limits.weightMax) {
        fieldErrors.weight = `Вес от ${limits.weightMin} до ${limits.weightMax} кг.`;
    }

    return {
        valid: Object.keys(fieldErrors).length === 0,
        fieldErrors,
        reps: parsedReps,
        weight: parsedWeight,
    };
}

/** Максимальная длина названия: ExerciseCreate.name, 1–100 символов. */
export const EXERCISE_NAME_MAX = 100;

/**
 * Проверяет название своего упражнения: лишние пробелы схлопываются, длина 1–100.
 * @param {string|null|undefined} raw
 * @returns {{name: string, error: string}}
 */
export function normalizeExerciseName(raw) {
    const name = String(raw ?? '').replace(/\s+/g, ' ').trim();
    if (!name) return { name, error: 'Введи название упражнения.' };
    if (name.length > EXERCISE_NAME_MAX)
        return { name, error: `Название не длиннее ${EXERCISE_NAME_MAX} символов.` };
    return { name, error: '' };
}

/**
 * Ищет упражнение с таким же названием без учёта регистра и лишних пробелов.
 * @param {Array<{id: number, name: string}>} list
 * @param {string} name
 * @returns {{id: number, name: string}|null}
 */
export function findExerciseByName(list, name) {
    const key = String(name ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!key) return null;
    return (
        (list ?? []).find(
            (item) => String(item?.name ?? '').replace(/\s+/g, ' ').trim().toLowerCase() === key
        ) ?? null
    );
}

/**
 * Номер упражнения в виде «02».
 * @param {number} order
 * @returns {string}
 */
export function padOrder(order) {
    return String(order).padStart(2, '0');
}

/**
 * Лаймовая метка карточки упражнения: «02 / ПРИСЕДАНИЯ».
 * Берём первое слово названия, как в макете.
 * @param {number} order
 * @param {string} name
 * @returns {string}
 */
export function exerciseLabel(order, name) {
    const first = String(name ?? '')
        .trim()
        .split(/\s+/)[0];
    return `${padOrder(order)} / ${(first || 'УПРАЖНЕНИЕ').toUpperCase()}`;
}

/**
 * Склонение существительного после числа.
 * @param {number} count
 * @param {[string, string, string]} forms - «подход», «подхода», «подходов»
 * @returns {string}
 */
export function pluralize(count, forms) {
    const absolute = Math.abs(Math.trunc(count));
    const tens = absolute % 100;
    if (tens > 10 && tens < 20) return forms[2];
    const units = absolute % 10;
    if (units === 1) return forms[0];
    if (units >= 2 && units <= 4) return forms[1];
    return forms[2];
}

/**
 * Подпись упражнения: «3 подхода · цель: 12 повторений».
 * @param {{sets: number, reps: number}} target
 * @returns {string}
 */
export function exerciseTargetText(target) {
    const sets = `${target.sets} ${pluralize(target.sets, ['подход', 'подхода', 'подходов'])}`;
    const reps = `${target.reps} ${pluralize(target.reps, ['повторение', 'повторения', 'повторений'])}`;
    return `${sets} · цель: ${reps}`;
}

/**
 * Подзаголовок экрана: «Программа «Базовая» · упражнение 2 из 5».
 * @param {{programName: string|null, currentIndex: number, total: number}} input
 * @returns {string}
 */
export function progressText({ programName, currentIndex, total }) {
    const position =
        total > 0 ? `упражнение ${currentIndex + 1} из ${total}` : 'упражнений пока нет';
    if (!programName) return `Свободная тренировка · ${position}`;
    return `Программа «${programName}» · ${position}`;
}

/**
 * Собирает строки таблицы подходов: выполненные, текущая и «далее».
 * Строки «текущий» и «далее» существуют только на клиенте (ТЗ 11.2).
 * @param {{sets: Array<object>, targetSets: number, allowExtraSets?: boolean}} input
 * @returns {Array<{kind: 'done'|'current'|'next', setNumber: number, reps: number|null, weight: number|null, id: number|string|null, pending: boolean}>}
 */
export function buildSetRows({ sets = [], targetSets = 0, allowExtraSets = true }) {
    const ordered = [...sets].sort((a, b) => a.set_number - b.set_number);
    const rows = ordered.map((set) => ({
        kind: 'done',
        setNumber: set.set_number,
        reps: set.actual_reps,
        weight: set.actual_weight,
        id: set.id ?? null,
        pending: Boolean(set.pending),
    }));

    const done = ordered.length;
    // Номер следующего подхода считаем от максимального: после удаления подхода
    // номера на сервере остаются с пропуском, дубль номера создавать нельзя.
    const lastNumber = done ? Math.max(...ordered.map((set) => set.set_number)) : 0;
    const nextNumber = Math.max(done, lastNumber) + 1;
    const hasRoom = done < targetSets || allowExtraSets;
    if (hasRoom) {
        rows.push({
            kind: 'current',
            setNumber: nextNumber,
            reps: null,
            weight: null,
            id: null,
            pending: false,
        });
    }
    for (let number = nextNumber + 1; number <= targetSets; number += 1) {
        rows.push({
            kind: 'next',
            setNumber: number,
            reps: null,
            weight: null,
            id: null,
            pending: false,
        });
    }
    return rows;
}

/**
 * Значения для новой строки: из предыдущего подхода, иначе из цели (ТЗ 11.2).
 * @param {{sets: Array<object>, target: {reps: number, weight: number|null}}} input
 * @returns {{reps: string, weight: string}}
 */
export function suggestValues({ sets = [], target }) {
    const ordered = [...sets].sort((a, b) => a.set_number - b.set_number);
    const previous = ordered[ordered.length - 1];
    const reps = previous ? previous.actual_reps : target?.reps;
    const weight = previous ? previous.actual_weight : target?.weight;
    return {
        reps: reps === null || reps === undefined ? '' : String(reps),
        weight: weight === null || weight === undefined ? '' : String(weight).replace('.', ','),
    };
}

/**
 * Подпись упражнения в списке «Тренировочный день».
 * @param {number} index
 * @param {number} currentIndex
 * @returns {string}
 */
export function exerciseStatus(index, currentIndex) {
    if (index < currentIndex) return 'Выполнено';
    if (index === currentIndex) return 'Текущее упражнение';
    if (index === currentIndex + 1) return 'Следующее';
    return 'В программе';
}

/**
 * Номер первого упражнения, у которого выполнено меньше подходов, чем в цели.
 * @param {Array<{exerciseId: number, target: {sets: number}}>} plan
 * @param {Map<number, Array<object>>} setsByExercise
 * @returns {number}
 */
export function findCurrentIndex(plan, setsByExercise) {
    if (!plan.length) return 0;
    for (let index = 0; index < plan.length; index += 1) {
        const sets = setsByExercise.get(plan[index].exerciseId) ?? [];
        if (sets.length < plan[index].target.sets) return index;
    }
    return plan.length - 1;
}

/**
 * Момент времени из ответа бэкенда. Строку без пояса считаем UTC (ТЗ 7.4, временная мера).
 * @param {string|null} value
 * @returns {Date|null}
 */
export function parseServerDateTime(value) {
    if (!value) return null;
    const text = String(value);
    const hasZone = /(Z|[+-]\d{2}:\d{2})$/.test(text);
    const date = new Date(hasZone ? text : `${text}Z`);
    return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Длительность тренировки в минутах. Без данных возвращает null.
 * @param {string|null} startedAt
 * @param {string|null} finishedAt
 * @returns {number|null}
 */
export function sessionDurationMinutes(startedAt, finishedAt) {
    const start = parseServerDateTime(startedAt);
    const end = parseServerDateTime(finishedAt) ?? new Date();
    if (!start) return null;
    const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
    return minutes < 0 ? null : minutes;
}

/**
 * Единый текст ошибки для пользователя (ТЗ 6.2 и 7.3).
 * Текст сервера показываем только если он на русском.
 * @param {{status?: number, message?: string}|null} error
 * @returns {string}
 */
export function apiMessage(error) {
    const status = error?.status;
    const serverText = String(error?.message ?? '').trim();

    if (status === 0) return 'Нет подключения. Проверь сеть и попробуй ещё раз.';
    if (status === 401) return 'Сессия закончилась. Войди снова.';
    if (status === 403) return 'Нет доступа к этому разделу.';
    if (status === 409) return 'Тренировка уже начата.';
    if (status === 422) return 'Проверь заполнение полей.';
    if (status === 429) return 'Слишком много попыток. Подожди немного и попробуй ещё раз.';
    if (status >= 500) return 'Что-то пошло не так на нашей стороне. Попробуй ещё раз.';
    if (status === 404) {
        return CYRILLIC.test(serverText)
            ? serverText
            : 'Не нашли такую запись. Вернись на главную.';
    }
    if (status === 400 && CYRILLIC.test(serverText)) return serverText;
    return 'Не удалось выполнить действие. Попробуй ещё раз.';
}

/**
 * Итог тренировки без оценок и сравнений (ТЗ 11.2).
 * @param {{exercises: number, sets: number}} totals
 * @returns {string}
 */
export function summaryCounts({ exercises, sets }) {
    const exercisesText = `${exercises} ${pluralize(exercises, ['упражнение', 'упражнения', 'упражнений'])}`;
    const setsText = `${sets} ${pluralize(sets, ['подход', 'подхода', 'подходов'])}`;
    return `${exercisesText} · ${setsText}`;
}
