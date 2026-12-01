# Dev 4: что сделано

Экраны: D1 «Твой прогресс» (доработан), E6 «Твой ритм», B1 «Твой день» (главная), «Все записи», панель исследователя (ADM-1 и страницы 13.3).

## Файлы Dev 4
| Что | Файлы |
| --- | --- |
| D1 Прогресс и история замеров | `pages/progress.html`, `pages/measurements.html`, `src/js/pages/measurements.js`, `src/js/pages/progress.js`, `progress-utils.js`, `src/js/api/body.js`, `body-mock.js`, `src/styles/pages/progress.css` |
| E6 Ритм | `pages/stats.html`, `src/js/pages/stats.js`, `stats-utils.js`, `src/styles/pages/stats.css` |
| B1 Главная и записи | `pages/home.html`, `pages/records.html`, `src/js/pages/home.js`, `home-utils.js`, `records.js`, `src/js/components/today-records.js`, `src/styles/pages/home.css` |
| Панель исследователя | `pages/admin.html`, `src/js/pages/admin.js`, `admin-utils.js`, `src/js/api/research.js`, `research-mock.js`, `src/styles/pages/admin.css` |
| Оболочка по макету Figma | `src/js/components/chrome.js`, `src/styles/pages/glass-shell.css` (всё под классом `.glass-shell`, только страницы Dev 4) |
| Графики | `src/js/components/chart-defaults.js` (createLineChart, createBarChart), `chart-view.js`, `src/styles/components/chart.css` |
| API и моки | `src/js/api/stats.js`, `stats-mock.js` |
| Тесты | `tests/progress-utils`, `stats-utils`, `home-utils`, `admin-utils`, `stats-mock` (`node --test tests/*.test.mjs`, 107 тестов) |

## Чужие файлы, которые пришлось тронуть (сообщить Dev 1)
* `src/js/components/state.js` и `src/styles/components/state.css`: **файла не было**, а на него импортом ссылались главная, профиль и прогресс. Подключён в `base.css`.
* `src/js/components/shell.js`: принимает и `mountShell('home')`, и `mountShell({ active })`.
* `src/js/utils/format.js`: добавлены `formatNumber`, `formatHours`, `formatDayMonthShort`, `formatPeriodRange`, `capitalize`.
* `src/js/utils/dates.js`: добавлены `addDays`, `eachDay`, `monthRange`.
* `src/styles/base.css`: `@font-face` для Inter и импорт `state.css`, `chart.css`.
* `vendor/`: Chart.js 4.4.7 и Inter (woff2), версии в `vendor/README.md`.

## Что реально, что MOCK
Реально: вес и замеры, сон (`GET /sleep/`), результаты тестов, `GET /research/analytics/sleep` (карточки «Участники» и «Сон», страницы «Сон» и «Корреляции»).
MOCK (помечено `// MOCK: нет эндпоинта …`): активность по дням, сводка дня, всё остальное в панели исследователя и экспорт CSV.
Состояния мока: добавить к адресу `?mock=empty` или `?mock=error`.

## Открытые вопросы лиду
1. Эндпоинты для MOCK: `/dashboard/today`, `/stats/activity`, `/research/...` (формат ответа повторяет `stats-mock.js` и `research-mock.js`).
2. Порог «малой выборки» для пометки «Предварительный результат»: стоит 30 (`SMALL_SAMPLE` в `admin-utils.js`).
3. Страница «Все записи» без макета: показывает записи за сегодня.
4. Поле `role` в `UserResponse`: пока роль читается из claim токена.
5. В макете карточка «Подготовка» показывает «87 мин», `formatMinutes` даёт «1 ч 27 мин»: оставлен формат из format.js.
6. У Dev 2 страницы лежат в `src/styles/js/...`, дубль в `src/js/pages/sleep.js` не используется: нужно привести к одной структуре.

## Что проверено (26.11.2026)
* Тесты Dev 4: **42** (`progress-utils` 12, `stats-utils` 7, `home-utils` 5, `admin-utils` 7, `stats-mock` 5, `body-mock` 6). Весь фронт целиком вместе с тестами других Dev: 108 из 108 (`node --test tests/*.test.mjs`). Тесты запускать на склеенном фронте: им нужны `config.js` и `http.js` Dev 1. Ранее я ошибочно приписал Dev 4 цифру 107: это был весь фронт.
* ESLint и Prettier (конфиги проекта) без замечаний на файлах Dev 4. ESLint ругается на `src/js/pages/tests.js:130` (`!=`): это файл Dev 2.
* axe-core (WCAG 2.0 A и AA): 0 нарушений на home, progress, measurements, stats, records, admin (390 и 1440 px).
* Живой бэкенд (Postgres + uvicorn из проекта): вход, вес, замеры, сон, профиль, `/research/analytics/sleep`, роль из токена.
* Состояния ошибок (ТЗ 6.1) проверены в браузере обрывом запросов: у каждого блока «Не удалось загрузить…» и «Повторить», уже показанные данные не стираются, после повтора данные появляются.

## Не проверено / вне зоны Dev 4
* Firefox и Safari, Lighthouse целиком: руками перед PR.
* Скриншоты рядом с макетами: макетов в архивах нет.
* Выгрузка CSV и сводка дня работают на моке, пока бэкенд не даст эндпоинты.
* `workout.html` (Dev 3) ещё нет. У Dev 2 `sleep.js`, `study.js`, `tests.js` импортируют файлы из `src/styles/js/...` (`check_front.py --fix`).
* `record-card.css` (Dev 2) нужен главной и «Всем записям»: лежит в `src/styles/components/`, в архив Dev 4 не входит.

## Сверка с макетами Figma (Blue Glass, 390 и 1440 px)
Сверены: D1 «Прогресс», E6 «Ритм», B1 «Главная», ADM-1, состояния (пусто, ошибка, валидация). Сделано по макетам:
* плавающий стеклянный сайдбар, активный пункт без заливки (лаймовый текст в рамке), строка «Личный кабинет / Экран» и «16 октября 2026 · Демо-данные» сверху, на mobile бренд и «Демо»;
* переключатели «Вес · Измерения» и «Неделя · Месяц» текстом через точку, «Сон →» справа;
* «Прогресс»: колонка «Продолжительность» и история веса справа от строки вкладок, история веса двумя строками, карточка «Последние измерения» с «История замеров →»;
* «Главная»: метрики на всю ширину, сон с «16 октября · Записать сон →», «В своём ритме» справа;
* ADM-1: сайдбар без плашек, подпись «ИССЛЕДОВАНИЕ» сиреневым, строка «Период … Экспорт данных ↗», «Демо» справа в карточке качества; выбор периода спрятан в «Изменить период»;
* активность и подготовка показываются в минутах («90 мин», «87 мин»), сон в «7 ч 30 мин» (`formatMinutesOnly`);
* состояния: ошибка с сиреневым заголовком и «Повторить» под карточкой.
Осознанно не повторено:
* Блок «Участники» в ADM-1 в макете «24 · 18 активны за период»: по ТЗ 13.1 показывается `participants_with_sleep` («с записями сна»), пока нет эндпоинта участников.
* В «Твоём ритме» выпадающий список показывает выбранный период («Эта неделя»), а не слово «Период».
* Для E6 активный пункт меню «Учёба» (как в макете).
Общие файлы не затронуты: вид сайдбара и состояний переопределяется только внутри `.glass-shell`. На остальных экранах `state.js` ведёт себя как раньше (кнопка «Повторить» внутри карточки).
