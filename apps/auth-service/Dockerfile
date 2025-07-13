FROM node:20-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM deps-base:latest AS builder
WORKDIR /app
COPY . .
RUN pnpm nx run auth-service:prune-lockfile
RUN pnpm nx run auth-service:build --configuration=production

FROM base AS prod
WORKDIR /final
# Copy lockfile and package first for caching
COPY --from=builder /app/pnpm-lock.yaml /app/package.json ./
# Prod install with cache
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile
# Copy built app
COPY --from=builder /app/apps/auth-service/dist ./dist/
RUN chown -R node:node /final
USER node
EXPOSE 4001
CMD ["node", "dist/main.js"]
