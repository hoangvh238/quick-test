export const DEFAULT_THUMBNAIL = '/images/default-thumbnail.svg';

// A URL never starts with these, so anything else is not worth parsing —
// keeps a legitimate "123" from being turned into a number and lost.
const JSON_PREFIXES = ['[', '"'] as const;
const MAX_UNWRAP_DEPTH = 2;

function resolve(value: unknown, depth: number): string | null {
  if (Array.isArray(value)) {
    // First *usable* entry, not [0]: a leading blank is common upstream.
    for (const entry of value) {
      const resolved = resolve(entry, depth);
      if (resolved) return resolved;
    }
    return null;
  }

  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (depth < MAX_UNWRAP_DEPTH && JSON_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
    try {
      return resolve(JSON.parse(trimmed), depth + 1);
    } catch {
      return null;
    }
  }

  return trimmed;
}

export function parseThumbnailUrl(value: string | string[] | null | undefined): string {
  return resolve(value, 0) ?? DEFAULT_THUMBNAIL;
}
