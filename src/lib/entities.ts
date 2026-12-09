// The Halden group: every entity is open from day one, and each dealing lands on the books it belongs to.

import type { ChapterKey, HaldenEvent } from "./types";

export type EntityId = "HSC" | "BWT" | "HIE" | "RDG" | "NGL" | "FDN" | "CITY" | "ELIM" | "EXT";

export interface Entity {
  id: EntityId;
  name: string;
  short: string;
  role: string;
  framework: string;
  /** Rolls into the consolidated statements. */
  consolidated: boolean;
  note: string;
}

export const ENTITIES: Record<EntityId, Entity> = {
  HSC: { id: "HSC", name: "Halden Supply Co.", short: "Halden", role: "Parent", framework: "US GAAP", consolidated: true, note: "Distribution and the corporate office. You're the CFO." },
  BWT: { id: "BWT", name: "Brightwater Tools", short: "Brightwater", role: "Subsidiary · 100%", framework: "US GAAP", consolidated: true, note: "Tool manufacturing: inventory, plant, and leases." },
  HIE: { id: "HIE", name: "Halden Ireland Ltd.", short: "Ireland", role: "Foreign subsidiary · 100%", framework: "IFRS · EUR", consolidated: true, note: "Reports under IFRS in euros. Translated into dollars to consolidate." },
  RDG: { id: "RDG", name: "Ridgeway", short: "Ridgeway", role: "Subsidiary · acquired", framework: "US GAAP", consolidated: true, note: "Acquired company: intercompany sales, loans and NCI run through consolidation." },
  NGL: { id: "NGL", name: "Northgate Logistics", short: "Northgate", role: "Investee · 30%", framework: "US GAAP", consolidated: false, note: "Significant influence. It sits on Halden's books as one equity-method investment line." },
  FDN: { id: "FDN", name: "Halden Foundation", short: "Foundation", role: "Not-for-profit", framework: "FASB ASC 958", consolidated: false, note: "Net assets with and without donor restrictions. Its dealings arrive with Chapter 6." },
  CITY: { id: "CITY", name: "City of Alder Falls", short: "Alder Falls", role: "HQ city", framework: "GASB", consolidated: false, note: "Fund statements and the government-wide view. Its dealings arrive with Chapter 6." },
  ELIM: { id: "ELIM", name: "Consolidation", short: "Eliminations", role: "Group close", framework: "US GAAP", consolidated: true, note: "Eliminating entries: intercompany balances, unrealized profit, NCI." },
  EXT: { id: "EXT", name: "Outside the group", short: "Outside", role: "Advisory", framework: "Varies", consolidated: false, note: "Other companies' numbers: peer analysis, clients, deal targets. Nothing posts to Halden's books." },
};

/** Columns on the consolidating worksheet, in order. */
export const WORKSHEET: EntityId[] = ["HSC", "BWT", "HIE", "RDG", "ELIM"];

const DEPT: Record<ChapterKey, string> = {
  REV: "Sales & billing", INV: "Purchasing & warehouse", PPE: "Facilities", LSE: "Real estate", DEBT: "Treasury",
  EQ: "Corporate secretary", TAX: "Tax department", INVST: "Investments desk", FS: "Financial reporting", CF: "Financial reporting",
  ANL: "FP&A", PSHIP: "Advisory", FX: "Treasury · FX", SEC: "SEC reporting", MGMT: "FP&A",
};

const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

const CONSOLIDATION = /eliminat|intercompany|intra-entity|consolidated|noncontrolling|\bNCI\b|pushdown/i;
const FOREIGN = /\bIFRS\b|Irish|Ireland|functional currency|foreign subsidiar|foreign sub\b|(translat|remeasur)\w* (the|its) (sub|foreign)/i;
const NO_MOVE = /subsidiar|parent|Brightwater|Ridgeway|consolidat|Irish|IFRS|Halden Supply/i;
const MOVABLE: ChapterKey[] = ["INV", "PPE", "REV", "LSE", "MGMT"];

/** Whose books a dealing belongs to. */
export function entityOf(ev: HaldenEvent): EntityId {
  const t = ev.text;
  if (!/Halden|Brightwater/.test(t)) return "EXT";
  if (CONSOLIDATION.test(t)) return "ELIM";
  if (FOREIGN.test(t)) return "HIE";
  if (/Brightwater/.test(t)) return "BWT";
  if (MOVABLE.includes(ev.chapter) && !NO_MOVE.test(t) && hash(ev.id) % 3 === 0) return "BWT";
  return "HSC";
}

/** Rewrite a parent dealing as Brightwater's: same facts, the subsidiary's books. */
function asBrightwater<T>(v: T): T {
  if (typeof v === "string") return v.replace(/\bHalden's\b/g, "Brightwater's").replace(/\bHalden\b/g, "Brightwater") as T;
  if (Array.isArray(v)) return v.map(asBrightwater) as T;
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === "id" || k === "chapter" || k === "type" || k === "src" ? x : asBrightwater(x);
    return o as T;
  }
  return v;
}

/** Tag a dealing with its entity (and move it to Brightwater's books when it lands there). */
export function placeInGroup(ev: HaldenEvent): HaldenEvent {
  const entity = entityOf(ev);
  const out = entity === "BWT" && !/Brightwater/.test(ev.text) ? asBrightwater(ev) : ev;
  return { ...out, entity };
}

/** Who sends this dealing to the CFO's inbox. */
export function senderOf(ev: HaldenEvent): string {
  const e = ev.entity ?? "HSC";
  if (e === "ELIM") return "Group consolidation";
  if (e === "EXT") return ev.chapter === "ANL" ? "Board: peer review" : ev.chapter === "PSHIP" ? "Advisory: client partnership" : "Advisory request";
  return DEPT[ev.chapter];
}

/** A neutral subject line: the opening of the dealing, not the topic name. */
export function subjectOf(ev: HaldenEvent): string {
  const first = ev.text.split(/(?<=[.?!])\s/)[0];
  return first.length > 110 ? first.slice(0, 107).replace(/\s+\S*$/, "") + "…" : first;
}
