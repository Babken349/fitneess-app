import { guard, getProfile, logout, logoutAll } from '../api/auth.js';
import { displayName, roleLabel } from '../utils/profile-view.js';

const $ = (id) => document.getElementById(id);

function showMessage(text) {
    const node = $('profile-message');
    node.textContent = text;
    node.hidden = !text;
}

/** Подставляет данные GET /api/v1/users/me (login, email, role, is_verified). */
async function loadProfile() {
    try {
        const profile = await getProfile({ force: true });
        $('sidebar-name').textContent = displayName(profile);
        $('profile-login').textContent = profile.login;
        $('profile-email').textContent = profile.email;
        $('profile-status').textContent =
            roleLabel(profile.role) + (profile.is_verified === false ? ' · email не подтверждён' : '');
        showMessage('');
    } catch (error) {
        // 401 уже перенаправил на вход (http.js). Остальное: данные не показываем выдуманными.
        $('profile-login').textContent = '—';
        $('profile-email').textContent = '—';
        $('profile-status').textContent = '—';
        showMessage(
            error?.status === 0
                ? 'Нет подключения. Проверь сеть и обнови страницу.'
                : 'Не удалось загрузить профиль. Обнови страницу.'
        );
    }
}

function wireButton(id, action, busyText, failText) {
    const button = $(id);
    button.addEventListener('click', async () => {
        if (button.disabled) return;
        const label = button.textContent;
        button.disabled = true;
        button.textContent = busyText;
        showMessage('');
        try {
            await action();
        } catch {
            // Выход на всех устройствах при ошибке сессию не очищает (см. auth.js), сообщаем об этом.
            showMessage(failText);
            button.disabled = false;
            button.textContent = label;
        }
    });
}

function init() {
    if (!guard()) return;
    wireButton('btn-logout', logout, 'Выходим…', 'Не удалось выйти. Попробуй ещё раз.');
    wireButton(
        'btn-logout-all',
        logoutAll,
        'Выходим…',
        'Не удалось выйти на всех устройствах. Попробуй ещё раз.'
    );
    void loadProfile();
}

init();
