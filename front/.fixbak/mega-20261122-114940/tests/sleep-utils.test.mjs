import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSleep, sleepDateLabel } from '../src/styles/js/pages/sleep-utils.js';

test('переход через полночь: 23:30 — 07:00', () => {
  assert.deepEqual(calculateSleep('23:30', '07:00'), { minutes: 450, crossedMidnight: true });
});

test('засыпание после полуночи: 00:15 — 08:00', () => {
  assert.deepEqual(calculateSleep('00:15', '08:00'), { minutes: 465, crossedMidnight: false });
});

test('одинаковое время недопустимо: 22:00 — 22:00', () => {
  assert.deepEqual(calculateSleep('22:00', '22:00'), { minutes: 0, crossedMidnight: false });
});

test('дневной сон: 14:00 — 15:30', () => {
  assert.deepEqual(calculateSleep('14:00', '15:30'), { minutes: 90, crossedMidnight: false });
});

test('больше 18 часов определяется для валидации', () => {
  assert.ok(calculateSleep('07:00', '06:00').minutes > 1080);
});

test('отклоняем некорректное время', () => {
  assert.equal(calculateSleep('24:30', '07:00'), null);
});

test('дата без смещения часового пояса', () => {
  assert.equal(sleepDateLabel('2026-10-16'), '16 октября');
  assert.equal(sleepDateLabel('2026-10-16', true), '15 октября');
});
