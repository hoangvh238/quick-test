'use client';

import { useCallback, useState } from 'react';
import GameChipRow from '@/components/search/GameChipRow';
import SearchResults from '@/components/SearchResults';
import { SEARCH_INPUT_DEBOUNCE_MS } from '@/constants/search';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { GAME_CHIPS } from '@/lib/games-catalog';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedGameIds, setSelectedGameIds] = useState<string[]>([]);

  // The input stays instant; only the value that reaches the network settles.
  // Chips are not debounced — a click is deliberate.
  const debouncedQuery = useDebouncedValue(query, SEARCH_INPUT_DEBOUNCE_MS);

  const toggleGame = useCallback((gameId: string) => {
    setSelectedGameIds((current) =>
      current.includes(gameId) ? current.filter((id) => id !== gameId) : [...current, gameId],
    );
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-gray-900">Search</h1>
        <p className="text-sm text-gray-500">
          Try <code className="rounded bg-gray-100 px-1">zelda</code>,{' '}
          <code className="rounded bg-gray-100 px-1">valorant</code>, or{' '}
          <code className="rounded bg-gray-100 px-1">boom</code> (forces an API failure).
        </p>
      </header>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search videos…"
        aria-label="Search videos"
        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-zz-purple-light"
      />

      <GameChipRow chips={GAME_CHIPS} selectedIds={selectedGameIds} onToggle={toggleGame} />

      <SearchResults query={debouncedQuery} gameIds={selectedGameIds} />
    </div>
  );
}
