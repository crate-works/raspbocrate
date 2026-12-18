import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mediaFilePath } from './filePath.ts';

const resolve = (part: { '@id': string; name: string; filename?: string }) =>
  mediaFilePath('/drive/col', part);

test('uses filename when there is one', () => {
  assert.equal(
    resolve({
      '@id': 'https://catalog.example.org/repository/X/1/X-1-a.wav',
      name: 'Interview with elder',
      filename: 'X-1-a.wav',
    }),
    '/drive/col/X-1-a.wav',
  );
});

test('uses a relative @id as the path, not the name', () => {
  assert.equal(
    resolve({
      '@id': 'recordings/a%20b.wav',
      name: 'Interview with elder',
    }),
    '/drive/col/recordings/a b.wav',
  );
});

test("uses the last segment of a URL @id's path", () => {
  assert.equal(
    resolve({
      '@id': 'http://example.org/repository/NT3/Apostols/NT3%20image.pdf',
      name: 'Scanned pages',
    }),
    '/drive/col/NT3 image.pdf',
  );
});

test('uses an @id as written when its percent-encoding is malformed', () => {
  assert.equal(
    resolve({ '@id': 'a%zz.wav', name: 'Song' }),
    '/drive/col/a%zz.wav',
  );
});

test('gives no path when there is nothing to go on', () => {
  assert.equal(
    resolve({ '@id': 'http://example.org/', name: 'Song' }),
    undefined,
  );
});

test('falls back to the last segment of a URL @id it cannot parse', () => {
  assert.equal(
    resolve({ '@id': 'http://exa mple.org/a%20b.wav', name: 'Song' }),
    '/drive/col/a b.wav',
  );
});

test('gives no path for an @id or filename outside the crate', () => {
  assert.equal(
    resolve({ '@id': '../OTHER/secret.wav', name: 'Song' }),
    undefined,
  );
  assert.equal(
    resolve({ '@id': '%2e%2e%2fOTHER%2fsecret.wav', name: 'Song' }),
    undefined,
  );
  assert.equal(
    resolve({ '@id': 'a.wav', name: 'Song', filename: '../../etc/passwd' }),
    undefined,
  );
  assert.equal(resolve({ '@id': './', name: 'Song' }), undefined);
});

test('ignores a filename that is not a string', () => {
  assert.equal(
    mediaFilePath('/drive/col', {
      '@id': 'a.wav',
      filename: ['b.wav', 'c.wav'],
    }),
    '/drive/col/a.wav',
  );
});
