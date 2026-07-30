import { vi } from 'vitest';
import type { Pagination, Video } from '@/types/video';

/** Minimal valid video row. Override anything you need per test. */
export function video(overrides: Partial<Video> = {}): Video {
  return {
    id: 'v1',
    creator_id: 'c1',
    title: 'A video',
    thumbnail_url: null,
    view_count: 100,
    created_at: '2026-07-29T09:12:00',
    games: ['zelda'],
    creator: { id: 'c1', channel_name: 'TestChannel', full_name: null, avatar_url: null },
    ...overrides,
  };
}

export function okResponse(videos: Video[], pagination: Partial<Pagination> = {}): Response {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      success: true,
      data: videos,
      pagination: {
        page: 1,
        limit: 6,
        total: videos.length,
        totalPages: 1,
        hasMore: false,
        ...pagination,
      },
      timestamp: '2026-07-30T00:00:00Z',
    }),
  } as unknown as Response;
}

/**
 * The upstream failure shape: HTTP 500 with `error` as an OBJECT.
 * Rendering it naively is what produced "[object Object]" in production.
 */
export function errorResponse(): Response {
  return {
    ok: false,
    status: 500,
    json: async () => ({
      success: false,
      error: { code: 'UPSTREAM_FAILED', message: 'Search backend unavailable' },
      timestamp: '2026-07-30T00:00:00Z',
    }),
  } as unknown as Response;
}

/** A request that never settles — use it to observe the loading state. */
export function pendingResponse(): Promise<Response> {
  return new Promise<Response>(() => {});
}

/**
 * Stubs `globalThis.fetch` with a queue of steps, one per call. Extra calls fall
 * back to an empty success body. Returns the recorded request URLs.
 */
export function stubFetchQueue(steps: Array<() => Promise<Response> | Response>) {
  const calls: string[] = [];
  const queue = [...steps];

  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    calls.push(typeof input === 'string' ? input : String(input));
    const step = queue.shift();
    return step ? step() : okResponse([]);
  });

  vi.stubGlobal('fetch', fetchMock);
  return { calls, fetchMock };
}
