# Serves the Dispatch Weather web app (docs/) on port 80.
FROM nginx:stable-alpine
COPY container/nginx.conf /etc/nginx/conf.d/default.conf
COPY docs/ /usr/share/nginx/html/
