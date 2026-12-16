import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareRawUploads } from './raw-uploads.mjs';

test('finds referenced raw uploads and leaves text/plain alone', () => {
  const spec = {
    servers: [{ url: '/v1' }],
    paths: {
      '/up': { post: { requestBody: { $ref: '#/components/requestBodies/Up' } } },
      '/note': { put: { requestBody: { content: { 'text/plain': {} } } } },
    },
    components: { requestBodies: { Up: { content: { 'image/png': {}, 'image/jpeg': {} } } } },
  };
  assert.deepEqual(prepareRawUploads(spec, 'https://x.test/v1/openapi.json'), ['image/jpeg', 'image/png']);
  assert.match(spec.paths['/up'].post['x-codeSamples'][0].source, /"https:\/\/x\.test\/v1\/up"[\s\S]*--data-binary @file\.png/);
  assert.equal(spec.paths['/note'].put['x-codeSamples'], undefined);
});
