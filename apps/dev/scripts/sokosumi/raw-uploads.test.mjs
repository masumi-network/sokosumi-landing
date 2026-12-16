import assert from 'node:assert/strict';
import test from 'node:test';
import { isRawUpload } from '../../lib/raw-upload.mjs';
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

test('samples carry required parameters', () => {
  const spec = {
    paths: {
      '/drive/{id}': {
        parameters: [{ name: 'id', in: 'path', required: true }],
        post: {
          parameters: [
            { $ref: '#/components/parameters/Filename' },
            { name: 'x-kind', in: 'header', required: true, schema: { enum: ['a'] } },
            { name: 'note', in: 'query' },
          ],
          requestBody: { content: { 'Image/PNG; q=1': {} } },
        },
      },
    },
    components: { parameters: { Filename: { name: 'filename', in: 'query', required: true } } },
  };
  assert.deepEqual(prepareRawUploads(spec, 'https://x.test/openapi.json'), ['image/png']);
  for (const { source } of spec.paths['/drive/{id}'].post['x-codeSamples'].slice(0, 3)) {
    assert.ok(source.includes('https://x.test/drive/YOUR_id?filename=file.png"'), source);
    assert.match(source, /x-kind"?: "?a/);
    assert.ok(!source.includes('note='), source);
  }
});

test('a parameterized or mixed-case type still counts as a raw upload', () => {
  const raw = { 'image/png': {} };
  assert.ok(isRawUpload({ 'Image/PNG; charset=binary': {} }, raw));
  assert.ok(!isRawUpload({ 'application/json': {} }, raw));
});
