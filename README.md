# Trial Balance

A FAR study sim. You're the CFO of **Halden Supply Co.**: every question is a real transaction at the company. Book it right and it posts to the ledger. Miss it and it becomes an audit finding that keeps coming back until it sticks.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

Node 20+ required.

## What's here (skeleton, phase 1)

| Route | What it does |
|---|---|
| `/` Overview | Progress by chapter, clean rate, open findings, mastery, trap breakdown |
| `/desk` | The inbox. Works through the casebook one event at a time (topics interleaved) |
| `/findings` | Misses to fix and reviews that are due |
| `/ledger` | Posted journal entries and the trial balance |
| `/bank` | All 186 events: search and filter by chapter, type and status |
| `/signin` | Placeholder: accounts come in a later phase |

The header shows active study time against a 30-minute daily goal (it pauses after 5 idle minutes) and **audit risk**: 6 points per open finding and 3 per overdue review.

The ⋮ menu has testing tools: skip the clock ahead to see reviews come due, and reset progress.

## How the review cycle works

These numbers are a proposal and still up for change. They live in `src/lib/schedule.ts`.

- A clean first answer comes back in **7 days**, then **21, 60 and 120**.
- A miss opens a finding. Once it's fixed, the question comes back in **2 days** and the cycle starts over.
- **Mastered** = 3 clean returns in a row, one of them after a gap of 60+ days.

## Code map

```
src/
  content/events.json     186 casebook events (compact format, see RawEvent in lib/types.ts)
  lib/types.ts            domain types
  lib/catalog.ts          chapters, event types, trap kinds, chart of accounts, event loader, desk queue
  lib/grade.ts            grading: numeric/text/date fields, journal entries, close-the-books treatment
  lib/schedule.ts         spaced review cycle
  lib/store.tsx           client state (localStorage for now), study timer, audit risk
  lib/books.ts            balances and trial balance
  components/AppShell.tsx header, nav
  components/EventPlayer.tsx  the question screen (JE editor, fields, feedback, "Add to your notes")
  app/*                   routes
```

Every wrong answer is tagged with **how** it went wrong (flipped sides, wrong account or section, raw number, old balance, not allocated, timing). That tag drives the trap log and the finding label.

## Roadmap

1. **Skeleton** (done): pages, navigation, grading, findings and review loop, ledger.
2. **Content**: convert the Becker-screened bank into Halden events, and port the Year 1 story events, which build the real statements.
3. **Variants**: the same question comes back with different numbers.
4. **Accounts and sync**: sign-in, with progress in a database instead of localStorage.
5. F6 and task-based simulations.
