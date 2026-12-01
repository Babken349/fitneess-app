import { logout } from '../api/auth.js';

// «Не согласен»: завершаем только что созданную сессию (POST /api/v1/auth/logout), иначе index.html
// увидит токен и снова откроет главную. В бэкенде эндпоинта для сохранения согласия нет.
document.getElementById('btn-decline').addEventListener('click', () => {
    void logout();
});
