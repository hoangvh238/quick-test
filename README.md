# ZypZap search exercise

Tasks 1, 2 and 3 are done. `pnpm test` gives 43 green (your 29 untouched, plus 14 I added),
`pnpm type-check` and `pnpm build` are clean.

If you only open one file, open `src/hooks/use-video-search.ts`. That's where the decisions
that matter are. Things I considered and didn't do are in [NOTES.md](./NOTES.md).

```bash
pnpm install
pnpm test
pnpm dev      # http://localhost:3900
```

## Where things live

```
src/constants/search.ts          route, param names, limits, test ids, copy
src/types/search.ts              SearchViewState
src/lib/video-search-api.ts      url building, fetch, response validation
src/lib/video-card-view-model.ts api row -> card props
src/hooks/use-video-search.ts    the search lifecycle
src/components/SearchResults.tsx renders a state, nothing else
src/components/search/*          skeleton, grid, notices, pagination, chips
```

That's more files than this exercise needs, and I know it. The reason is that I split on
what changes for different reasons. Copy and test ids move when product or QA say so, so
they're data in one file and no component owns a string. The param names belong to your
backend, so they're declared once. The fetching is a state machine, so it lives away from
the markup and can be swapped for TanStack Query later without touching a component.

One small thing that falls out of that: `SKELETON_COUNT` is derived from `pageSize` instead
of being a second `6`. The placeholder grid has to be exactly as tall as the real one or
the page jumps when data lands, and two separate constants drift the first time someone
tunes the page size.

## Four things I did differently from the obvious version

**The states are a union, not a set of booleans.**

The quick version is `isLoading` / `error` / `videos` with the JSX gated by `&&`. It passes
your suite. It also sits one careless `&&` away from a spinner on top of stale results,
and that only shows up on a slow connection, which means it ships. `SearchViewState` is a
discriminated union instead, so two states at once doesn't compile, and the `switch` in
`SearchResults` is exhaustive: add a state and TypeScript complains until it's rendered.

**Page reset happens during render, not in an effect.**

The instinct for "new query starts at page 1" is `useEffect(() => setPage(1), [query])`.
That fires a request for the new query on the *old* page number, then a second one after
the reset commits. Two round trips and a visible flash of the wrong page. So the page is
stored together with the search it belongs to (`{ searchKey, page }`) and reset during
render, which React re-runs before it commits anything. Your test pins this exactly:
`expect(calls).toHaveLength(3)`.

**Responses get matched back to the request that asked for them.**

Each settled state carries its `requestId`. If it isn't the request the component currently
wants, the view says `loading`. That plus an `AbortController` and a `cancelled` flag in the
cleanup means a slow response for `"zel"` can't land on top of a fast one for `"zelda"`, and
nothing writes after unmount. This is the one that survives a plain `isLoading` boolean and
comes back as "the results don't match what I typed".

**Nothing casts the response.**

`Response.json()` is `any`, so I take the body as `unknown` and narrow it by hand. A cast
would let an upstream change through the type system and blow up in render instead, which
is the worse place to find out. Two calls in there I'd want to talk about:

- `error` is an object on this route and a plain string on some of your others, so I read
  both, and anything else falls back to safe copy. The user never sees `[object Object]`,
  and never sees `TypeError: Failed to fetch` either.
- A row with no `id` or `title` gets dropped rather than failing the request. Strict
  parsing blanks the whole page because one record upstream was bad. Counts come from
  `pagination.total` so the heading stays honest. I also intersect `hasMore` with
  `page < totalPages`, because those two disagreeing is exactly how `Next` dead-ends on a
  page that doesn't exist.

Same idea in `parseThumbnailUrl`: it takes the first *usable* entry of an array rather than
`[0]`. A leading blank entry is how that broken image ships.

## Your questions

**Did I read the tests and the API first?** Yes, all of it before writing anything. The
object-vs-string `error` union and the `hasMore` / `totalPages` pairing came from reading,
not from guessing.

**Are the states exclusive?** Yes, and by the type rather than by me being careful.

**`useEffect` hygiene.** One effect. Deps are the request identity plus inputs that are
stable by value. Cleanup aborts and blocks the write. Nothing lands after unmount, no ref
mutation during render, and nothing is pushed into an effect that could be worked out
during render.

**TypeScript.** No `any`, no `as` on network data, no non-null assertions, strict clean.

**Would you want to review this diff?** I hope so. Small files, the risky parts (transport
and mapping) have their own tests, and the reasoning that isn't obvious from the code is
here instead of only in my head.

## If this were real work

I'd reach for TanStack Query rather than hand-rolling the hook. `keepPreviousData` alone
would fix the one bit of UX I'm not happy with, which is that paging flashes skeletons
instead of holding the previous page. I'd swap my hand-written parser for zod. I'd put the
query and page in the URL so a search is shareable and survives a refresh. And I'd add two
hook-level tests I didn't get to: one for unmounting mid-flight, one for an out-of-order
response. The logic handles both, but nothing is holding it there.

The debounce in `page.tsx` is deliberate, by the way. It belongs at the input because it's
a property of someone typing, not of the data layer, and keeping it out of the hook is why
the hook stays synchronous and testable without fake timers. Chips aren't debounced. A
click is deliberate.

---

# The exercise brief (as provided)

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
