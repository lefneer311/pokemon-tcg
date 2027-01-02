FROM node:24-alpine AS build
WORKDIR /app
COPY scripts/build-web.mjs scripts/brand-images.mjs scripts/
COPY public/ public/
RUN node scripts/build-web.mjs --game-only

FROM node:24-alpine
WORKDIR /app
COPY --chown=568:568 --from=build /app/dist/standalone/play/ public/
COPY --chmod=644 server.js broadcasts.mjs matchmaking.mjs match-worker.mjs story.mjs package.json ./
ENV PORT=8080 TCG_STANDALONE=1
RUN mkdir /data && chown 568:568 /data
ENV STORY_DB=/data/story.sqlite
USER 568:568
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD wget -Y off -q -O /dev/null http://127.0.0.1:8080/api/match || exit 1
CMD ["node", "server.js"]
