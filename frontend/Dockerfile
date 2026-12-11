# syntax=docker/dockerfile:1

# ----------------------------------------------------------------------------
# Stage 1: Build Vite React SPA (real API mode over same-origin /api/v1)
# ----------------------------------------------------------------------------
FROM node:20-alpine AS builder
WORKDIR /app

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_USE_MOCK_API=false

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_USE_MOCK_API=${VITE_USE_MOCK_API}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ----------------------------------------------------------------------------
# Stage 2: Nginx Static SPA + Internal /api/v1 Reverse Proxy (Northflank)
# ----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS production

ENV BACKEND_INTERNAL_URL=http://backend:5000 \
    NGINX_RESOLVER=auto \
    NGINX_ENVSUBST_FILTER="^(BACKEND_INTERNAL_URL|NGINX_RESOLVER)$"

RUN printf '%s\n' \
  '#!/bin/sh' \
  'export BACKEND_INTERNAL_URL="${BACKEND_INTERNAL_URL%%/}"' \
  'if [ -z "${NGINX_RESOLVER}" ] || [ "${NGINX_RESOLVER}" = "auto" ]; then' \
  '  DETECTED_NS="$(awk '\''$1 == "nameserver" && $2 ~ /^[0-9]+(\.[0-9]+){3}$/ { out = out (out ? " " : "") $2 } END { print out }'\'' /etc/resolv.conf 2>/dev/null)"' \
  '  export NGINX_RESOLVER="${DETECTED_NS:-10.96.0.10 1.1.1.1 8.8.8.8}"' \
  'fi' \
  > /docker-entrypoint.d/15-detect-resolver.envsh \
    && chmod +x /docker-entrypoint.d/15-detect-resolver.envsh

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/nginx-health || exit 1

CMD ["nginx", "-g", "daemon off;"]
