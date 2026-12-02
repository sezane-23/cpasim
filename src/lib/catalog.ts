import raw from "@/content/events.json";
import type { ChapterKey, EventType, HaldenEvent, JELine, RawEvent, TrapKind } from "./types";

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

/** A = asset, XA = contra-asset, L = liability, XL = contra-liability, E = equity, R = revenue/gain, X = expense/loss, C = other casebook account. */
export type AcctClass = "A" | "XA" | "L" | "XL" | "E" | "R" | "X" | "C";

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
};

export const ALIASES: Record<string, string> = {
  "unearned revenue": "Contract liability", "deferred revenue": "Contract liability", "customer deposits": "Contract liability",
  apic: "Additional paid-in capital", "paid-in capital in excess of par": "Additional paid-in capital", "apic - common": "Additional paid-in capital",
  "bad debt expense": "Credit loss expense", "allowance for doubtful accounts": "Allowance for credit losses",
  "allowance for expected credit losses": "Allowance for credit losses",
  "bond discount": "Discount on bonds payable", "discount on bonds": "Discount on bonds payable", discount: "Discount on bonds payable",
  revenue: "Service revenue", "sales revenue": "Service revenue", sales: "Service revenue",
  machine: "Equipment", machinery: "Equipment", "a/r": "Accounts receivable", ar: "Accounts receivable",
  "accum depreciation": "Accumulated depreciation", "accumulated depreciation - equipment": "Accumulated depreciation",
  cs: "Common stock", "common stock - par": "Common stock", bonds: "Bonds payable",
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

export const EVENTS: HaldenEvent[] = (raw as RawEvent[]).map(convert);
const BY_ID = new Map(EVENTS.map((e) => [e.id, e]));
export const eventById = (id: string) => BY_ID.get(id);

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
