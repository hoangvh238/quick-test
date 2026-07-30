'use client';

export interface SearchResultsProps {
  /** Raw value from the search input — may be empty or whitespace-padded. */
  query: string;
  /** TASK 3 — selected game ids, sent as one repeated `game_ids` param each. */
  gameIds?: string[];
}

/**
 * TASK 2 — implement this component.
 *
 * It owns the fetch against `GET /api/videos` and every UI state around it. The
 * required markup contract (test ids and exact copy) is in README.md, and it is
 * enforced by:
 *
 *   unit/search-results.states.unit.test.tsx      (task 2)
 *   unit/search-results.pagination.unit.test.tsx  (task 2, stretch)
 *
 * `src/components/VideoCard.tsx` is finished — use it as-is. You will need
 * `parseThumbnailUrl`, `formatTimeAgo`, and `resolveCreatorCard` from `src/lib`.
 */
export default function SearchResults({ query, gameIds }: SearchResultsProps) {
  void query;
  void gameIds;

  return <section className="w-full">{/* TODO */}</section>;
}
