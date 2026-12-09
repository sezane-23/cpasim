# Trial Balance

A FAR study sim. You're the CFO of **Halden Supply Co.**: every question is a real transaction at the company. Book it right and it posts to the ledger. Miss it and it becomes an audit finding that keeps coming back until it sticks.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm run preview  # serve out/ locally to check the build
npm run lint
npm run check:content
```

Node 20+ required.

## Deploy (static hosting)

The app has no server: progress is saved in your browser's local storage. `npm run build` writes plain HTML, CSS and JS to `out/`, which works on any web host (cPanel shared hosting included).

1. `npm run build`, then zip the **contents** of `out/` (not the folder itself). The zip includes a hidden `.htaccess` for the 404 page.
2. In cPanel, open File Manager, go to `public_html` (or the folder for a subdomain), upload the zip and choose Extract.
3. Turn on SSL for the domain in cPanel if it isn't on already.

To update, build again and repeat steps 1 and 2, overwriting the old files. Your progress isn't affected: it lives in your browser, not on the host.

Progress belongs to one browser on one device. Clearing site data for the domain erases it.

## What's here

| Route | What it does |
|---|---|
| `/` Overview | Today's plan, progress by chapter, clean rate, open findings, mastery, trap breakdown |
| `/desk` | Today's plan. Learn all: an inbox of the day's dealings across the group. Learning: fixes, reviews, then new events, one at a time |
| `/findings` | The register: open findings, review stages, upcoming returns |
| `/ledger` | The group: entity cards, each entity's journal and trial balance, and the consolidating worksheet |
| `/bank` | All 422 events: search, filter, and click any one to practice it |
| `/practice/[id]` | Practice an event with fresh numbers; nothing is recorded |
| `/signin` | Placeholder: accounts come in a later phase |

### Study modes

Switch in the ⋮ menu. **Learn all** is the default.

- **Learn all:** every topic and every entity is open from day one. The desk is an inbox of the day's business dealings across the group, sized to the 30-minute plan (Keep going adds 5 more). Each dealing names who sent it and which entity's books it lands on; the topic name shows only after you answer. Fixes arrive from the external auditor, reviews as follow-ups.
- **Learning:** the original pacing, at most 12 new a day, chapters taken in turn.

### The Halden group

`src/lib/entities.ts` tags every dealing with the books it belongs to: Halden Supply Co. (parent), Brightwater Tools (100% subsidiary; about a third of the operating dealings are moved to it), Halden Ireland (IFRS subsidiary), Ridgeway (acquired subsidiary, through consolidation), Northgate Logistics (30% equity-method investee), Halden Foundation (NFP) and the City of Alder Falls (GASB). The last two get their dealings with Chapter 6. Questions about other companies land in "Outside the group" and never post to Halden's books. The ledger shows each entity's journal and trial balance, plus a consolidating worksheet (Halden, Brightwater, Ireland, eliminations, group total).

### Daily plan and catch-up

Each day gets a plan sized to the 30-minute goal: every fixable finding, up to 15 reviews, then new events to fill the time (about 2.5 min per new event, 1.5 per review, 2 per fix). The plan is frozen for the day; "Keep going" adds 5 more new events.

After time away, reviews over the daily cap roll to the following days instead of piling up, and audit risk only counts reviews up to the cap, so a missed week doesn't max out the meter. A welcome-back note explains the spread.

### After a miss

- **Relevant accounts only.** Each journal entry's account dropdown lists 5 to 8 accounts: the ones in the answer plus close near-misses (`src/content/jeOptions.ts`), never the whole chart.
- **Trap replay.** When you enter a wrong number, the app works out how you built it from the question's own figures (`src/lib/replay.ts`) and shows it, e.g. `$190,000 × 25% = $47,500`. The figure that misled you is struck through in the question. Once you get it right (or use Show me), the right path appears and the figure that matters is marked green. Paths are only shown when the units make sense and the right path matches the explanation; otherwise you just see your number.
- **Confidence call.** Before answering you tap Sure or Guessing. Wrong while sure is a blind spot: flagged, and first in line among fixes. Right while guessing is shaky: it comes back in 3 days and doesn't advance the review cycle. The Overview shows the week's blind spots, lucky guesses, and how often you're right when sure.
- **Tap the trap.** After a wrong number, when the app can tell which words misled you, you tap that part of the question before the explanation opens.

### Multiple choice

Everything except journal entries is multiple choice, as on the exam (`src/lib/mc.ts`). Number questions offer the right answer, the authored traps, and distractors built from the question's own figures, usually 4 options. Written answers use the readable options in `src/content/textChoices.ts`. Picking a trap still triggers trap replay. One attempt per question: a wrong answer locks it and opens the explanation. Journal entries keep the account dropdowns.

### Content

- `src/content/events.json`: the original 186 casebook events (fixed numbers).
- `src/content/bank/*.ts`: 236 templates written from the screened question notes. Wording and numbers are original to Halden; no source question text is stored. Most templates regenerate numbers (or rotate which fact is asked) on every visit, so reviews never repeat the same question. Present-value problems print 4-place factor tables like the exam does.
- `npm run check:content` instantiates every template 40 times and checks: no NaN/undefined, answers grade as correct, journal entries balance and use chart-of-accounts names, choice questions have exactly one right answer, and no trap equals the answer.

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
  lib/books.ts            balances, trial balance, consolidating worksheet
  lib/entities.ts         the Halden group, which books each dealing lands on, inbox sender and subject
  components/AppShell.tsx header, nav
  lib/replay.ts           trap replay: rebuild a wrong number from the question's figures
  content/jeOptions.ts    near-miss accounts for each journal entry dropdown
  components/EventPlayer.tsx  the question screen (JE editor, fields, feedback)
  components/TrapReplay.tsx   your path vs the right path, highlighted question text
  app/*                   routes
```

Every wrong answer is tagged with **how** it went wrong (flipped sides, wrong account or section, raw number, old balance, not allocated, timing). That tag drives the trap log and the finding label.

## Roadmap

1. **Skeleton** (done): pages, navigation, grading, findings and review loop, ledger.
2. **Content** (done for the screened bank): 236 templates. Still to port: the Year 1 story events, which build the real statements.
3. **Variants** (done for bank templates): the same question comes back with different numbers. Casebook events are still fixed.
4. **Accounts and sync**: sign-in, with progress in a database instead of localStorage.
5. F6 and task-based simulations.
