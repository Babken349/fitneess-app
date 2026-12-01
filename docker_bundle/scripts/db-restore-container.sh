#!/usr/bin/env bash
# Восстановление дампа в БД КОНТЕЙНЕРА db (не в вашу локальную mydb).
# Использование: ./scripts/db-restore-container.sh backups/mydb_XXX.dump [compose-файл]
# Если в целевой базе уже есть таблицы, скрипт останавливается (обход: FORCE=1, данные будут перезаписаны).
set -euo pipefail
dump="${1:?укажите файл дампа}"; f="${2:-docker-compose.yml}"
[ -f "$dump" ] || { echo "Нет файла $dump"; exit 1; }
docker compose -f "$f" up -d db
n=$(docker compose -f "$f" exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "select count(*) from information_schema.tables where table_schema='"'"'public'"'"'"')
if [ "${n//[[:space:]]/}" != "0" ] && [ "${FORCE:-0}" != "1" ]; then
  echo "В целевой базе уже есть таблицы ($n). Остановлено, чтобы ничего не перезаписать."; exit 2
fi
docker compose -f "$f" exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-acl --exit-on-error' < "$dump"
echo "Восстановлено. Проверьте: docker compose -f $f run --rm backend alembic current"
