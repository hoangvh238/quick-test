interface SearchNoticeProps {
  testId: string;
  message: string;
}

/** Idle, too-short and empty are the same neutral block. */
export default function SearchNotice({ testId, message }: SearchNoticeProps) {
  return (
    <p
      data-testid={testId}
      role="status"
      aria-live="polite"
      className="rounded-lg border border-dashed border-gray-200 px-4 py-10 text-center text-sm text-gray-500"
    >
      {message}
    </p>
  );
}
