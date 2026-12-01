import { guard } from '../api/auth.js';
import { config } from '../config.js';
import {
    getRole,
    getSleepAnalytics,
    getOverviewCards,
    getDailyAverages,
    getParticipants,
    getComparisons,
    getQuality,
    getExportInfo,
} from '../api/research.js';
import { renderSkeleton, renderEmpty, renderError } from '../components/state.js';
import { drawBarChart } from '../components/chart-view.js';
import { showToast } from '../components/toast.js';
import { eachDay, todayLocal, weekRange } from '../utils/dates.js';
import { formatMinutes, formatMinutesOnly, formatNumber, formatSigned } from '../utils/format.js';
import {
    ADMIN_MENU,
    INSUFFICIENT,
    NO_CAUSALITY,
    adminUrl,
    averageSleepText,
    canOpenPanel,
    correlationView,
    csvFileName,
    demoBadge,
    everyForDays,
    periodLine,
    qualityLine,
    readQuery,
    toCsv,
    validatePeriod,
} from './admin-utils.js';
import {
    activitySeries,
    sleepSeries,
    formatActivityValue,
    formatSleepValue,
} from './stats-utils.js';

const $ = (id) => document.getElementById(id);
const query = readQuery(window.location.search);
const charts = {};
const pending = [];

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function card(label, value, note, { sleep = false } = {}) {
    const node = el('article', 'glass-card admin-card');
    node.append(
        el('h2', 'admin-card__label', label),
        el('p', `admin-card__value${sleep ? ' admin-card__value--sleep' : ''}`, value)
    );
    if (note) node.append(el('p', 'admin-card__note', note));
    return node;
}

function chartCard(key, title, caption, series, { color, formatValue }) {
    const node = el('section', 'glass-card admin-chart');
    node.setAttribute('aria-label', title);
    const wrap = el('div', 'admin-chart__wrap');
    node.append(el('h2', undefined, title), el('p', 'admin-muted', caption), wrap);
    // График рисуется после того, как страница вставлена в документ (см. load)
    pending.push(async () => {
        charts[key] = await drawBarChart(wrap, {
            title,
            series,
            color,
            formatValue,
            previous: charts[key],
        });
    });
    return node;
}

/** Карточка, которая не загрузилась: пояснение и «Повторить» вместо тихого прочерка (ТЗ 6.1). */
function failedCard(title) {
    const node = el('section', 'glass-card admin-card');
    node.append(el('h2', 'admin-card__label', title));
    const slot = el('div');
    renderError(slot, { onRetry: load, inline: true });
    node.append(slot);
    return node;
}

function insufficientCard(title) {
    const node = el('section', 'glass-card admin-chart');
    node.append(el('h2', undefined, title), el('p', 'admin-muted', INSUFFICIENT));
    return node;
}

function table(headers, rows) {
    const wrap = el('div', 'admin-table-wrap glass-card');
    const node = el('table', 'admin-table');
    const head = el('tr');
    for (const text of headers) {
        const th = el('th', undefined, text);
        th.scope = 'col';
        head.append(th);
    }
    node.append(head);
    for (const cells of rows) {
        const row = el('tr');
        for (const text of cells) row.append(el('td', undefined, text));
        node.append(row);
    }
    wrap.append(node);
    return wrap;
}

const seriesOptions = () => {
    const days = eachDay(query.from, query.to);
    // Ровно одна неделя пн–вс: подписи ПН…ВС, как в макете; иначе даты
    const isWeek = days.length === 7 && weekRange(query.from).from === query.from;
    return {
        from: query.from,
        to: query.to,
        mode: isWeek ? 'week' : 'month',
        every: isWeek ? 1 : everyForDays(days.length),
    };
};

/* ---------- страницы ---------- */
async function viewOverview(view) {
    const [analytics, cards, daily, quality] = await Promise.allSettled([
        getSleepAnalytics(query),
        getOverviewCards(),
        getDailyAverages(query),
        getQuality(),
    ]);
    if (analytics.status === 'rejected' && analytics.reason?.status === 403) throw analytics.reason;
    const a = analytics.status === 'fulfilled' ? analytics.value : null;
    const c = cards.status === 'fulfilled' ? cards.value : null;
    const grid = el('div', 'admin-grid');
    grid.append(
        a
            ? card('Участники', String(a.participants_with_sleep), 'с записями сна')
            : failedCard('Участники'),
        c
            ? card(
                  'Активность',
                  typeof c.activity_avg_minutes === 'number'
                      ? formatMinutesOnly(c.activity_avg_minutes)
                      : '—',
                  'в среднем / участник / день'
              )
            : failedCard('Активность'),
        a
            ? card('Сон', averageSleepText(a.average_sleep_minutes), 'в среднем / ночь с записью', {
                  sleep: true,
              })
            : failedCard('Сон'),
        c
            ? card(
                  'Подготовка',
                  typeof c.study_avg_minutes === 'number'
                      ? formatMinutesOnly(c.study_avg_minutes)
                      : '—',
                  'в среднем / участник / день'
              )
            : failedCard('Подготовка')
    );
    view.append(grid);

    const charts2 = el('div', 'admin-grid admin-grid--two');
    if (daily.status === 'fulfilled' && !daily.value.insufficient) {
        const activity = activitySeries(daily.value.activity, seriesOptions());
        const sleep = sleepSeries(daily.value.sleep, seriesOptions());
        charts2.append(
            chartCard(
                'activity',
                'Физическая активность',
                `мин / участник / день · шкала 0–${formatNumber(activity.yMax)}`,
                activity,
                { color: 'accent', formatValue: formatActivityValue }
            ),
            chartCard(
                'sleep',
                'Продолжительность сна',
                `ч / ночь с записью · шкала 0–${formatNumber(sleep.yMax)}`,
                sleep,
                { color: 'secondary', formatValue: formatSleepValue }
            )
        );
    } else if (daily.status === 'rejected') {
        charts2.append(failedCard('Физическая активность'), failedCard('Продолжительность сна'));
    } else {
        charts2.append(
            insufficientCard('Физическая активность'),
            insufficientCard('Продолжительность сна')
        );
    }
    view.append(charts2);

    if (quality.status === 'rejected') {
        view.append(failedCard('Качество данных'));
        return;
    }
    const q = quality.value;
    const qualityCard = el('section', 'glass-card admin-card admin-quality');
    const row = el('div', 'admin-quality__row');
    row.append(
        el('p', undefined, q ? qualityLine(q) : INSUFFICIENT),
        el('span', 'admin-quality__demo', 'Демо')
    );
    qualityCard.append(el('h2', undefined, 'Качество данных'), row);
    qualityCard.append(
        el('p', 'admin-muted', `Недостаточно данных для анализа связи. ${NO_CAUSALITY}`)
    );
    view.append(qualityCard);
}

async function viewParticipants(view) {
    const rows = await getParticipants();
    if (rows.length === 0) {
        renderEmpty(view, { title: INSUFFICIENT });
        return;
    }
    view.append(
        table(
            ['Участник', 'Статус за период', 'Записей'],
            rows.map((r) => [
                r.pseudonym,
                r.active ? 'активен за период' : 'нет записей',
                String(r.entries),
            ])
        )
    );
}

async function viewSeries(view, { kind, title, caption, color, formatValue, builder }) {
    const [daily, groups] = await Promise.all([getDailyAverages(query), getComparisons(kind)]);
    if (daily.insufficient) {
        view.append(insufficientCard(title));
        return;
    }
    const series = builder(daily[kind], seriesOptions());
    view.append(
        chartCard(kind, title, `${caption} · шкала 0–${formatNumber(series.yMax)}`, series, {
            color,
            formatValue,
        })
    );
    if (kind !== 'study') view.append(compareTable(groups, kind));
}

function compareTable(groups, kind) {
    if (groups.length === 0) return insufficientCard('Сравнение групп');
    const rows = groups.map((g) =>
        g.mean === null
            ? [g.group, String(g.participants), INSUFFICIENT, '', '']
            : [
                  g.group,
                  String(g.participants),
                  formatMinutes(g.mean),
                  formatMinutes(g.median),
                  formatSigned(g.diff_from_first, g.unit),
              ]
    );
    const heading = kind === 'sleep' ? 'Сон по группам активности' : 'Группы активности';
    const wrap = el('section', 'admin-section');
    wrap.append(
        el('h2', undefined, heading),
        table(['Группа', 'Участников', 'Среднее', 'Медиана', 'Разность средних'], rows)
    );
    return wrap;
}

async function viewSleep(view) {
    const analytics = await getSleepAnalytics(query);
    const grid = el('div', 'admin-grid');
    grid.append(
        card('Записей сна', String(analytics.sleep_entries), 'за период'),
        card('Участников', String(analytics.participants_with_sleep), 'с записями сна'),
        card(
            'Сон',
            averageSleepText(analytics.average_sleep_minutes),
            'в среднем / ночь с записью',
            { sleep: true }
        )
    );
    view.append(grid);
    await viewSeries(view, {
        kind: 'sleep',
        title: 'Продолжительность сна',
        caption: 'ч / ночь с записью',
        color: 'secondary',
        formatValue: formatSleepValue,
        builder: sleepSeries,
    });
}

async function viewCorrelations(view) {
    const analytics = await getSleepAnalytics(query);
    const pairs = [
        ['Сон и концентрация', analytics.sleep_concentration, analytics.concentration_pairs],
        ['Сон и результаты тестов', analytics.sleep_test_score, analytics.test_score_pairs],
    ];
    const grid = el('div', 'admin-grid admin-grid--two');
    for (const [title, correlation, count] of pairs) {
        const v = correlationView(correlation);
        const node = el('article', 'glass-card admin-card');
        node.append(el('h2', undefined, title));
        if (v.insufficient) node.append(el('p', undefined, v.message));
        else {
            node.append(
                el('p', 'admin-card__value', `ρ = ${v.rho}`),
                el('p', 'admin-card__note', `p-value: ${v.pValue}`)
            );
            if (v.preliminary) node.append(el('span', 'admin-badge', 'Предварительный результат'));
        }
        node.append(
            el(
                'p',
                'admin-card__note',
                `Размер выборки: ${correlation?.sample_size ?? count ?? 0} · ${periodLine(query.from, query.to)}`
            )
        );
        grid.append(node);
    }
    view.append(grid, el('p', 'admin-muted', `Коэффициент Спирмена. ${NO_CAUSALITY}`));
}

async function viewQuality(view) {
    const q = await getQuality();
    if (!q) {
        renderEmpty(view, { title: INSUFFICIENT });
        return;
    }
    const summary = el('section', 'glass-card admin-card');
    summary.append(
        el('h2', undefined, 'Качество данных'),
        el('span', 'admin-badge', 'Демо'),
        el('p', undefined, qualityLine(q))
    );
    view.append(
        summary,
        table(
            ['Поле', 'Полнота'],
            q.fields.map((f) => [f.field, `${f.completeness_percent}%`])
        )
    );
}

async function viewExport(view) {
    const info = await getExportInfo();
    const box = el('section', 'glass-card admin-card');
    box.append(
        el('h2', undefined, 'Экспорт CSV'),
        el('p', 'admin-muted', `${periodLine(query.from, query.to)}. Описание столбцов:`)
    );
    const button = el('button', 'btn--primary', 'Скачать CSV');
    button.type = 'button';
    button.addEventListener('click', () => downloadCsv(info));
    box.append(button);
    view.append(
        box,
        table(
            ['Столбец', 'Описание'],
            info.columns.map((c) => [c.name, c.description])
        )
    );
}

/** MOCK: нет эндпоинта /api/v1/research/export. Настоящая выгрузка пойдёт запросом с Bearer и blob. */
function downloadCsv(info) {
    const text = toCsv(
        info.columns.map((c) => c.name),
        info.rows
    );
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = el('a');
    link.href = url;
    link.download = csvFileName(query.from, query.to);
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Файл скачан');
}

const VIEWS = {
    overview: viewOverview,
    participants: viewParticipants,
    activity: (view) =>
        viewSeries(view, {
            kind: 'activity',
            title: 'Физическая активность',
            caption: 'мин / участник / день',
            color: 'accent',
            formatValue: formatActivityValue,
            builder: activitySeries,
        }),
    sleep: viewSleep,
    study: (view) =>
        viewSeries(view, {
            kind: 'study',
            title: 'Подготовка',
            caption: 'мин / участник / день',
            color: 'accent',
            formatValue: formatActivityValue,
            builder: activitySeries,
        }),
    compare: async (view) =>
        view.append(
            compareTable(await getComparisons('activity'), 'activity'),
            compareTable(await getComparisons('sleep'), 'sleep')
        ),
    correlations: viewCorrelations,
    quality: viewQuality,
    export: viewExport,
};

/* ---------- каркас ---------- */
async function load() {
    const state = $('admin-state');
    const view = $('admin-view');
    // Данные, которые уже на экране, не стираем: skeleton только при первой загрузке (ТЗ 6.1)
    const hadData = view.childElementCount > 0;
    if (!hadData) renderSkeleton(state, { rows: 3 });
    const next = el('div');
    try {
        await VIEWS[query.page](next);
    } catch (error) {
        pending.length = 0;
        if (error?.status === 403) {
            view.replaceChildren();
            renderError(state, { title: 'Нет доступа к этому разделу.', text: '' });
        } else renderError(state, { onRetry: load });
        return;
    }
    state.replaceChildren();
    view.replaceChildren(...next.childNodes);
    await Promise.all(pending.splice(0).map((draw) => draw()));
}

function buildMenu() {
    const menu = $('admin-menu');
    for (const { page, label } of ADMIN_MENU) {
        const link = el(
            'a',
            `sidebar__link${page === query.page ? ' sidebar__link--active' : ''}`,
            label
        );
        link.href = adminUrl(page, query);
        if (page === query.page) link.setAttribute('aria-current', 'page');
        menu.append(link);
    }
}

function wirePeriodForm() {
    $('admin-from').value = query.from;
    $('admin-to').value = query.to;
    $('admin-period-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const from = $('admin-from').value;
        const to = $('admin-to').value;
        const error = validatePeriod(from, to);
        $('admin-period-error').textContent = error;
        $('admin-from').setAttribute('aria-invalid', String(Boolean(error)));
        $('admin-to').setAttribute('aria-invalid', String(Boolean(error)));
        if (!error) window.location.assign(adminUrl(query.page, { from, to }));
    });
}

function init() {
    if (!guard()) return;
    $('admin-brand').textContent = config.BRAND_NAME;
    const meta = ADMIN_MENU.find((item) => item.page === query.page);
    $('admin-title').textContent = query.page === 'overview' ? 'Обзор исследования' : meta.label;
    document.title = `${meta.label} · Панель исследователя — VYRA`;
    $('admin-period').textContent = periodLine(query.from, query.to);
    $('admin-export-link').href = adminUrl('export', query);
    $('admin-demo').hidden = !config.DEMO_MODE;
    $('admin-demo').textContent = demoBadge(todayLocal());
    buildMenu();
    wirePeriodForm();
    if (!canOpenPanel(getRole())) {
        renderError($('admin-state'), { title: 'Нет доступа к этому разделу.', text: '' });
        return;
    }
    const wide = window.matchMedia('(min-width: 1024px)');
    let started = false;
    const start = () => {
        if (wide.matches && !started) {
            started = true;
            load();
        }
    };
    wide.addEventListener('change', start);
    start();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
