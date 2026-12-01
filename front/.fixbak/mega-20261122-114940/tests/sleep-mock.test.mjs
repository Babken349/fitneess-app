import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mockCreateSleepEntry, mockGetSleepEntries, mockGetSleepEntry, mockUpdateSleepEntry,
  mockDeleteSleepEntry,
} from '../src/styles/js/api/sleep-mock.js';

const values = new Map();
globalThis.sessionStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
};

function sample(date, time = '23:30') {
  return { sleep_date: date, bedtime: `${time}:00`, wake_time: '07:00:00', note: 'Демо' };
}

test('демо: пустая история', async () => {
  values.clear();
  const list = await mockGetSleepEntries();
  assert.equal(list.total, 0);
  assert.deepEqual(list.items, []);
});

test('демо: создание, сортировка и дубль 409', async () => {
  values.clear();
  await mockCreateSleepEntry(sample('2026-11-12'));
  const newer = await mockCreateSleepEntry(sample('2026-11-13'));
  const list = await mockGetSleepEntries({ skip: 0, limit: 1 });
  assert.equal(list.total, 2);
  assert.equal(list.items[0].id, newer.id);
  assert.equal(newer.duration_minutes, 450);
  await assert.rejects(mockCreateSleepEntry(sample('2026-11-13')), { status: 409 });
});

test('демо: редактирование не меняет дату, затем удаление', async () => {
  values.clear();
  const saved = await mockCreateSleepEntry(sample('2026-11-13'));
  const changed = await mockUpdateSleepEntry(saved.id, {
    bedtime: '02:00:00', wake_time: '10:00:00', note: 'Обновили', sleep_date: '2026-11-14',
  });
  assert.equal(changed.duration_minutes, 480);
  assert.equal(changed.sleep_date, '2026-11-13');
  assert.equal((await mockGetSleepEntry(saved.id)).note, 'Обновили');
  await mockDeleteSleepEntry(saved.id);
  assert.equal((await mockGetSleepEntries()).total, 0);
});

test('демо: неподходящая продолжительность не сохраняется', async () => {
  values.clear();
  await assert.rejects(mockCreateSleepEntry(sample('2026-11-13', '07:00')), { status: 422 });
  await assert.rejects(mockCreateSleepEntry(sample('2026-11-14', '08:00')), { status: 422 });
});
