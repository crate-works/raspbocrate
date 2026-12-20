import assert from 'node:assert/strict';
import { test } from 'node:test';
import { annotationLinks } from './annotations.ts';

const audio = 'https://catalog.example.org/repository/X/1/X-1-A.mp3';
const eaf = 'https://catalog.example.org/repository/X/1/X-1-A.eaf';

test('keeps links to transcripts, with their filenames', () => {
  assert.deepEqual(
    annotationLinks({
      hasAnnotation: [
        { '@id': eaf, filename: 'X-1-A.eaf', name: 'Transcript' },
      ],
    }),
    { hasAnnotation: [{ '@id': eaf, filename: 'X-1-A.eaf' }] },
  );
});

test('keeps a single link back to the media', () => {
  assert.deepEqual(annotationLinks({ annotationOf: { '@id': audio } }), {
    annotationOf: [{ '@id': audio }],
  });
});

test('adds nothing when there are no links', () => {
  assert.deepEqual(annotationLinks({}), {});
});
