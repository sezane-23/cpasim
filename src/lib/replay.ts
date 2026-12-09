/**
 * Trap replay: rebuild how a number was produced from the figures in the question.
 * Given a question's text and a target number, find the simplest arithmetic path
 * (one to three figures, optionally scaled by a month/day constant) that lands on it.
 */

export interface Token {
  value: number;
  display: string;
  start: number;
  end: number;
  pct: boolean;
  unit: Unit;
}

/** $ money, % rate or ratio, n count */
export type Unit = "$" | "%" | "n";

export interface Path {
  parts: string[]; // e.g. ["$200,000", "×", "35%"]
  used: Token[];
  result: number;
  /** how many time constants (12, 365, 2) the path uses */
  consts: number;
  unit: Unit;
  /** intermediate results inside the path (for 3+ figures) */
  mids: number[];
}

const MONTH = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+$/;

export function tokens(text: string): Token[] {
  const out: Token[] = [];
  const re = /\$?\d[\d,]*(?:\.\d+)?%?(?:\s(?:million|billion))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const raw = m[0].replace(/,+$/, "");
    const before = text.slice(Math.max(0, m.index - 12), m.index);
    const after = text.slice(m.index + raw.length, m.index + raw.length + 2);
    // skip labels and dates: Year 2, Q3, Dec 31, 10-K, 2/10, years like 2025
    if (/(?:Year|Q|Form|level|Level|step|Step)\s*$/.test(before) || MONTH.test(before)) continue;
    if (/^[-/]\d|^-[A-Z]/.test(after) || /[-/]$/.test(before)) continue;
    const clean = raw.replace(/[$,%]|\s(?:million|billion)/g, "");
    let v = parseFloat(clean);
    if (!Number.isFinite(v)) continue;
    if (!raw.startsWith("$") && !raw.endsWith("%") && /^(19|20)\d\d$/.test(clean)) continue;
    if (/million/.test(raw)) v *= 1e6;
    if (/billion/.test(raw)) v *= 1e9;
    const pct = raw.endsWith("%");
    if (pct) v /= 100;
    if (out.some((t) => t.value === v)) continue;
    out.push({ value: v, display: raw.trim(), start: m.index, end: m.index + raw.length, pct, unit: pct ? "%" : raw.startsWith("$") ? "$" : "n" });
  }
  return out.slice(0, 14);
}

const CONSTS: Token[] = [12, 365, 2].map((c) => ({ value: c, display: String(c), start: -1, end: -1, pct: false, unit: "n" as Unit }));
type Op = "+" | "−" | "×" | "÷";
const OPS: Op[] = ["×", "−", "+", "÷"];
const ap = (a: number, op: Op, b: number) => (op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b === 0 ? NaN : a / b);

/** Result unit of an operation, or null when it makes no accounting sense ($ + %, $ × $, …). */
function unitOf(a: Unit, op: Op, b: Unit): Unit | null {
  if (op === "+" || op === "−") return a === b ? a : null;
  if (op === "×") {
    if (a === "$" && b === "$") return null;
    if (a === "$" || b === "$") return "$";
    if (a === "%" && b === "%") return "%";
    return a === "n" && b === "n" ? "n" : "n";
  }
  // ÷
  if (a === "$" && b === "$") return "%";
  if (a === "$") return "$";
  if (b === "$") return null;
  if (a === "%" && b === "%") return "%";
  return a;
}

function close(x: number, t: number) {
  if (!Number.isFinite(x)) return false;
  const tol = Math.abs(t) < 100 ? 0.006 : Math.max(1, Math.abs(t) * 0.0005);
  return Math.abs(x - t) <= tol;
}

/** Simplest path from the question's figures to `target` that passes `ok`, or null. */
export function findPath(text: string, target: number, ok: (p: Path) => boolean = () => true): Path | null {
  for (const p of paths(text, target)) if (ok(p)) return p;
  return null;
}

interface Node { v: number; u: Unit; t: Token[]; p: string[]; op: Op | null; k: number; mids: number[] }

const leaf = (t: Token): Node => ({ v: t.value, u: t.unit, t: t.start >= 0 ? [t] : [], p: [t.display], op: null, k: t.start >= 0 ? 0 : 1, mids: [] });

/** Combine two sub-expressions if the units make sense. */
function join(x: Node, op: Op, y: Node): Node | null {
  const u = unitOf(x.u, op, y.u);
  if (!u) return null;
  const v = ap(x.v, op, y.v);
  if (!Number.isFinite(v)) return null;
  // parenthesize a lower-precedence side
  const lo = (n: Node) => n.op === "+" || n.op === "−";
  const px = (op === "×" || op === "÷") && lo(x) ? ["(", ...x.p, ")"] : x.p;
  const py = (op === "×" || op === "÷" || op === "−") && (lo(y) || (op === "÷" && y.op !== null)) ? ["(", ...y.p, ")"] : y.p;
  return { v, u, t: [...x.t, ...y.t], p: [...px, op, ...py], op, k: x.k + y.k, mids: [...x.mids, ...y.mids, ...(x.op ? [x.v] : []), ...(y.op ? [y.v] : [])] };
}

function* paths(text: string, target: number): Generator<Path> {
  if (!Number.isFinite(target) || Math.abs(target) < 1e-9) return;
  const ts = tokens(text);
  const leaves = ts.map(leaf);
  const consts = CONSTS.map(leaf);
  const goals = target < 0 ? [target, -target] : [target];
  const out = (n: Node, g: number): Path => ({ parts: n.p, used: n.t, result: g, consts: n.k, unit: n.u, mids: n.mids });
  const disjoint = (a: Node, b: Node) => !a.t.some((t) => b.t.includes(t));

  // all two-figure combinations, plus a figure scaled by a time constant
  const pairs: Node[] = [];
  for (let i = 0; i < leaves.length; i++) for (let j = 0; j < leaves.length; j++) {
    if (i === j) continue;
    for (const op of OPS) {
      if ((op === "+" || op === "×") && i > j) continue; // commutative
      const n = join(leaves[i], op, leaves[j]);
      if (n) pairs.push(n);
    }
  }
  const scaled: Node[] = [];
  for (const l of leaves) for (const c of consts) for (const op of ["×", "÷"] as Op[]) { const n = join(l, op, c); if (n) scaled.push(n); }

  for (const g of goals) {
    for (const l of leaves) if (close(l.v, g) && Math.abs(g) >= 1) yield out(l, g);
    for (const n of pairs) if (close(n.v, g)) yield out(n, g);
    for (const n of scaled) if (close(n.v, g)) yield out(n, g);
    // three figures: (pair) op figure, figure op (pair); then pair scaled by a constant
    for (const n of pairs) for (const l of leaves) {
      if (!disjoint(n, l)) continue;
      for (const op of OPS) {
        const a = join(n, op, l); if (a && close(a.v, g)) yield out(a, g);
        if (op === "−" || op === "÷") { const b = join(l, op, n); if (b && close(b.v, g)) yield out(b, g); }
      }
    }
    for (const n of pairs) for (const c of consts) for (const op of ["×", "÷"] as Op[]) {
      const a = join(n, op, c); if (a && close(a.v, g)) yield out(a, g);
    }
    if (Math.abs(g) < 100 || leaves.length > 10) continue; // four-figure paths only for money-sized answers (small numbers match by chance)
    for (let i = 0; i < pairs.length; i++) for (let j = 0; j < pairs.length; j++) {
      const x = pairs[i], y = pairs[j];
      if (!disjoint(x, y)) continue;
      for (const op of OPS) {
        if ((op === "+" || op === "×") && i > j) continue;
        const a = join(x, op, y); if (a && close(a.v, g)) yield out(a, g);
      }
    }
    for (const n of pairs) for (const l of leaves) {
      if (!disjoint(n, l)) continue;
      for (const op of OPS) {
        const a = join(n, op, l); if (!a) continue;
        for (const m of [...leaves, ...consts]) {
          if (!disjoint(a, m)) continue;
          for (const op2 of OPS) { const b = join(a, op2, m); if (b && close(b.v, g)) yield out(b, g); }
        }
      }
    }
  }
}

export interface Mark { start: number; end: number; tone: "bad" | "good" }

/** Highlight the figures (and the words leading into them) that differ between the two paths. */
export function marks(text: string, wrong: Path | null, right: Path | null): Mark[] {
  const inR = new Set(right?.used.map((t) => t.start) ?? []);
  const inW = new Set(wrong?.used.map((t) => t.start) ?? []);
  const out: Mark[] = [];
  const widen = (t: Token) => {
    let s = t.start;
    const lead = text.slice(0, s);
    const stop = Math.max(lead.lastIndexOf(","), lead.lastIndexOf(";"), lead.lastIndexOf("."), lead.lastIndexOf(":"), lead.lastIndexOf("\n"), lead.lastIndexOf("(" ));
    const words = lead.slice(stop + 1).split(/(?=\s)/);
    const keep = words.slice(-5).join("");
    s = Math.max(stop + 1, t.start - keep.length);
    while (s < t.start && /\s/.test(text[s])) s++;
    let e = t.end;
    const tail = text.slice(e).match(/^(?:\s(?:a|per|each|of)\b)?\s?(?:year|month|share|unit|ton)s?\b/);
    if (tail) e += tail[0].length;
    return { start: s, end: e };
  };
  for (const t of wrong?.used ?? []) if (!inR.has(t.start)) out.push({ ...widen(t), tone: "bad" });
  for (const t of right?.used ?? []) if (!inW.has(t.start)) out.push({ ...widen(t), tone: "good" });
  out.sort((a, b) => a.start - b.start);
  // drop overlaps
  return out.filter((m, i) => i === 0 || m.start >= out[i - 1].end);
}

const sameVal = (a: number, b: number) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 1e-6);

/** The right path, accepted only if every figure it uses also appears in the explanation (guards against coincidences). */
export function rightPath(text: string, why: string, key: number): Path | null {
  const whyVals = tokens(why).map((t) => t.value);
  const inWhy = (v: number) => whyVals.some((w) => sameVal(w, v) || sameVal(w, -v));
  // every figure, and every intermediate result, must show up in the worked answer: no coincidences
  return findPath(text, key, (p) => p.used.every((t) => inWhy(t.value)) && p.mids.every(inWhy));
}

/**
 * The learner's path: a near copy of the right path with one figure swapped, dropped or added.
 * Without a right path, only a one- or two-figure path is trusted.
 */
export function wrongPath(text: string, value: number, right: Path | null): Path | null {
  if (!Number.isFinite(value)) return null;
  return findPath(text, value, (p) => {
    if (p.consts > (right?.consts ?? 0)) return false; // never invent a ×12 the right answer didn't need
    if (!right) return p.used.length <= 2;
    if (p.used.length > 3) return false;
    const r = new Set(right.used.map((t) => t.start)), w = new Set(p.used.map((t) => t.start));
    const diff = [...r].filter((x) => !w.has(x)).length + [...w].filter((x) => !r.has(x)).length;
    return diff > 0 && diff <= 2 && Math.abs(p.used.length - right.used.length) <= 1;
  });
}
