import { PrismaPg } from '@prisma/adapter-pg';
import { createSearch, mediaDir } from '@raspbocrate/search';
import arocapi, {
  AllPublicAccess,
  AllVisibleEntityFilter,
  AllVisibleSearchFilter,
  type EntityTransformer,
  type MetadataSource,
} from 'arocapi';
import { DirectoryStorage } from 'arocapi/storage/directory';
import { EntityMetaMetadata } from 'arocapi/storage/entity-meta';
import Fastify from 'fastify';
import { PrismaClient } from './generated/prisma/client.ts';
import { onlyFilesOnTheDrive } from './metadata.ts';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5 }),
});

const fastify = Fastify({
  logger: true,
});

fastify.addHook('onClose', async () => {
  await prisma.$disconnect();
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    fastify.log.info(`${signal} received, shutting down`);
    await fastify.close();
  });
}

const entityTransformers: EntityTransformer[] = [
  async (entity) => {
    const objectCount = entity.memberOf
      ? await prisma.entity.count({
          where: { memberOf: entity.id },
        })
      : 0;

    return {
      ...entity,
      counts: {
        objects: objectCount,
      },
    };
  },
  async (entity) => {
    const files = await prisma.file.findMany({
      where: {
        OR: [{ id: entity.id }, { id: { startsWith: `${entity.id}/` } }],
      },
      select: { mediaType: true },
      distinct: ['mediaType'],
    });

    const mediaType = files.map((f) => f.mediaType);

    return {
      ...entity,
      mediaType,
    };
  },
  async (entity) => ({
    ...entity,
    accessControl: 'public',
  }),
];

const media = DirectoryStorage({ root: mediaDir });
const generatedCrate = EntityMetaMetadata();

const filesWithRows = async (ids: string[]) => {
  const files = await prisma.file.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });

  return new Set(files.map((file) => file.id));
};

const driveCrate = onlyFilesOnTheDrive(media.metadata, filesWithRows);

const metadata: MetadataSource = async (entity, context) =>
  (await driveCrate(entity, context)) ?? generatedCrate(entity, context);

await fastify.register(arocapi, {
  prefix: '/api',
  prisma,
  search: createSearch(prisma),
  storage: { metadata, content: media.content },
  entityVisibilityFilter: AllVisibleEntityFilter,
  searchVisibilityFilter: AllVisibleSearchFilter,
  access: AllPublicAccess,
  entityTransformers,
});

try {
  await fastify.listen({ port: 4000, host: '0.0.0.0' });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
