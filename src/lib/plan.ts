import { QUEUE, QUEUE_ALL } from "./catalog";
import { DAY, isDue } from "./schedule";
import type { DayLog, SaveState } from "./types";

export const DAILY_GOAL_MIN = 30;
/** Most reviews served in one day; any extra waits for the next days instead of piling up. */
export const REVIEW_CAP = 15;
export const MIN_PER = { fresh: 2.5, review: 1.5, fix: 2 } as const;
const MAX_FRESH = 12;

/** The new-event order for the save's mode. Learn-all (the default) opens everything from day one. */
export const queueFor = (s: SaveState) => (s.mode === "learn" ? QUEUE : QUEUE_ALL);
export const learnAll = (s: SaveState) => s.mode !== "learn";

export const emptyDay = (): DayLog => ({ fresh: 0, reviews: 0, fixes: 0, clean: 0, misses: 0 });

export const dateKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export interface PlanTargets { day: string; fresh: number; reviews: number; fixes: number }

export interface Task { eid: string; mode: "first" | "fix" | "review" }

/** Findings become fixable the day after they're opened. Blind spots (missed while sure) come first. */
export const fixable = (s: SaveState, now: number) =>
  s.findings.filter((f) => !f.closedAt && dateKey(f.openedAt) !== dateKey(now)).sort((a, b) => Number(!!b.blind) - Number(!!a.blind));

export function dueReviewIds(s: SaveState, now: number): string[] {
  const open = new Set(s.findings.filter((f) => !f.closedAt).map((f) => f.eid));
  return Object.values(s.cards).filter((c) => isDue(c, now) && !open.has(c.eid)).sort((a, b) => a.due - b.due).map((c) => c.eid);
}

/** Targets for a day, set the first time the day is planned. */
export function makeTargets(s: SaveState, now: number): PlanTargets {
  const fixes = fixable(s, now).length;
  const reviews = Math.min(REVIEW_CAP, dueReviewIds(s, now).length);
  const left = DAILY_GOAL_MIN - fixes * MIN_PER.fix - reviews * MIN_PER.review;
  const remainingNew = queueFor(s).filter((e) => !s.results[e.id]).length;
  // learn-all fills the 30 minutes with no extra cap; learning mode caps new material at MAX_FRESH
  const fresh = Math.min(remainingNew, learnAll(s) ? Infinity : MAX_FRESH, Math.max(2, Math.round(left / MIN_PER.fresh)));
  return { day: dateKey(now), fresh, reviews, fixes };
}

/** What's left today, in the order it's served: fixes, then reviews, then new events. */
export function todaysTasks(s: SaveState, now: number, t: PlanTargets): Task[] {
  const done = s.daily[t.day] ?? emptyDay();
  const fixes = fixable(s, now).map((f) => ({ eid: f.eid, mode: "fix" as const }));
  const reviewsLeft = Math.max(0, t.reviews - done.reviews);
  const reviews = dueReviewIds(s, now).slice(0, reviewsLeft).map((eid) => ({ eid, mode: "review" as const }));
  const freshLeft = Math.max(0, t.fresh - done.fresh);
  const fresh = queueFor(s).filter((e) => !s.results[e.id]).slice(0, freshLeft).map((e) => ({ eid: e.id, mode: "first" as const }));
  return [...fixes, ...reviews, ...fresh];
}

export const estMinutes = (fixes: number, reviews: number, fresh: number) =>
  Math.round(fixes * MIN_PER.fix + reviews * MIN_PER.review + fresh * MIN_PER.fresh);

/** Days since the learner last answered anything (0 = today). */
export function daysAway(s: SaveState, now: number): number {
  const days = Object.keys(s.daily).filter((d) => d < dateKey(now)).sort();
  if (!days.length || s.daily[dateKey(now)]) return 0;
  const last = new Date(days[days.length - 1] + "T00:00:00").getTime();
  const today = new Date(dateKey(now) + "T00:00:00").getTime();
  return Math.round((today - last) / DAY);
}
