import { guard } from '../api/auth.js';
import { getActivityRange, getSleepRange, getTestResults } from '../api/stats.js';
import { mountShell } from '../components/shell.js';
import { mountChrome } from '../components/chrome.js';
import { renderSkeleton, renderError } from '../components/state.js';
import { drawBarChart } from '../components/chart-view.js';
import {
    PERIOD_OPTIONS,
    modeOf,
    resolvePeriod,
    periodSubtitle,
    activitySeries,
    sleepSeries,
    activityCaption,
    sleepCaption,
    formatActivityValue,
    formatSleepValue,
    testsSummary,
} from './stats-utils.js';

const $ = (id) => document.getElementById(id);
const charts = { activity: null, sleep: null };
let currentPeriod = 'this-week';

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

async function drawChart(key, wrap, title, series, color, formatValue) {
    charts[key] = await drawBarChart(wrap, {
        title,
        series,
        color,
        formatValue,
        previous: charts[key],
    });
}

function renderTests(results) {
    $('tests-text').textContent = testsSummary(results);
}

/** Ошибка внутри карточки: с кнопкой «Повторить». Если график уже был, он остаётся на экране. */
function showCardError(slotId, title, wrapId = null, keepOld = false) {
    renderError($(slotId), { title, onRetry: load, inline: true });
    if (wrapId && !keepOld) $(wrapId).replaceChildren();
}

const clearCardError = (slotId) => $(slotId).replaceChildren();

async function load() {
    const range = resolvePeriod(currentPeriod);
    $('stats-subtitle').textContent = periodSubtitle(range);
    const box = $('stats-state');
    // Данные, которые уже на экране, не стираем: skeleton только при первой загрузке (ТЗ 6.1)
    const hadData = !$('stats-content').hidden;
    if (!hadData) renderSkeleton(box, { rows: 3 });
    const [activity, sleep, tests] = await Promise.allSettled([
        getActivityRange(range),
        getSleepRange(range),
        getTestResults(),
    ]);
    box.replaceChildren();
    if (activity.status === 'rejected' && sleep.status === 'rejected') {
        renderError(box, { onRetry: load });
        return;
    }
    $('stats-content').hidden = false;
    $('activity-caption').textContent = activityCaption();
    if (activity.status === 'fulfilled') {
        clearCardError('activity-error');
        await drawChart(
            'activity',
            $('activity-wrap'),
            'Физическая активность',
            activitySeries(activity.value.items, range),
            'accent',
            formatActivityValue
        );
    } else {
        showCardError(
            'activity-error',
            'Не удалось загрузить активность',
            'activity-wrap',
            Boolean(charts.activity)
        );
    }
    if (sleep.status === 'fulfilled') {
        clearCardError('sleep-error');
        const sleepData = sleepSeries(sleep.value, range);
        $('sleep-caption').textContent = sleepCaption(sleepData.values);
        await drawChart(
            'sleep',
            $('sleep-wrap'),
            'Продолжительность сна',
            sleepData,
            'secondary',
            formatSleepValue
        );
    } else {
        showCardError(
            'sleep-error',
            'Не удалось загрузить сон',
            'sleep-wrap',
            Boolean(charts.sleep)
        );
    }
    if (tests.status === 'fulfilled') {
        clearCardError('tests-error');
        renderTests(tests.value);
    } else {
        showCardError('tests-error', 'Не удалось загрузить результаты тестов');
    }
}

function fillPeriodSelect(mode) {
    const select = $('period-select');
    select.replaceChildren();
    for (const { value, label } of PERIOD_OPTIONS[mode]) {
        const option = make('option', undefined, label);
        option.value = value;
        select.append(option);
    }
    select.value = currentPeriod;
}

function setMode(mode) {
    for (const key of ['week', 'month'])
        $(`mode-${key}`).setAttribute('aria-pressed', String(key === mode));
    if (modeOf(currentPeriod) !== mode) currentPeriod = PERIOD_OPTIONS[mode][0].value;
    fillPeriodSelect(mode);
    load();
}

function init() {
    if (!guard()) return;
    mountShell({ active: 'study' });
    mountChrome({ crumb: 'Твой ритм' });
    fillPeriodSelect('week');
    $('mode-week').addEventListener('click', () => setMode('week'));
    $('mode-month').addEventListener('click', () => setMode('month'));
    $('period-select').addEventListener('change', (event) => {
        currentPeriod = event.target.value;
        load();
    });
    load();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
