import { guard } from '../api/auth.js';
import { getAllMeasurements } from '../api/body.js';
import { mountShell } from '../components/shell.js';
import { mountChrome } from '../components/chrome.js';
import { renderSkeleton, renderEmpty, renderError } from '../components/state.js';
import { formatDayMonth } from '../utils/format.js';
import { measurementSummary, normalizeMeasurement, sortNewestFirst } from './progress-utils.js';

// [НЕТ МАКЕТА] Страница «История замеров» (ТЗ 12.2): полный список замеров с кнопкой «Показать ещё».
const PAGE = 20;
const $ = (id) => document.getElementById(id);
const state = { items: [], shown: PAGE };

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderList() {
    const list = $('meas-list');
    list.replaceChildren();
    for (const item of state.items.slice(0, state.shown)) {
        const row = make('li', 'glass-card progress-row');
        row.append(
            make('p', 'progress-row__title', formatDayMonth(item.day)),
            make('p', 'progress-row__text', measurementSummary(item) || '—')
        );
        list.append(row);
    }
    list.hidden = false;
    $('meas-more').hidden = state.items.length <= state.shown;
}

async function load() {
    const box = $('meas-state');
    // Уже показанный список при ошибке повторной загрузки не стираем (ТЗ 6.1)
    const hadData = !$('meas-list').hidden;
    if (!hadData) renderSkeleton(box, { rows: 4 });
    try {
        const items = await getAllMeasurements();
        state.items = sortNewestFirst(items.map(normalizeMeasurement).filter((item) => item.day));
    } catch {
        renderError(box, { onRetry: load });
        return;
    }
    box.replaceChildren();
    if (state.items.length === 0) {
        $('meas-list').hidden = true;
        $('meas-more').hidden = true;
        renderEmpty(box, {
            title: 'Измерений пока нет',
            text: 'Добавь первое измерение, и здесь появится история.',
            actionLabel: 'Добавить измерение',
            onAction: () => window.location.assign('progress.html'),
        });
        return;
    }
    renderList();
}

function init() {
    if (!guard()) return;
    mountShell({ active: 'progress' });
    mountChrome({ crumb: 'История замеров' });
    $('meas-more').addEventListener('click', () => {
        state.shown += PAGE;
        renderList();
    });
    load();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
