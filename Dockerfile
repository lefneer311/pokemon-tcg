FROM node:24-alpine AS build
WORKDIR /app
COPY scripts/build-web.mjs scripts/brand-images.mjs scripts/
COPY public/ public/
RUN node scripts/build-web.mjs --game-only

FROM nginx:alpine
COPY --chmod=644 nginx.conf /etc/nginx/nginx.conf
COPY --chown=568:568 --from=build /app/dist/standalone/play/ /srv/game/
USER 568:568
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD wget -Y off -q -O /dev/null http://127.0.0.1:8080/index.html || exit 1
ENTRYPOINT ["nginx", "-g", "daemon off;"]
