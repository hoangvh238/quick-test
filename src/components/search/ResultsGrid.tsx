import VideoCard from '@/components/VideoCard';
import { toVideoCardViewModel } from '@/lib/video-card-view-model';
import type { Video } from '@/types/video';

/** Shared with the skeleton so the two layouts cannot drift apart. */
export const RESULTS_GRID_CLASSNAME = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3';

interface ResultsGridProps {
  videos: readonly Video[];
}

export default function ResultsGrid({ videos }: ResultsGridProps) {
  return (
    <div className={RESULTS_GRID_CLASSNAME}>
      {videos.map((video) => {
        const { key, ...card } = toVideoCardViewModel(video);
        return <VideoCard key={key} {...card} />;
      })}
    </div>
  );
}
