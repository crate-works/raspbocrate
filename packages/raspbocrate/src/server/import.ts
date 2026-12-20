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
import { mediaFilePath } from './filePath.ts';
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

      const resolved = graphMap.get(partId) as
        | { '@id': string; filename?: string }
        | undefined;
      if (resolved) {
        const filePath = mediaFilePath(driveCratePath, resolved);
        if (filePath) {
          hasPartFilePaths.add(filePath);
        }
      }
    });
  });

  // Check for files on disk not referenced by any hasPart
  try {
    const diskEntries = await readdir(driveCratePath, { withFileTypes: true });

    diskEntries.forEach((entry) => {
      if (!entry.isFile()) return;
      if (entry.name.startsWith('.')) return;
      if (isRoCrateMetadataFile(entry.name)) return;

      const diskPath = path.join(driveCratePath, entry.name);
      if (!hasPartFilePaths.has(diskPath)) {
        stats.errors.push(
          `Unmatched file on disk: ${diskPath} is not referenced in hasPart`,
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
    if (!fileStat.isFile()) return null;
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
        ...file.annotations,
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
      filename: path.basename(file.path),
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

const rowsById = (rows: Row[]): Row[][] => {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    groups.set(row.entity.id, [...(groups.get(row.entity.id) ?? []), row]);
  }

  return [...groups.values()];
};

const idSet = (found: { id: string }[]): Set<string> =>
  new Set(found.map(({ id }) => id));

type Tx = Prisma.TransactionClient;

type Existing = { entities: Set<string>; files: Set<string> };

const clearCrate = async (
  tx: Tx,
  rootCollection: string,
  rows: Row[],
): Promise<Existing> => {
  const ids = rows.map((row) => row.entity.id);
  const select = { id: true };
  const existing = {
    entities: idSet(
      await tx.entity.findMany({ where: { id: { in: ids } }, select }),
    ),
    files: idSet(
      await tx.file.findMany({ where: { id: { in: ids } }, select }),
    ),
  };

  const where: Prisma.EntityWhereInput = {
    OR: [{ rootCollection }, { id: { in: ids } }],
  };
  await tx.file.deleteMany({ where: { entity: where } });
  await tx.entity.deleteMany({ where });

  return existing;
};

const insertRows = async (tx: Tx, rows: Row[]): Promise<void> => {
  const files = lastById(rows.flatMap((row) => (row.file ? [row.file] : [])));

  await tx.entity.createMany({ data: lastById(rows.map((row) => row.entity)) });
  if (files.length > 0) {
    await tx.file.createMany({ data: files });
  }
  await search.index(
    rows.map((row) => row.doc),
    { tx },
  );
};

const tally = (rows: Row[], existing: Existing, stats: ImportStats): void => {
  const seenEntities = new Set(existing.entities);
  const seenFiles = new Set(existing.files);

  for (const { entity, file } of rows) {
    stats[
      seenEntities.has(entity.id) ? 'entitiesUpdated' : 'entitiesCreated'
    ]++;
    seenEntities.add(entity.id);

    if (file) {
      stats[seenFiles.has(file.id) ? 'filesUpdated' : 'filesCreated']++;
      seenFiles.add(file.id);
    }
  }
};

const transaction = <T>(fn: (tx: Tx) => Promise<T>): Promise<T> =>
  prisma.$transaction(fn, { timeout: CRATE_TRANSACTION_TIMEOUT_MS });

const replaceCrate = async (
  rootCollection: string,
  rows: Row[],
  stats: ImportStats,
): Promise<void> => {
  const existing = await transaction(async (tx) => {
    const found = await clearCrate(tx, rootCollection, rows);
    await insertRows(tx, rows);

    return found;
  });

  tally(rows, existing, stats);
};

const replaceCrateRowByRow = async (
  rootCollection: string,
  rows: Row[],
  stats: ImportStats,
): Promise<void> => {
  const existing = await transaction((tx) =>
    clearCrate(tx, rootCollection, rows),
  );

  const written = new Set<string>();
  for (const group of rowsById(rows)) {
    const row = group[0];
    try {
      await transaction((tx) => insertRows(tx, group));
      written.add(row.entity.id);
    } catch (error) {
      stats.errors.push(
        `${row.file ? 'File' : 'Entity'} ${row.entity.id}: ${errorMessage(error)}`,
      );
    }
  }

  tally(
    rows.filter((row) => written.has(row.entity.id)),
    existing,
    stats,
  );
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
      await replaceCrate(crate.rootEntity.id, rows, stats);
    } catch (error) {
      console.warn(
        `Importing crate ${crate.rootEntity.id} row by row: ${errorMessage(error).trim().split('\n').at(-1)}`,
      );
      await replaceCrateRowByRow(crate.rootEntity.id, rows, stats);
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
