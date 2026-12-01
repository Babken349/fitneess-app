#!/usr/bin/env bash
# Резервная копия БД из контейнера db. Использование: ./scripts/db-backup-container.sh [compose-файл]
set -euo pipefail
f="${1:-docker-compose.yml}"
mkdir -p backups
out="backups/container_$(date +%Y%m%d_%H%M%S).dump"
docker compose -f "$f" exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner --no-acl' > "$out"
echo "Готово: $out ($(du -h "$out" | cut -f1))"
