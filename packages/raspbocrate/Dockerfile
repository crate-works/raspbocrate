################
# Setup pnpm cache
################
FROM node:lts-slim AS base

# Cache pnpm store
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# pnpm switches itself to the packageManager version
RUN npm install -g pnpm

################
# Install dependencies
################
FROM base AS deps

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/raspbocrate/package.json ./packages/raspbocrate/
COPY packages/search/package.json ./packages/search/

# Install all dependencies (including dev for build)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

################
# Build the application
################
FROM base AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

COPY --from=deps /app/packages/search ./packages/search
COPY packages/search ./packages/search

WORKDIR /app/packages/raspbocrate

COPY --from=deps /app/packages/raspbocrate/node_modules ./node_modules

# Copy source files
COPY packages/raspbocrate/package.json ./
COPY packages/raspbocrate/tsconfig.json ./
COPY packages/raspbocrate/vite.config.ts ./
COPY packages/raspbocrate/src ./src
COPY packages/raspbocrate/prisma ./prisma
COPY packages/raspbocrate/prisma.config.ts ./
COPY packages/raspbocrate/public ./public

# For prisma
RUN apt-get update -y && apt-get install -y openssl

# Just needs a valid DATABASE_URL, the database doesn't have to exist at this point
ENV DATABASE_URL="postgresql://localhost:5432"
RUN pnpm exec prisma generate

# Build the application
RUN pnpm build

################
# Build the application
################
FROM node:lts-slim AS prod

# Create non-root user for security
RUN addgroup --system --gid 1001 app && \
  adduser --system --uid 1001 app

RUN mkdir /data && chown -R app:app /data

# Switch to non-root user
USER app

WORKDIR /app

COPY --from=builder /app/packages/raspbocrate/.output ./.output

# Expose the application port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/admin/').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"

# Start the application
CMD ["node", ".output/server/index.mjs"]
