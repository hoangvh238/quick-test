/**
 * Trimmed-down mirror of the real ZypZap API video shape.
 *
 * Note `thumbnail_url`: the upstream column is inconsistent, so the API can hand
 * you a plain URL, a real array, a JSON-stringified array, an empty array, or
 * null. Do not assume it is a string.
 */
export interface VideoCreator {
  id: string;
  channel_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

export interface Video {
  id: string;
  creator_id: string | null;
  title: string;
  thumbnail_url: string | string[] | null;
  view_count: number;
  created_at: string;
  games: string[];
  creator: VideoCreator | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

/** Success body returned by GET /api/videos. */
export interface VideoSearchResponse {
  success: true;
  data: Video[];
  pagination: Pagination;
  timestamp: string;
}

/**
 * Failure body returned by GET /api/videos.
 * `error` is an OBJECT here — the upstream Fastify API shape. Some other routes
 * in the real codebase return it as a plain string instead.
 */
export interface VideoSearchErrorResponse {
  success: false;
  error: { code: string; message: string } | string;
  timestamp: string;
}
