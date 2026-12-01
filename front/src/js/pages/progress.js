import { guard } from '../api/auth.js';
import { config } from '../config.js';
import { getAllWeights, createWeight, getMeasurements, createMeasurement } from '../api/body.js';
import { mountShell } from '../components/shell.js';
import { mountChrome } from '../components/chrome.js';
import { renderSkeleton, renderEmpty, renderError } from '../components/state.js';
import { showToast } from '../components/toast.js';
import { createLineChart, updateLineChart } from '../components/chart-defaults.js';
import { getLastSleep } from '../api/stats.js';
import { formatDayMonth, formatKg } from '../utils/format.js';
import {
    MEASUREMENT_FIELDS,
    validateWeight,
    validateMeasurements,
    normalizeWeight,
    normalizeMeasurement,
    sortNewestFirst,
    weightDelta,
    weeklySeries,
    rangeCaption,
    seriesSummary,
    lastWeightTitle,
    deltaText,
    measurementSummary,
    progressSubtitle,
    durationCardView,
} from './progress-utils.js';

const PAGE = 10;
const COLLAPSED = 3;
const $ = (id) => document.getElementById(id);
const state = {
    weights: [],
    measurements: [],
    measurementsFailed: false,
    shownWeights: PAGE,
    chart: null,
};

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function setBusy(button, busy, label) {
    button.disabled = busy;
    button.textContent = label;
    button.setAttribute('aria-busy', String(busy));
}

function setFieldError(inputId, errorId, message) {
    $(errorId).textContent = message;
    $(inputId).setAttribute('aria-invalid', message ? 'true' : 'false');
    $(inputId)
        .closest('.progress-field')
        ?.classList.toggle('progress-field--error', Boolean(message));
}

/* ---------- вкладки ---------- */
function selectTab(name, { focus = false } = {}) {
    for (const key of ['weight', 'measure']) {
        const tab = $(`tab-${key}`);
        const selected = key === name;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        $(`panel-${key}`).hidden = !selected;
        if (selected && focus) tab.focus();
    }
    if (name === 'weight') state.chart?.resize();
}

function wireTabs() {
    const tabs = [$('tab-weight'), $('tab-measure')];
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(tab.dataset.tab));
        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
            event.preventDefault();
            const step = event.key === 'ArrowRight' ? 1 : -1;
            selectTab(tabs[(index + step + tabs.length) % tabs.length].dataset.tab, {
                focus: true,
            });
        });
    });
}

/* ---------- вес ---------- */
function buildWeekTable(series) {
    const table = make('table', 'progress-table');
    table.append(make('caption', 'visually-hidden', 'Вес по дням недели'));
    const head = make('tr');
    for (const text of ['День', 'Вес']) head.append(make('th', undefined, text));
    table.append(head);
    series.labels.forEach((label, index) => {
        const row = make('tr');
        row.append(
            make('td', undefined, label),
            make(
                'td',
                undefined,
                series.values[index] === null ? '—' : formatKg(series.values[index])
            )
        );
        table.append(row);
    });
    return table;
}

let chartRenderId = 0;

async function renderChart() {
    const series = weeklySeries(state.weights);
    $('chart-caption').textContent = rangeCaption(series, { demo: config.DEMO_MODE });
    const wrap = $('chart-wrap');
    const renderId = ++chartRenderId;

    // График уже нарисован: обновляем данные на месте, без пересоздания.
    if (state.chart && wrap.contains(state.chart.canvas)) {
        state.chart.canvas.setAttribute('aria-label', seriesSummary(series));
        updateLineChart(state.chart, series);
        return;
    }

    // Старый график уничтожаем, пока его холст ещё на странице, и только потом чистим контейнер.
    state.chart?.destroy();
    state.chart = null;
    wrap.replaceChildren();
    wrap.classList.add('progress-chart__wrap--canvas');
    const canvas = make('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', seriesSummary(series));
    wrap.append(canvas);
    try {
        const chart = await createLineChart(canvas, series);
        if (renderId !== chartRenderId) {
            // Пока график создавался, запрошена новая отрисовка: этот результат устарел.
            chart.destroy();
            return;
        }
        state.chart = chart;
    } catch {
        // Chart.js ещё не положен в vendor/ или не загрузился: показываем текстовую таблицу.
        state.chart = null;
        wrap.classList.remove('progress-chart__wrap--canvas');
        wrap.replaceChildren(buildWeekTable(series));
    }
}

function renderWeightHistory() {
    const list = $('weight-history-list');
    list.replaceChildren();
    for (const entry of state.weights.slice(0, state.shownWeights)) {
        const row = make('li', 'glass-card progress-row');
        row.append(
            make('p', 'progress-row__title', formatDayMonth(entry.day)),
            make('p', 'progress-row__text', formatKg(entry.weight))
        );
        list.append(row);
    }
    $('weight-more').hidden = state.weights.length <= state.shownWeights;
}

function renderWeights() {
    const hasData = state.weights.length > 0;
    const emptyBox = $('weight-empty');
    emptyBox.replaceChildren();
    emptyBox.hidden = hasData;
    $('weight-data').hidden = !hasData;
    if (!hasData) {
        renderEmpty(emptyBox, {
            title: 'Начнём с малого',
            text: 'Добавь первый вес, и здесь появится динамика.',
            actionLabel: 'Добавить вес',
            onAction: openWeightForm,
        });
        return;
    }
    const last = state.weights[0];
    const card = $('weight-last');
    card.replaceChildren(
        make('p', 'progress-label', lastWeightTitle(last)),
        make('p', 'progress-big', formatKg(last.weight))
    );
    const delta = weightDelta(state.weights);
    if (delta !== null) card.append(make('p', 'progress-delta', deltaText(delta)));
    renderChart();
    renderWeightHistory();
}

function openWeightForm() {
    selectTab('weight');
    $('weight-form-card').hidden = false;
    $('weight-input').focus();
}

function closeWeightForm() {
    $('weight-form-card').hidden = true;
    $('weight-submit').disabled = false;
    $('weight-input').value = '';
    setFieldError('weight-input', 'weight-error', '');
}

async function onWeightSubmit(event) {
    event.preventDefault();
    const { value, error } = validateWeight($('weight-input').value);
    setFieldError('weight-input', 'weight-error', error);
    if (error) return;
    const button = $('weight-submit');
    setBusy(button, true, 'Сохраняем…');
    try {
        await createWeight(value);
        showToast('Вес сохранён');
        closeWeightForm();
        await reloadWeights();
    } catch (err) {
        if (err.status === 422 && err.fieldErrors?.weight)
            setFieldError('weight-input', 'weight-error', err.fieldErrors.weight);
        else showToast(err.message ?? 'Не удалось сохранить вес.', 'error');
    } finally {
        setBusy(button, false, 'Сохранить вес');
    }
}

async function reloadWeights() {
    const result = await getAllWeights();
    state.weights = sortNewestFirst(result.items.map(normalizeWeight).filter((entry) => entry.day));
    renderWeights();
}

/* ---------- измерения ---------- */
function buildMeasurementFields() {
    const box = $('measure-fields');
    for (const { key, label } of MEASUREMENT_FIELDS) {
        const wrap = make('div', 'progress-field');
        const labelNode = make('label', 'progress-field__label', `${label}, см`);
        labelNode.htmlFor = `measure-${key}`;
        const input = make('input', 'progress-field__input');
        Object.assign(input, {
            id: `measure-${key}`,
            name: key,
            type: 'text',
            inputMode: 'decimal',
            autocomplete: 'off',
        });
        input.setAttribute('aria-describedby', `measure-${key}-error`);
        const errorNode = make('p', 'progress-field__error');
        errorNode.id = `measure-${key}-error`;
        errorNode.setAttribute('aria-live', 'polite');
        wrap.append(labelNode, input, errorNode);
        box.append(wrap);
    }
}

function renderMeasurements() {
    const box = $('measure-list');
    box.replaceChildren();
    const link = $('measure-history-link');
    link.hidden = true;
    if (state.measurementsFailed) {
        renderError(box, { onRetry: retryMeasurements });
        return;
    }
    if (state.measurements.length === 0) {
        renderEmpty(box, {
            title: 'Измерений пока нет',
            text: 'Добавь первое измерение, и здесь появится история.',
            actionLabel: 'Добавить измерение',
            onAction: openMeasureForm,
        });
        return;
    }
    $('measure-title').textContent = 'Последние измерения';
    const list = make('ul', 'progress-list');
    for (const item of state.measurements.slice(0, COLLAPSED)) {
        const row = make('li', 'glass-card progress-row');
        row.append(
            make('p', 'progress-row__title', formatDayMonth(item.day)),
            make('p', 'progress-row__text', measurementSummary(item) || '—')
        );
        list.append(row);
    }
    box.append(list);
    link.hidden = false;
}

function openMeasureForm() {
    selectTab('measure');
    $('measure-form-card').hidden = false;
    $('measure-fields').querySelector('input')?.focus();
}

function closeMeasureForm() {
    $('measure-form-card').hidden = true;
    $('measure-submit').disabled = false;
    $('measure-form').reset();
    for (const { key } of MEASUREMENT_FIELDS)
        setFieldError(`measure-${key}`, `measure-${key}-error`, '');
    $('measure-form-error').textContent = '';
}

async function onMeasureSubmit(event) {
    event.preventDefault();
    const raw = Object.fromEntries(
        MEASUREMENT_FIELDS.map(({ key }) => [key, $(`measure-${key}`).value])
    );
    const { payload, errors, formError } = validateMeasurements(raw);
    for (const { key } of MEASUREMENT_FIELDS)
        setFieldError(`measure-${key}`, `measure-${key}-error`, errors[key] ?? '');
    $('measure-form-error').textContent = formError;
    if (formError || Object.keys(errors).length) return;
    const button = $('measure-submit');
    setBusy(button, true, 'Сохраняем…');
    try {
        await createMeasurement(payload);
        showToast('Измерение сохранено');
        closeMeasureForm();
        await reloadMeasurements();
    } catch (err) {
        showToast(err.message ?? 'Не удалось сохранить измерение.', 'error');
    } finally {
        setBusy(button, false, 'Сохранить измерение');
    }
}

async function reloadMeasurements() {
    const list = await getMeasurements({ limit: 100 });
    state.measurements = sortNewestFirst(list.map(normalizeMeasurement).filter((item) => item.day));
    state.measurementsFailed = false;
    renderMeasurements();
}

async function retryMeasurements() {
    try {
        await reloadMeasurements();
    } catch {
        state.measurementsFailed = true;
        renderMeasurements();
    }
}

/* ---------- карточка «Продолжительность» (desktop) ---------- */
async function loadDuration() {
    const retry = $('duration-retry');
    try {
        const view = durationCardView(await getLastSleep());
        $('duration-value').textContent = view.value;
        $('duration-note').textContent = view.note;
        retry.hidden = true;
    } catch {
        $('duration-value').textContent = '—';
        $('duration-note').textContent =
            'Не удалось загрузить данные. Проверь подключение и попробуй ещё раз.';
        retry.hidden = false;
    }
}

/* ---------- подзаголовок: свой текст для mobile и desktop ---------- */
function wireSubtitle() {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => {
        $('progress-subtitle').textContent = progressSubtitle({
            desktop: query.matches,
            demo: config.DEMO_MODE,
        });
    };
    update();
    query.addEventListener('change', update);
}

/* ---------- проверка при вводе: кнопка «Сохранить» неактивна, пока есть ошибка ---------- */
function wireLiveValidation() {
    $('weight-input').addEventListener('input', () => {
        const text = $('weight-input').value;
        const { error } = text.trim() ? validateWeight(text) : { error: '' };
        setFieldError('weight-input', 'weight-error', error);
        $('weight-submit').disabled = Boolean(error);
    });
    for (const { key } of MEASUREMENT_FIELDS) {
        $(`measure-${key}`).addEventListener('input', () => {
            const raw = Object.fromEntries(
                MEASUREMENT_FIELDS.map((field) => [field.key, $(`measure-${field.key}`).value])
            );
            const { errors } = validateMeasurements(raw);
            for (const field of MEASUREMENT_FIELDS)
                setFieldError(
                    `measure-${field.key}`,
                    `measure-${field.key}-error`,
                    errors[field.key] ?? ''
                );
            $('measure-submit').disabled = Object.keys(errors).length > 0;
        });
    }
}

/* ---------- загрузка ---------- */
async function load() {
    const stateBox = $('progress-state');
    // Данные, которые уже на экране, не стираем: skeleton только при первой загрузке (ТЗ 6.1)
    const hadData = !$('progress-content').hidden;
    if (!hadData) renderSkeleton(stateBox, { rows: 4 });
    const [weights, measurements] = await Promise.allSettled([
        getAllWeights(),
        getMeasurements({ limit: 100 }),
    ]);
    stateBox.replaceChildren();
    if (weights.status === 'rejected') {
        renderError(stateBox, { onRetry: load });
        return;
    }
    state.weights = sortNewestFirst(
        weights.value.items.map(normalizeWeight).filter((entry) => entry.day)
    );
    state.measurementsFailed = measurements.status === 'rejected';
    if (!state.measurementsFailed) {
        state.measurements = sortNewestFirst(
            measurements.value.map(normalizeMeasurement).filter((item) => item.day)
        );
    }
    $('progress-content').hidden = false;
    renderWeights();
    renderMeasurements();
}

function init() {
    if (!guard()) return;
    wireSubtitle();
    mountShell({ active: 'progress' });
    mountChrome({ crumb: 'Твой прогресс' });
    wireTabs();
    buildMeasurementFields();
    wireLiveValidation();
    $('add-weight').addEventListener('click', openWeightForm);
    $('add-measure').addEventListener('click', openMeasureForm);
    $('add-measure-tab').addEventListener('click', openMeasureForm);
    $('weight-cancel').addEventListener('click', closeWeightForm);
    $('measure-cancel').addEventListener('click', closeMeasureForm);
    $('weight-form').addEventListener('submit', onWeightSubmit);
    $('measure-form').addEventListener('submit', onMeasureSubmit);
    $('weight-more').addEventListener('click', () => {
        state.shownWeights += PAGE;
        renderWeightHistory();
    });
    $('duration-retry').addEventListener('click', loadDuration);
    loadDuration();
    load();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
