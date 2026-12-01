# VYRA «Спорт и учёба» — Web Client

Vanilla JS (ES-модули), HTML5, CSS3, Chart.js (в `vendor/`). Подключён к FastAPI backend (`fitness/app`).
Карта эндпоинтов и открытые вопросы: `docs/INTEGRATION.md`.

## Запуск
1. Backend (из каталога проекта с `fitness/`): `uvicorn app.main:app --reload --port 8000`
   (в `.env` должны быть `DATABASE_URL`, `SECRET_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `FRONTEND_URL`; миграции применены).
2. В `CORS_ORIGINS` backend должен входить адрес, с которого открыт фронт.
   По умолчанию это `http://127.0.0.1:5500`, `http://localhost:5500`, `http://127.0.0.1:8080`, `http://localhost:8080`.
3. Frontend: из корня `front/` выполнить `python3 -m http.server 5500` и открыть `http://localhost:5500/`
   (или Live Server в VS Code на порту 5500 через `index.html`).
4. Адрес API задаётся в `src/js/config.js` (`API_BASE_URL`, по умолчанию `http://127.0.0.1:8000`).

Демо без сервера: в `src/js/config.js` поставить `USE_MOCKS: true` (и `DEMO_MODE: true` для плашек «Демо»).

## Проверки
`node --test tests/*.test.mjs` (115 тестов, включая `tests/real-api.test.mjs` с подменой fetch).
