# syntax=docker/dockerfile:1
# Build from the repo root: docker build -f backend/Dockerfile -t seatrush-backend .
# One image, three processes: override CMD with dist/main.realtime.js or dist/main.worker.js.
#
# Behind a TLS-intercepting proxy, pass the corporate CA bundle as a build secret
# (it is never written to an image layer):
#   docker build --secret id=ca_bundle,src=/path/to/ca.pem -f backend/Dockerfile .

FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY backend/package.json backend/
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    --mount=type=secret,id=ca_bundle,required=false \
    if [ -f /run/secrets/ca_bundle ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca_bundle; fi \
 && pnpm install --frozen-lockfile --filter @seatrush/backend...
COPY backend backend
RUN --mount=type=secret,id=ca_bundle,required=false \
    if [ -f /run/secrets/ca_bundle ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca_bundle; fi \
 && pnpm --filter @seatrush/backend build \
 && pnpm --filter @seatrush/backend deploy --legacy --prod /out

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/node_modules node_modules
COPY --from=build --chown=node:node /out/package.json package.json
COPY --from=build --chown=node:node /repo/backend/dist dist
USER node
EXPOSE 4000 4001 4002
CMD ["node", "dist/main.api.js"]
