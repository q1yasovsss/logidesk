# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

# ----------------------------------------------------------------------------
# Dependencies & Prisma Client Generation
# ----------------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
RUN npx --no-install prisma generate

# ----------------------------------------------------------------------------
# Local Development (Hot-Reload via docker-compose)
# ----------------------------------------------------------------------------
FROM deps AS dev
ENV NODE_ENV=development
COPY tsconfig.json tsconfig.seed.json ./
COPY src ./src
EXPOSE 5000
CMD ["sh", "-c", "(./node_modules/.bin/prisma migrate deploy || (./node_modules/.bin/prisma migrate resolve --rolled-back 20261209000000_init || true && ./node_modules/.bin/prisma migrate deploy)) && ([ \"$RUN_SEED_ON_BOOT\" != \"true\" ] || npm run db:seed) && npm run dev"]

# ----------------------------------------------------------------------------
# TypeScript Builder & Production Pruning
# ----------------------------------------------------------------------------
FROM deps AS builder
COPY tsconfig.json tsconfig.seed.json ./
COPY src ./src
RUN npm run build
RUN npm prune --omit=dev

# ----------------------------------------------------------------------------
# Production Runtime (Northflank)
# ----------------------------------------------------------------------------
FROM base AS production
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=5000 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_CACHE=/tmp/.npm

COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma

USER node
EXPOSE 5000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "(./node_modules/.bin/prisma migrate deploy || (./node_modules/.bin/prisma migrate resolve --rolled-back 20261209000000_init || true && ./node_modules/.bin/prisma migrate deploy)) && ([ \"$RUN_SEED_ON_BOOT\" != \"true\" ] || node dist/seed.js) && exec node dist/server.js"]
