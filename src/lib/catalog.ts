import raw from "@/content/events.json";
import { TEMPLATES } from "@/content/bank";
import { JE_EXTRAS } from "@/content/jeOptions";
import { placeInGroup } from "./entities";
import { asMultipleChoice } from "./mc";
import { TEXT_CHOICES } from "@/content/textChoices";
import { instantiate, type Template } from "./variants";
import type { ChapterKey, Choice, EventType, HaldenEvent, JELine, RawEvent, TrapKind } from "./types";

export const COMPANY = "Halden Supply Co.";

export const CHAPTERS: Record<ChapterKey, string> = {
  REV: "Revenue & receivables",
  INV: "Inventory",
  PPE: "PP&E & intangibles",
  LSE: "Leases",
  DEBT: "Bonds & liabilities",
  EQ: "Equity",
  TAX: "Income taxes",
  INVST: "Investments & groups",
  FS: "Reporting & disclosure",
  CF: "Cash flows",
  ANL: "Ratios & analysis",
  PSHIP: "Partnerships",
  FX: "Foreign currency",
  SEC: "SEC & special frameworks",
  MGMT: "Budgets & variances",
};

export const TYPES: Record<EventType, string> = {
  entry: "Journal entry",
  statement: "Build the statement",
  close: "Close-the-books call",
  compute: "Compute",
  text: "Make the call",
  calendar: "Filing calendar",
  choice: "Pick one",
};

export const KINDS: Record<TrapKind, { label: string; cat: TrapCat }> = {
  flip: { label: "Flipped sides", cat: "flip" },
  account: { label: "Wrong account", cat: "account" },
  class: { label: "Wrong section", cat: "account" },
  amount: { label: "Wrong amount", cat: "amount" },
  raw: { label: "Wrong amount — raw number", cat: "amount" },
  carrying: { label: "Wrong amount — old balance", cat: "amount" },
  allocate: { label: "Wrong amount — not allocated", cat: "amount" },
  timing: { label: "Wrong timing", cat: "timing" },
  treatment: { label: "Wrong treatment", cat: "account" },
  shown: { label: "Answer shown", cat: "shown" },
};

export type TrapCat = "flip" | "account" | "amount" | "timing" | "shown";
export const TRAP_CATS: [Exclude<TrapCat, "shown">, string][] = [
  ["flip", "Flipped sides"],
  ["account", "Wrong account / section"],
  ["amount", "Wrong amount"],
  ["timing", "Wrong timing"],
];

/** A = asset, XA = contra-asset, L = liability, XL = contra-liability, E = equity, XE = contra-equity, R = revenue/gain, X = expense/loss, C = other casebook account. */
export type AcctClass = "A" | "XA" | "L" | "XL" | "E" | "XE" | "R" | "X" | "C";

export const ACCOUNTS: Record<string, AcctClass> = {
  Cash: "A", "Accounts receivable": "A", "Allowance for credit losses": "XA", "Prepaid expenses": "A",
  Inventory: "A", Equipment: "A", "Accumulated depreciation": "XA", Land: "A",
  "Accounts payable": "L", "Contract liability": "L", "Interest payable": "L", "Notes payable": "L",
  "Bonds payable": "L", "Discount on bonds payable": "XL", "Premium on bonds payable": "L",
  "Gain contingency receivable": "A",
  "Common stock": "E", "Additional paid-in capital": "E", "Retained earnings": "E",
  "Service revenue": "R", "Gain on lawsuit": "R",
  "Interest expense": "X", "Depreciation expense": "X", "Credit loss expense": "X",
  "Repairs and maintenance expense": "X", "Freight expense": "X", "Testing and setup expense": "X", "Legal expense": "X",
  // broader chart used by bank-derived events
  "Notes receivable": "A", "Interest receivable": "A", "Investments": "A", "Investment in subsidiary": "A", "Equity-method investment": "A",
  "Deferred tax asset": "A", "Building": "A", "Goodwill": "A", "Patents": "A", "Right-of-use asset": "A", "Prepaid insurance": "A",
  "Prepaid rent": "A", "Supplies": "A", "Treasury stock": "XE", "Allowance to reduce inventory to NRV": "XA",
  "Wages payable": "L", "Salaries payable": "L", "Income taxes payable": "L", "Deferred tax liability": "L", "Dividends payable": "L",
  "Lease liability": "L", "Warranty liability": "L", "Sales tax payable": "L", "Mortgage payable": "L",
  "Asset retirement obligation": "L", "Litigation liability": "L", "Accrued liabilities": "L",
  "Additional paid-in capital — treasury stock": "E", "Preferred stock": "E", "Accumulated other comprehensive income": "E", "Stock dividend distributable": "E",
  "Sales revenue": "R", "Interest revenue": "R", "Rent revenue": "R", "Investment income": "R", "Dividend revenue": "R", "Gain on sale of equipment": "R",
  "Gain on extinguishment of debt": "R", "Foreign exchange gain": "R", "Unrealized holding gain": "R",
  "Cost of goods sold": "X", "Income tax expense": "X", "Wage expense": "X", "Salaries expense": "X", "Rent expense": "X", "Insurance expense": "X",
  "Warranty expense": "X", "Amortization expense": "X", "Loss on sale of equipment": "X", "Loss on extinguishment of debt": "X",
  "Impairment loss": "X", "Foreign exchange loss": "X", "Unrealized holding loss": "X", "Litigation loss": "X", "Royalty expense": "X",
  "Compensation expense": "X", "Supplies expense": "X", "Advertising expense": "X",
};

export const ALIASES: Record<string, string> = {
  "unearned revenue": "Contract liability", "deferred revenue": "Contract liability", "customer deposits": "Contract liability",
  apic: "Additional paid-in capital", "paid-in capital in excess of par": "Additional paid-in capital", "apic - common": "Additional paid-in capital",
  "bad debt expense": "Credit loss expense", "allowance for doubtful accounts": "Allowance for credit losses",
  "allowance for expected credit losses": "Allowance for credit losses",
  "bond discount": "Discount on bonds payable", "discount on bonds": "Discount on bonds payable", discount: "Discount on bonds payable",
  revenue: "Sales revenue", sales: "Sales revenue", "service revenue": "Service revenue", "wages expense": "Wage expense", "patent": "Patents",
  machine: "Equipment", machinery: "Equipment", "a/r": "Accounts receivable", ar: "Accounts receivable",
  "accum depreciation": "Accumulated depreciation", "accumulated depreciation - equipment": "Accumulated depreciation",
  cs: "Common stock", "common stock - par": "Common stock", bonds: "Bonds payable",
  "income tax payable": "Income taxes payable", "taxes payable": "Income taxes payable", dta: "Deferred tax asset", dtl: "Deferred tax liability",
  "tax expense": "Income tax expense", cogs: "Cost of goods sold", "rou asset": "Right-of-use asset", "aoci": "Accumulated other comprehensive income",
};

const toLines = (k: [string, number, number][]): JELine[] =>
  k.map(([a, dr, cr]) => (dr ? { a, dr } : { a, cr }));

function convert(q: RawEvent): HaldenEvent {
  const ev: HaldenEvent = {
    id: q.id, n: q.n, chapter: q.c, title: q.t, type: q.tr ? "close" : q.y,
    text: q.tx, why: q.w, note: q.nt,
  };
  if (q.k) ev.key = toLines(q.k);
  if (q.alt) ev.alt = q.alt.map(toLines);
  if (q.tp) ev.traps = q.tp.map(([v, kind, msg]) => ({ v, kind, msg }));
  if (q.wa) ev.wrongAcct = q.wa;
  if (q.tr) ev.treatment = q.tr;
  if (q.f)
    ev.fields = q.f.map((f, i) => {
      const x = f.x ?? [];
      const base = { k: `f${i}`, label: f.l };
      if (f.t) return { ...base, text: f.t, traps: x.map(([t, kind, msg]) => ({ t: String(t), kind, msg })) };
      if (f.d) return { ...base, date: f.d, traps: x.map(([d, kind, msg]) => ({ date: String(d), kind, msg })) };
      return { ...base, key: f.a, tol: f.tol, traps: x.map(([v, kind, msg]) => ({ v: Number(v), kind, msg })) };
    });
  for (const lines of [ev.key, ...(ev.alt ?? [])])
    if (lines) for (const l of lines) if (!(l.a in ACCOUNTS)) ACCOUNTS[l.a] = "C";
  return ev;
}

/** Attach the journal-entry account list: answer accounts, accepted alternatives, wrong-account traps and curated near misses. */
function withOptions(ev: HaldenEvent): HaldenEvent {
  if (!ev.key) return ev;
  const set = new Set<string>();
  for (const lines of [ev.key, ...(ev.alt ?? [])]) for (const l of lines) set.add(l.a);
  for (const a of Object.keys(ev.wrongAcct ?? {})) set.add(a);
  for (const a of JE_EXTRAS[ev.id] ?? []) set.add(a);
  for (const a of set) if (!(a in ACCOUNTS)) ACCOUNTS[a] = "C";
  return { ...ev, options: [...set].sort((x, y) => x.localeCompare(y)) };
}

/** Final touches every dealing gets: its entity in the group, and the account list for its entry. */
function finish(ev: HaldenEvent): HaldenEvent {
  return asMultipleChoice(withFallback(withOptions(placeInGroup(ev))));
}

/** Written-answer fields get readable options, shuffled the same way every time. */
function withFallback(ev: HaldenEvent): HaldenEvent {
  if (!ev.fields?.some((f) => f.text)) return ev;
  const fields = ev.fields.map((f, i) => {
    const c = f.text && TEXT_CHOICES[`${ev.id}:${i}`];
    if (!c) return f;
    const opts: Choice[] = [
      { label: c.ok, ok: true },
      ...f.traps.filter((t) => t.t && c.x[t.t]).map((t) => ({ label: c.x[t.t!], kind: t.kind, msg: t.msg })),
      ...(c.extra ?? []).map(([label, msg]) => ({ label, kind: "account" as TrapKind, msg })),
    ];
    let h = 0; for (const ch of ev.id + i) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const order = opts.map((o, k) => ({ o, r: Math.abs(Math.imul(h ^ (k + 1), 2654435761)) % 1000 })).sort((a, b) => a.r - b.r).map((x) => x.o);
    return { ...f, fallback: order };
  });
  return { ...ev, fields };
}

const STATIC: HaldenEvent[] = (raw as RawEvent[]).map((q) => finish({ ...convert(q), source: "casebook" as const }));
const TPL = new Map<string, { t: Template; n: number }>(TEMPLATES.map((t, i) => [t.id, { t, n: STATIC.length + i + 1 }]));

/** Every event, with template events shown at their first set of numbers. */
export const EVENTS: HaldenEvent[] = [...STATIC, ...TEMPLATES.map((t) => finish(instantiate(t, TPL.get(t.id)!.n, 0)))];
const BY_ID = new Map(EVENTS.map((e) => [e.id, e]));
export const eventById = (id: string) => BY_ID.get(id);

/** The event as the learner sees it on a given visit (new numbers for template events). */
export function eventFor(id: string, visit: number): HaldenEvent | undefined {
  const tp = TPL.get(id);
  return tp ? finish(instantiate(tp.t, tp.n, visit)) : BY_ID.get(id);
}

/** Interleave chapters round-robin so topics mix on the Desk. */
export const QUEUE: HaldenEvent[] = (() => {
  const groups = (Object.keys(CHAPTERS) as ChapterKey[]).map((c) => EVENTS.filter((e) => e.chapter === c));
  const out: HaldenEvent[] = [];
  for (let r = 0; ; r++) {
    let added = false;
    for (const g of groups) if (g[r]) { out.push(g[r]); added = true; }
    if (!added) break;
  }
  return out;
})();

/** Learn-all order: every chapter and entity from day one, shuffled like a real week of business
 *  (fixed seed, so the order is stable; no two of the same chapter back to back where avoidable). */
export const QUEUE_ALL: HaldenEvent[] = (() => {
  let seed = 20261208;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const pool = [...EVENTS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const out: HaldenEvent[] = [];
  while (pool.length) {
    const last = out[out.length - 1]?.chapter;
    const k = pool.findIndex((e) => e.chapter !== last);
    out.push(...pool.splice(k < 0 ? 0 : k, 1));
  }
  return out;
})();
