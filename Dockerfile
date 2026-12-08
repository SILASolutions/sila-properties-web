# syntax=docker/dockerfile:1.7
#
# SILA Properties' production image for Azure Container Apps (ADR-0011): Next.js's standalone
# server with the Payload admin, as non-root, on port 3000.
#
# Build it per environment. The build pre-renders every published page, so it reads that
# environment's database (migrated first), and Next.js bakes the NEXT_PUBLIC_* values in. Its
# settings come in as a BuildKit secret mounted as .env.production.local for the build step
# only, so no secret is kept in any layer:
#
#   docker build --secret id=env,src=build.env -t sila-properties-web .
#
# Locally: `docker compose --profile app up --build` (docker-compose.yml).

ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    NEXT_TELEMETRY_DISABLED=1 \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# pnpm at package.json's version (packageManager), through corepack.
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
ENV NODE_ENV=production \
    NEXT_OUTPUT=standalone
# The environment's settings, for this step only (see the header). Without the secret the build
# still runs, against whatever DATABASE_URL the environment gives it.
RUN --mount=type=secret,id=env,target=/app/.env.production.local \
    pnpm build

FROM node:${NODE_VERSION}-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# The standalone server, its static files and public/. Next.js writes its page and image caches
# under .next, so the node user owns it.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
