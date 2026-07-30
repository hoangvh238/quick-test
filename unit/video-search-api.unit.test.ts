import { afterEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_COPY } from '@/constants/search';
import {
  buildVideoSearchUrl,
  fetchVideoSearch,
  VideoSearchError,
  type VideoSearchRequest,
} from '@/lib/video-search-api';

/**
 * Tests I added — the transport layer is where the two production bugs in this
 * exercise actually live ("[object Object]", broken images), so it gets covered
 * on its own rather than only through the component.
 */
const REQUEST: VideoSearchRequest = { query: 'zelda', page: 2, limit: 6, gameIds: ['zelda'] };

function stubFetch(response: unknown) {
  const fetchMock = vi.fn(async () => response as Response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function jsonResponse(body: unknown, { ok = true, status = 200 } = {}) {
  return { ok, status, json: async () => body };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('buildVideoSearchUrl', () => {
  it('repeats game_ids instead of joining them', () => {
    const url = new URL(
      buildVideoSearchUrl({ ...REQUEST, gameIds: ['zelda', 'minecraft'] }),
      'http://test.local',
    );

    expect(url.searchParams.getAll('game_ids')).toEqual(['zelda', 'minecraft']);
    expect(url.searchParams.get('q')).toBe('zelda');
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('limit')).toBe('6');
  });

  it('omits the param entirely when nothing is selected', () => {
    const url = new URL(buildVideoSearchUrl({ ...REQUEST, gameIds: [] }), 'http://test.local');
    expect(url.searchParams.has('game_ids')).toBe(false);
  });
});

describe('fetchVideoSearch', () => {
  it('surfaces the message from the object error shape', async () => {
    stubFetch(
      jsonResponse(
        { success: false, error: { code: 'UPSTREAM_FAILED', message: 'Search backend unavailable' } },
        { ok: false, status: 500 },
      ),
    );

    await expect(fetchVideoSearch(REQUEST)).rejects.toThrow('Search backend unavailable');
  });

  it('also accepts the string error shape used by other routes', async () => {
    stubFetch(jsonResponse({ success: false, error: 'Rate limited' }, { ok: false, status: 429 }));

    await expect(fetchVideoSearch(REQUEST)).rejects.toThrow('Rate limited');
  });

  it('treats an HTTP 200 carrying success:false as a failure', async () => {
    stubFetch(jsonResponse({ success: false, error: { code: 'X', message: 'Soft failure' } }));

    await expect(fetchVideoSearch(REQUEST)).rejects.toThrow('Soft failure');
  });

  it('falls back to safe copy when the failure body has no message', async () => {
    stubFetch(jsonResponse('<html>gateway</html>', { ok: false, status: 502 }));

    await expect(fetchVideoSearch(REQUEST)).rejects.toThrow(SEARCH_COPY.networkError);
  });

  it('rejects a body that does not match the contract', async () => {
    stubFetch(jsonResponse({ success: true, data: [] }));

    await expect(fetchVideoSearch(REQUEST)).rejects.toMatchObject({
      code: 'MALFORMED_RESPONSE',
      message: SEARCH_COPY.malformedError,
    });
  });

  it('drops an unusable row instead of failing the whole page', async () => {
    stubFetch(
      jsonResponse({
        success: true,
        data: [{ id: 'v1', title: 'Good row' }, { title: 'No id' }],
        pagination: { page: 1, limit: 6, total: 2, totalPages: 1, hasMore: false },
      }),
    );

    const result = await fetchVideoSearch(REQUEST);

    expect(result.videos.map((v) => v.id)).toEqual(['v1']);
    // The count still comes from the API, so the heading stays truthful.
    expect(result.pagination.total).toBe(2);
  });

  it('never lets hasMore point past the last page', async () => {
    stubFetch(
      jsonResponse({
        success: true,
        data: [{ id: 'v1', title: 'Row' }],
        pagination: { page: 3, limit: 6, total: 14, totalPages: 3, hasMore: true },
      }),
    );

    const result = await fetchVideoSearch(REQUEST);
    expect(result.pagination.hasMore).toBe(false);
  });

  it('does not leak a transport error to the user', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );

    const error = await fetchVideoSearch(REQUEST).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(VideoSearchError);
    expect((error as VideoSearchError).message).toBe(SEARCH_COPY.networkError);
  });
});
