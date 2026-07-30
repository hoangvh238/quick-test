import { SEARCH_COPY, SEARCH_LIMITS, SEARCH_TEST_ID } from '@/constants/search';
import type { Pagination } from '@/types/video';

interface PaginationControlsProps {
  pagination: Pagination;
  onPrevious: () => void;
  onNext: () => void;
}

const BUTTON_CLASSNAME =
  'rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 ' +
  'enabled:hover:border-zz-purple-light enabled:hover:text-zz-purple ' +
  'disabled:cursor-not-allowed disabled:opacity-40';

/** Renders nothing for a single page: a permanently disabled control is noise. */
export default function PaginationControls({
  pagination,
  onPrevious,
  onNext,
}: PaginationControlsProps) {
  const { page, totalPages, hasMore } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav
      data-testid={SEARCH_TEST_ID.pagination}
      aria-label={SEARCH_COPY.resultsLabel}
      className="flex items-center justify-center gap-4"
    >
      <button
        type="button"
        onClick={onPrevious}
        disabled={page <= SEARCH_LIMITS.firstPage}
        className={BUTTON_CLASSNAME}
      >
        {SEARCH_COPY.previous}
      </button>

      <span aria-live="polite" className="text-sm text-gray-600">
        {SEARCH_COPY.pagePosition(page, totalPages)}
      </span>

      <button type="button" onClick={onNext} disabled={!hasMore} className={BUTTON_CLASSNAME}>
        {SEARCH_COPY.next}
      </button>
    </nav>
  );
}
