import test from 'node:test';
import assert from 'node:assert/strict';
import {
    resolvePeriod,
    periodSubtitle,
    activityAxis,
    sleepAxis,
    activitySeries,
    sleepSeries,
    sleepCaption,
    testsSummary,
    seriesDescription,
    formatSleepValue,
    modeOf,
} from '../src/js/pages/stats-utils.js';

const NOW = new Date(2026, 9, 16, 12); // пятница, 16 октября 2026

test('периоды: эта и прошлая неделя, этот и прошлый месяц', () => {
    assert.deepEqual(resolvePeriod('this-week', NOW), {
        from: '2026-10-12',
        to: '2026-10-18',
        mode: 'week',
    });
    assert.deepEqual(resolvePeriod('last-week', NOW), {
        from: '2026-10-05',
        to: '2026-10-11',
        mode: 'week',
    });
    assert.deepEqual(resolvePeriod('this-month', NOW), {
        from: '2026-10-01',
        to: '2026-10-31',
        mode: 'month',
    });
    assert.deepEqual(resolvePeriod('last-month', NOW), {
        from: '2026-09-01',
        to: '2026-09-30',
        mode: 'month',
    });
    assert.equal(modeOf('last-month'), 'month');
});

test('подзаголовок: «12–18 октября · неделя»', () => {
    assert.equal(periodSubtitle(resolvePeriod('this-week', NOW)), '12–18 октября · неделя');
    assert.equal(
        periodSubtitle({ from: '2026-09-28', to: '2026-10-04', mode: 'week' }),
        '28 сентября – 4 октября · неделя'
    );
});

test('оси: активность 0/30/60 и растёт, сон 0/4,5/9 и растёт', () => {
    assert.deepEqual(activityAxis([20, 45]), { yMax: 60, step: 30 });
    assert.deepEqual(activityAxis([75]), { yMax: 90, step: 30 });
    assert.deepEqual(activityAxis([null, null]), { yMax: 60, step: 30 });
    assert.deepEqual(sleepAxis([7.5, 8.5]), { yMax: 9, step: 4.5 });
    assert.deepEqual(sleepAxis([9.5]), { yMax: 13.5, step: 4.5 });
});

test('активность: пропуск это null, а не ноль; подписи ПН–ВС', () => {
    const range = resolvePeriod('this-week', NOW);
    const s = activitySeries(
        [
            { date: '2026-10-12', minutes: 35 },
            { date: '2026-10-14', minutes: null },
        ],
        range
    );
    assert.deepEqual(s.labels, ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']);
    assert.equal(s.values[0], 35);
    assert.equal(s.values[2], null);
    assert.equal(s.values.filter((v) => v === 0).length, 0);
    assert.equal(s.tooltips[0], '35 мин · 12 октября');
    assert.equal(s.tooltips[1], '');
});

test('сон: часы из duration_minutes бэкенда, пропуск null, максимум в подписи', () => {
    const range = resolvePeriod('this-week', NOW);
    const s = sleepSeries(
        [
            { sleep_date: '2026-10-12', duration_minutes: 450 },
            { sleep_date: '2026-10-13', duration_minutes: 510 },
        ],
        range
    );
    assert.equal(s.values[0], 7.5);
    assert.equal(s.values[1], 8.5);
    assert.equal(s.values[2], null);
    assert.equal(sleepCaption(s.values), 'ч / ночь · максимум 8,5');
    assert.equal(sleepCaption([null, null]), 'ч / ночь · нет записей');
    assert.equal(s.tooltips[0], '7 ч 30 мин · 12 октября');
});

test('месяц: подписи оси X по датам через каждые 5 дней', () => {
    const range = resolvePeriod('this-month', NOW);
    const s = activitySeries([], range);
    assert.equal(s.days.length, 31);
    assert.equal(s.labelEvery, 5);
    assert.equal(s.labels[0], '1 окт');
});

test('описание для скринридера и сводка тестов', () => {
    const range = resolvePeriod('this-week', NOW);
    const s = sleepSeries([{ sleep_date: '2026-10-12', duration_minutes: 450 }], range);
    assert.equal(seriesDescription('Сон', s, formatSleepValue), 'Сон: 12 октября 7,5 ч');
    assert.equal(
        seriesDescription('Сон', sleepSeries([], range), formatSleepValue),
        'Сон: записей за период нет'
    );
    assert.equal(testsSummary([]).startsWith('Пока нет результатов'), true);
    assert.equal(
        testsSummary([{}]),
        'Пока один результат. Добавь ещё записи, чтобы увидеть динамику.'
    );
});
