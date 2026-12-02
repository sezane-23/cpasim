import type { ChapterKey, EventType } from "@/lib/types";
import type { Built, Template, VarSpec, Vars } from "@/lib/variants";

export { $, je, n0, num, pct, pick, r0, r2 } from "@/lib/variants";

const TYPE: Record<string, EventType> = { e: "entry", c: "compute", x: "choice", s: "statement", d: "calendar", t: "text" };

/**
 * Compact template constructor.
 * id: short id (prefixed with H-), ty: e entry · c compute · x choice · s statement
 */
export function T(
  id: string, chapter: ChapterKey, ty: keyof typeof TYPE, title: string, src: number[],
  vars: Record<string, VarSpec>, make: (v: Vars) => Built, valid?: (v: Vars) => boolean,
): Template {
  return { id: `H-${id}`, chapter, type: TYPE[ty], title, src, vars, make, valid };
}

/** Range helper: rg(10000, 90000, 5000) */
export const rg = (min: number, max: number, step: number): VarSpec => ({ min, max, step });

/** Pick an item from a list by a variable index (for rotating which fact is asked). */
export const at = <X,>(xs: readonly X[], i: number): X => xs[Math.floor(i) % xs.length];
export const idx = (n: number): VarSpec => Array.from({ length: n }, (_, i) => i);

/** Present value of 1 and of an ordinary annuity of 1. */
export const pv1 = (r: number, n: number) => Math.pow(1 + r, -n);
export const pvA = (r: number, n: number) => (1 - Math.pow(1 + r, -n)) / r;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Factors rounded to 4 places, the way exam tables print them. */
export const f4 = (x: number) => Math.round(x * 10000) / 10000;
export const fvA = (r: number, n: number) => (Math.pow(1 + r, n) - 1) / r;
/** Tolerance for answers built from table factors: 0.1% (min $2). */
export const ftol = (x: number) => Math.max(2, Math.abs(x) * 0.001);
