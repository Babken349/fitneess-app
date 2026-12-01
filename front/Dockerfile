# Frontend: статические файлы + Nginx (он же reverse proxy к backend). Сборка Node.js не нужна.
FROM nginx:1.27-alpine

# Что попадает в образ, определяет front/.dockerignore (без tests, docs, .fixbak, *.md).
# nginx.conf приезжает вместе со статикой и сразу переносится в конфиг Nginx,
# чтобы не лежать в публичной папке сайта.
COPY . /usr/share/nginx/html
RUN mv /usr/share/nginx/html/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=5 \
    CMD wget -q --spider http://127.0.0.1/ || exit 1
