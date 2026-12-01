import { createBarChart } from './chart-defaults.js';
import { formatDayMonth } from '../utils/format.js';
import { seriesDescription } from '../pages/stats-utils.js';

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

/** Таблица для скринридера и запасной вариант без Chart.js. Пропуск это «—», не ноль. */
function buildTable(title, series, formatValue) {
    const table = make('table', 'chart-table');
    table.append(make('caption', 'visually-hidden', title));
    const head = make('tr');
    head.append(make('th', undefined, 'День'), make('th', undefined, 'Значение'));
    table.append(head);
    series.days.forEach((day, index) => {
        const row = make('tr');
        row.append(
            make('td', undefined, formatDayMonth(day)),
            make(
                'td',
                undefined,
                series.values[index] === null ? '—' : formatValue(series.values[index])
            )
        );
        table.append(row);
    });
    return table;
}

/**
 * Рисует столбчатый график в контейнере с текстовым описанием (ТЗ 12.1, 6.3).
 * Если Chart.js не загрузился, вместо графика показывается таблица с теми же данными.
 * @param {HTMLElement} wrap - контейнер графика
 * @param {{title: string, series: object, color: 'accent'|'secondary', formatValue: Function, previous?: object|null}} options
 * @returns {Promise<object|null>} экземпляр Chart.js или null, если показана таблица
 */
export async function drawBarChart(wrap, { title, series, color, formatValue, previous = null }) {
    previous?.destroy();
    wrap.replaceChildren();
    const canvas = make('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', seriesDescription(title, series, formatValue));
    wrap.append(canvas);
    try {
        return await createBarChart(canvas, { ...series, color });
    } catch {
        // Chart.js не загрузился: показываем таблицу с теми же данными.
        wrap.replaceChildren(buildTable(title, series, formatValue));
        return null;
    }
}
