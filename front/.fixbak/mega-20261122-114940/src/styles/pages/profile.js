import { guard, logout } from '../api/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Проверяем, есть ли токен (если нет - выкинет на вход)
    guard();

    // 2. Обработчик для обычного выхода
    document.getElementById('btn-logout').addEventListener('click', () => {
        logout();
    });

    // 3. Обработчик для выхода на всех устройствах
    document.getElementById('btn-logout-all').addEventListener('click', async () => {
        // По ТЗ (7.2) "Выйти на всех устройствах" вызывает logout-all
        // Пока мы просто имитируем это, так как бэкенд может быть не запущен
        alert('Выход на всех устройствах (пока в разработке)');
    });
});