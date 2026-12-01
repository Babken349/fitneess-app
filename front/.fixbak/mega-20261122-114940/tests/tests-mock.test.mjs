import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mockGetTestResults, mockCreateTestResult, mockDeleteTestResult,
} from '../src/styles/js/api/tests-mock.js';

const values = new Map();
globalThis.sessionStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
};

test('две начальные демо-записи', async () => {
  values.clear();
  const records = await mockGetTestResults();
  assert.equal(records.length, 2);
  assert.equal(records[0].score, 72);
});
test('добавление результата сохраняется между чтениями', async () => {
  values.clear();
  const created = await mockCreateTestResult({ examType: 'Тест', subject: 'Физика', score: 15, maximum: 20, durationMinutes: 30, note: '' });
  const records = await mockGetTestResults();
  assert.equal(records[0].id, created.id);
  assert.equal(records[0].subject, 'Физика');
  assert.ok(Array.from(values.values()).some((item) => item.includes('Физика')));
});
test('после удаления всех записей пустое состояние сохраняется', async () => {
  values.clear();
  const entries = await mockGetTestResults();
  for (const entry of entries) await mockDeleteTestResult(entry.id);
  assert.deepEqual(await mockGetTestResults(), []);
});
test('удаление неизвестной записи сообщает 404', async () => {
  values.clear();
  await assert.rejects(mockDeleteTestResult('not-a-record'), { status: 404 });
});
