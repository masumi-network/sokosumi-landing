import type { CreateAPIPageOptions } from 'fumadocs-openapi/ui/base';
import mediaTypes from './media-types.generated.json';

type MediaAdapter = NonNullable<CreateAPIPageOptions['mediaAdapters']>[string];

// Only tells the page these types exist: their code samples are written by
// scripts/sokosumi/raw-uploads.mjs and they have no playground.
const rawBody: MediaAdapter = {
  encode: ({ body }) => body as BodyInit,
  generateExample: () => undefined,
};

// fumadocs-openapi fails the build on a request media type it has no adapter for.
export const mediaAdapters: Record<string, MediaAdapter> = Object.fromEntries(
  mediaTypes.map((type) => [type, rawBody]),
);
