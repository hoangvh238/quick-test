import { describe, expect, it } from 'vitest';
import { DEFAULT_THUMBNAIL } from '@/lib/parse-thumbnail-url';
import { toVideoCardViewModel } from '@/lib/video-card-view-model';
import { video } from './fixtures';

describe('toVideoCardViewModel', () => {
  it('normalises the thumbnail column on the way into the card', () => {
    const model = toVideoCardViewModel(video({ thumbnail_url: '["/images/thumb-2.svg"]' }));
    expect(model.thumbnailUrl).toBe('/images/thumb-2.svg');
  });

  it('falls back to the default thumbnail rather than passing null through', () => {
    expect(toVideoCardViewModel(video({ thumbnail_url: null })).thumbnailUrl).toBe(
      DEFAULT_THUMBNAIL,
    );
  });

  it('links to the creator when there is a name and an id', () => {
    const model = toVideoCardViewModel(video());
    expect(model.creatorName).toBe('TestChannel');
    expect(model.creatorHref).toBe('/creators/c1');
  });

  it('leaves an unnameable creator non-clickable and without an avatar', () => {
    const model = toVideoCardViewModel(
      video({
        creator_id: null,
        // Has a photo but no resolvable name — the card must not show that photo
        // next to "Unknown Creator", and must not navigate anywhere.
        creator: { id: 'c5', channel_name: null, full_name: null, avatar_url: '/images/a.svg' },
      }),
    );

    expect(model.creatorName).toBe('Unknown Creator');
    expect(model.creatorAvatarUrl).toBe('');
    expect(model.creatorHref).toBeUndefined();
  });
});
