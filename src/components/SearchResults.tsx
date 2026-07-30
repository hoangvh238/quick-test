'use client';

import type { ReactElement } from 'react';
import PaginationControls from '@/components/search/PaginationControls';
import ResultsGrid from '@/components/search/ResultsGrid';
import SearchErrorNotice from '@/components/search/SearchErrorNotice';
import SearchNotice from '@/components/search/SearchNotice';
import SkeletonGrid from '@/components/search/SkeletonGrid';
import { SEARCH_COPY, SEARCH_TEST_ID } from '@/constants/search';
import { useVideoSearch } from '@/hooks/use-video-search';

export interface SearchResultsProps {
  /** Raw value from the search input — may be empty or whitespace-padded. */
  query: string;
  gameIds?: readonly string[];
}

/**
 * A pure function of the state `useVideoSearch` returns, which is what makes
 * the states exclusive by construction rather than by discipline.
 */
export default function SearchResults({ query, gameIds }: SearchResultsProps) {
  const { state, retry, goToPreviousPage, goToNextPage } = useVideoSearch({ query, gameIds });

  // Exhaustive: adding a state is a compile error until it is rendered here.
  function renderState(): ReactElement {
    switch (state.kind) {
      case 'idle':
        return <SearchNotice testId={SEARCH_TEST_ID.idleHint} message={SEARCH_COPY.idleHint} />;

      case 'query-too-short':
        return (
          <SearchNotice
            testId={SEARCH_TEST_ID.shortQueryHint}
            message={SEARCH_COPY.shortQueryHint}
          />
        );

      case 'loading':
        return <SkeletonGrid />;

      case 'error':
        return <SearchErrorNotice message={state.message} onRetry={retry} />;

      case 'empty':
        return (
          <SearchNotice
            testId={SEARCH_TEST_ID.emptyResults}
            message={SEARCH_COPY.emptyResults(state.query)}
          />
        );

      case 'results':
        return (
          <div className="flex flex-col gap-6">
            <h2
              data-testid={SEARCH_TEST_ID.resultsHeading}
              className="text-sm font-medium text-gray-700"
            >
              {/* Total across all pages, not the size of this page. */}
              {SEARCH_COPY.resultsHeading(state.query, state.pagination.total)}
            </h2>

            <ResultsGrid videos={state.videos} />

            <PaginationControls
              pagination={state.pagination}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          </div>
        );
    }
  }

  return (
    <section className="w-full" aria-busy={state.kind === 'loading'}>
      {renderState()}
    </section>
  );
}
