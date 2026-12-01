# Frontend: статические файлы + Nginx (он же reverse proxy к backend). Сборка Node.js не нужна.
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
# Что попадает в образ, определяет front/.dockerignore (без tests, docs, .fixbak, *.md)
COPY . /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=5 \
    CMD wget -q --spider http://127.0.0.1/ || exit 1
