'use client';

import { SEARCH_COPY, SEARCH_TEST_ID } from '@/constants/search';
import type { GameChip } from '@/lib/games-catalog';

interface GameChipRowProps {
  chips: readonly GameChip[];
  selectedIds: readonly string[];
  onToggle: (gameId: string) => void;
}

/**
 * Real buttons with aria-pressed, not styled divs: keyboard and screen-reader
 * support come for free, and a checkbox group would announce a form the user is
 * not filling in.
 */
export default function GameChipRow({ chips, selectedIds, onToggle }: GameChipRowProps) {
  const selected = new Set(selectedIds);

  return (
    <div
      data-testid={SEARCH_TEST_ID.gameChips}
      role="group"
      aria-label={SEARCH_COPY.filterLabel}
      className="scrollbar-hide flex gap-2 overflow-x-auto"
    >
      {chips.map((chip) => {
        const isSelected = selected.has(chip.id);

        return (
          <button
            key={chip.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(chip.id)}
            className={[
              'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zz-purple',
              isSelected
                ? 'border-zz-purple bg-zz-purple-bg text-zz-purple'
                : 'border-gray-300 text-gray-700 hover:border-zz-purple-light',
            ].join(' ')}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
