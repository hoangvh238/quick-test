'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DEFAULT_THUMBNAIL } from '@/lib/parse-thumbnail-url';

interface VideoCardProps {
  title: string;
  views: number;
  timeAgo: string;
  /** Already-normalised URL — pass the output of `parseThumbnailUrl`. */
  thumbnailUrl: string;
  creatorName: string;
  creatorAvatarUrl: string;
  /** Omit to render the creator as non-clickable text. */
  creatorHref?: string;
}

function formatViews(views: number): string {
  if (!Number.isFinite(views) || views < 0) return '0';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

/**
 * Presentational video card. Complete — you should not need to change this file.
 */
export default function VideoCard({
  title,
  views,
  timeAgo,
  thumbnailUrl,
  creatorName,
  creatorAvatarUrl,
  creatorHref,
}: VideoCardProps) {
  // Runtime fallback: a URL can be well-formed yet fail to load (404 on the CDN,
  // encoding not finished). Swap to the default so the card never shows the
  // browser's broken-image icon.
  const [src, setSrc] = useState(thumbnailUrl || DEFAULT_THUMBNAIL);

  useEffect(() => {
    setSrc(thumbnailUrl || DEFAULT_THUMBNAIL);
  }, [thumbnailUrl]);

  return (
    <article className="flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-100">
        <Image
          src={src}
          alt={title}
          width={400}
          height={225}
          className="h-full w-full object-cover"
          onError={() =>
            setSrc((current) => (current === DEFAULT_THUMBNAIL ? current : DEFAULT_THUMBNAIL))
          }
        />
      </div>

      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-xs font-medium text-gray-600">
          {creatorAvatarUrl ? (
            <Image
              src={creatorAvatarUrl}
              alt={creatorName}
              width={36}
              height={36}
              className="h-9 w-9 object-cover"
            />
          ) : (
            (creatorName.charAt(0) || '?').toUpperCase()
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-gray-900">{title}</h3>
          {creatorHref ? (
            <Link href={creatorHref} className="text-xs text-gray-700 hover:text-gray-900">
              {creatorName}
            </Link>
          ) : (
            <p className="text-xs text-gray-700">{creatorName}</p>
          )}
          <p className="mt-0.5 text-xs text-gray-500">
            {formatViews(views)} views • {timeAgo}
          </p>
        </div>
      </div>
    </article>
  );
}
