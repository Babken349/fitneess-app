# Подключение frontend к backend (FastAPI)

Источник правды: `frontend-api-docs/frontend-api-docs.json` (статический анализ `fitness/app`).
Отчёт содержит сигнатуры и схемы, но **не** содержит тел обработчиков, кодов ответов и формата ошибок.
Всё, что из этого не следует, помечено «не проверено».

## Режимы
`src/js/config.js`: `USE_MOCKS: false`, `DEMO_MODE: false` = работа с настоящим backend.
`USE_MOCKS: true` включает прежние локальные демо-данные (sessionStorage), `DEMO_MODE: true` добавляет плашки «Демо».
Адрес backend: `API_BASE_URL` (по умолчанию `http://127.0.0.1:8000`).

## Соответствие экранов и эндпоинтов
| Экран | Метод и путь | Примечания |
| --- | --- | --- |
| Вход `login.html` | `POST /api/v1/auth/login` `{identifier, password}` | Token `{access_token, refresh_token}` в localStorage (`vyra.access`, `vyra.refresh`) |
| Регистрация `register.html` | `POST /api/v1/users/register` `{login, email, password}`, затем login | login 4–50, пароль 8–128 (на фронте строже: 10) |
| Все защищённые запросы | заголовок `Authorization: Bearer <access>` | при 401 один раз `POST /api/v1/auth/refresh` `{refresh_token}`, затем повтор; иначе на вход |
| Профиль `profile.html` | `GET /api/v1/users/me`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/logout-all` | |
| Забыли пароль | `POST /api/v1/password-reset/forgot-password` `{email}` | |
| Новый пароль | `POST /api/v1/password-reset/reset-password` `{token, new_password}` | токен из `?token=` |
| Сон `sleep.html` | `GET/POST /api/v1/sleep/`, `GET/PATCH/DELETE /api/v1/sleep/{id}` | путь со слэшем на конце обязателен |
| Подготовка `study.html` | `GET/POST /api/v1/study-states`, `DELETE /api/v1/study-states/{id}` | concentration 1–5 |
| Тесты `tests.html` | `GET/POST /api/v1/study-test-results`, `DELETE .../{id}` | score и max_score целые |
| Прогресс, замеры | `GET/POST /api/v1/body/weights`, `GET/POST /api/v1/body/measurements` | вес `{weight}`; замеры chest, waist, hips, biceps, thigh, forearm, calf |
| Тренировки `workout.html` | `/api/v1/workout-sessions` (+`/active`, `/me`, `/{id}/finish`, `/{id}/exercises`), `/api/v1/exercise-logs/{id}/sets`, `/api/v1/sets/{id}`, `/api/v1/workout-programs/me/active`, `/api/v1/programs/{id}/days/active`, `/api/v1/days/{id}/exercises`, `/api/v1/exercises/status/active`, `/api/v1/exercises/{id}` | |
| Главная, «Все записи» | собирается на клиенте из `workout-sessions/me`, `study-states`, `study-test-results`, `sleep/` | отдельного эндпоинта сводки нет |
| «Твой ритм» `stats.html` | `GET /api/v1/sleep/` (с date_from/date_to), `workout-sessions/me`, `study-test-results` | активность = сумма завершённых тренировок за день |
| Панель исследователя | `GET /api/v1/research/analytics/sleep?date_from&date_to` | остальные разделы панели: эндпоинтов нет, показывается ошибка |

## Нет эндпоинта в backend (на фронте не выдумывалось)
- Сводка дня и статистика активности (собираются на клиенте, см. выше).
- Панель исследователя: обзор, средние по дням, участники, сравнения, качество данных, экспорт CSV.
- Целей по упражнению (подходы/повторы/вес) нет, остаются значения из `workout-config.js`.
- Сохранение согласия на экране `consent.html`.
- Подтверждение email: есть `POST /email-verification/send` и `GET /email-verification/verify?token=`, но страницы для них во фронте нет.

## Рекомендуемые доработки backend
1. Фильтры `date_from`/`date_to` для `GET /workout-sessions/me`, `/study-states`, `/study-test-results` и явная сортировка (сейчас фронт тянет до 100 записей на страницу, сортирует и отсекает период у себя).
2. Эндпоинты сводки дня и аналитики исследователя, если нужны разделы панели.
3. Положить реальный `openapi.json` (`http://127.0.0.1:8000/openapi.json`) в `docs/openapi.json`: он закроет все пункты «не проверено».
