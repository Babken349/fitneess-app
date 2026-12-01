import { guard } from '../api/auth.js';
import { getDashboardToday } from '../api/stats.js';
import { mountShell } from '../components/shell.js';
import { mountChrome } from '../components/chrome.js';
import { renderSkeleton, renderEmpty, renderError } from '../components/state.js';
import { renderTodayRecords } from '../components/today-records.js';
import { todayLocal } from '../utils/dates.js';
import { capitalize, formatLongDate } from '../utils/format.js';
import { isEmptyDay } from './home-utils.js';

// [НЕТ МАКЕТА] Страница «Все записи»: пока показывает записи за сегодня из той же сводки (MOCK, ТЗ 12.4).
const $ = (id) => document.getElementById(id);

async function load() {
    const box = $('records-state');
    const list = $('records-list');
    list.hidden = true;
    renderSkeleton(box, { rows: 3 });
    try {
        const dashboard = await getDashboardToday();
        box.replaceChildren();
        if (isEmptyDay(dashboard)) {
            renderEmpty(box, {
                title: 'Сегодня пока нет записей',
                text: 'Добавь тренировку или подготовку, и они появятся здесь.',
                actionLabel: 'Записать подготовку',
                onAction: () => window.location.assign('study.html'),
            });
            return;
        }
        renderTodayRecords(list, dashboard.records);
        list.hidden = false;
    } catch {
        renderError(box, { onRetry: load });
    }
}

function init() {
    if (!guard()) return;
    $('records-subtitle').textContent = capitalize(formatLongDate(todayLocal()));
    mountShell({ active: 'home' });
    mountChrome({ crumb: 'Все записи' });
    load();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
