import test from 'node:test';
import assert from 'node:assert/strict';
import {
    homeSubtitle,
    metricCards,
    sleepCard,
    testsCardText,
    isEmptyDay,
} from '../src/js/pages/home-utils.js';

test('подзаголовок главной: mobile с датой, desktop с приветствием', () => {
    assert.equal(
        homeSubtitle({ desktop: false, name: 'Саша', date: '2026-10-16' }),
        'Пятница, 16 октября · Привет, Саша'
    );
    assert.equal(
        homeSubtitle({ desktop: true, name: 'Саша', date: '2026-10-16' }),
        'Привет, Саша. Всё важное сегодня — в одном месте.'
    );
    assert.equal(
        homeSubtitle({ desktop: false, name: '', date: '2026-10-16' }),
        'Пятница, 16 октября'
    );
});

test('метрики: значения как в макете', () => {
    const cards = metricCards({
        activity_minutes: 35,
        study_minutes: 90,
        concentration: 4,
        concentration_max: 5,
        last_test: { score: 72, max_score: 100, date: '2026-10-15' },
    });
    assert.deepEqual(
        cards.map((c) => c.value),
        ['35 мин', '90 мин', '4 из 5', '72 из 100']
    );
    assert.equal(cards[3].label, 'Тест · 15 октября');
});

test('метрики: нет данных это «—», не ноль', () => {
    const cards = metricCards({
        activity_minutes: null,
        study_minutes: 0,
        concentration: null,
        last_test: null,
    });
    assert.deepEqual(
        cards.map((c) => c.value),
        ['—', '—', '—', '—']
    );
    assert.equal(cards[3].label, 'Тест');
});

test('сон: «7 ч 30 мин» и дата; без записи «—»', () => {
    assert.deepEqual(sleepCard({ minutes: 450, date: '2026-10-16' }), {
        value: '7 ч 30 мин',
        date: '16 октября',
    });
    assert.deepEqual(sleepCard(null), { value: '—', date: '' });
});

test('карточка тестов и пустой день', () => {
    assert.equal(
        testsCardText({ score: 72, max_score: 100, date: '2026-10-15' }),
        '72 из 100 · 15 октября'
    );
    assert.ok(testsCardText(null).startsWith('Пока нет результатов'));
    assert.equal(isEmptyDay({ records: [] }), true);
    assert.equal(isEmptyDay({ records: [{ id: 1 }] }), false);
});
