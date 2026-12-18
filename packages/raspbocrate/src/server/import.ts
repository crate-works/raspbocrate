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
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    stats.errors.push(
      `Failed to read crate directory ${driveCratePath}: ${message}`,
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
  tickProcessed?: () => void;
};

const SEARCH_DATE =
  /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:[Tt ](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:[Zz]|[+-](?:[01]\d|2[0-3]):[0-5]\d)?)?)?)?$/;

const searchDate = (value: string | null | undefined): string | undefined => {
  const match = value ? SEARCH_DATE.exec(value) : null;
  if (!match) {
    return undefined;
  }

  const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = match
    .slice(1, 7)
    .filter((part) => part !== undefined)
    .map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second);
  const roundTrip = [
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  ];

  return roundTrip.join() === [year, month, day, hour, minute, second].join()
    ? match[0]
    : undefined;
};

type Change = 'created' | 'updated';

const upsertEntity = async (
  tx: Prisma.TransactionClient,
  data: Prisma.EntityCreateInput,
): Promise<Change> => {
  const existing = await tx.entity.findUnique({
    where: { id: data.id },
    select: { id: true },
  });

  if (existing) {
    await tx.entity.update({ where: { id: data.id }, data });

    return 'updated';
  }

  await tx.entity.create({ data });

  return 'created';
};

type SearchExtras = Omit<
  EntityDocument,
  'id' | 'name' | 'description' | 'entityType' | 'memberOf' | 'rootCollection'
>;

const searchDocument = (
  entity: Prisma.EntityCreateInput,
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

const processEntity = async (
  entity: CrateEntity,
  metadataPath: string,
  rootCollectionId: string,
  parentId: string | null,
  stats: ImportStats,
  progress?: ImportProgress,
): Promise<void> => {
  progress?.setCurrentItem?.(`Entity: ${entity.name || entity.id}`);
  const entityId = entity.id;

  try {
    const entityData: Prisma.EntityCreateInput = {
      id: entityId,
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
    const originatedOn = searchDate(indexData?.originatedOn);
    const doc = searchDocument(entityData, {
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
    });

    const change = await prisma.$transaction(async (tx) => {
      const result = await upsertEntity(tx, entityData);
      await search.index([doc], { tx });

      return result;
    });
    stats[change === 'created' ? 'entitiesCreated' : 'entitiesUpdated']++;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    stats.errors.push(`Entity ${entityId}: ${message}`);
  } finally {
    progress?.tickProcessed?.();
  }

  for (const file of entity.mediaFiles) {
    await processFile(file, rootCollectionId, entityId, stats, progress);
  }

  for (const child of entity.children) {
    await processEntity(
      child,
      metadataPath,
      rootCollectionId,
      entityId,
      stats,
      progress,
    );
  }
};

const processFile = async (
  file: MediaFile,
  rootCollectionId: string,
  parentEntityId: string,
  stats: ImportStats,
  progress?: ImportProgress,
): Promise<void> => {
  progress?.setCurrentItem?.(`File: ${file.name || file.id}`);
  try {
    // Skip files that don't exist on disk
    let fileSize: number;
    try {
      const fileStat = await stat(file.path);
      fileSize = file.contentSize || fileStat.size;
    } catch {
      stats.filesSkipped++;

      return;
    }

    // Also create an Entity record for the file (MediaObject)
    const mediaType = file.encodingFormat || 'application/octet-stream';
    const virtualRoCrate = {
      '@context': [
        'https://w3id.org/ro/crate/1.2-DRAFT/context',
        { '@vocab': 'http://schema.org/' },
        'http://purl.archive.org/language-data-commons/context.json',
        {
          Geometry: 'http://www.opengis.net/ont/geosparql#Geometry',
          asWKT: 'http://www.opengis.net/ont/geosparql#asWKT',
        },
        'https://w3id.org/ldac/context',
      ],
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

    const entityData: Prisma.EntityCreateInput = {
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

    const fileData: Prisma.FileCreateInput = {
      entity: { connect: { id: file.id } },
      filename: file.name,
      mediaType,
      size: BigInt(fileSize),
      meta: {
        storagePath: storagePath(file.path),
      },
    };

    const doc = searchDocument(entityData, {
      type: ['File'],
      mediaType: [mediaType],
    });

    const [entityChange, fileChange] = await prisma.$transaction(async (tx) => {
      const entityResult = await upsertEntity(tx, entityData);

      const existingFile = await tx.file.findUnique({
        where: { id: file.id },
        select: { id: true },
      });
      if (existingFile) {
        await tx.file.update({ where: { id: file.id }, data: fileData });
      } else {
        await tx.file.create({ data: fileData });
      }

      await search.index([doc], { tx });

      return [entityResult, existingFile ? 'updated' : 'created'] as const;
    });

    stats[entityChange === 'created' ? 'entitiesCreated' : 'entitiesUpdated']++;
    stats[fileChange === 'created' ? 'filesCreated' : 'filesUpdated']++;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    stats.errors.push(`File ${file.id}: ${message}`);
  } finally {
    progress?.tickProcessed?.();
  }
};

const processCrate = async (
  crate: RoCrateInfo,
  basePath: string,
  parentId: string | null,
  stats: ImportStats,
  progress?: ImportProgress,
): Promise<void> => {
  progress?.setCurrentItem?.(
    `Preparing crate: ${crate.rootEntity.name || crate.rootEntity.id}`,
  );

  const driveCratePath = path.join(basePath, crate.path);

  let metadataPath: string;
  try {
    metadataPath = storagePath(
      path.join(driveCratePath, crate.metadataFilename),
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    stats.errors.push(`Crate ${crate.rootEntity.id}: ${message}`);

    return;
  }

  await checkCrateFiles(driveCratePath, crate.metadataFilename, stats);

  await processEntity(
    crate.rootEntity,
    metadataPath,
    crate.rootEntity.id,
    parentId,
    stats,
    progress,
  );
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
