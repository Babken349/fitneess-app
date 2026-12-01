#!/usr/bin/env bash
# Резервная копия СУЩЕСТВУЮЩЕЙ базы на компьютере. Только чтение, базу не меняет.
# Использование: PGUSER=userbabken PGDATABASE=mydb ./scripts/db-backup-host.sh
set -euo pipefail
: "${PGUSER:=userbabken}" "${PGDATABASE:=mydb}" "${PGHOST:=127.0.0.1}" "${PGPORT:=5432}"
export PGUSER PGDATABASE PGHOST PGPORT   # пароль спросит pg_dump (или задайте PGPASSWORD)
mkdir -p backups
out="backups/${PGDATABASE}_$(date +%Y%m%d_%H%M%S).dump"
echo "pg_dump: $(pg_dump --version)"
pg_dump --format=custom --no-owner --no-acl --file "$out"
pg_restore --list "$out" >/dev/null && echo "Готово и читается: $out ($(du -h "$out" | cut -f1))"
