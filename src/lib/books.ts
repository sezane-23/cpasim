import { ACCOUNTS } from "./catalog";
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
