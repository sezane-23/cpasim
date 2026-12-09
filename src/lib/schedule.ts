import type { ReviewCard } from "./types";

export const DAY = 86_400_000;

/**
 * Review cycle (design proposal, not final):
 *  - a clean first answer comes back in 7 days, then 21, 60, 120
 *  - a miss opens a finding; once fixed it comes back in 2 days and the cycle restarts
 *  - mastered = 3 clean returns in a row, one of them after a gap of 60+ days
 */
export const REVIEW_INTERVALS = [7, 21, 60, 120] as const;
export const FIX_RECHECK_DAYS = 2;
export const MASTERY_STREAK = 3;
export const MASTERY_GAP_DAYS = 60;

export function newCard(eid: string, at: number, clean: boolean): ReviewCard {
  return {
    eid, step: 0, streak: 0, longestGap: 0, lastSeen: at, mastered: false,
    due: at + (clean ? REVIEW_INTERVALS[0] : FIX_RECHECK_DAYS) * DAY,
  };
}

/** Apply a review result to a card. */
export function review(card: ReviewCard, at: number, clean: boolean): ReviewCard {
  if (!clean) {
    return { ...card, step: 0, streak: 0, longestGap: 0, lastSeen: at, mastered: false, due: at + FIX_RECHECK_DAYS * DAY };
  }
  const gap = Math.round((at - card.lastSeen) / DAY);
  const streak = card.streak + 1;
  const longestGap = Math.max(card.longestGap, gap);
  const step = Math.min(card.step + 1, REVIEW_INTERVALS.length - 1);
  const mastered = streak >= MASTERY_STREAK && longestGap >= MASTERY_GAP_DAYS;
  return { ...card, step, streak, longestGap, lastSeen: at, mastered, due: at + REVIEW_INTERVALS[step] * DAY };
}

export const isDue = (c: ReviewCard, now: number) => !c.mastered && c.due <= now;

/** A right answer that was a guess: it doesn't advance the cycle or the mastery streak, and comes back soon. */
export const SHAKY_DAYS = 3;
export function shaky(card: ReviewCard, at: number): ReviewCard {
  return { ...card, lastSeen: at, due: at + SHAKY_DAYS * DAY };
}
export function newShakyCard(eid: string, at: number): ReviewCard {
  return { eid, step: 0, streak: 0, longestGap: 0, lastSeen: at, mastered: false, due: at + SHAKY_DAYS * DAY };
}
