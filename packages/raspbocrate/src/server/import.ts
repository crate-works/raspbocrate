import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { EntityDocument } from '@raspbocrate/search';
import { type Prisma, prisma, search } from '#/db.ts';
import type {
  CrateEntity,
  CrateTreeNode,
  MediaFile,
  RoCrateInfo,
} from '#/types/rocrate.ts';
import { storagePath } from './media';
import { isRoCrateMetadataFile } from './rocrate';

const findType = (type: string | string[]): string => {
  const types = Array.isArray(type) ? type : [type];

  if (types.includes('RepositoryObject')) {
    return 'http://pcdm.org/models#Object';
  }

  if (types.includes('RepositoryCollection')) {
    return 'http://pcdm.org/models#Collection';
  }

  if (types.includes('File')) {
    return 'http://schema.org/MediaObject';
  }

  return types.find((t) => t.includes('pcdm')) || types[0];
};

type GraphEntry = Record<string, unknown>;

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unknown error occurred';

const checkCrateFiles = async (
  driveCratePath: string,
  metadataFilename: string,
  stats: ImportStats,
): Promise<void> => {
  const srcFile = path.join(driveCratePath, metadataFilename);
  const content = await readFile(srcFile, 'utf-8');
  const graph = (JSON.parse(content) as { '@graph': GraphEntry[] })['@graph'];

  // Build lookup map
  const graphMap = new Map<string, GraphEntry>();
  graph.forEach((entry) => {
    const id = entry['@id'] as string;
    if (id) {
      graphMap.set(id, entry);
    }
  });

  // Collect all hasPart-referenced IDs and resolve their file paths
  const hasPartIds = new Set<string>();
  const hasPartFilePaths = new Set<string>();

  graph.forEach((entry) => {
    const hasPart = entry.hasPart;
    if (!hasPart) return;

    const parts: unknown[] = Array.isArray(hasPart) ? hasPart : [hasPart];

    parts.forEach((part) => {
      if (!part || typeof part !== 'object') return;

      const partRef = part as { '@id'?: string };
      const partId = partRef['@id'];
      if (!partId) return;

      hasPartIds.add(partId);

      const resolved = graphMap.get(partId) as
        | { '@id': string; filename?: string; name?: string }
        | undefined;
      if (resolved) {
        const filePath =
          resolved.filename ||
          resolved.name ||
          resolved['@id'].split('/').pop();
        if (filePath) {
          hasPartFilePaths.add(filePath);
        }
      }
    });
  });

  let missing = 0;

  const existPromises = [...hasPartIds].map(async (id) => {
    const entry = graphMap.get(id) as {
      '@id': string;
      filename?: string;
      name?: string;
    };
    if (!entry) return;

    const filePath =
      entry.filename || entry.name || entry['@id'].split('/').pop();
    if (!filePath) {
      missing++;
      return;
    }

    try {
      await stat(path.join(driveCratePath, filePath));
    } catch {
      missing++;
    }
  });

  await Promise.all(existPromises);

  stats.filesSkipped += missing;

  // Check for files on disk not referenced by any hasPart
  try {
    const diskEntries = await readdir(driveCratePath, { withFileTypes: true });

    diskEntries.forEach((entry) => {
      if (!entry.isFile()) return;
      if (entry.name.startsWith('.')) return;
      if (isRoCrateMetadataFile(entry.name)) return;

      if (!hasPartFilePaths.has(entry.name)) {
        stats.errors.push(
          `Unmatched file on disk: ${path.join(driveCratePath, entry.name)} is not referenced in hasPart`,
        );
      }
    });
  } catch (error) {
    stats.errors.push(
      `Failed to read crate directory ${driveCratePath}: ${errorMessage(error)}`,
    );
  }
};

export type ImportStats = {
  entitiesCreated: number;
  entitiesUpdated: number;
  filesCreated: number;
  filesUpdated: number;
  filesSkipped: number;
  errors: string[];
};

export const blankStats = (): ImportStats => ({
  entitiesCreated: 0,
  entitiesUpdated: 0,
  filesCreated: 0,
  filesUpdated: 0,
  filesSkipped: 0,
  errors: [],
});

type ImportProgress = {
  setCurrentItem?: (label: string) => void;
  tickProcessed?: (count: number) => void;
};

const FILE_CRATE_CONTEXT = [
  'https://w3id.org/ro/crate/1.2-DRAFT/context',
  { '@vocab': 'http://schema.org/' },
  'http://purl.archive.org/language-data-commons/context.json',
  {
    Geometry: 'http://www.opengis.net/ont/geosparql#Geometry',
    asWKT: 'http://www.opengis.net/ont/geosparql#asWKT',
  },
  'https://w3id.org/ldac/context',
];

const CRATE_TRANSACTION_TIMEOUT_MS = 30 * 60 * 1000;

type Row = {
  entity: Prisma.EntityCreateManyInput;
  file?: Prisma.FileCreateManyInput;
  doc: EntityDocument;
};

type SearchExtras = Omit<
  EntityDocument,
  'id' | 'name' | 'description' | 'entityType' | 'memberOf' | 'rootCollection'
>;

const searchDocument = (
  entity: Prisma.EntityCreateManyInput,
  extras: SearchExtras,
): EntityDocument => ({
  id: entity.id,
  name: entity.name,
  description: entity.description,
  entityType: entity.entityType,
  ...(entity.memberOf && { memberOf: entity.memberOf }),
  ...(entity.rootCollection && { rootCollection: entity.rootCollection }),
  ...extras,
});

const entityRow = (
  entity: CrateEntity,
  metadataPath: string,
  rootCollectionId: string,
  parentId: string | null,
): Row => {
  const entityData: Prisma.EntityCreateManyInput = {
    id: entity.id,
    name: entity.name,
    description: entity.description || '',
    entityType: findType(entity.type),
    memberOf: parentId,
    rootCollection: rootCollectionId,
    metadataLicenseId: 'foo',
    contentLicenseId: 'bar',
    meta: {
      storagePath: metadataPath,
    },
  };

  const encodingFormats = [
    ...new Set(
      entity.mediaFiles
        .map((f) => f.encodingFormat)
        .filter((f): f is string => !!f),
    ),
  ];

  const indexData = entity.indexData;
  const originatedOn = indexData?.originatedOn;

  return {
    entity: entityData,
    doc: searchDocument(entityData, {
      collector_name: indexData?.collectorName ?? [],
      countries: indexData?.countries ?? [],
      ...(originatedOn && { originatedOn }),
      ...(indexData?.accessConditionName && {
        access_condition_name: indexData.accessConditionName,
      }),
      inLanguage: indexData?.languages ?? [],
      communicationMode: indexData?.communicationMode ?? [],
      type: indexData?.type ?? [],
      mediaType: encodingFormats,
    }),
  };
};

const fileRow = async (
  file: MediaFile,
  rootCollectionId: string,
  parentEntityId: string,
): Promise<Row | null> => {
  let fileSize: number;
  try {
    const fileStat = await stat(file.path);
    fileSize = file.contentSize || fileStat.size;
  } catch {
    return null;
  }

  const mediaType = file.encodingFormat || 'application/octet-stream';
  const virtualRoCrate = {
    '@context': FILE_CRATE_CONTEXT,
    '@graph': [
      {
        '@id': file.id,
        '@type': 'File',
        contentSize: Number(fileSize),
        encodingFormat: mediaType,
        name: file.name,
        filename: path.basename(file.path),
        parentId: parentEntityId,
      },
      {
        '@id': 'ro-crate-metadata.json',
        '@type': 'CreativeWork',
        conformsTo: { '@id': 'https://w3id.org/ro/crate/1.2-DRAFT' },
        about: { '@id': file.id },
      },
    ],
  };

  const entityData: Prisma.EntityCreateManyInput = {
    id: file.id,
    name: file.name,
    description: '',
    entityType: 'http://schema.org/MediaObject',
    memberOf: parentEntityId,
    rootCollection: rootCollectionId,
    metadataLicenseId: 'foo',
    contentLicenseId: 'bar',
    meta: {
      rocrate: virtualRoCrate,
    },
  };

  return {
    entity: entityData,
    file: {
      id: file.id,
      filename: file.name,
      mediaType,
      size: BigInt(fileSize),
      meta: {
        storagePath: storagePath(file.path),
      },
    },
    doc: searchDocument(entityData, {
      type: ['File'],
      mediaType: [mediaType],
    }),
  };
};

const collectRows = async (
  entity: CrateEntity,
  metadataPath: string,
  rootCollectionId: string,
  parentId: string | null,
  stats: ImportStats,
  rows: Row[] = [],
): Promise<Row[]> => {
  try {
    rows.push(entityRow(entity, metadataPath, rootCollectionId, parentId));
  } catch (error) {
    stats.errors.push(`Entity ${entity.id}: ${errorMessage(error)}`);
  }

  for (const file of entity.mediaFiles) {
    try {
      const row = await fileRow(file, rootCollectionId, entity.id);
      if (row) {
        rows.push(row);
      } else {
        stats.filesSkipped++;
      }
    } catch (error) {
      stats.errors.push(`File ${file.id}: ${errorMessage(error)}`);
    }
  }

  for (const child of entity.children) {
    await collectRows(
      child,
      metadataPath,
      rootCollectionId,
      entity.id,
      stats,
      rows,
    );
  }

  return rows;
};

const lastById = <T extends { id: string }>(items: T[]): T[] => [
  ...new Map(items.map((item) => [item.id, item])).values(),
];

const partition = <T extends { id: string }>(
  items: T[],
  existing: Set<string>,
) => ({
  fresh: items.filter(({ id }) => !existing.has(id)),
  existing: items.filter(({ id }) => existing.has(id)),
});

const idSet = (found: { id: string }[]): Set<string> =>
  new Set(found.map(({ id }) => id));

const tally = (
  items: { id: string }[],
  existing: Set<string>,
  count: (change: 'created' | 'updated') => void,
): void => {
  const seen = new Set(existing);
  for (const { id } of items) {
    count(seen.has(id) ? 'updated' : 'created');
    seen.add(id);
  }
};

const writeCrate = async (rows: Row[], stats: ImportStats): Promise<void> => {
  const entities = rows.map((row) => row.entity);
  const files = rows.flatMap((row) => (row.file ? [row.file] : []));

  const existing = await prisma.$transaction(
    async (tx) => {
      const existingEntities = idSet(
        await tx.entity.findMany({
          where: { id: { in: entities.map(({ id }) => id) } },
          select: { id: true },
        }),
      );
      const existingFiles = idSet(
        await tx.file.findMany({
          where: { id: { in: files.map(({ id }) => id) } },
          select: { id: true },
        }),
      );

      const entityRows = partition(lastById(entities), existingEntities);
      await tx.entity.createMany({ data: entityRows.fresh });
      for (const data of entityRows.existing) {
        await tx.entity.update({ where: { id: data.id }, data });
      }

      const fileRows = partition(lastById(files), existingFiles);
      await tx.file.createMany({ data: fileRows.fresh });
      for (const data of fileRows.existing) {
        await tx.file.update({ where: { id: data.id }, data });
      }

      await search.index(
        rows.map((row) => row.doc),
        { tx },
      );

      return { entities: existingEntities, files: existingFiles };
    },
    { timeout: CRATE_TRANSACTION_TIMEOUT_MS },
  );

  tally(entities, existing.entities, (change) => {
    stats[change === 'created' ? 'entitiesCreated' : 'entitiesUpdated']++;
  });
  tally(files, existing.files, (change) => {
    stats[change === 'created' ? 'filesCreated' : 'filesUpdated']++;
  });
};

const processCrate = async (
  crate: RoCrateInfo,
  basePath: string,
  parentId: string | null,
  stats: ImportStats,
  progress?: ImportProgress,
): Promise<void> => {
  const crateName = crate.rootEntity.name || crate.rootEntity.id;
  progress?.setCurrentItem?.(`Preparing crate: ${crateName}`);

  const driveCratePath = path.join(basePath, crate.path);

  try {
    const metadataPath = storagePath(
      path.join(driveCratePath, crate.metadataFilename),
    );

    try {
      await checkCrateFiles(driveCratePath, crate.metadataFilename, stats);
    } catch (error) {
      stats.errors.push(`Crate ${crate.rootEntity.id}: ${errorMessage(error)}`);
    }

    const rows = await collectRows(
      crate.rootEntity,
      metadataPath,
      crate.rootEntity.id,
      parentId,
      stats,
    );

    progress?.setCurrentItem?.(`Importing crate: ${crateName}`);

    try {
      await writeCrate(rows, stats);
    } catch (error) {
      console.warn(
        `Importing crate ${crate.rootEntity.id} row by row: ${errorMessage(error).trim().split('\n').at(-1)}`,
      );
      for (const row of rows) {
        try {
          await writeCrate([row], stats);
        } catch (error) {
          stats.errors.push(
            `${row.file ? 'File' : 'Entity'} ${row.entity.id}: ${errorMessage(error)}`,
          );
        }
      }
    }
  } catch (error) {
    stats.errors.push(`Crate ${crate.rootEntity.id}: ${errorMessage(error)}`);
  } finally {
    progress?.tickProcessed?.(countEntityItems(crate.rootEntity));
  }
};

export const processCrateTree = async (
  nodes: CrateTreeNode[],
  basePath: string,
  parentId: string | null,
  stats: ImportStats,
  progress?: ImportProgress,
): Promise<void> => {
  for (const node of nodes) {
    await processCrate(node.crate, basePath, parentId, stats, progress);

    if (node.children.length > 0) {
      await processCrateTree(
        node.children,
        basePath,
        node.crate.rootEntity.id,
        stats,
        progress,
      );
    }
  }
};

const countEntityItems = (entity: CrateEntity): number => {
  let count = 1; // the entity itself
  count += entity.mediaFiles.length;
  for (const child of entity.children) {
    count += countEntityItems(child);
  }
  return count;
};

export const countTreeItems = (nodes: CrateTreeNode[]): number => {
  let total = 0;
  for (const node of nodes) {
    total += countEntityItems(node.crate.rootEntity);
    total += countTreeItems(node.children);
  }
  return total;
};
