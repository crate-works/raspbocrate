import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import type { MetadataSource } from 'arocapi';
import { onlyFilesOnTheDrive } from './metadata.ts';

const item = 'https://example.org/COLL/001';
const present = `${item}/present.wav`;
const missing = `${item}/missing.wav`;
const other = `${item}/other.wav`;

const crate = {
  '@context': 'https://w3id.org/ro/crate/1.1/context',
  '@graph': [
    {
      '@id': 'ro-crate-metadata.json',
      '@type': 'CreativeWork',
      about: { '@id': item },
    },
    {
      '@id': item,
      '@type': ['Dataset', 'RepositoryObject'],
      name: 'Test item',
      hasPart: [{ '@id': missing }, { '@id': present }, { '@id': other }],
      contributor: { '@id': '#someone' },
    },
    { '@id': present, '@type': 'File', name: 'present.wav' },
    { '@id': missing, '@type': 'AudioObject', name: 'missing.wav' },
    { '@id': other, '@type': ['File', 'AudioObject'], name: 'other.wav' },
    { '@id': '#someone', '@type': 'Person', name: 'Someone' },
  ],
};

const context = {} as Parameters<MetadataSource>[1];
const entity = {} as Parameters<MetadataSource>[0];

let dir: string;
let cratePath: string;
const original = JSON.stringify(crate, null, 2);

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'raspbocapi-metadata-'));
  cratePath = path.join(dir, 'ro-crate-metadata.json');
  await writeFile(cratePath, original);
});

after(async () => {
  await rm(dir, { recursive: true });
});

const fromDrive: MetadataSource = () => ({
  type: 'path',
  path: cratePath,
  contentLength: original.length,
  etag: '"drive"',
});

const withRows =
  (rows: string[]) =>
  async (ids: string[]): Promise<Set<string>> =>
    new Set(ids.filter((id) => rows.includes(id)));

describe('onlyFilesOnTheDrive', () => {
  it('drops files with no file row from the graph and from hasPart, keeping the order', async () => {
    const source = onlyFilesOnTheDrive(fromDrive, withRows([present, other]));

    const delivery = await source(entity, context);

    assert.equal(delivery?.type, 'json');
    const value = (delivery as { value: typeof crate }).value;
    const ids = value['@graph'].map((e) => e['@id']);
    assert.deepEqual(ids, [
      'ro-crate-metadata.json',
      item,
      present,
      other,
      '#someone',
    ]);
    assert.deepEqual(value['@graph'][1].hasPart, [
      { '@id': present },
      { '@id': other },
    ]);
    assert.deepEqual(value['@graph'][1].contributor, { '@id': '#someone' });
  });

  for (const hasPart of [{ '@id': missing }, [{ '@id': missing }]]) {
    it(`removes a hasPart of ${JSON.stringify(hasPart)} once its file is gone`, async () => {
      const single = {
        ...crate,
        '@graph': [
          { '@id': item, '@type': 'Dataset', hasPart },
          { '@id': missing, '@type': 'File' },
        ],
      };
      const source = onlyFilesOnTheDrive(
        () => ({ type: 'json', value: single }),
        withRows([]),
      );

      const delivery = await source(entity, context);

      assert.deepEqual((delivery as { value: unknown }).value, {
        ...crate,
        '@graph': [{ '@id': item, '@type': 'Dataset' }],
      });
    });
  }

  it('leaves media that no hasPart names', async () => {
    const logo = {
      ...crate,
      '@graph': [
        { '@id': item, '@type': 'Dataset', image: { '@id': 'logo.png' } },
        { '@id': 'logo.png', '@type': 'ImageObject' },
      ],
    };
    const delivery = { type: 'json', value: logo } as const;
    const source = onlyFilesOnTheDrive(() => delivery, withRows([]));

    assert.equal(await source(entity, context), delivery);
  });

  it('serves a crate it cannot read as it is', async () => {
    const broken = {
      ...(await fromDrive(entity, context)),
      path: import.meta.filename,
    };
    const source = onlyFilesOnTheDrive(
      () => broken as Awaited<ReturnType<MetadataSource>>,
      withRows([]),
    );

    assert.equal(await source(entity, context), broken);
  });

  it('serves the drive file unchanged when every file has a row', async () => {
    const source = onlyFilesOnTheDrive(
      fromDrive,
      withRows([present, missing, other]),
    );

    const delivery = await source(entity, context);

    assert.deepEqual(delivery, await fromDrive(entity, context));
  });

  it('never writes to the drive', async () => {
    const source = onlyFilesOnTheDrive(fromDrive, withRows([]));

    await source(entity, context);

    assert.equal(await readFile(cratePath, 'utf-8'), original);
  });

  it('passes on a missing crate, so the generated one can take over', async () => {
    const source = onlyFilesOnTheDrive(() => null, withRows([]));

    assert.equal(await source(entity, context), null);
  });
});
