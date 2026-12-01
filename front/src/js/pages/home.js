import { guard, getProfile } from '../api/auth.js';
import { config } from '../config.js';
import { getDashboardToday } from '../api/stats.js';
import { mountShell } from '../components/shell.js';
import { mountChrome } from '../components/chrome.js';
import { renderSkeleton, renderEmpty, renderError } from '../components/state.js';
import { renderTodayRecords } from '../components/today-records.js';
import { showToast } from '../components/toast.js';
import { todayLocal } from '../utils/dates.js';
import { displayName } from '../utils/profile-view.js';
import { homeSubtitle, metricCards, sleepCard, testsCardText, isEmptyDay } from './home-utils.js';

const $ = (id) => document.getElementById(id);
const state = { name: '' };

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function updateSubtitle() {
    const desktop = window.matchMedia('(min-width: 1024px)').matches;
    $('home-subtitle').textContent = homeSubtitle({
        desktop,
        name: state.name,
        date: todayLocal(),
    });
}

function renderMetrics(dashboard) {
    const box = $('home-metrics');
    box.replaceChildren();
    for (const { key, label, value } of metricCards(dashboard)) {
        const card = make('article', `glass-card home-metric home-metric--${key}`);
        card.append(
            make('h2', 'home-metric__label', label),
            make('p', 'home-metric__value', value)
        );
        box.append(card);
    }
}

function renderToday(dashboard) {
    const empty = $('home-empty');
    const list = $('home-records');
    const noRecords = isEmptyDay(dashboard);
    list.hidden = noRecords;
    empty.hidden = !noRecords;
    $('home-all-records').hidden = noRecords;
    if (noRecords) {
        renderEmpty(empty, { title: 'Сегодня пока нет записей' });
        const actions = make('div', 'home-actions');
        const workout = make('a', 'btn--primary home-button', 'Записать тренировку');
        workout.href = 'workout.html';
        const study = make('a', 'btn--secondary home-button', 'Записать подготовку');
        study.href = 'study.html';
        actions.append(workout, study);
        empty.firstElementChild.append(actions);
        return;
    }
    renderTodayRecords(list, dashboard.records);
}

function renderDashboard(dashboard) {
    renderMetrics(dashboard);
    const sleep = sleepCard(dashboard.sleep);
    $('home-sleep-value').textContent = sleep.value;
    $('home-sleep-date').textContent = sleep.date;
    $('home-tests-text').textContent = testsCardText(dashboard.last_test);
    renderToday(dashboard);
    $('home-content').hidden = false;
}

async function loadDashboard() {
    const box = $('home-state');
    renderSkeleton(box, { rows: 3 });
    try {
        const dashboard = await getDashboardToday();
        box.replaceChildren();
        renderDashboard(dashboard);
    } catch {
        // Сводка не загрузилась: если на экране уже были данные, они остаются (ТЗ 6.1).
        renderError(box, { onRetry: loadDashboard });
    }
}

async function loadProfile() {
    try {
        const profile = await getProfile({ force: true });
        state.name = displayName(profile);
        const banner = $('home-banner');
        banner.hidden = profile.is_verified !== false;
        if (!banner.hidden)
            banner.textContent = 'Подтверди email: письмо со ссылкой придёт на адрес из профиля.';
        updateSubtitle();
    } catch {
        showToast('Не удалось загрузить профиль.', 'error');
    }
}

function init() {
    if (!guard()) return;
    mountShell({ active: 'home' });
    mountChrome({ crumb: 'Твой день' });
    updateSubtitle();
    window.matchMedia('(min-width: 1024px)').addEventListener('change', updateSubtitle);
    if (!config.USE_MOCKS) loadProfile();
    loadDashboard();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
