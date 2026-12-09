import { ACCOUNTS, ALIASES } from "./catalog";
import type { Grade, HaldenEvent, JELine, Treatment } from "./types";

export function num(v: unknown): number {
  if (v == null) return NaN;
  const s = String(v).replace(/[$,\s]/g, "");
  if (s === "") return NaN;
  const neg = /^\(.*\)$/.test(s) || s.startsWith("-");
  const n = parseFloat(s.replace(/[()\-]/g, ""));
  return neg ? -n : n;
}

export function canon(name: string): string | null {
  const t = name.trim();
  if (!t) return null;
  const lo = t.toLowerCase();
  for (const a of Object.keys(ACCOUNTS)) if (a.toLowerCase() === lo) return a;
  return ALIASES[lo] ?? null;
}

export function parseDate(s: string): string | null {
  const m: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const t = s.trim().toLowerCase();
  let r = t.match(/^([a-z]{3})[a-z]*\.?\s+(\d{1,2})/);
  if (r && m[r[1]]) return `${m[r[1]]}-${+r[2]}`;
  r = t.match(/^(\d{1,2})[/\-](\d{1,2})/);
  if (r) return `${+r[1]}-${+r[2]}`;
  return null;
}

const normDate = (d: string) => d.split("-").map((x) => String(+x)).join("-");

export function normT(s: string): string {
  return s.toLowerCase().replace(/[‘’]/g, "'")
    .replace(/non[\s-]*current/g, "noncurrent").replace(/long[\s-]*term/g, "noncurrent")
    .replace(/\s+/g, " ").trim();
}

function hitT(s: string, p: string): boolean {
  const q = normT(p);
  const e = q.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${e}${q.length <= 3 ? "($|[^a-z0-9])" : ""}`).test(s);
}

export function gradeFields(ev: HaldenEvent, vals: Record<string, string>): Grade {
  for (const f of ev.fields ?? []) {
    const raw = vals[f.k] ?? "";
    if (f.choices) {
      if (!raw) return { incomplete: `Pick an answer for “${f.label}”.` };
      const c = f.choices.find((x) => x.label === raw);
      if (!c) return { incomplete: `Pick an answer for “${f.label}”.` };
      if (!c.ok) return { ok: false, kind: c.kind ?? "account", msg: c.msg ?? "Not that one.", ...(c.v != null && f.key != null ? { got: c.v, want: [f.key] } : {}) };
      continue;
    }
    if (f.date) {
      const d = parseDate(raw);
      if (!d) return { incomplete: `Type a date for “${f.label}”.` };
      if (d !== normDate(f.date)) {
        for (const t of f.traps) if (t.date && normDate(t.date) === d) return { ok: false, kind: t.kind, msg: t.msg };
        return { ok: false, kind: "timing", msg: "Not that date." };
      }
      continue;
    }
    if (f.text) {
      const s = normT(raw);
      if (!s) return { incomplete: `Type an answer for “${f.label}”.` };
      for (const t of f.traps) if (t.t && hitT(s, t.t)) return { ok: false, kind: t.kind, msg: t.msg };
      if (f.text.some((a) => hitT(s, a))) continue;
      if (f.fallback) return { incomplete: `I couldn't match “${raw.trim()}” to an answer for “${f.label}”, so it doesn't count either way. Pick the one you meant.`, unmatched: f.k };
      return { ok: false, kind: "account", msg: `“${f.label}”: that's not it.` };
    }
    const v = num(raw);
    if (isNaN(v)) return { incomplete: `Fill in “${f.label}”.` };
    const key = f.key ?? 0;
    const tol = f.tol ?? 1;
    if (Math.abs(v - key) >= tol) {
      const at = { got: v, want: [key] };
      for (const t of f.traps) if (t.v != null && Math.abs(v - t.v) < tol) return { ok: false, kind: t.kind, msg: t.msg, ...at };
      if (key !== 0 && Math.abs(v + key) < tol) return { ok: false, kind: "flip", msg: `Sign is backwards on “${f.label}”.` };
      return { ok: false, kind: "amount", msg: `“${f.label}” is off.`, ...at };
    }
  }
  return { ok: true };
}

export interface DraftRow { a: string; dr: string; cr: string }

export function readDraft(rows: DraftRow[]): { lines: JELine[]; bad: string[] } {
  const lines: JELine[] = [];
  const bad: string[] = [];
  rows.forEach((r, i) => {
    if (!r.a.trim() && !r.dr && !r.cr) return;
    const a = canon(r.a);
    const dr = num(r.dr), cr = num(r.cr);
    if (!a) return void bad.push(`Line ${i + 1}: “${r.a || "(blank)"}” isn't in the chart of accounts.`);
    const hasDr = !isNaN(dr) && dr !== 0, hasCr = !isNaN(cr) && cr !== 0;
    if (!hasDr && !hasCr) return void bad.push(`Line ${i + 1}: add an amount.`);
    if (hasDr && hasCr) return void bad.push(`Line ${i + 1}: use either the debit or the credit column.`);
    lines.push(hasDr ? { a, dr } : { a, cr });
  });
  return { lines, bad };
}

export function netMap(lines: JELine[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const l of lines) m[l.a] = (m[l.a] ?? 0) + (l.dr ?? 0) - (l.cr ?? 0);
  for (const k of Object.keys(m)) if (Math.abs(m[k]) < 0.5) delete m[k];
  return m;
}

export function gradeJE(ev: HaldenEvent, lines: JELine[]): Grade {
  const u = netMap(lines), k = netMap(ev.key ?? []);
  const sig = (m: Record<string, number>) => Object.keys(m).sort().join("|");
  const eq = (a: number, b: number) => Math.abs(a - b) < 1;
  for (const alt of ev.alt ?? []) {
    const m = netMap(alt);
    if (sig(m) === sig(u) && Object.keys(m).every((a) => eq(u[a], m[a]))) return { ok: true };
  }
  const amts = lines.map((l) => l.dr ?? l.cr ?? 0);
  const trap = () => {
    const want = [...new Set((ev.key ?? []).map((l) => l.dr ?? l.cr ?? 0))];
    for (const t of ev.traps ?? []) if (amts.some((v) => eq(v, t.v))) return { ok: false as const, kind: t.kind, msg: t.msg, got: t.v, want };
    return null;
  };
  if (sig(u) === sig(k)) {
    if (Object.keys(k).every((a) => eq(u[a], k[a]))) return { ok: true };
    const flips = Object.keys(k).filter((a) => Math.sign(u[a]) !== Math.sign(k[a]));
    if (flips.length)
      return { ok: false, kind: "flip", msg: `Check which side ${flips.length > 1 ? "these accounts go" : "this account goes"} on: ${flips.join(", ")}.` };
    return trap() ?? { ok: false, kind: "amount", msg: "Right accounts, right sides. At least one amount is off." };
  }
  for (const a of Object.keys(u)) if (ev.wrongAcct?.[a]) return { ok: false, kind: "account", msg: ev.wrongAcct[a] };
  const missing = Object.keys(k).filter((a) => !(a in u));
  return trap() ?? {
    ok: false, kind: "account",
    msg: missing.length ? `An account is missing or wrong. Think about what else this transaction touches.` : "One of these accounts doesn't belong in this entry.",
  };
}

export function gradeTreatment(ev: HaldenEvent, pick: Treatment | null): Grade {
  if (!pick) return { incomplete: "Pick a treatment first: adjust, disclose only, or no action." };
  if (pick !== ev.treatment)
    return { ok: false, kind: "treatment", msg: pick === "adjust" ? "This one doesn't change the year-end numbers." : "Think about whether the condition existed at year-end." };
  return { ok: true };
}
