import { RESULTS_GRID_CLASSNAME } from '@/components/search/ResultsGrid';
import { SKELETON_COUNT, SEARCH_TEST_ID } from '@/constants/search';

const SKELETON_KEYS = Array.from({ length: SKELETON_COUNT }, (_, index) => `skeleton-${index}`);

/** Mirrors the real grid so data landing does not shift the page. */
export default function SkeletonGrid() {
  return (
    <div className={RESULTS_GRID_CLASSNAME} aria-hidden="true">
      {SKELETON_KEYS.map((key) => (
        <div key={key} data-testid={SEARCH_TEST_ID.skeletonCard} className="flex flex-col gap-3">
          <div className="aspect-video w-full animate-pulse rounded-xl bg-gray-100" />
          <div className="flex gap-3">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-gray-100" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
