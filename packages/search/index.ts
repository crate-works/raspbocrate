import type { FieldDeclarations, SearchDocument } from 'arocapi';
import { PostgresBackend, type PostgresClient } from 'arocapi/search/postgres';

export const fields = {
  name: { type: 'text', weight: 2, advanced: true, label: 'Name' },
  description: { type: 'text', advanced: true, label: 'Description' },
  entityType: { type: 'keyword', facet: true, label: 'Entity Type' },
  memberOf: { type: 'keyword', filter: true, label: 'Member Of' },
  rootCollection: { type: 'keyword', facet: true, label: 'Collection' },
  collector_name: { type: 'keyword', facet: true, label: 'Collector' },
  countries: {
    type: 'keyword',
    facet: true,
    advanced: true,
    label: 'Country',
  },
  originatedOn: { type: 'date', facet: true, sort: true, label: 'Date' },
  access_condition_name: { type: 'keyword', facet: true, label: 'Access' },
  inLanguage: {
    type: 'keyword',
    facet: true,
    advanced: true,
    label: 'Language',
  },
  communicationMode: {
    type: 'keyword',
    facet: true,
    label: 'Communication Mode',
  },
  type: { type: 'keyword', facet: true, label: 'Record Type' },
  mediaType: { type: 'keyword', facet: true, label: 'File Format' },
} as const satisfies FieldDeclarations;

export type EntityDocument = SearchDocument<typeof fields>;

export const isMediaType = (type: string | string[] | undefined): boolean => {
  const mediaTypes = [
    'MediaObject',
    'AudioObject',
    'VideoObject',
    'ImageObject',
    'File',
  ];
  const types = [type ?? []].flat();

  return types.some((t) => mediaTypes.includes(t));
};

export const mediaDir = process.env.MEDIA_DIR || '/media';

export const createSearch = (prisma: PostgresClient) =>
  PostgresBackend({ prisma, fields });
