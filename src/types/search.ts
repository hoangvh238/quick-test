import type { Pagination, Video } from './video';

// A union rather than isLoading/error/videos flags: two states rendering at
// once becomes unrepresentable instead of merely untested.
export type SearchViewState =
  | { kind: 'idle' }
  | { kind: 'query-too-short' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'empty'; query: string }
  | { kind: 'results'; query: string; videos: readonly Video[]; pagination: Pagination };

export type SearchViewKind = SearchViewState['kind'];
