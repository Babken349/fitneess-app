import test from 'node:test';
import assert from 'node:assert/strict';
import { mockActivityRange, mockSleepRange, mockDashboardToday } from '../src/js/api/stats-mock.js';
import { mockDailyAverages, mockParticipants } from '../src/js/api/research-mock.js';
import { addDays, eachDay, monthRange } from '../src/js/utils/dates.js';
import {
    formatNumber,
    formatHours,
    formatPeriodRange,
    capitalize,
} from '../src/js/utils/format.js';

test('мок активности: пропуски null, нулей нет, одинаково при повторе', async () => {
    const a = await mockActivityRange({ from: '2026-10-01', to: '2026-10-31' });
    const b = await mockActivityRange({ from: '2026-10-01', to: '2026-10-31' });
    assert.deepEqual(a, b);
    assert.equal(a.items.length, 31);
    assert.ok(a.items.some((i) => i.minutes === null));
    assert.equal(a.items.filter((i) => i.minutes === 0).length, 0);
});

test('мок сна повторяет формат GET /sleep/', async () => {
    const items = await mockSleepRange({ from: '2026-10-12', to: '2026-10-18' });
    for (const item of items) {
        assert.match(item.sleep_date, /^\d{4}-\d{2}-\d{2}$/);
        assert.equal(typeof item.duration_minutes, 'number');
    }
});

test('сводка за сегодня: поля и 4 метрики', async () => {
    const d = await mockDashboardToday();
    for (const key of [
        'activity_minutes',
        'study_minutes',
        'concentration',
        'last_test',
        'sleep',
        'records',
    ])
        assert.ok(key in d, key);
    assert.equal(d.records.length, 3);
});

test('мок исследователя: только псевдонимы, без ФИО, email и логинов', async () => {
    const rows = await mockParticipants();
    assert.equal(rows.length, 24);
    for (const row of rows) {
        assert.match(row.pseudonym, /^P-\d{3}$/);
        assert.deepEqual(Object.keys(row).sort(), ['active', 'entries', 'pseudonym']);
    }
    const daily = await mockDailyAverages({ from: '2026-10-12', to: '2026-10-18' });
    assert.equal(daily.activity.length, 7);
});

test('даты и форматы для новых экранов', () => {
    assert.equal(addDays('2026-10-31', 1), '2026-11-01');
    assert.deepEqual(eachDay('2026-10-30', '2026-11-02'), [
        '2026-10-30',
        '2026-10-31',
        '2026-11-01',
        '2026-11-02',
    ]);
    assert.deepEqual(monthRange(new Date(2026, 1, 10)), { from: '2026-02-01', to: '2026-02-28' });
    assert.equal(formatNumber(8.5), '8,5');
    assert.equal(formatHours(7.5), '7,5 ч');
    assert.equal(formatPeriodRange('2026-10-12', '2026-10-18'), '12–18 октября');
    assert.equal(capitalize('пятница'), 'Пятница');
});
