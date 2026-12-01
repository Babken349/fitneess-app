import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/js/config.js';
import {
    getAllWeights,
    createWeight,
    getMeasurements,
    createMeasurement,
} from '../src/js/api/body.js';
import { normalizeWeight, sortNewestFirst, weightDelta } from '../src/js/pages/progress-utils.js';

config.USE_MOCKS = true; // тесты работают на моках, как демо-режим

test('демо: четыре записи веса, формат как у бэкенда', async () => {
    const { items, total } = await getAllWeights();
    assert.equal(total, 4);
    assert.equal(items.length, 4);
    assert.match(items[0].recorded_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/); // без пояса
    const sorted = sortNewestFirst(items.map(normalizeWeight));
    assert.equal(sorted[0].weight, 68.4);
    assert.equal(weightDelta(sorted), -0.2);
});

test('новый вес сохраняется и становится последним', async () => {
    await createWeight(67.9);
    const { items, total } = await getAllWeights();
    assert.equal(total, 5);
    const sorted = sortNewestFirst(items.map(normalizeWeight));
    assert.equal(sorted[0].weight, 67.9);
});

test('вес вне границ даёт 422 с текстом поля', async () => {
    await assert.rejects(
        () => createWeight(10),
        (err) => err.status === 422 && err.fieldErrors.weight === 'Вес от 30 до 300 кг.'
    );
});

test('замеры: одно измерение в демо, добавление и проверка', async () => {
    assert.equal((await getMeasurements()).length, 1);
    await createMeasurement({ chest: 99, waist: 81.5 });
    const list = await getMeasurements();
    assert.equal(list.length, 2);
    assert.equal(list[1].waist, 81.5);
    await assert.rejects(
        () => createMeasurement({}),
        (err) => err.status === 422
    );
    await assert.rejects(
        () => createMeasurement({ chest: 'abc' }),
        (err) => err.status === 422 && Boolean(err.fieldErrors.chest)
    );
});

test('постраничное чтение: skip и limit', async () => {
    const page = await getMeasurements({ skip: 1, limit: 1 });
    assert.equal(page.length, 1);
});

test('история замеров: getAllMeasurements читает все страницы и совпадает с getMeasurements', async () => {
    const { getAllMeasurements } = await import('../src/js/api/body.js');
    const all = await getAllMeasurements();
    const first = await getMeasurements({ limit: 100 });
    assert.equal(all.length, first.length);
    assert.ok(all.length > 0);
});
