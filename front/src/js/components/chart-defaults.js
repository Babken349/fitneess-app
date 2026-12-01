import { formatNumber } from '../utils/format.js';

/**
 * Общие настройки графиков (ТЗ 12.1). Chart.js 4.x лежит локально в vendor/ (ТЗ 4.1, CDN запрещён).
 * Правила: цвета из CSS-переменных, сетка --color-line, подписи 12 px --color-text-muted,
 * легенды нет, пропуск это пустое место с «—», а не ноль, линия на пропуске прерывается,
 * анимации выключены при prefers-reduced-motion. Другие экраны подключают createLineChart и createBarChart.
 */
const VENDOR_URL = new URL('../../../vendor/chart.umd.min.js', import.meta.url).href;
const GAP_MARK = '—';
let loader = null;

/** Загружает Chart.js один раз и возвращает конструктор. */
export function loadChart() {
    if (globalThis.Chart) return Promise.resolve(globalThis.Chart);
    if (!loader) {
        loader = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = VENDOR_URL;
            script.onload = () =>
                globalThis.Chart
                    ? resolve(globalThis.Chart)
                    : reject(new Error('Chart.js не инициализировался'));
            script.onerror = () => {
                loader = null;
                reject(new Error('Нет файла vendor/chart.umd.min.js'));
            };
            document.head.append(script);
        });
    }
    return loader;
}

const readToken = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Общие настройки: цвета и шрифт из токенов, без легенды, без анимации при reduced-motion. */
export function applyChartDefaults(Chart) {
    Chart.defaults.color = readToken('--color-text-muted');
    Chart.defaults.borderColor = readToken('--color-line');
    Chart.defaults.font.family = readToken('--font-sans');
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.display = false;
    const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    Chart.defaults.animation = reduceMotion ? false : { duration: 250 };
}

/** Рисует «—» в пустом месте дня без записи. Нули на графике не рисуются никогда. */
const gapMarkPlugin = {
    id: 'vyraGapMark',
    afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const values = chart.data.datasets[0]?.data ?? [];
        ctx.save();
        ctx.fillStyle = readToken('--color-text-muted');
        ctx.font = `12px ${readToken('--font-sans')}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        values.forEach((value, index) => {
            if (value === null || value === undefined)
                ctx.fillText(GAP_MARK, scales.x.getPixelForValue(index), chartArea.bottom - 6);
        });
        ctx.restore();
    },
};

/** Подсказка по нажатию: текст вида «68,4 кг · 16 октября» приходит готовым из страницы. */
function tooltipOptions(tooltips) {
    return {
        filter: (item) => item.raw !== null && item.raw !== undefined,
        displayColors: false,
        callbacks: { title: () => '', label: (item) => tooltips[item.dataIndex] ?? '' },
    };
}

function xScale(labels, labelEvery) {
    return {
        grid: { display: false },
        ticks: {
            autoSkip: false,
            maxRotation: 0,
            callback: (value, index) => (index % labelEvery === 0 ? labels[index] : ''),
        },
    };
}

function yScale({ yMin, yMax, step }) {
    return {
        min: yMin ?? undefined,
        max: yMax ?? undefined,
        ticks: { stepSize: step, callback: (value) => formatNumber(value) },
        grid: { color: readToken('--color-line') },
    };
}

const baseOptions = (tooltips) => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { display: false }, tooltip: tooltipOptions(tooltips) },
});

/**
 * Линия с точками (вес за неделю). На пропуске линия прерывается (spanGaps выключен).
 * @param {HTMLCanvasElement} canvas
 * @param {{labels: string[], values: (number|null)[], tooltips: string[], yMin: number|null, yMax: number|null, step: number, labelEvery?: number}} series
 */
export async function createLineChart(
    canvas,
    { labels, values, tooltips = [], yMin, yMax, step, labelEvery = 1 }
) {
    const Chart = await loadChart();
    applyChartDefaults(Chart);
    const color = readToken('--color-secondary');
    return new Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    data: values,
                    borderColor: color,
                    backgroundColor: color,
                    pointBackgroundColor: color,
                    pointRadius: 4,
                    pointHitRadius: 24,
                    tension: 0.25,
                    spanGaps: false,
                },
            ],
        },
        options: {
            ...baseOptions(tooltips),
            scales: { x: xScale(labels, labelEvery), y: yScale({ yMin, yMax, step }) },
        },
        plugins: [gapMarkPlugin],
    });
}

/**
 * Обновляет уже нарисованный линейный график новыми данными без пересоздания.
 * Пересоздание (destroy и new Chart на новом холсте) на странице прогресса приводило к пустому
 * графику после второго добавления веса.
 * @param {object} chart - экземпляр Chart.js из createLineChart
 * @param {{labels: string[], values: (number|null)[], tooltips?: string[], yMin: number|null, yMax: number|null, step: number}} series
 */
export function updateLineChart(chart, { labels, values, tooltips = [], yMin, yMax, step }) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = values;
    const y = chart.options.scales.y;
    y.min = yMin ?? undefined;
    y.max = yMax ?? undefined;
    y.ticks.stepSize = step;
    chart.options.plugins.tooltip.callbacks.label = (item) => tooltips[item.dataIndex] ?? '';
    chart.update();
}

/**
 * Столбцы (активность, сон). Цвет по смыслу: 'accent' для активности, 'secondary' для сна.
 * @param {HTMLCanvasElement} canvas
 * @param {{labels: string[], values: (number|null)[], tooltips: string[], yMax: number, step: number, color: 'accent'|'secondary', labelEvery?: number}} series
 */
export async function createBarChart(
    canvas,
    { labels, values, tooltips = [], yMax, step, color, labelEvery = 1 }
) {
    const Chart = await loadChart();
    applyChartDefaults(Chart);
    const fill = readToken(color === 'secondary' ? '--color-secondary' : '--color-accent');
    return new Chart(canvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { data: values, backgroundColor: fill, borderRadius: 6, maxBarThickness: 28 },
            ],
        },
        options: {
            ...baseOptions(tooltips),
            scales: { x: xScale(labels, labelEvery), y: yScale({ yMin: 0, yMax, step }) },
        },
        plugins: [gapMarkPlugin],
    });
}

/** Прежнее имя для страницы прогресса. */
export const createWeekChart = createLineChart;
