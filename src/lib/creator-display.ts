/**
 * Shared resolver for the creator overlay on a video card.
 *
 * A creator is only clickable when it has a resolvable display name. Without a
 * name the card shows a neutral, non-clickable "Unknown Creator" placeholder
 * with no avatar — never a real creator's photo next to an unknown label.
 */
export interface CreatorLike {
  channel_name?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
}

export interface CreatorCardDisplay {
  name: string;
  avatarUrl: string;
  clickable: boolean;
}

export function resolveCreatorCard(creator: CreatorLike | null | undefined): CreatorCardDisplay {
  const name = creator?.channel_name || creator?.full_name || null;

  if (!name) {
    return { name: 'Unknown Creator', avatarUrl: '', clickable: false };
  }

  return { name, avatarUrl: creator?.avatar_url || '', clickable: true };
}
