# Working notes

Stuff I'd have said out loud if we were pairing. The README covers what I built and why;
this is the set of things I considered and didn't do, plus the bits I'm not sure about.

**Keeping the previous page visible while the next one loads.** I went the other way and
show skeletons, because your README asks whether the states are genuinely exclusive and
holding old rows under a new page number is exactly the overlap it's asking about. In a
real app I'd want `keepPreviousData` and the exclusivity handled a different way, probably
by marking the results as stale rather than swapping them out. As it stands, paging flashes.
That's the piece of UX I like least here.

**Making `gameIds` stable with a ref.** The usual trick is a `useRef` holding the last array
and a shallow compare during render. It works, but mutating a ref while rendering is the
kind of thing that quietly breaks under concurrent rendering, and I didn't want to explain
it in review. Deriving a string key and memoising off that is boring and provably pure. I
joined on the unit separator rather than `JSON.stringify` because stringify is slower than
it looks on every keystroke and I only need equality, not a round trip.

**Throwing on a bad row instead of dropping it.** Genuinely a toss-up. Dropping is quieter,
which is the argument against it: a row disappears and nobody finds out. I picked dropping
because one bad record blanking the entire page is worse for the person searching, and the
count still comes from `pagination.total`, so the heading doesn't lie about it. In a real
codebase I'd drop *and* report it to Sentry, and that's the missing half here.

**The count in the heading.** I used `pagination.total`, not the length of the current page.
Both pass your tests since the fixtures make them equal. "14 results" spread over 3 pages
is the answer to the question the user asked, so total wins. Worth flagging in case you
meant the other one.

**Debouncing inside the hook.** Tempting, and wrong. Your tests pass a query straight into
`SearchResults` and expect one request per change, so a debounce in there would either
break them or force fake timers into every test. It also isn't the data layer's business.
It sits in `page.tsx`.

**What I'd add next, in order.** Sentry on the dropped-row path. Hook tests for unmount
mid-flight and out-of-order responses (the logic handles both, nothing is holding it
there). Then query state in the URL, which is the change users actually notice.
