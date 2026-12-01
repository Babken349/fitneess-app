import test from 'node:test';
import assert from 'node:assert/strict';
import {
    canOpenPanel,
    validatePeriod,
    readQuery,
    adminUrl,
    periodLine,
    averageSleepText,
    correlationView,
    qualityLine,
    everyForDays,
    toCsv,
    csvFileName,
    demoBadge,
} from '../src/js/pages/admin-utils.js';

const NOW = new Date(2026, 9, 16, 12);

test('доступ: researcher и admin; остальные нет; неизвестная роль решается бэкендом', () => {
    assert.equal(canOpenPanel('researcher'), true);
    assert.equal(canOpenPanel('admin'), true);
    assert.equal(canOpenPanel('user'), false);
    assert.equal(canOpenPanel(null), true);
});

test('период: начало не позже конца', () => {
    assert.equal(validatePeriod('2026-10-12', '2026-10-18'), '');
    assert.equal(validatePeriod('2026-10-12', '2026-10-12'), '');
    assert.equal(
        validatePeriod('2026-10-19', '2026-10-18'),
        'Начало периода не может быть позже конца.'
    );
    assert.equal(validatePeriod('', '2026-10-18'), 'Укажи даты начала и конца периода.');
});

test('адрес: период и страница в ссылке, по умолчанию текущая неделя', () => {
    assert.deepEqual(readQuery('?page=sleep&from=2026-10-05&to=2026-10-11', NOW), {
        page: 'sleep',
        from: '2026-10-05',
        to: '2026-10-11',
    });
    assert.deepEqual(readQuery('', NOW), {
        page: 'overview',
        from: '2026-10-12',
        to: '2026-10-18',
    });
    assert.deepEqual(readQuery('?page=hack&from=2026-10-19&to=2026-10-01', NOW), {
        page: 'overview',
        from: '2026-10-12',
        to: '2026-10-18',
    });
    assert.equal(
        adminUrl('quality', { from: '2026-10-12', to: '2026-10-18' }),
        'admin.html?page=quality&from=2026-10-12&to=2026-10-18'
    );
});

test('подписи: период, демо-метка, среднее время сна', () => {
    assert.equal(periodLine('2026-10-12', '2026-10-18'), 'Период: 12–18 октября 2026');
    assert.equal(demoBadge('2026-10-16'), 'Демо-данные · 16 октября');
    assert.equal(averageSleepText(438), '7 ч 18 мин');
    assert.equal(averageSleepText(437.6), '7 ч 18 мин');
    assert.equal(averageSleepText(null), '—');
});

test('корреляция: null это «Недостаточно данных», не ноль; малая выборка предварительная', () => {
    const none = correlationView({ sample_size: 2, rho: null, p_value: null });
    assert.equal(none.insufficient, true);
    assert.equal(none.message, 'Недостаточно данных для этой группы');
    const small = correlationView({ sample_size: 12, rho: 0.214, p_value: 0.13 });
    assert.deepEqual([small.rho, small.pValue, small.preliminary], ['0,21', '0,13', true]);
    assert.equal(
        correlationView({ sample_size: 80, rho: -0.3, p_value: 0.0004 }).pValue,
        '< 0,001'
    );
    assert.equal(correlationView({ sample_size: 80, rho: -0.3, p_value: 0.01 }).preliminary, false);
    assert.equal(correlationView({ sample_size: 80, rho: 0, p_value: 1 }).insufficient, false);
});

test('качество данных и шаг оси', () => {
    assert.equal(
        qualityLine({ completeness_percent: 78, missing_percent: 22, error_records: 3 }),
        'Полнота: 78% · Пропуски: 22% · Записей с ошибками: 3'
    );
    assert.deepEqual([everyForDays(7), everyForDays(31), everyForDays(90)], [1, 5, 7]);
});

test('CSV: BOM для Excel, кавычки, имя файла', () => {
    const text = toCsv(
        ['a', 'b'],
        [
            ['x,y', 'с "кавычкой"'],
            ['', 'я'],
        ]
    );
    assert.equal(text.charCodeAt(0), 0xfeff);
    assert.equal(text, '\uFEFFa,b\r\n"x,y","с ""кавычкой"""\r\n,я\r\n');
    assert.equal(
        csvFileName('2026-10-12', '2026-10-18'),
        'vyra-research-2026-10-12_2026-10-18.csv'
    );
});
