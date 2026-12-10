FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /repo

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json server/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm build && pnpm server:build

FROM node:24-alpine AS runtime
RUN apk add --no-cache postgresql17-client age tini
WORKDIR /app
ENV NODE_ENV=production PORT=8080 WEB_DIST=/app/web MIGRATIONS_DIR=/app/drizzle
COPY --from=build /repo/dist /app/web
COPY --from=build /repo/server/dist /app/server
COPY --from=build /repo/server/drizzle /app/drizzle
COPY --from=build /repo/server/ops /app/ops
RUN chmod +x /app/ops/*.sh && mkdir -p /backups && chown node:node /backups
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1
ENTRYPOINT ["/sbin/tini","--"]
CMD ["node","/app/server/index.js"]
