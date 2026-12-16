import type { CreateAPIPageOptions } from 'fumadocs-openapi/ui/base';
import mediaTypes from './media-types.generated.json';

// Sends the file or text as it is. Code samples leave the body out.
type MediaAdapter = NonNullable<CreateAPIPageOptions['mediaAdapters']>[string];

const rawBody: MediaAdapter = {
  encode: ({ body }) =>
    body instanceof Blob || typeof body === 'string' ? body : JSON.stringify(body),
  generateExample: () => undefined,
};

// fumadocs-openapi fails the build on a request media type it has no adapter for.
export const mediaAdapters: Record<string, MediaAdapter> = Object.fromEntries(
  mediaTypes.map((type) => [type, rawBody]),
);
