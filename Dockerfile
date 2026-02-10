# syntax=docker/dockerfile:1

# --- Stage 1: Base ---
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.24.0 --activate
WORKDIR /app

# --- Stage 2: Dependencies ---
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY package.json ./
COPY packages/openkb-core/package.json ./packages/openkb-core/
COPY packages/openkb-api/package.json ./packages/openkb-api/
COPY packages/openkb-ui/package.json ./packages/openkb-ui/
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# --- Stage 3: Build ---
FROM deps AS build
COPY . .
RUN pnpm build

# --- Stage 4: Production ---
FROM node:22-alpine AS production
RUN corepack enable && corepack prepare pnpm@10.24.0 --activate
WORKDIR /app

ENV NODE_ENV=production
ENV OPENKB_API_PORT=4101
ENV OPENKB_DB_PATH=/app/data/openkb.db

COPY --from=build /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=build /app/packages/openkb-core/dist ./packages/openkb-core/dist
COPY --from=build /app/packages/openkb-core/package.json ./packages/openkb-core/
COPY --from=build /app/packages/openkb-api/dist ./packages/openkb-api/dist
COPY --from=build /app/packages/openkb-api/package.json ./packages/openkb-api/
COPY --from=build /app/packages/openkb-ui/dist ./packages/openkb-ui/dist
COPY --from=build /app/packages/openkb-ui/package.json ./packages/openkb-ui/

RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod

RUN mkdir -p /app/data && \
    addgroup -g 1001 -S openkb && \
    adduser -S openkb -u 1001 -G openkb && \
    chown -R openkb:openkb /app/data

USER openkb

EXPOSE 4101

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4101/health || exit 1

CMD ["node", "packages/openkb-api/dist/index.js"]
