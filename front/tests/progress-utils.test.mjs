import test from 'node:test';
import assert from 'node:assert/strict';
import {
    parseNumber,
    validateWeight,
    validateMeasurements,
    normalizeWeight,
    normalizeMeasurement,
    sortNewestFirst,
    weightDelta,
    axisRange,
    rangeCaption,
    weeklySeries,
    seriesSummary,
    lastWeightTitle,
    deltaText,
    weightRowText,
    measurementSummary,
} from '../src/js/pages/progress-utils.js';
import { formatDate } from '../src/js/utils/format.js';

test('число: запятая и точка, до двух знаков', () => {
    assert.equal(parseNumber('68,4').value, 68.4);
    assert.equal(parseNumber('68.45').value, 68.45);
    assert.equal(parseNumber(' 70 ').value, 70);
    assert.ok(parseNumber('').empty);
    for (const bad of ['abc', '68,456', '-5', '6 8,4x', '1e3'])
        assert.ok(Number.isNaN(parseNumber(bad).value), bad);
});

test('вес: пусто, не число, границы 30–300', () => {
    assert.equal(validateWeight('').error, 'Введи вес.');
    assert.equal(validateWeight('abc').error, 'Введи вес числом, например 68,4.');
    assert.equal(validateWeight('29,9').error, 'Вес от 30 до 300 кг.');
    assert.equal(validateWeight('300,1').error, 'Вес от 30 до 300 кг.');
    assert.deepEqual(validateWeight('30'), { value: 30, error: '' });
    assert.deepEqual(validateWeight('300'), { value: 300, error: '' });
    assert.deepEqual(validateWeight('68,4'), { value: 68.4, error: '' });
});

test('замеры: нужно хотя бы одно поле, остальные необязательны', () => {
    assert.equal(validateMeasurements({}).formError, 'Заполни хотя бы одно измерение.');
    assert.equal(
        validateMeasurements({ chest: '  ', waist: '' }).formError,
        'Заполни хотя бы одно измерение.'
    );
    const ok = validateMeasurements({ chest: '98,5', waist: '' });
    assert.deepEqual(ok.payload, { chest: 98.5 });
    assert.equal(ok.formError, '');
    const bad = validateMeasurements({ chest: 'abc', waist: '5', hips: '90' });
    assert.equal(bad.errors.chest, 'Введи число, например 82,5.');
    assert.equal(bad.errors.waist, 'От 10 до 300 см.');
    assert.equal(bad.formError, '');
});

test('запись веса: строка Decimal и время без пояса как UTC', () => {
    const entry = normalizeWeight({ id: 1, weight: '68.40', recorded_at: '2026-10-16T08:00:00' });
    assert.equal(entry.weight, 68.4);
    assert.equal(entry.at.toISOString(), '2026-10-16T08:00:00.000Z');
    assert.match(entry.day, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(normalizeWeight({ id: 2, weight: 70, recorded_at: 'мусор' }).day, '');
});

test('замеры: берём только числовые поля', () => {
    const item = normalizeMeasurement({
        id: 3,
        chest: 98,
        waist: null,
        hips: '96.5',
        foo: 1,
        recorded_at: '2026-10-16T08:00:00Z',
    });
    assert.deepEqual(item.values, { chest: 98, hips: 96.5 });
    assert.equal(measurementSummary(item), 'Грудь 98 см · Бёдра 96,5 см');
});

test('сортировка: новые первыми, при равном времени по id', () => {
    const list = [
        { id: 1, at: new Date('2026-10-15T08:00:00Z') },
        { id: 3, at: new Date('2026-10-16T08:00:00Z') },
        { id: 2, at: new Date('2026-10-16T08:00:00Z') },
    ];
    assert.deepEqual(
        sortNewestFirst(list).map((e) => e.id),
        [3, 2, 1]
    );
});

test('изменение веса: разность двух последних, без минус-нуля', () => {
    assert.equal(weightDelta([{ weight: 68.4 }, { weight: 68.7 }]), -0.3);
    assert.equal(weightDelta([{ weight: 70 }, { weight: 68.5 }]), 1.5);
    assert.equal(weightDelta([{ weight: 68.5 }, { weight: 68.5 }]), 0);
    assert.ok(Object.is(weightDelta([{ weight: 68.5 }, { weight: 68.52 }]), 0));
    assert.equal(weightDelta([{ weight: 68 }]), null);
    assert.equal(weightDelta([]), null);
});

test('ось графика: шаг 0,5 и округление наружу', () => {
    assert.deepEqual(axisRange([68.1, 68.7, null]), { yMin: 68, yMax: 69, step: 0.5 });
    assert.deepEqual(axisRange([68.5]), { yMin: 68, yMax: 69, step: 0.5 });
    assert.deepEqual(axisRange([67.6, 69]), { yMin: 67.5, yMax: 69, step: 0.5 });
    assert.deepEqual(axisRange([null]), { yMin: null, yMax: null, step: 0.5 });
    assert.equal(rangeCaption({ yMin: 68, yMax: 69 }), 'кг · диапазон 68–69');
    assert.equal(rangeCaption({ yMin: 67.5, yMax: 69 }), 'кг · диапазон 67,5–69');
    assert.equal(rangeCaption({ yMin: null, yMax: null }), 'кг');
});

test('неделя: пн–вс, последняя запись дня, пропуски как null', () => {
    const now = new Date(2026, 9, 21, 12); // среда 21.10.2026
    const sorted = [
        { day: '2026-10-21', weight: 68.4 },
        { day: '2026-10-21', weight: 68.9 },
        { day: '2026-10-19', weight: 68.5 },
        { day: '2026-10-12', weight: 70 }, // прошлая неделя
    ];
    const series = weeklySeries(sorted, now);
    assert.deepEqual(series.days, [
        '2026-10-19',
        '2026-10-20',
        '2026-10-21',
        '2026-10-22',
        '2026-10-23',
        '2026-10-24',
        '2026-10-25',
    ]);
    assert.deepEqual(series.values, [68.5, null, 68.4, null, null, null, null]);
    assert.equal(series.labels[0], 'ПН');
    assert.equal(series.yMin, 68);
    assert.equal(series.yMax, 68.5);
    assert.equal(seriesSummary(series), 'Вес за неделю: ПН 68,5 кг, СР 68,4 кг');
    assert.equal(seriesSummary(weeklySeries([], now)), 'За эту неделю записей веса нет');
});

test('тексты карточек', () => {
    assert.equal(lastWeightTitle({ day: '2026-10-16' }), 'ПОСЛЕДНИЙ ВЕС · 16 ОКТЯБРЯ');
    assert.equal(deltaText(-0.3), '−0,3 кг к предыдущей записи');
    assert.equal(deltaText(0), '0 кг к предыдущей записи');
    assert.equal(weightRowText({ day: '2026-10-16', weight: 68.4 }), '16 октября · 68,4 кг');
});

test('formatDate: без суффикса «г.» и без сдвига дня', () => {
    assert.equal(formatDate('2026-11-19'), '19 ноября 2026');
    assert.equal(formatDate('2026-01-01'), '1 января 2026');
    assert.equal(formatDate('не дата'), '—');
});

test('график: подсказка «68,4 кг · 16 октября», на пропуске пусто, подпись «· демо»', async () => {
    const {
        weeklySeries: series,
        rangeCaption: caption,
        progressSubtitle,
        durationCardView,
    } = await import('../src/js/pages/progress-utils.js');
    const sorted = [{ id: 1, weight: 68.4, day: '2026-10-14', at: new Date(2026, 9, 14, 8) }];
    const week = series(sorted, new Date(2026, 9, 16, 12));
    assert.equal(week.tooltips[2], '68,4 кг · 14 октября');
    assert.equal(week.tooltips[3], '');
    assert.equal(week.values[3], null);
    assert.equal(caption({ yMin: 68, yMax: 69 }, { demo: true }), 'кг · диапазон 68–69 · демо');
    assert.equal(caption({ yMin: 68, yMax: 69 }), 'кг · диапазон 68–69');
    assert.equal(
        progressSubtitle({ desktop: true, demo: true }),
        'Вес и измерения · изменения без оценочных суждений'
    );
    assert.equal(progressSubtitle({ desktop: false, demo: true }), 'Вес и измерения · демо-данные');
    assert.deepEqual(
        durationCardView({ duration_minutes: 450, bedtime: '23:00:00', wake_time: '06:30:00' }),
        { value: '7 ч 30 мин', note: 'Рассчитана с переходом через полночь' }
    );
    assert.equal(durationCardView(null).value, '—');
});
