'use client';

import { useState } from 'react';
import SearchResults from '@/components/SearchResults';
// TASK 3 — the chip catalog you need:
// import { GAME_CHIPS } from '@/lib/games-catalog';

export default function SearchPage() {
  const [query, setQuery] = useState('');

  // TASK 3 — hold the selected game ids here and pass them to <SearchResults />.
  // const [selectedGameIds, setSelectedGameIds] = useState<string[]>([]);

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

      {/* TASK 3 — render the game chips row here. */}

      <SearchResults query={query} />
    </div>
  );
}
