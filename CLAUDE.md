# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RaspboCrate is a Raspberry Pi-based system for managing RO-Crate (Research Object Crate) catalogues in remote locations. It provides a web admin interface for cataloguing, indexing, and serving research data.

## Architecture

**Monorepo with pnpm workspaces:**

- `packages/raspbocrate/` - React admin interface (TanStack Start + Vite, port 3000)
- `packages/raspbocapi/` - Fastify API server using arocapi library (port 4000)
- `packages/search/` - search field declarations shared by both packages
- `website/` - Documentation site (Astro)
- `image-builder/` - Raspberry Pi image builder using pi-gen

**Key Technologies:**

- Frontend: React 19, TanStack Router/Query, Tailwind CSS, shadcn/ui
- Backend: Fastify, arocapi, Prisma with the Postgres adapter (`@prisma/adapter-pg`)
- Search: arocapi's `PostgresBackend`, with field declarations in `packages/search/`
- Database: Postgres 18, holding both the index and search

## Development Commands

### Root (from project root)

```bash
pnpm install              # Install all dependencies
pnpm lint:biome           # Lint and format check entire project
pnpm lint:types           # Type check both packages
pnpm lint:knip            # Dead code and circular import check
pnpm test                 # Run the tests
docker compose up -d      # Start Postgres and ONI-UI services
```

### Admin Interface (packages/raspbocrate)

```bash
pnpm dev                  # Start dev server on port 3000
pnpm build                # Build for production
pnpm db:generate          # Generate Prisma client
pnpm db:studio            # Open Prisma Studio
pnpm db:seed              # Seed database
```

### API Server (packages/raspbocapi)

```bash
pnpm dev                  # Start with --watch on port 4000
pnpm start                # Start production server
pnpm db:generate          # Generate Prisma client
```

### Website (website)

```bash
pnpm dev                  # Start Astro dev server
pnpm build                # Build static site
```

### Docker

```bash
pnpm docker:raspbocrate   # Build admin interface image
pnpm docker:raspbocapi    # Build API image
```

## Code Style

- Uses Biome for linting and formatting, including Markdown and YAML (single quotes in JS/TS, space indentation)
- shadcn/ui components in `packages/raspbocrate/src/components/ui/` are excluded from linting
- Generated files (`routeTree.gen.ts`, `CHANGELOG.md`) are excluded from linting
- Tests use Node's built-in runner (`node --test`), in raspbocapi and raspbocrate. CI (`.github/workflows/lint.yml`) runs `lint:biome`, `lint:types`, `lint:knip` and `pnpm test`, and Lefthook runs the three lint checks before each commit, with commitlint on the message
- The type check needs generated Prisma clients: run `pnpm db:generate` in each package first
- Astro files have relaxed lint rules due to incomplete Biome support

## Database

Both packages use Prisma with the Postgres adapter. Each package reads its environment from its own `.env`: raspbocapi via `node --env-file=.env`, raspbocrate's Prisma CLI via `dotenv/config` in `prisma.config.ts`.

## Services (docker-compose.yml)

- **Postgres 18**: localhost:5432 (postgres/password, database: raspbocapi), tuned for low memory
- **ONI-UI**: localhost:80 (discovery interface)

## Notes

- The raspbocrate dev server serves at `localhost:3000/admin/` (Vite `base: '/admin/'`)
- The Pi image-builder docker-compose uses an nginx reverse proxy: `/` → ONI-UI, `/admin` → raspbocrate, `/admin/containers` → Dozzle

## How we work

- Sign-off: Spot check. John chose it: a Pi is set up once and left in the field, and nobody upgrades their images yet.
- Breaking changes: fine. Nobody upgrades their images yet, and the data stays on the USB drive, so the database is only an index.
- Issues: GitHub.
- A `maybe-later` issue has a comment saying what it's waiting for.
