import test from 'node:test';
import assert from 'node:assert/strict';
import {
    apiMessage,
    buildSetRows,
    exerciseLabel,
    exerciseStatus,
    exerciseTargetText,
    findCurrentIndex,
    parseDecimal,
    parseInteger,
    parseServerDateTime,
    pluralize,
    progressText,
    sessionDurationMinutes,
    suggestValues,
    summaryCounts,
    validateSetInput,
    normalizeExerciseName,
    findExerciseByName,
} from '../src/js/pages/workout-utils.js';

test('вес принимает запятую и точку, на сервер уходит число', () => {
    assert.equal(parseDecimal('8,5'), 8.5);
    assert.equal(parseDecimal('8.5'), 8.5);
    assert.equal(parseDecimal(' 12 '), 12);
    assert.equal(parseDecimal(''), null);
    assert.equal(parseDecimal('восемь'), null);
    assert.equal(parseDecimal('-5'), null);
});

test('повторы только целые', () => {
    assert.equal(parseInteger('12'), 12);
    assert.equal(parseInteger('12,5'), null);
    assert.equal(parseInteger(''), null);
});

test('валидация подхода: тексты ошибок из ТЗ 11.2', () => {
    const empty = validateSetInput({ reps: '', weight: '' });
    assert.equal(empty.valid, false);
    assert.equal(empty.fieldErrors.reps, 'Введи число повторений.');
    // пустой вес = 0 кг (упражнения с собственным весом), ошибка только по повторам
    assert.equal(empty.fieldErrors.weight, undefined);
    assert.equal(empty.weight, 0);
});

test('упражнения с собственным весом: пустой вес уходит как 0', () => {
    const ok = validateSetInput({ reps: '10', weight: '' });
    assert.equal(ok.valid, true);
    assert.deepEqual({ reps: ok.reps, weight: ok.weight }, { reps: 10, weight: 0 });
    assert.equal(validateSetInput({ reps: '10', weight: '   ' }).weight, 0);
    assert.equal(validateSetInput({ reps: '10', weight: '0' }).weight, 0);
});

test('мусор в весе остаётся ошибкой с понятным текстом', () => {
    for (const bad of ['восемь', '-5', '8,5,1', 'abc']) {
        const result = validateSetInput({ reps: '10', weight: bad });
        assert.equal(result.valid, false, bad);
        assert.match(result.fieldErrors.weight, /Вес числом/);
    }
});

test('валидация подхода: границы повторов и веса', () => {
    const tooBig = validateSetInput({ reps: '201', weight: '501' });
    assert.equal(tooBig.fieldErrors.reps, 'Повторы от 1 до 200.');
    assert.equal(tooBig.fieldErrors.weight, 'Вес от 0 до 500 кг.');

    const ok = validateSetInput({ reps: '12', weight: '8,5' });
    assert.equal(ok.valid, true);
    assert.deepEqual({ reps: ok.reps, weight: ok.weight }, { reps: 12, weight: 8.5 });
});

test('строки таблицы: выполнен, текущий, далее', () => {
    const rows = buildSetRows({
        sets: [{ id: 1, set_number: 1, actual_reps: 12, actual_weight: 8 }],
        targetSets: 3,
    });
    assert.deepEqual(
        rows.map((row) => [row.kind, row.setNumber]),
        [
            ['done', 1],
            ['current', 2],
            ['next', 3],
        ]
    );
});

test('после удаления подхода номер следующего не повторяется', () => {
    const rows = buildSetRows({
        sets: [
            { id: 1, set_number: 1, actual_reps: 12, actual_weight: 8 },
            { id: 3, set_number: 3, actual_reps: 10, actual_weight: 8 },
        ],
        targetSets: 3,
    });
    const current = rows.find((row) => row.kind === 'current');
    assert.equal(current.setNumber, 4);
});

test('подходы сверх цели разрешены по умолчанию', () => {
    const withExtra = buildSetRows({
        sets: [
            { id: 1, set_number: 1, actual_reps: 12, actual_weight: 8 },
            { id: 2, set_number: 2, actual_reps: 12, actual_weight: 8 },
        ],
        targetSets: 2,
    });
    assert.equal(withExtra.at(-1).kind, 'current');

    const withoutExtra = buildSetRows({
        sets: [{ id: 1, set_number: 1, actual_reps: 12, actual_weight: 8 }],
        targetSets: 1,
        allowExtraSets: false,
    });
    assert.deepEqual(
        withoutExtra.map((row) => row.kind),
        ['done']
    );
});

test('значения новой строки берутся из предыдущего подхода, иначе из цели', () => {
    assert.deepEqual(
        suggestValues({
            sets: [{ set_number: 1, actual_reps: 10, actual_weight: 8.5 }],
            target: { reps: 12, weight: null },
        }),
        { reps: '10', weight: '8,5' }
    );
    assert.deepEqual(suggestValues({ sets: [], target: { reps: 12, weight: null } }), {
        reps: '12',
        weight: '',
    });
});

test('подписи карточки упражнения как в макете', () => {
    assert.equal(exerciseLabel(2, 'Приседания с гантелью'), '02 / ПРИСЕДАНИЯ');
    assert.equal(exerciseTargetText({ sets: 3, reps: 12 }), '3 подхода · цель: 12 повторений');
    assert.equal(
        progressText({ programName: 'Базовая', currentIndex: 1, total: 5 }),
        'Программа «Базовая» · упражнение 2 из 5'
    );
    assert.equal(
        progressText({ programName: null, currentIndex: 0, total: 1 }),
        'Свободная тренировка · упражнение 1 из 1'
    );
});

test('статусы упражнений в списке дня', () => {
    assert.equal(exerciseStatus(0, 1), 'Выполнено');
    assert.equal(exerciseStatus(1, 1), 'Текущее упражнение');
    assert.equal(exerciseStatus(2, 1), 'Следующее');
    assert.equal(exerciseStatus(4, 1), 'В программе');
});

test('текущее упражнение: первое, где подходов меньше цели', () => {
    const plan = [
        { exerciseId: 101, target: { sets: 1 } },
        { exerciseId: 102, target: { sets: 3 } },
        { exerciseId: 103, target: { sets: 3 } },
    ];
    const sets = new Map([
        [101, [{ set_number: 1 }]],
        [102, [{ set_number: 1 }]],
    ]);
    assert.equal(findCurrentIndex(plan, sets), 1);
});

test('строку без пояса считаем UTC (ТЗ 7.4)', () => {
    const parsed = parseServerDateTime('2026-10-16T07:30:00');
    assert.equal(parsed.getTime(), Date.UTC(2026, 9, 16, 7, 30, 0));
    const withZone = parseServerDateTime('2026-10-16T07:30:00+00:00');
    assert.equal(withZone.getTime(), Date.UTC(2026, 9, 16, 7, 30, 0));
    assert.equal(parseServerDateTime(null), null);
});

test('длительность тренировки в минутах', () => {
    assert.equal(sessionDurationMinutes('2026-10-16T07:00:00', '2026-10-16T08:15:00'), 75);
    assert.equal(sessionDurationMinutes(null, '2026-10-16T08:15:00'), null);
});

test('тексты ошибок по ТЗ 6.2, текст сервера на латинице не показываем', () => {
    assert.equal(apiMessage({ status: 0 }), 'Нет подключения. Проверь сеть и попробуй ещё раз.');
    assert.equal(apiMessage({ status: 401 }), 'Сессия закончилась. Войди снова.');
    assert.equal(apiMessage({ status: 403 }), 'Нет доступа к этому разделу.');
    assert.equal(
        apiMessage({ status: 429 }),
        'Слишком много попыток. Подожди немного и попробуй ещё раз.'
    );
    assert.equal(
        apiMessage({ status: 500 }),
        'Что-то пошло не так на нашей стороне. Попробуй ещё раз.'
    );
    assert.equal(
        apiMessage({ status: 404, message: 'Session not found' }),
        'Не нашли такую запись. Вернись на главную.'
    );
    assert.equal(apiMessage({ status: 404, message: 'Подход не найден.' }), 'Подход не найден.');
    assert.equal(apiMessage({ status: 409 }), 'Тренировка уже начата.');
});

test('склонения в итоге тренировки', () => {
    assert.equal(pluralize(1, ['подход', 'подхода', 'подходов']), 'подход');
    assert.equal(pluralize(3, ['подход', 'подхода', 'подходов']), 'подхода');
    assert.equal(pluralize(11, ['подход', 'подхода', 'подходов']), 'подходов');
    assert.equal(summaryCounts({ exercises: 2, sets: 5 }), '2 упражнения · 5 подходов');
});

test('название своего упражнения: пробелы схлопываются, длина 1–100', () => {
    assert.deepEqual(normalizeExerciseName('  Планка   на  локтях '), { name: 'Планка на локтях', error: '' });
    assert.equal(normalizeExerciseName('   ').error, 'Введи название упражнения.');
    assert.equal(normalizeExerciseName(null).error, 'Введи название упражнения.');
    assert.equal(normalizeExerciseName('я'.repeat(101)).error, 'Название не длиннее 100 символов.');
    assert.equal(normalizeExerciseName('я'.repeat(100)).error, '');
});

test('поиск упражнения по названию без учёта регистра и пробелов', () => {
    const list = [{ id: 1, name: 'Подтягивания' }, { id: 2, name: 'Планка' }];
    assert.equal(findExerciseByName(list, '  подтягивания ').id, 1);
    assert.equal(findExerciseByName(list, 'ПЛАНКА').id, 2);
    assert.equal(findExerciseByName(list, 'Планка на локтях'), null);
    assert.equal(findExerciseByName(list, ''), null);
    assert.equal(findExerciseByName(undefined, 'Планка'), null);
});
