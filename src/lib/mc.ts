// Multiple choice for everything but journal entries, like the exam.
// Numbers: the right answer, the authored traps, then distractors built from the question's own figures.

import { tokens } from "./replay";
import type { Choice, Field, HaldenEvent, TrapKind } from "./types";

const TARGET = 4; // options per question, as on the exam
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Style = "$" | "%" | "n";

function styleOf(f: Field, ev: HaldenEvent): Style {
  const l = f.label;
  if (/%/.test(l)) return "%";
  if (/\bEPS\b|per share|price per|cost per|value per|unit value|unit cost/i.test(l)) return /\$/.test(ev.text) ? "$" : "n";
  if (/ratio|rate\b|months|days|years|times|index|turnover|shares|units|number|count|multiple|percent/i.test(l)) return "n";
  return /\$/.test(ev.text) ? "$" : "n";
}

const places = (f: Field, key: number) => {
  if (f.tol != null && f.tol < 1) return Math.min(2, Math.max(1, Math.ceil(-Math.log10(f.tol))));
  return Number.isInteger(key) ? 0 : 2;
};

function label(v: number, st: Style, dp: number): string {
  const a = Math.abs(v);
  const body = dp > 0 ? a.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp }) : Math.round(a).toLocaleString("en-US");
  if (st === "$") return v < 0 ? `($${body})` : `$${body}`;
  if (st === "%") return `${v < 0 ? "−" : ""}${body}%`;
  return `${v < 0 ? "−" : ""}${body}`;
}

/** Round a generated distractor to look like the right answer (same step size). */
function likeKey(v: number, key: number, dp: number): number {
  if (dp > 0) return Math.round(v * 10 ** dp) / 10 ** dp;
  const a = Math.abs(key);
  const step = a >= 100000 && a % 1000 === 0 ? 1000 : a >= 1000 && a % 100 === 0 ? 100 : a >= 100 && a % 10 === 0 ? 10 : 1;
  return Math.round(v / step) * step;
}

/** Plausible wrong numbers: the question's figures and sensible combinations of them, near the answer's size. */
function fromFigures(ev: HaldenEvent, key: number, dp: number, st: Style): number[] {
  const ts = tokens(ev.text);
  const c: number[] = [];
  for (const t of ts) if ((st === "$") === (t.unit === "$")) c.push(t.value);
  for (let i = 0; i < ts.length; i++) for (let j = 0; j < ts.length; j++) {
    if (i === j) continue;
    const a = ts[i], b = ts[j];
    if (st === "$") {
      if (a.unit === "$" && b.unit === "$") c.push(a.value + b.value, a.value - b.value);
      if (a.unit === "$" && b.unit !== "$") c.push(a.value * b.value, a.value / b.value);
    } else {
      if (a.unit !== "$" && a.unit === b.unit) c.push(a.value + b.value, a.value - b.value);
      if (a.unit === b.unit && b.value !== 0) c.push(a.value / b.value); // ratios: like over like
    }
  }
  const money = ts.filter((t) => t.unit === "$").map((t) => Math.abs(t.value));
  const mag = Math.abs(key) || (st === "$" && money.length ? Math.max(...money) / 4 : 1);
  const like = key !== 0 ? key : money.find((m) => m % 1000 === 0) ? 1000 : 1;
  return c
    .map((v) => likeKey(key < 0 ? -Math.abs(v) : Math.abs(v), like, dp))
    .filter((v) => Number.isFinite(v) && v !== 0 && Math.abs(v) >= mag / 4 && Math.abs(v) <= mag * 4)
    .sort((x, y) => Math.abs(Math.log(Math.abs(x) / mag)) - Math.abs(Math.log(Math.abs(y) / mag)));
}

const seedOf = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
function shuffle<T>(xs: T[], seed: string): T[] {
  const h = seedOf(seed);
  return xs.map((x, k) => ({ x, r: Math.abs(Math.imul(h ^ (k + 1), 2654435761)) % 100003 })).sort((a, b) => a.r - b.r).map((o) => o.x);
}

function numberChoices(ev: HaldenEvent, f: Field): Choice[] {
  const key = f.key ?? 0;
  const st = styleOf(f, ev);
  const dp = places(f, key);
  const out: Choice[] = [{ label: label(key, st, dp), ok: true, v: key }];
  const seen = new Set([out[0].label]);
  const add = (v: number, kind: TrapKind, msg: string) => {
    const l = label(v, st, dp);
    if (seen.has(l)) return;
    seen.add(l);
    out.push({ label: l, kind, msg, v });
  };
  for (const t of f.traps) if (t.v != null) add(t.v, t.kind, t.msg);
  for (const v of fromFigures(ev, key, dp, st)) { if (out.length >= TARGET) break; add(v, "amount", `“${f.label}” is off.`); }
  for (const m of [1.25, 0.8, 1.5, 0.5, 2, 1.1, 0.9]) {
    if (out.length >= TARGET) break;
    add(key === 0 ? likeKey(m * 1000, 1000, dp) : likeKey(key * m, key, dp), "amount", `“${f.label}” is off.`);
  }
  return out;
}

const dayLabel = (d: string) => { const [m, day] = d.split("-").map(Number); return `${MONTHS[m - 1]} ${day}`; };
function shiftDate(d: string, days: number) {
  const [m, day] = d.split("-").map(Number);
  const t = new Date(Date.UTC(2001, m - 1, day + days));
  return `${t.getUTCMonth() + 1}-${t.getUTCDate()}`;
}

function dateChoices(f: Field): Choice[] {
  const out: Choice[] = [{ label: dayLabel(f.date!), ok: true }];
  const seen = new Set([out[0].label]);
  const add = (d: string, kind: TrapKind, msg: string) => { const l = dayLabel(d); if (!seen.has(l)) { seen.add(l); out.push({ label: l, kind, msg }); } };
  for (const t of f.traps) if (t.date) add(t.date, t.kind, t.msg);
  for (const n of [15, -15, 30, 5]) { if (out.length >= TARGET) break; add(shiftDate(f.date!, n), "timing", "Not that date."); }
  return out;
}

/** Turn every non-entry field into a pick-one question. */
export function asMultipleChoice(ev: HaldenEvent): HaldenEvent {
  if (!ev.fields?.length) return ev;
  const fields = ev.fields.map((f, i) => {
    if (f.choices) return f;
    const seed = `${ev.id}:${i}:${f.key ?? f.date ?? ""}`;
    if (f.text) return f.fallback ? { ...f, choices: shuffle(f.fallback, seed) } : f;
    if (f.date) return { ...f, choices: shuffle(dateChoices(f), seed) };
    return { ...f, choices: shuffle(numberChoices(ev, f), seed) };
  });
  return { ...ev, fields };
}
