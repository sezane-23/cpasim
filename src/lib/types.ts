// Core domain types for Trial Balance.

export type ChapterKey =
  | "REV" | "INV" | "PPE" | "LSE" | "DEBT" | "EQ" | "TAX" | "INVST"
  | "FS" | "CF" | "ANL" | "PSHIP" | "FX" | "SEC" | "MGMT";

export type EventType = "entry" | "statement" | "close" | "compute" | "text" | "calendar" | "choice";

/** How a wrong answer went wrong. Drives the trap log and the finding label. */
export type TrapKind =
  | "flip" | "account" | "class" | "amount" | "raw" | "carrying"
  | "allocate" | "timing" | "treatment" | "shown";

export type Treatment = "adjust" | "disclose" | "none";

/** Raw casebook record as stored in content/events.json (compact keys). */
export interface RawEvent {
  id: string;
  n: number;
  c: ChapterKey;
  t: string;
  y: EventType;
  tx: string;
  w: string;
  nt: string;
  f?: RawField[];
  k?: [string, number, number][];
  alt?: [string, number, number][][];
  tp?: [number, TrapKind, string][];
  wa?: Record<string, string>;
  tr?: Treatment;
  v?: boolean;
}

export interface RawField {
  l: string;
  a?: number;
  t?: string[];
  d?: string;
  tol?: number;
  x?: [number | string, TrapKind, string][];
}

export interface JELine { a: string; dr?: number; cr?: number }

export interface FieldTrap { v?: number; t?: string; date?: string; kind: TrapKind; msg: string }

export interface Choice {
  label: string;
  ok?: boolean;
  /** For wrong options: how it's wrong and the coaching message. */
  kind?: TrapKind;
  msg?: string;
  /** For number options: the value it stands for (drives trap replay). */
  v?: number;
}

export interface Field {
  k: string;
  label: string;
  key?: number;
  text?: string[];
  date?: string;
  choices?: Choice[];
  /** Written-answer fields: options to pick from when the typed answer can't be matched. */
  fallback?: Choice[];
  tol?: number;
  traps: FieldTrap[];
}

/** Normalized event used by the app. */
export interface HaldenEvent {
  id: string;
  n: number;
  chapter: ChapterKey;
  title: string;
  type: EventType;
  text: string;
  why: string;
  note: string;
  fields?: Field[];
  key?: JELine[];
  alt?: JELine[][];
  traps?: { v: number; kind: TrapKind; msg: string }[];
  wrongAcct?: Record<string, string>;
  treatment?: Treatment;
  /** Accounts offered in the journal entry dropdown (key accounts + relevant near misses). */
  options?: string[];
  /** Which group entity's books this dealing lands on. */
  entity?: import("./entities").EntityId;
  /** True when the numbers regenerate on every visit. */
  variable?: boolean;
  /** Where the event came from: original casebook or the screened bank. */
  source?: "casebook" | "bank";
}

export type Grade =
  | { ok: true }
  | { ok: false; kind: TrapKind; msg: string; /** the number the student entered, and what it should have been */ got?: number; want?: number[] }
  | { incomplete: string; /** a written answer that couldn't be matched either way: offer choices instead of a miss */ unmatched?: string };

/** A posted journal entry in Halden's books. */
export interface PostedJE {
  id: string;
  eid: string;
  at: number;
  lines: JELine[];
  memo: string;
  /** Group entity whose books it posted to (older saves: Halden). */
  ent?: import("./entities").EntityId;
}

/**
 * One event's place in the review cycle.
 * step = index into REVIEW_INTERVALS for the next return.
 */
export interface ReviewCard {
  eid: string;
  step: number;
  due: number;
  streak: number;
  longestGap: number;
  lastSeen: number;
  mastered: boolean;
}

/** A miss becomes an audit finding until it's fixed. */
export interface Finding {
  id: string;
  eid: string;
  kind: TrapKind;
  openedAt: number;
  closedAt?: number;
  /** Missed while sure: a blind spot. */
  blind?: boolean;
}

export interface SaveState {
  v: 3;
  created: number;
  /** Simulated days added to the clock (testing the review cycle). */
  offsetDays: number;
  results: Record<string, "clean" | "finding">;
  cards: Record<string, ReviewCard>;
  findings: Finding[];
  je: PostedJE[];
  traps: { at: number; kind: TrapKind }[];
  /** Times each event has been shown; seeds the next set of numbers. */
  visits: Record<string, number>;
  /** Work done per local date key. */
  daily: Record<string, DayLog>;
  /** Active study seconds by local date key (YYYY-MM-DD). */
  seconds: Record<string, number>;
  seq: { je: number; af: number };
  /** Confidence calls: was the student sure, and were they right. */
  calls?: { at: number; eid: string; sure: boolean; ok: boolean }[];
  /** learn = paced from scratch; all = everything open, served as a business inbox. Missing = all. */
  mode?: "learn" | "all";
}

export interface DayLog {
  fresh: number; reviews: number; fixes: number; clean: number; misses: number;
  /** What was worked today, as `mode:eventId`, for the inbox checkmarks. */
  items?: string[];
}
