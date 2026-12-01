# Dockerfile backend (FastAPI + Uvicorn).
# Этапы: base -> prod (для Compose и Docker Hub) -> dev (последний, значит это цель по умолчанию:
# старые команды `docker build ./fitness` и docker-compose.team.yml ведут себя как раньше).
#   prod: docker build --target prod -t USERNAME/fitness-backend:latest ./fitness
#   dev : docker build --target dev  ./fitness

# ---------- base: Python и зависимости ----------
FROM python:3.11-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Обычный пользователь вместо root; каталог /app принадлежит ему
RUN useradd --create-home --uid 1000 appuser \
    && mkdir /app \
    && chown appuser:appuser /app
WORKDIR /app

# Сначала только requirements.txt: слой с зависимостями кэшируется
COPY requirements.txt .
RUN pip install -r requirements.txt

# ---------- prod: код внутри образа, без --reload, без секретов ----------
# .env в образ не попадает (см. .dockerignore); переменные задаёт Compose.
FROM base AS prod
COPY --chown=appuser:appuser . .
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=6 \
    CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/docs', timeout=3)"]
# Backend стоит за Nginx и наружу не публикуется, поэтому доверяем X-Forwarded-* от прокси.
# Миграции здесь НЕ запускаются: их выполняют вручную (alembic upgrade head).
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]

# ---------- dev: автоперезагрузка (прежний этап без изменений) ----------
FROM base AS dev
COPY --chown=appuser:appuser . .
USER appuser
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload", "--reload-dir", "app"]
