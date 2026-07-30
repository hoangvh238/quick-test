import { NextRequest, NextResponse } from 'next/server';
import type { Video } from '@/types/video';

export const dynamic = 'force-dynamic';

const LATENCY_MS = 450;

/**
 * Fixture set. `thumbnail_url` deliberately covers every shape the real upstream
 * column produces: plain URL, JSON-stringified array, real array, empty array,
 * null, empty string, padded string, JSON-stringified string, malformed JSON.
 */
const VIDEOS: Video[] = [
  {
    id: 'v1',
    creator_id: 'c1',
    title: 'Valorant clutch 1v5 ace on Ascent',
    thumbnail_url: '/images/thumb-1.svg',
    view_count: 12400,
    created_at: '2026-07-29T09:12:00',
    games: ['valorant'],
    creator: { id: 'c1', channel_name: 'AceHunter', full_name: null, avatar_url: null },
  },
  {
    id: 'v2',
    creator_id: 'c2',
    title: 'Valorant ranked grind — radiant road',
    thumbnail_url: '["/images/thumb-2.svg"]',
    view_count: 830,
    created_at: '2026-07-28T18:40:00',
    games: ['valorant'],
    creator: { id: 'c2', channel_name: null, full_name: 'Rina Prakoso', avatar_url: null },
  },
  {
    id: 'v3',
    creator_id: 'c3',
    title: 'Zelda speedrun world record attempt',
    thumbnail_url: ['/images/thumb-3.svg', '/images/thumb-1.svg'],
    view_count: 45120,
    created_at: '2026-07-27T11:05:00',
    games: ['zelda'],
    creator: { id: 'c3', channel_name: 'SpeedSage', full_name: 'Budi S', avatar_url: null },
  },
  {
    id: 'v4',
    creator_id: 'c4',
    title: 'Zelda shrine guide — every trial',
    thumbnail_url: [],
    view_count: 2200,
    created_at: '2026-07-26T08:00:00',
    games: ['zelda'],
    creator: { id: 'c4', channel_name: 'GuideCraft', full_name: null, avatar_url: null },
  },
  {
    id: 'v5',
    creator_id: null,
    title: 'Zelda lore deep dive',
    thumbnail_url: null,
    view_count: 190,
    created_at: '2026-07-25T14:30:00',
    games: ['zelda'],
    // No resolvable creator — the card must not become clickable.
    creator: { id: 'c5', channel_name: null, full_name: null, avatar_url: '/images/thumb-1.svg' },
  },
  {
    id: 'v6',
    creator_id: 'c6',
    title: 'Fortnite build battle masterclass',
    thumbnail_url: '',
    view_count: 7600,
    created_at: '2026-07-24T20:15:00',
    games: ['fortnite'],
    creator: { id: 'c6', channel_name: 'BuildKing', full_name: null, avatar_url: null },
  },
  {
    id: 'v7',
    creator_id: 'c7',
    title: 'Fortnite zero build tips for ranked',
    thumbnail_url: '   /images/thumb-4.svg   ',
    view_count: 3310,
    created_at: '2026-07-23T07:45:00',
    games: ['fortnite'],
    creator: { id: 'c7', channel_name: 'ZeroBuildZen', full_name: null, avatar_url: null },
  },
  {
    id: 'v8',
    creator_id: 'c8',
    title: 'Fortnite highlights of the week',
    thumbnail_url: '"/images/thumb-5.svg"',
    view_count: 15900,
    created_at: '2026-07-22T16:20:00',
    games: ['fortnite'],
    creator: { id: 'c8', channel_name: 'WeeklyReel', full_name: null, avatar_url: null },
  },
  {
    id: 'v9',
    creator_id: 'c9',
    title: 'Minecraft redstone computer build',
    thumbnail_url: '[oops-not-json',
    view_count: 58200,
    created_at: '2026-07-21T12:00:00',
    games: ['minecraft'],
    creator: { id: 'c9', channel_name: 'RedstoneLab', full_name: null, avatar_url: null },
  },
  {
    id: 'v10',
    creator_id: 'c10',
    title: 'Minecraft hardcore day 100',
    thumbnail_url: '/images/thumb-6.svg',
    view_count: 9100,
    created_at: '2026-07-20T09:30:00',
    games: ['minecraft'],
    creator: { id: 'c10', channel_name: 'HardcoreHana', full_name: null, avatar_url: null },
  },
  {
    id: 'v11',
    creator_id: 'c11',
    title: 'Minecraft farm designs that still work',
    thumbnail_url: ['   '],
    view_count: 640,
    created_at: '2026-07-19T19:10:00',
    games: ['minecraft'],
    creator: { id: 'c11', channel_name: 'FarmFocus', full_name: null, avatar_url: null },
  },
  {
    id: 'v12',
    creator_id: 'c12',
    title: 'Valorant agent tier list after the patch',
    thumbnail_url: '[]',
    view_count: 21050,
    created_at: '2026-07-18T13:25:00',
    games: ['valorant'],
    creator: { id: 'c12', channel_name: 'MetaWatch', full_name: null, avatar_url: null },
  },
  {
    id: 'v13',
    creator_id: 'c13',
    title: 'Zelda and Minecraft crossover challenge',
    thumbnail_url: '/images/thumb-2.svg',
    view_count: 4400,
    created_at: '2026-07-17T10:00:00',
    games: ['zelda', 'minecraft'],
    creator: { id: 'c13', channel_name: 'CrossPlay', full_name: null, avatar_url: null },
  },
  {
    id: 'v14',
    creator_id: 'c14',
    title: 'Valorant aim routine — 10 minutes daily',
    thumbnail_url: '/images/thumb-3.svg',
    view_count: 33800,
    created_at: '2026-07-16T06:50:00',
    games: ['valorant'],
    creator: { id: 'c14', channel_name: 'AimDaily', full_name: null, avatar_url: null },
  },
];

function toInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = (params.get('q') ?? '').trim();
  const page = toInt(params.get('page'), 1);
  const limit = toInt(params.get('limit'), 6);
  const gameIds = params.getAll('game_ids').filter(Boolean);

  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

  // Deterministic failure hooks so the error path is demoable without a debugger.
  if (q.toLowerCase() === 'boom' || params.get('fail') === '1') {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'UPSTREAM_FAILED', message: 'Search backend unavailable' },
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }

  const needle = q.toLowerCase();
  const filtered = VIDEOS.filter((video) => {
    const matchesQuery = !needle || video.title.toLowerCase().includes(needle);
    const matchesGame = gameIds.length === 0 || video.games.some((g) => gameIds.includes(g));
    return matchesQuery && matchesGame;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return NextResponse.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
    timestamp: new Date().toISOString(),
  });
}
