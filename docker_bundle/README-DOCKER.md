# Docker: запуск, миграции, бэкапы, Docker Hub

Положить файлы из этого набора в корень проекта `Python_project/` с сохранением путей
(`fitness/Dockerfile` и `front/src/js/config.js` заменяют существующие).

## 1. Структура
```
Python_project/
├── docker-compose.yml          # новый: db + backend + frontend (PostgreSQL в контейнере)
├── docker-compose.hostdb.yml   # новый: backend + frontend, БД = ваша существующая mydb
├── docker-compose.hub.yml      # новый: то же, что docker-compose.yml, но из образов Docker Hub
├── .env.example  .gitignore    # новые (корневой .env создаёте вы)
├── scripts/                    # db-backup-host.sh, db-backup-container.sh, db-restore-container.sh
├── fitness/
│   ├── Dockerfile              # изменён: добавлен этап prod (dev остался последним, по умолчанию)
│   ├── docker-compose.yml      # НЕ менялся (старый dev-стенд, см. раздел 8)
│   └── docker-compose.team.yml # НЕ менялся
└── front/
    ├── Dockerfile  nginx.conf  .dockerignore   # новые
    └── src/js/config.js        # изменён: API_BASE_URL='' на любом origin, кроме портов 5500/5501
```

## 2. Что делает каждый файл
- `fitness/Dockerfile`: этап `prod` = код в образе, без `--reload`, пользователь `appuser`, healthcheck, миграции не запускает. Этап `dev` прежний.
- `front/Dockerfile` + `nginx.conf`: статика в `nginx:alpine`; `/api/`, `/docs`, `/redoc`, `/openapi.json` проксируются на `backend:8000`. Один origin, CORS не нужен.
- `front/.dockerignore`: не пускает в образ `tests`, `docs` (там внутренняя документация API), `.fixbak`, `*.md`.
- `docker-compose.yml`: эталонный запуск. БД без публикации порта, volume `fitness_stack_pgdata`, backend без публикации порта, снаружи только Nginx.
- `docker-compose.hostdb.yml`: режим разработки с вашей существующей базой.
- `docker-compose.hub.yml`: запуск из готовых образов.

## 3. Запуск
Режим A, новая БД в контейнере (по умолчанию):
```bash
cp .env.example .env        # заполнить пароли и SECRET_KEY (openssl rand -hex 32)
docker compose up -d --build
docker compose ps
```
Сайт `http://localhost/`, API `http://localhost/api/v1/...`, Swagger `http://localhost/docs`.
БД пустая: нужны миграции (раздел 6) либо восстановление дампа (раздел 7).

Режим B, существующая `mydb` (данные не копируются и не меняются структурой, пока вы сами не запустите миграции):
```bash
# в корневой .env: HOST_DATABASE_URL=postgresql+asyncpg://userbabken:ПАРОЛЬ@host.docker.internal:5432/mydb
docker compose -f docker-compose.hostdb.yml up -d --build
```

## 4. Что нужно от вашего PostgreSQL в режиме B
Из контейнера `host.docker.internal` ведёт на ваш компьютер, но соединение придёт не с 127.0.0.1:
1. `postgresql.conf`: `listen_addresses = 'localhost,<адрес шлюза Docker>'` или `'*'` (на время разработки; порт 5432 не открывать в интернет).
2. `pg_hba.conf`: строка вида `host mydb userbabken 172.16.0.0/12 scram-sha-256` (подсеть Docker; точную видно в `docker network inspect fitness-hostdb_fitness-net`).
3. Перезапустить PostgreSQL. Если PostgreSQL стоит в WSL, а Docker Desktop на Windows, `host.docker.internal` указывает на Windows; пробросьте порт или запустите Docker Engine внутри WSL (тогда `host-gateway` = адрес WSL-моста).
4. Пароль в URL с символами `@ : / ? # %` кодируйте (`@` -> `%40`).
Проверка до запуска приложения: `docker run --rm -it postgres:16-alpine psql "postgresql://userbabken@host.docker.internal:5432/mydb" -c "select 1"` (добавьте `--add-host=host.docker.internal:host-gateway` в Linux/WSL).

## 5. Сохранность данных
- Данные PostgreSQL живут в именованном volume `fitness_stack_pgdata`; он переживает `down`, `restart`, пересборку и обновление образов.
- Удаляет данные только `docker compose down -v` и `docker volume rm`. Не используйте.
- Имя проекта и volume отличаются от старого стенда (`fitness_pgdata`), поэтому старые данные не затрагиваются.
- Backend в режиме B пишет прямо в `mydb`; бэкап перед первым запуском обязателен (раздел 7).

## 6. Миграции (вручную, в build и при старте не выполняются)
В `env.py` URL берётся из `DATABASE_URL` окружения, поэтому `.env` в контейнере не нужен. Порядок:
```bash
docker compose run --rm backend alembic current          # на какой ревизии база
docker compose run --rm backend alembic heads            # какая последняя в коде
docker compose run --rm backend alembic upgrade head --sql | less   # SQL, который будет выполнен, ничего не меняя
# только после просмотра и бэкапа, и только с вашего разрешения:
docker compose exec backend alembic upgrade head
```
Для режима B добавьте `-f docker-compose.hostdb.yml` ко всем командам. Если `current` пуст при непустой базе, не запускайте `upgrade`: это значит, что база создана не через Alembic.

## 7. Бэкап и перенос существующей базы
```bash
./scripts/db-backup-host.sh                         # дамп mydb в backups/ (только чтение)
pg_dump --version                                   # у вас 15.18, в .env по умолчанию POSTGRES_VERSION=15 (совпадает)
psql -h 127.0.0.1 -U userbabken mydb -c "show server_version"   # версия самого сервера: major должен совпасть
docker compose up -d db
./scripts/db-restore-container.sh backups/mydb_XXXX.dump   # только в пустую БД контейнера; иначе остановится
docker compose run --rm backend alembic current     # таблица alembic_version приедет с дампом
docker compose up -d
./scripts/db-backup-container.sh                    # регулярный бэкап контейнерной БД
```
Дамп содержит данные пользователей: храните вне репозитория (`backups/` в `.gitignore`).

## 8. Старые compose-файлы: осторожно
- `fitness/docker-compose.yml` при старте backend сам делает `alembic upgrade head`, а в вашем `.env` `DATABASE_URL` указывает на `127.0.0.1:5432/mydb`. Для работы с реальными данными его не используйте.
- `fitness/docker-compose.team.yml` сам запускает `alembic upgrade head` и `app.seed`, а в комментарии рекомендует `down -v`. Это стенд только для демо-данных.
- Его образ `babken349/fitness-backend:latest` сейчас собран без `--target`, то есть как dev; после публикации prod-образа под тем же тегом команда запуска в team-файле всё равно задана явно, так что он продолжит работать.

## 9. Docker Hub
```bash
docker login
docker build --target prod -t USERNAME/fitness-backend:latest -t USERNAME/fitness-backend:1.0.0 ./fitness
docker build -t USERNAME/fitness-frontend:latest -t USERNAME/fitness-frontend:1.0.0 ./front
docker push USERNAME/fitness-backend:latest   && docker push USERNAME/fitness-backend:1.0.0
docker push USERNAME/fitness-frontend:latest  && docker push USERNAME/fitness-frontend:1.0.0
```
Перед публикацией проверьте, что секретов в образе нет: `docker run --rm USERNAME/fitness-backend:latest ls -a /app` (не должно быть `.env`).

## 10. Другой компьютер
Нужны Docker, `docker-compose.hub.yml` и `.env` (по `.env.example`, с `DOCKERHUB_USER=USERNAME`):
```bash
docker compose -f docker-compose.hub.yml pull
docker compose -f docker-compose.hub.yml up -d
docker compose -f docker-compose.hub.yml exec backend alembic upgrade head   # или restore дампа
```
В `.env` задайте `FRONTEND_URL` реальным адресом сайта (в письмах ссылки строятся от него), `CORS_ORIGINS` тем же адресом.

## 11. Ограничения
- Ничего из этого я не запускал: Docker в моём окружении нет. Конфигурация проверена только парсингом YAML и `bash -n`.
- `env.py` импортирует лишь часть моделей (нет sleep, study и др.), а папку `alembic/versions` я не видел. Поэтому не знаю, создают ли миграции все таблицы. На пустой БД проверьте результат `alembic upgrade head` (`\dt`) или переносите данные дампом.
- Только HTTP: до публикации достаточно; перед выходом в интернет добавить HTTPS (Caddy/Traefik/внешний прокси).
- В `requirements.txt` есть pytest и coverage; в prod-образе они лишние (размер). Разделение на requirements-dev я не делал, чтобы не менять зависимости.
- Redis не используется (подтверждено), сервис не добавлялся. Пакет `redis` в `requirements.txt` можно убрать позже.
- Контейнер Nginx слушает порт 80 от root-мастера (стандарт `nginx:alpine`). Если порт 80 на Windows занят, задайте `FRONTEND_PORT=8081` (и тогда `FRONTEND_URL=http://localhost:8081`).
- Из вашего `.env` в образ ничего не копируется, но пароль `userbabken` лежит в нём открытым текстом; не отправляйте этот файл никому.
