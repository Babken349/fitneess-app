import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStudyInput, concentrationLabel } from '../src/styles/js/pages/study-utils.js';
const valid = { subject: 'Математика', duration: '45', concentration: '4', notes: 'Планиметрия' };
test('корректное занятие', () => {
  assert.deepEqual(validateStudyInput(valid), { valid: true, fieldErrors: {}, durationMinutes: 45 });
});
test('длительность обязательна', () => {
  assert.equal(validateStudyInput({ ...valid, duration: '' }).fieldErrors.duration, 'Введи положительную продолжительность.');
});
test('нулевая и отрицательная длительность не проходят', () => {
  assert.equal(validateStudyInput({ ...valid, duration: '0' }).valid, false);
  assert.equal(validateStudyInput({ ...valid, duration: '-5' }).valid, false);
});
test('максимум 720 минут включительно', () => {
  assert.equal(validateStudyInput({ ...valid, duration: '720' }).valid, true);
  assert.equal(validateStudyInput({ ...valid, duration: '721' }).valid, false);
});
test('часть минуты запрещена', () => {
  assert.equal(validateStudyInput({ ...valid, duration: '1.5' }).valid, false);
});
test('концентрация 1–5', () => {
  assert.equal(validateStudyInput({ ...valid, concentration: 5 }).valid, true);
  assert.equal(validateStudyInput({ ...valid, concentration: 10 }).valid, false);
  assert.equal(validateStudyInput({ ...valid, concentration: null }).valid, false);
});
test('предмет до 100 символов, заметка до 1000', () => {
  assert.equal(validateStudyInput({ ...valid, subject: 'а'.repeat(100), notes: 'а'.repeat(1000) }).valid, true);
  assert.equal(validateStudyInput({ ...valid, subject: 'а'.repeat(101) }).valid, false);
  assert.equal(validateStudyInput({ ...valid, notes: 'а'.repeat(1001) }).valid, false);
});
test('нейтральный вывод концентрации', () => {
  assert.equal(concentrationLabel(4), '4 из 5');
  assert.equal(concentrationLabel(null), '—');
});
