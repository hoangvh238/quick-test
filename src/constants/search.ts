function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

export const SEARCH_API_ROUTE = '/api/videos';

/** Wire names owned by the API. */
export const SEARCH_PARAM = {
  query: 'q',
  page: 'page',
  limit: 'limit',
  gameIds: 'game_ids',
} as const;

export const SEARCH_LIMITS = {
  minQueryLength: 3,
  pageSize: 6,
  firstPage: 1,
} as const;

// Derived, not a second 6: the placeholder grid has to be exactly as tall as
// the real one or the page jumps when data lands.
export const SKELETON_COUNT = SEARCH_LIMITS.pageSize;

export const SEARCH_INPUT_DEBOUNCE_MS = 250;

export const SEARCH_TEST_ID = {
  idleHint: 'idle-hint',
  shortQueryHint: 'short-query-hint',
  skeletonCard: 'skeleton-card',
  error: 'search-error',
  emptyResults: 'empty-results',
  resultsHeading: 'results-heading',
  pagination: 'pagination',
  gameChips: 'game-chips',
} as const;

export const SEARCH_COPY = {
  idleHint: 'Enter a search query to find videos',
  shortQueryHint: `Please enter at least ${SEARCH_LIMITS.minQueryLength} characters to search`,
  retry: 'Retry',
  previous: 'Previous',
  next: 'Next',
  resultsLabel: 'Search results',
  filterLabel: 'Filter by game',
  networkError: 'Could not reach the search service. Check your connection and try again.',
  malformedError: 'The search service returned an unexpected response.',
  emptyResults: (query: string) => `No results found for "${query}"`,
  resultsHeading: (query: string, total: number) =>
    `Search results for "${query}" (${total} ${plural(total, 'result')})`,
  pagePosition: (page: number, totalPages: number) => `Page ${page} of ${totalPages}`,
} as const;
