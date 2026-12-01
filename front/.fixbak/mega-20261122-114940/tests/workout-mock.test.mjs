import test from 'node:test';
import assert from 'node:assert/strict';
import {
    addSessionExercise,
    createSet,
    deleteSet,
    finishSession,
    getActivePrograms,
    getActiveSession,
    getDayExercises,
    getProgramDays,
    getSessionExercises,
    getSessionHistory,
    getSets,
    resetMockState,
    setDemoFailure,
    startSession,
    updateSet,
} from '../src/styles/js/api/workouts-mock.js';

test.beforeEach(() => {
    setDemoFailure(null);
    resetMockState();
});

test('без активной сессии мок отдаёт null, а не 404', async () => {
    assert.equal(await getActiveSession(), null);
});

test('план дня: программа «Базовая», день «Тренировка A», пять упражнений', async () => {
    const [program] = await getActivePrograms();
    assert.equal(program.name, 'Базовая');
    const [day] = await getProgramDays(program.id);
    assert.equal(day.name, 'Тренировка A');
    const exercises = await getDayExercises(day.id);
    assert.equal(exercises.length, 5);
    assert.deepEqual(
        exercises.map((item) => item.exercise_order),
        [1, 2, 3, 4, 5]
    );
});

test('повторный старт тренировки даёт 409', async () => {
    const [day] = await getProgramDays(1);
    await startSession({ workout_day_id: day.id, notes: null });
    await assert.rejects(
        () => startSession({ workout_day_id: day.id, notes: null }),
        (error) => {
            assert.equal(error.status, 409);
            return true;
        }
    );
});

test('подходы: создание, чтение, правка и удаление', async () => {
    const session = await startSession({ workout_day_id: 11, notes: null });
    const log = await addSessionExercise(session.id, { exercise_id: 102, exercise_order: 2 });

    const created = await createSet(log.id, {
        set_number: 1,
        actual_reps: 12,
        actual_weight: 8,
        completed: true,
    });
    assert.equal(created.exercise_log_id, log.id);
    assert.equal(created.completed, true);

    const updated = await updateSet(created.id, { actual_reps: 10 });
    assert.equal(updated.actual_reps, 10);
    assert.equal(updated.actual_weight, 8);

    let sets = await getSets(log.id);
    assert.equal(sets.length, 1);

    await deleteSet(created.id);
    sets = await getSets(log.id);
    assert.equal(sets.length, 0);

    await assert.rejects(
        () => deleteSet(created.id),
        (error) => {
            assert.equal(error.status, 404);
            return true;
        }
    );
});

test('запись упражнения не дублируется', async () => {
    const session = await startSession({ workout_day_id: 11, notes: null });
    const first = await addSessionExercise(session.id, { exercise_id: 102, exercise_order: 2 });
    const second = await addSessionExercise(session.id, { exercise_id: 102, exercise_order: 2 });
    assert.equal(first.id, second.id);
    const logs = await getSessionExercises(session.id);
    assert.equal(logs.length, 1);
});

test('после завершения сессия уходит в историю', async () => {
    const session = await startSession({ workout_day_id: 11, notes: null });
    const finished = await finishSession(session.id);
    assert.ok(finished.finished_at);
    assert.equal(await getActiveSession(), null);
    const history = await getSessionHistory({ limit: 5 });
    assert.equal(history.length, 1);
    assert.equal(history[0].id, session.id);
});

test('свободная тренировка создаётся без дня программы', async () => {
    const session = await startSession({ workout_day_id: null, notes: null });
    assert.equal(session.workout_day_id, null);
});

test('имитация ошибки сети даёт status 0', async () => {
    setDemoFailure('load');
    await assert.rejects(
        () => getActiveSession(),
        (error) => {
            assert.equal(error.status, 0);
            return true;
        }
    );
});
