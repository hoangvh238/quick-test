import { SEARCH_COPY, SEARCH_TEST_ID } from '@/constants/search';

interface SearchErrorNoticeProps {
  message: string;
  onRetry: () => void;
}

export default function SearchErrorNotice({ message, onRetry }: SearchErrorNoticeProps) {
  return (
    <div
      data-testid={SEARCH_TEST_ID.error}
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-8 text-center"
    >
      <p className="text-sm text-red-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md bg-zz-purple px-4 py-2 text-sm font-medium text-white hover:bg-zz-purple-light"
      >
        {SEARCH_COPY.retry}
      </button>
    </div>
  );
}
