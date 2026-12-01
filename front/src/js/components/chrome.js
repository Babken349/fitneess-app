import { config } from '../config.js';
import { getProfile } from '../api/auth.js';
import { todayLocal } from '../utils/dates.js';
import { formatDayMonth } from '../utils/format.js';
import { displayName, roleLabel } from '../utils/profile-view.js';

const $$ = (name) => document.querySelectorAll(`[data-chrome="${name}"]`);

function setText(name, text) {
    $$(name).forEach((node) => {
        node.textContent = text;
    });
}

/**
 * Верх страницы и сайдбар по макету Blue Glass (ТЗ 4.4, 7.6): название сервиса, «Личный кабинет / Экран»,
 * «Демо» на mobile и «16 октября 2026 · Демо-данные» на desktop, имя и роль в сайдбаре.
 * @param {{crumb: string}} options - название экрана для строки навигации
 */
export function mountChrome({ crumb }) {
    setText('brand', config.BRAND_NAME);
    setText('crumb', `Личный кабинет / ${crumb}`);
    const today = todayLocal();
    setText('demo-d', `${formatDayMonth(today)} ${today.slice(0, 4)} · Демо-данные`);
    $$('demo-m').forEach((node) => {
        node.hidden = !config.DEMO_MODE;
    });
    $$('demo-d').forEach((node) => {
        node.hidden = !config.DEMO_MODE;
    });
    if (config.USE_MOCKS) return;
    getProfile()
        .then((profile) => {
            setText('name', displayName(profile));
            setText('role', roleLabel(profile.role));
        })
        .catch(() => {
            // Без профиля сайдбар остаётся с подписью по умолчанию: экран работает и так.
        });
}

/** Разметка верхней строки для вставки на страницу. */
export const TOPBAR_HTML = `<header class="glass-topbar">
          <span class="glass-topbar__brand" data-chrome="brand"></span>
          <span class="glass-topbar__crumb" data-chrome="crumb"></span>
          <span class="glass-topbar__demo glass-topbar__demo--m" data-chrome="demo-m" hidden>Демо</span>
          <span class="glass-topbar__demo glass-topbar__demo--d" data-chrome="demo-d" hidden></span>
        </header>`;
