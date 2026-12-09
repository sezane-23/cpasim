import { ACCOUNTS, eventFor } from "./catalog";
import { ENTITIES, type EntityId } from "./entities";
import type { PostedJE } from "./types";

export const fmt = (n: number) => {
  const r = Math.round(n);
  return (r < 0 ? "(" : "") + Math.abs(r).toLocaleString("en-US") + (r < 0 ? ")" : "");
};
export const money = (n: number) => "$" + fmt(n);

/** Net debit balance per account from posted entries. */
export function balances(je: PostedJE[]): Record<string, number> {
  const b: Record<string, number> = {};
  for (const j of je) for (const l of j.lines) b[l.a] = (b[l.a] ?? 0) + (l.dr ?? 0) - (l.cr ?? 0);
  return b;
}

const ORDER = ["A", "XA", "L", "XL", "E", "XE", "R", "X", "C"] as const;

/** Trial balance rows ordered by statement class. */
export function trialBalance(je: PostedJE[]) {
  const b = balances(je);
  const rows = Object.entries(b)
    .filter(([, v]) => Math.abs(v) >= 0.5)
    .map(([a, v]) => ({ a, cls: ACCOUNTS[a] ?? "C", dr: v > 0 ? v : 0, cr: v < 0 ? -v : 0 }))
    .sort((x, y) => ORDER.indexOf(x.cls) - ORDER.indexOf(y.cls) || x.a.localeCompare(y.a));
  const dr = rows.reduce((t, r) => t + r.dr, 0);
  const cr = rows.reduce((t, r) => t + r.cr, 0);
  return { rows, dr, cr };
}

/** The entity an entry posted to. Older saves didn't store it, so fall back to the dealing's entity. */
export const entOf = (j: PostedJE): EntityId => j.ent ?? eventFor(j.eid, 0)?.entity ?? "HSC";

export const entriesFor = (je: PostedJE[], e: EntityId | "CONS") =>
  je.filter((j) => (e === "CONS" ? ENTITIES[entOf(j)].consolidated : entOf(j) === e));

/** Consolidating worksheet: each account's net balance per entity column, plus the consolidated total. */
export function worksheet(je: PostedJE[], cols: EntityId[]) {
  const per = Object.fromEntries(cols.map((c) => [c, balances(entriesFor(je, c))])) as Record<EntityId, Record<string, number>>;
  const accts = [...new Set(cols.flatMap((c) => Object.keys(per[c])))]
    .filter((a) => cols.some((c) => Math.abs(per[c][a] ?? 0) >= 0.5))
    .sort((x, y) => ORDER.indexOf(ACCOUNTS[x] as (typeof ORDER)[number] ?? "C") - ORDER.indexOf(ACCOUNTS[y] as (typeof ORDER)[number] ?? "C") || x.localeCompare(y));
  const rows = accts.map((a) => ({ a, by: cols.map((c) => per[c][a] ?? 0), total: cols.reduce((t, c) => t + (per[c][a] ?? 0), 0) }));
  return { rows, totals: cols.map((_, i) => rows.reduce((t, r) => t + r.by[i], 0)), net: rows.reduce((t, r) => t + r.total, 0) };
}
