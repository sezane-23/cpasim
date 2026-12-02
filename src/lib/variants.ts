import type { ChapterKey, Choice, EventType, Field, FieldTrap, HaldenEvent, JELine, TrapKind, Treatment } from "./types";

/**
 * Variant engine: a Template describes an event whose numbers regenerate.
 * Same concept, same traps, new amounts on every visit.
 */

export type VarSpec = readonly number[] | { min: number; max: number; step: number };
export type Vars = Record<string, number>;

export interface Built {
  text: string;
  why: string;
  note: string;
  fields?: Field[];
  key?: JELine[];
  alt?: JELine[][];
  traps?: { v: number; kind: TrapKind; msg: string }[];
  wrongAcct?: Record<string, string>;
  treatment?: Treatment;
}

export interface Template {
  id: string;
  chapter: ChapterKey;
  title: string;
  type: EventType;
  vars?: Record<string, VarSpec>;
  /** Screening-notes line numbers this template covers (internal bookkeeping, no source text). */
  src?: number[];
  /** Reject combinations that don't make sense (e.g. fair value above cost when the case needs a loss). */
  valid?: (v: Vars) => boolean;
  make: (v: Vars) => Built;
}

// ---------- seeded randomness ----------
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draw(spec: VarSpec, r: () => number): number {
  if (Array.isArray(spec)) return spec[Math.floor(r() * spec.length)];
  const { min, max, step } = spec as { min: number; max: number; step: number };
  const n = Math.floor((max - min) / step) + 1;
  return +(min + Math.floor(r() * n) * step).toFixed(6);
}

function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Build a concrete event. visit 0 is the first time the learner sees it. */
export function instantiate(t: Template, n: number, visit: number): HaldenEvent {
  const r = rng(`${t.id}#${visit}`);
  let v: Vars = {};
  for (let tries = 0; tries < 60; tries++) {
    v = {};
    for (const [k, spec] of Object.entries(t.vars ?? {})) v[k] = draw(spec, r);
    if (!t.valid || t.valid(v)) break;
  }
  const b = t.make(v);
  const fields = keyFields(b.fields?.map((f) => (f.choices ? { ...f, choices: shuffle(f.choices, r) } : f)));
  return {
    id: t.id, n, chapter: t.chapter, title: t.title, type: t.type,
    text: b.text, why: b.why, note: b.note, fields, key: b.key, alt: b.alt, traps: b.traps,
    wrongAcct: b.wrongAcct, treatment: b.treatment,
    variable: Object.keys(t.vars ?? {}).length > 0, source: "bank",
  };
}

// ---------- authoring helpers ----------
export const r0 = (x: number) => Math.round(x);
export const r2 = (x: number) => Math.round(x * 100) / 100;
export const $ = (x: number) => (x < 0 ? "−$" : "$") + Math.abs(Math.round(x)).toLocaleString("en-US");
export const pct = (x: number) => `${+(x * 100).toFixed(2)}%`;
export const n0 = (x: number) => Math.round(x).toLocaleString("en-US");

let fk = 0;
/** Numeric answer field. traps: [value, kind, coaching message] */
export function num(label: string, key: number, traps: [number, TrapKind, string][] = [], tol?: number): Field {
  const t = tol ?? 1;
  const tr: FieldTrap[] = [];
  for (const [v, kind, msg] of traps) {
    // skip a trap that happens to equal the answer (or an earlier trap) for these numbers
    if (!Number.isFinite(v) || Math.abs(v - key) < t || tr.some((x) => Math.abs((x.v ?? 0) - v) < t)) continue;
    tr.push({ v, kind, msg });
  }
  return { k: `f${fk++}`, label, key, tol, traps: tr };
}

/** Multiple-choice field. First option is correct; wrong options carry [label, kind, msg]. */
export function pick(label: string, correct: string, wrong: [string, TrapKind, string][]): Field {
  const choices: Choice[] = [{ label: correct, ok: true }, ...wrong.map(([l, kind, msg]) => ({ label: l, kind, msg }))];
  return { k: `f${fk++}`, label, choices, traps: [] };
}

/** Journal entry lines: [account, debit, credit] */
export const je = (...lines: [string, number, number][]): JELine[] =>
  lines.filter(([, d, c]) => d || c).map(([a, d, c]) => (d ? { a, dr: r0(d) } : { a, cr: r0(c) }));

/** Assign stable field keys per field position. */
export function keyFields(fields?: Field[]): Field[] | undefined {
  return fields?.map((f, i) => ({ ...f, k: `f${i}` }));
}
