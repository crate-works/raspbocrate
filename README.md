# RaspboCrate

> Your trusted tool for managing catalogues in the field

A Raspberry Pi-based system for managing RO-Crate catalogues in remote locations.

**[View Documentation & Downloads](https://raspbocrate.crate-works.org)**

---

## Development

### Prerequisites

- Node.js 22+
- pnpm 10+
- Docker and Docker Compose

### Project Structure

- `packages/raspbocrate/` - React admin interface
- `packages/raspbocapi/` - Fastify RO-Crate API
- `packages/search/` - search field declarations shared by both packages
- `image-builder/` - Raspberry Pi image builder
- `website/` - Documentation site

### Getting Started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Start development services: Postgres 18, which holds both the catalogue index and its search, and Oni:

   ```bash
   docker compose up -d
   ```

3. Set `DATABASE_URL=postgresql://postgres:password@localhost:5432/raspbocapi` in
   `packages/raspbocapi/.env` and `packages/raspbocrate/.env`. To import drives from somewhere other than `/media`,
   set the same `MEDIA_DIR` in both. Then create the database tables:

   ```bash
   pnpm -C packages/raspbocapi prisma migrate deploy
   ```

4. Run the admin interface:

   ```bash
   cd packages/raspbocrate
   pnpm dev
   ```

5. Run the API:

   ```bash
   cd packages/raspbocapi
   pnpm dev
   ```

### Building the Pi Image

See [image-builder/README.md](image-builder/README.md) for instructions.

### Code Style

This project uses Biome for linting and formatting:

```bash
pnpm lint:biome
```

## Licence

ISC
