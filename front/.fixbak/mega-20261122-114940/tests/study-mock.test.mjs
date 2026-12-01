import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mockGetStudyEntries,
  mockCreateStudyEntry,
  mockDeleteStudyEntry,
} from '../src/styles/js/api/study-mock.js';

const values = new Map();
globalThis.sessionStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
};

test('первоначально есть два демонстрационных занятия', async () => {
  values.clear();
  const list = await mockGetStudyEntries();
  assert.equal(list.length, 2);
  assert.equal(list[0].subject, 'Математика');
});

test('новая запись сохраняется в sessionStorage и отображается первой', async () => {
  values.clear();
  const created = await mockCreateStudyEntry({ subject: 'Информатика', duration_minutes: 60, concentration: 5, notes: 'Тест' });
  assert.equal(created.duration_minutes, 60);
  const list = await mockGetStudyEntries();
  assert.equal(list.length, 3);
  assert.equal(list[0].subject, 'Информатика');
  assert.ok(Array.from(values.values()).some((v) => v.includes('Информатика')));
});

test('после удаления всех занятий пустой список сохраняется при новом чтении', async () => {
  values.clear();
  const entries = await mockGetStudyEntries();
  for (const entry of entries) await mockDeleteStudyEntry(entry.id);
  assert.deepEqual(await mockGetStudyEntries(), []);
  assert.equal(JSON.parse(Array.from(values.values())[0]).length, 0);
});

test('удаление отсутствующей записи сообщает 404', async () => {
  values.clear();
  await assert.rejects(mockDeleteStudyEntry('not-found'), { status: 404 });
});

test('постраничное чтение не создаёт лишних записей', async () => {
  values.clear();
  await mockCreateStudyEntry({ subject: 'Алгебра', duration_minutes: 45, concentration: 4, notes: '' });
  await mockCreateStudyEntry({ subject: 'Геометрия', duration_minutes: 30, concentration: 3, notes: '' });
  const first = await mockGetStudyEntries({ skip: 0, limit: 1 });
  const second = await mockGetStudyEntries({ skip: 1, limit: 1 });
  assert.equal(first.length, 1);
  assert.equal(second.length, 1);
  assert.notEqual(first[0].id, second[0].id);
});
