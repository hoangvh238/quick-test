'use client';

import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { SEARCH_LIMITS } from '@/constants/search';
import {
  fetchVideoSearch,
  isAbortError,
  toDisplayMessage,
  type VideoSearchResult,
} from '@/lib/video-search-api';
import type { SearchViewState } from '@/types/search';

/** Unit separator — cannot occur in a query or a game id, so keys never collide. */
const KEY_SEPARATOR = '\u001F';
const EMPTY_GAME_IDS: readonly string[] = Object.freeze([]);

const IDLE_STATE: SearchViewState = { kind: 'idle' };
const TOO_SHORT_STATE: SearchViewState = { kind: 'query-too-short' };
const LOADING_STATE: SearchViewState = { kind: 'loading' };

// Settled states carry the request that produced them, so a late response can
// never paint results for the query the user has already moved on from.
type FetchState =
  | { status: 'idle' }
  | { status: 'settled'; requestId: string; result: VideoSearchResult }
  | { status: 'failed'; requestId: string; message: string };

type FetchAction =
  | { type: 'resolved'; requestId: string; result: VideoSearchResult }
  | { type: 'rejected'; requestId: string; message: string };

const INITIAL_FETCH_STATE: FetchState = { status: 'idle' };

interface PageState {
  searchKey: string;
  page: number;
}

function fetchReducer(_state: FetchState, action: FetchAction): FetchState {
  switch (action.type) {
    case 'resolved':
      return { status: 'settled', requestId: action.requestId, result: action.result };
    case 'rejected':
      return { status: 'failed', requestId: action.requestId, message: action.message };
  }
}

export interface UseVideoSearchOptions {
  query: string;
  gameIds?: readonly string[];
}

export interface UseVideoSearchReturn {
  state: SearchViewState;
  retry: () => void;
  goToPreviousPage: () => void;
  goToNextPage: () => void;
}

/**
 * Owns fetching, paging and cancellation. This is the shape TanStack Query
 * would give us for free; hand-rolled here, but behind a seam that would let it
 * be swapped without touching a component.
 */
export function useVideoSearch({ query, gameIds }: UseVideoSearchOptions): UseVideoSearchReturn {
  const trimmedQuery = query.trim();
  const isSearchable = trimmedQuery.length >= SEARCH_LIMITS.minQueryLength;

  // The parent hands over a new array every keystroke, so depend on the
  // selection's value, not its identity.
  const gameIdsKey = (gameIds ?? EMPTY_GAME_IDS).join(KEY_SEPARATOR);
  const stableGameIds = useMemo(
    () => (gameIdsKey ? gameIdsKey.split(KEY_SEPARATOR) : EMPTY_GAME_IDS),
    [gameIdsKey],
  );

  /** Identifies a search: changing it sends the user back to page 1. */
  const searchKey = `${trimmedQuery}${KEY_SEPARATOR}${gameIdsKey}`;

  const [retryNonce, setRetryNonce] = useState(0);
  const [pageState, setPageState] = useState<PageState>({
    searchKey,
    page: SEARCH_LIMITS.firstPage,
  });

  // Reset during render, not in an effect. In an effect this fires one request
  // for the new query on the OLD page, then a second once the reset lands: two
  // round trips and a visible flash of the wrong page.
  if (pageState.searchKey !== searchKey) {
    setPageState({ searchKey, page: SEARCH_LIMITS.firstPage });
  }
  const page = pageState.searchKey === searchKey ? pageState.page : SEARCH_LIMITS.firstPage;

  /** Identifies one request. Retry is part of it so a retry re-runs. */
  const requestId = `${searchKey}${KEY_SEPARATOR}${page}${KEY_SEPARATOR}${retryNonce}`;

  const [fetchState, dispatch] = useReducer(fetchReducer, INITIAL_FETCH_STATE);

  useEffect(() => {
    if (!isSearchable) return;

    const controller = new AbortController();
    let cancelled = false;

    void (async () => {
      try {
        const result = await fetchVideoSearch(
          { query: trimmedQuery, page, limit: SEARCH_LIMITS.pageSize, gameIds: stableGameIds },
          controller.signal,
        );
        if (!cancelled) dispatch({ type: 'resolved', requestId, result });
      } catch (error) {
        if (cancelled || isAbortError(error)) return;
        dispatch({ type: 'rejected', requestId, message: toDisplayMessage(error) });
      }
    })();

    // Abort the request and refuse the write: nothing lands after unmount, and
    // no out-of-order response overwrites a newer one.
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isSearchable, requestId, trimmedQuery, page, stableGameIds]);

  const state = useMemo<SearchViewState>(() => {
    if (trimmedQuery.length === 0) return IDLE_STATE;
    if (!isSearchable) return TOO_SHORT_STATE;
    // Not started, or settled for a request we no longer want.
    if (fetchState.status === 'idle' || fetchState.requestId !== requestId) return LOADING_STATE;
    if (fetchState.status === 'failed') return { kind: 'error', message: fetchState.message };

    const { videos, pagination } = fetchState.result;
    return videos.length === 0
      ? { kind: 'empty', query: trimmedQuery }
      : { kind: 'results', query: trimmedQuery, videos, pagination };
  }, [trimmedQuery, isSearchable, fetchState, requestId]);

  const retry = useCallback(() => setRetryNonce((nonce) => nonce + 1), []);

  const movePage = useCallback((delta: number) => {
    setPageState((current) => ({
      ...current,
      page: Math.max(SEARCH_LIMITS.firstPage, current.page + delta),
    }));
  }, []);

  const goToPreviousPage = useCallback(() => movePage(-1), [movePage]);
  const goToNextPage = useCallback(() => movePage(1), [movePage]);

  return { state, retry, goToPreviousPage, goToNextPage };
}
