export const DEFAULT_THUMBNAIL = '/images/default-thumbnail.svg';

/**
 * TASK 1 — implement this.
 *
 * The API's `thumbnail_url` is not reliably a string. Normalise every shape it
 * can return into one usable URL, falling back to DEFAULT_THUMBNAIL.
 *
 * The rules are specified by `unit/parse-thumbnail-url.unit.test.ts` — read the
 * test file, then make it pass. Run it with:
 *
 *   pnpm test parse-thumbnail-url
 */
export function parseThumbnailUrl(value: string | string[] | null | undefined): string {
  void value;
  throw new Error('parseThumbnailUrl is not implemented');
}
