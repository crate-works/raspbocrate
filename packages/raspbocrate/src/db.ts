import { PrismaPg } from '@prisma/adapter-pg';
import { createSearch } from '@raspbocrate/search';
import { PrismaClient } from './generated/prisma/client';

export type { Prisma } from './generated/prisma/client';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

declare global {
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__prisma ||
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      max: 5,
    }),
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

export const search = createSearch(prisma);
