import { readFile } from 'node:fs/promises';
import { isMediaType } from '@raspbocrate/search';
import type { MetadataDelivery, MetadataSource } from 'arocapi';

type Reference = { '@id'?: string };
type GraphEntry = Reference & {
  '@type'?: string | string[];
  hasPart?: Reference | Reference[];
};
type Crate = { '@graph': GraphEntry[] };

type FilesWithRows = (ids: string[]) => Promise<Set<string>>;

const asCrate = (value: unknown): Crate | null =>
  Array.isArray((value as Crate | null)?.['@graph']) ? (value as Crate) : null;

const parse = (text: string): Crate | null => {
  try {
    return asCrate(JSON.parse(text));
  } catch {
    return null;
  }
};

const readCrate = async (delivery: MetadataDelivery): Promise<Crate | null> => {
  if (delivery.type === 'json') {
    return asCrate(delivery.value);
  }

  if (delivery.type === 'path') {
    return parse(await readFile(delivery.path, 'utf-8'));
  }

  return null;
};

const partsOf = (entry: GraphEntry): Reference[] =>
  [entry.hasPart ?? []].flat();

const withoutMissing = (crate: Crate, missing: Set<string>): Crate => ({
  ...crate,
  '@graph': crate['@graph']
    .filter((entry) => !missing.has(entry['@id'] ?? ''))
    .map((entry) => {
      const kept = partsOf(entry).filter(
        (part) => !missing.has(part?.['@id'] ?? ''),
      );
      if (kept.length === partsOf(entry).length) {
        return entry;
      }

      const { hasPart: _, ...rest } = entry;

      return kept.length > 0 ? { ...rest, hasPart: kept } : rest;
    }),
});

const filePartIds = (crate: Crate): string[] => {
  const files = new Set(
    crate['@graph']
      .filter((entry) => isMediaType(entry['@type']))
      .flatMap((entry) => entry['@id'] ?? []),
  );

  return [
    ...new Set(
      crate['@graph']
        .flatMap(partsOf)
        .flatMap((part) => part?.['@id'] ?? [])
        .filter((id) => files.has(id)),
    ),
  ];
};

export const onlyFilesOnTheDrive =
  (source: MetadataSource, filesWithRows: FilesWithRows): MetadataSource =>
  async (entity, context) => {
    const delivery = await source(entity, context);
    const crate = delivery && (await readCrate(delivery));
    if (!delivery || !crate) {
      return delivery;
    }

    const fileIds = filePartIds(crate);
    const withRows = await filesWithRows(fileIds);
    const missing = new Set(fileIds.filter((id) => !withRows.has(id)));
    if (missing.size === 0) {
      return delivery;
    }

    return { type: 'json', value: withoutMissing(crate, missing) };
  };
