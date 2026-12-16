// Shared by the generator, the page and the test, so all three read media types alike.

/** @param {string} type e.g. "Image/PNG; charset=binary" becomes "image/png" */
export const mediaType = (type) => type.split(';')[0].trim().toLowerCase();

/**
 * @param {Record<string, unknown> | undefined} content a requestBody's content
 * @param {Record<string, unknown>} rawTypes keyed by normalized media type
 */
export const isRawUpload = (content, rawTypes) =>
  Object.keys(content ?? {}).some((type) => Object.hasOwn(rawTypes, mediaType(type)));
