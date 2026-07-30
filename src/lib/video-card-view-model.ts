import { APP_ROUTE } from '@/constants/routes';
import { resolveCreatorCard } from '@/lib/creator-display';
import { formatTimeAgo } from '@/lib/format-time-ago';
import { parseThumbnailUrl } from '@/lib/parse-thumbnail-url';
import type { Video } from '@/types/video';

export interface VideoCardViewModel {
  key: string;
  title: string;
  views: number;
  timeAgo: string;
  thumbnailUrl: string;
  creatorName: string;
  creatorAvatarUrl: string;
  creatorHref?: string;
}

/** All the messy shapes resolve here, so the list renderer stays a dumb loop. */
export function toVideoCardViewModel(video: Video): VideoCardViewModel {
  const creator = resolveCreatorCard(video.creator);
  const creatorId = video.creator_id ?? video.creator?.id ?? null;

  return {
    key: video.id,
    title: video.title,
    views: video.view_count,
    timeAgo: formatTimeAgo(video.created_at),
    thumbnailUrl: parseThumbnailUrl(video.thumbnail_url),
    creatorName: creator.name,
    creatorAvatarUrl: creator.avatarUrl,
    // A link needs a name and an id — otherwise we navigate to a profile we
    // cannot label.
    creatorHref: creator.clickable && creatorId ? APP_ROUTE.creatorProfile(creatorId) : undefined,
  };
}
