# ZypZap — Frontend Live Exercise (40 minutes)

You are building the video search area of the ZypZap user app. The stack matches
our production app: **Next.js 15 (App Router), React 19, TypeScript (strict),
Tailwind v4, Vitest + React Testing Library**.

## Setup

Already installed. Two terminals:

```bash
pnpm dev     # http://localhost:3900
pnpm test    # watch a single suite: pnpm test parse-thumbnail
```

## What is already done

| File                           | Status                                    |
| ------------------------------ | ----------------------------------------- |
| `src/app/api/videos/route.ts`  | Mock API. Read it — it is your contract.  |
| `src/components/VideoCard.tsx` | Finished. Use as-is.                      |
| `src/lib/format-time-ago.ts`   | Finished. `formatTimeAgo(iso)`            |
| `src/lib/creator-display.ts`   | Finished. `resolveCreatorCard(creator)`   |
| `src/types/video.ts`           | Finished. API response types.             |
| `src/app/page.tsx`             | Search input wired up. Extend for Task 3. |
| `unit/*.unit.test.tsx`         | **The spec. Do not edit these files.**    |

Your job is `src/lib/parse-thumbnail-url.ts` and `src/components/SearchResults.tsx`.

## The API

`GET /api/videos?q=<string>&page=<n>&limit=<n>&game_ids=<id>&game_ids=<id>`

Success (HTTP 200):

```json
{
  "success": true,
  "data": [
    /* Video[] */
  ],
  "pagination": { "page": 1, "limit": 6, "total": 14, "totalPages": 3, "hasMore": true },
  "timestamp": "…"
}
```

Failure (HTTP 500) — note `error` is an **object**, not a string:

```json
{
  "success": false,
  "error": { "code": "UPSTREAM_FAILED", "message": "Search backend unavailable" }
}
```

Searching `boom` (or adding `&fail=1`) forces that failure. The API adds ~450ms
of latency so loading states are visible.

---

## Task 1 — Normalise thumbnails (~8 min)

`src/lib/parse-thumbnail-url.ts` throws. Implement `parseThumbnailUrl`.

Our upstream column is inconsistent: a plain URL, a real array, a
JSON-stringified array, a JSON-stringified string, an empty array, an empty
string, `null`, or malformed JSON. One unhandled shape is a broken image in
production — this is a bug we shipped for real.

`unit/parse-thumbnail-url.unit.test.ts` is the exact spec.

```bash
pnpm test parse-thumbnail
```

## Task 2 — `SearchResults` (~20 min)

Implement `src/components/SearchResults.tsx` so it fetches from `/api/videos`
and renders every state. Enforced by `unit/search-results.states.unit.test.tsx`,
then `unit/search-results.pagination.unit.test.tsx`.

Required markup contract:

| State                     | Test id             | Exact copy                                     |
| ------------------------- | ------------------- | ---------------------------------------------- |
| No query                  | `idle-hint`         | `Enter a search query to find videos`          |
| 1–2 characters            | `short-query-hint`  | `Please enter at least 3 characters to search` |
| In flight                 | `skeleton-card` × 6 | —                                              |
| Failed                    | `search-error`      | the API's message + a `Retry` button           |
| 0 rows                    | `empty-results`     | `No results found for "<query>"`               |
| Results                   | `results-heading`   | `Search results for "<query>" (<n> results)`   |
| Pagination (>1 page only) | `pagination`        | `Previous` · `Page <p> of <t>` · `Next`        |

Rules:

- Minimum query length is **3**; below that, do not call the API at all.
- Trim the query before using it.
- Page size 6. `Previous` disabled on page 1, `Next` disabled when `!hasMore`.
- Pluralise the count: `(1 result)` / `(2 results)`.
- Surface the API's own error message. `[object Object]` is a fail.

## Task 3 — Game filter (~7 min, stretch)

Enforced by `unit/search-results.game-filter.unit.test.tsx`.

1. `SearchResults` accepts `gameIds?: string[]` and sends one repeated
   `game_ids` param per selected id, alongside `q`.
2. Changing the selection refetches from page 1.
3. Re-receiving an **equal but new** array must not refetch — the parent
   re-renders on every keystroke.
4. In `src/app/page.tsx`, render a multi-select chip row from `GAME_CHIPS`
   (`src/lib/games-catalog.ts`). Chips are real `<button>`s with `aria-pressed`,
   reachable by keyboard.

---

## How you are assessed

Finishing Tasks 1 and 2 (states) is a solid result — Tasks 2 (pagination) and 3
are deliberately more than fits in the time. We care more about how you get
there than about the count:

- Do you read the tests and the API before writing code?
- Are the states genuinely exclusive, or can two render at once?
- `useEffect` hygiene: dependencies, cleanup, no writes after unmount.
- TypeScript: no `any`, no unchecked casts on network data.
- Would we want to review this diff?

Think out loud, ask questions, and use the docs. It is fine to say "I would
normally reach for TanStack Query here" — tell us, then solve it with what is
in the box.
