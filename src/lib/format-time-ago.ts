/**
 * Parse an API timestamp into a Date, safe against naive (timezone-less) values.
 *
 * Some DB columns are still `timestamp WITHOUT time zone`, so the API returns
 * them with no timezone marker (e.g. `"2026-06-25T19:41:00"`). `new Date()`
 * parses such a string as LOCAL time, shifting it by the viewer's UTC offset. We
 * treat a tz-less timestamp as UTC; tz-aware strings pass through unchanged.
 */
export function parseApiDate(input: string | number | Date | null | undefined): Date {
  if (input == null) return new Date(NaN);
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);

  const s = input.trim();
  if (!s) return new Date(NaN);

  const iso = s.includes(' ') && !s.includes('T') ? s.replace(' ', 'T') : s;
  const hasTz = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(iso);
  return new Date(hasTz ? iso : `${iso}Z`);
}

/** "Just now", "3 minutes ago", "2 days ago", … */
export function formatTimeAgo(dateString: string): string {
  const date = parseApiDate(dateString);
  const diffInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (!Number.isFinite(diffInSeconds)) return 'Unknown';
  if (diffInSeconds < 60) return 'Just now';

  const units: [limit: number, seconds: number, label: string][] = [
    [60, 60, 'minute'],
    [24, 3600, 'hour'],
    [30, 86400, 'day'],
    [12, 2592000, 'month'],
  ];

  for (const [limit, seconds, label] of units) {
    const value = Math.floor(diffInSeconds / seconds);
    if (value < limit) return `${value} ${label}${value === 1 ? '' : 's'} ago`;
  }

  const years = Math.floor(diffInSeconds / 31104000);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}
