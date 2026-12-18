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
COPY packages/raspbocapi/package.json ./packages/raspbocapi/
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

WORKDIR /app/packages/raspbocapi

COPY --from=deps /app/packages/raspbocapi/node_modules ./node_modules

# Copy source files
COPY packages/raspbocapi/package.json ./
COPY packages/raspbocapi/app.ts packages/raspbocapi/metadata.ts ./
COPY packages/raspbocapi/prisma ./prisma
COPY packages/raspbocapi/prisma.config.ts ./

# For prisma
RUN apt-get update -y && apt-get install -y openssl

# Just needs a valid DATABASE_URL, the database doesn't have to exist at this point
ENV DATABASE_URL="postgresql://localhost:5432"
RUN pnpm exec prisma generate

################
# Build the application
################
FROM node:lts-slim AS prod

# Create non-root user for security
RUN addgroup --system --gid 1001 app && \
  adduser --system --uid 1001 app

# Switch to non-root user
USER app

WORKDIR /app
RUN mkdir -p /app/packages/raspbocapi
COPY --from=deps /app/node_modules ./node_modules

COPY --from=deps /app/packages/search ./packages/search
COPY packages/search ./packages/search

WORKDIR /app/packages/raspbocapi
COPY --from=builder /app/packages/raspbocapi ./
COPY --from=deps /app/packages/raspbocapi ./

# Expose the application port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:4000/api/entities').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"

# Start the application
CMD ["node", "app.ts"]
