import { SEARCH_API_ROUTE, SEARCH_COPY, SEARCH_PARAM } from '@/constants/search';
import type { Pagination, Video, VideoCreator } from '@/types/video';

export interface VideoSearchRequest {
  query: string;
  page: number;
  limit: number;
  gameIds: readonly string[];
}

export interface VideoSearchResult {
  videos: Video[];
  pagination: Pagination;
}

export type VideoSearchErrorCode = 'UPSTREAM' | 'MALFORMED_RESPONSE' | 'NETWORK';

/** Carries a message that is safe to render. */
export class VideoSearchError extends Error {
  readonly code: VideoSearchErrorCode;

  constructor(code: VideoSearchErrorCode, message: string) {
    super(message);
    this.name = 'VideoSearchError';
    this.code = code;
  }
}

export function buildVideoSearchUrl({ query, page, limit, gameIds }: VideoSearchRequest): string {
  const params = new URLSearchParams();
  params.set(SEARCH_PARAM.query, query);
  params.set(SEARCH_PARAM.page, String(page));
  params.set(SEARCH_PARAM.limit, String(limit));
  // Repeated key, not a comma-joined list — that is what the route reads with
  // getAll, and it survives ids containing a comma.
  for (const gameId of gameIds) params.append(SEARCH_PARAM.gameIds, gameId);

  return `${SEARCH_API_ROUTE}?${params.toString()}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function asFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

// `error` is an object on this route and a plain string on others, so both.
function readErrorMessage(body: unknown): string | null {
  if (!isRecord(body)) return null;

  const { error } = body;
  if (typeof error === 'string') return error.trim() || null;
  if (isRecord(error)) return asString(error.message)?.trim() || null;

  return asString(body.message)?.trim() || null;
}

function parseCreator(value: unknown): VideoCreator | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  if (!id) return null;

  return {
    id,
    channel_name: asString(value.channel_name),
    full_name: asString(value.full_name),
    avatar_url: asString(value.avatar_url),
  };
}

function parseThumbnailField(value: unknown): string | string[] | null {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.filter((entry): entry is string => typeof entry === 'string');
  }
  return null;
}

// Only id and title are load-bearing; the rest is normalised to a safe default
// so losing one field never loses the whole row.
function parseVideo(value: unknown): Video | null {
  if (!isRecord(value)) return null;

  const id = asString(value.id);
  const title = asString(value.title);
  if (!id || !title) return null;

  return {
    id,
    title,
    creator_id: asString(value.creator_id),
    thumbnail_url: parseThumbnailField(value.thumbnail_url),
    view_count: asFiniteNumber(value.view_count) ?? 0,
    created_at: asString(value.created_at) ?? '',
    games: Array.isArray(value.games)
      ? value.games.filter((game): game is string => typeof game === 'string')
      : [],
    creator: parseCreator(value.creator),
  };
}

function parsePagination(value: unknown, fallbackTotal: number, limit: number): Pagination | null {
  if (!isRecord(value)) return null;

  const page = asFiniteNumber(value.page);
  const totalPages = asFiniteNumber(value.totalPages);
  if (page === null || totalPages === null) return null;

  return {
    page,
    limit: asFiniteNumber(value.limit) ?? limit,
    total: asFiniteNumber(value.total) ?? fallbackTotal,
    totalPages,
    // Derived, not trusted: hasMore and totalPages have disagreed before and
    // Next must not dead-end on a page that does not exist.
    hasMore:
      typeof value.hasMore === 'boolean' ? value.hasMore && page < totalPages : page < totalPages,
  };
}

function parseSuccessBody(body: unknown, limit: number): VideoSearchResult | null {
  if (!isRecord(body) || body.success !== true || !Array.isArray(body.data)) return null;

  // Drop unusable rows rather than fail the page. Counts come from
  // pagination.total, so the heading stays truthful.
  const videos = body.data.map(parseVideo).filter((video): video is Video => video !== null);
  const pagination = parsePagination(body.pagination, videos.length, limit);
  if (!pagination) return null;

  return { videos, pagination };
}

/**
 * `Response.json()` is `any`, so the body is taken as `unknown` and narrowed by
 * hand. A cast here would let any upstream change through the type system and
 * blow up in render instead. This parser stands in for a zod schema.
 */
export async function fetchVideoSearch(
  request: VideoSearchRequest,
  signal?: AbortSignal,
): Promise<VideoSearchResult> {
  let response: Response;

  try {
    response = await fetch(buildVideoSearchUrl(request), { signal });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new VideoSearchError('NETWORK', SEARCH_COPY.networkError);
  }

  const body: unknown = await response.json().catch(() => null);

  // A 200 carrying success:false is still a failure — status codes and envelope
  // flags have drifted apart on this API before.
  if (!response.ok || (isRecord(body) && body.success === false)) {
    throw new VideoSearchError('UPSTREAM', readErrorMessage(body) ?? SEARCH_COPY.networkError);
  }

  const result = parseSuccessBody(body, request.limit);
  if (!result) throw new VideoSearchError('MALFORMED_RESPONSE', SEARCH_COPY.malformedError);

  return result;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

/** Only our own errors carry copy that is safe to show a user. */
export function toDisplayMessage(error: unknown): string {
  return error instanceof VideoSearchError ? error.message : SEARCH_COPY.networkError;
}
