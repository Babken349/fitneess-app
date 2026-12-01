import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTestInput, comparableDelta, scorePercent, normalizeInstant, formatResultNumber,
} from '../src/styles/js/pages/tests-utils.js';

const valid = {
  examType: 'Пробный экзамен', subject: 'Математика', score: '72', maximum: '100',
  duration: '90', note: 'Без оценок',
};

test('корректный результат и локальная модель', () => {
  const res = validateTestInput(valid);
  assert.equal(res.valid, true);
  assert.deepEqual(res.value, {
    examType: 'Пробный экзамен', subject: 'Математика', score: 72,
    maximum: 100, durationMinutes: 90, note: 'Без оценок',
  });
});
test('тип экзамена от 1 до 20 символов', () => {
  assert.equal(validateTestInput({ ...valid, examType: '' }).valid, false);
  assert.equal(validateTestInput({ ...valid, examType: 'X'.repeat(20) }).valid, true);
  assert.equal(validateTestInput({ ...valid, examType: 'X'.repeat(21) }).valid, false);
});
test('предмет обязателен', () => {
  assert.equal(validateTestInput({ ...valid, subject: '' }).errors.subject, 'Выбери предмет.');
});
test('результат не меньше нуля и не выше максимума', () => {
  assert.equal(validateTestInput({ ...valid, score: '0' }).valid, true);
  assert.equal(validateTestInput({ ...valid, score: '-1' }).valid, false);
  assert.equal(validateTestInput({ ...valid, score: '101' }).valid, false);
  assert.equal(validateTestInput({ ...valid, score: '100' }).valid, true);
});
test('максимум строго положительный', () => {
  assert.equal(validateTestInput({ ...valid, maximum: '0' }).valid, false);
  assert.equal(validateTestInput({ ...valid, maximum: '-5' }).valid, false);
  assert.equal(validateTestInput({ ...valid, maximum: '100' }).valid, true);
});
test('запятая и точка в числах', () => {
  assert.equal(validateTestInput({ ...valid, score: '72,5' }).value.score, 72.5);
  assert.equal(validateTestInput({ ...valid, score: '72.5' }).value.score, 72.5);
  assert.equal(validateTestInput({ ...valid, score: 'abc' }).valid, false);
});
test('длительность необязательна, если указана — целое положительное', () => {
  assert.equal(validateTestInput({ ...valid, duration: '' }).valid, true);
  assert.equal(validateTestInput({ ...valid, duration: '' }).value.durationMinutes, null);
  assert.equal(validateTestInput({ ...valid, duration: '0' }).valid, false);
  assert.equal(validateTestInput({ ...valid, duration: '1.5' }).valid, false);
});
test('заметка до 1000 символов', () => {
  assert.equal(validateTestInput({ ...valid, note: 'а'.repeat(1000) }).valid, true);
  assert.equal(validateTestInput({ ...valid, note: 'а'.repeat(1001) }).valid, false);
});
test('проценты графика и формат результата', () => {
  assert.equal(scorePercent({ score: 15, maximum: 20 }), 75);
  assert.equal(scorePercent({ score: 20, maximum: 0 }), null);
  assert.equal(formatResultNumber(72.5), '72,5');
});
test('дельта только среди сопоставимых предыдущих записей', () => {
  const previous = { id: 'a', examType: 'Пробный', subject: 'Математика', score: 69, maximum: 100, createdAt: '2026-11-14T12:00:00Z' };
  const current = { ...previous, id: 'b', score: 72, createdAt: '2026-11-16T12:00:00Z' };
  assert.equal(comparableDelta([current, previous], current), 3);
  assert.equal(comparableDelta([current, { ...previous, maximum: 20 }], current), null);
});
test('даты без пояса интерпретируются как UTC', () => {
  assert.equal(normalizeInstant('2026-11-16T12:00:00')?.toISOString(), '2026-11-16T12:00:00.000Z');
  assert.equal(normalizeInstant('invalid'), null);
});
