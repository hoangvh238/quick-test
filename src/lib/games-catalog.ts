/**
 * Chip catalog. In production this comes from `/api/games`; here it is static so
 * the exercise stays focused on the client behaviour.
 */
export interface GameChip {
  id: string;
  label: string;
}

export const GAME_CHIPS: GameChip[] = [
  { id: 'valorant', label: 'Valorant' },
  { id: 'zelda', label: 'Zelda' },
  { id: 'fortnite', label: 'Fortnite' },
  { id: 'minecraft', label: 'Minecraft' },
];
