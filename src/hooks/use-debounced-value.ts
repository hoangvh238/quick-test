'use client';

import { useEffect, useState } from 'react';

/**
 * Debounce is a property of a human typing, not of the data layer. Keeping it
 * here leaves useVideoSearch synchronous and testable without fake timers.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
