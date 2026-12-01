# Duinecraft Showroom — production image.
# Build with Bun (matches local development), run the Next.js server on Node.
# Data and uploaded images live on a mounted disk (see docker/entrypoint.sh).

# ---------------------------------------------------------------- build stage
FROM oven/bun:1 AS build

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# ------------------------------------------------------------- runtime stage
FROM node:22-bookworm-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    DUINECRAFT_DATA_DIR=/data \
    DUINECRAFT_UPLOADS_DIR=/data/uploads

COPY --from=build /app ./
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
