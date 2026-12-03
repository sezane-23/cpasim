// "Fix the junior": Priya Rao, staff accountant, made the same mistake you did.
// You explain it back in one sentence; the reply is checked for the idea that fixes the mistake.

import type { TrapKind } from "./types";

export interface Idea { id: string; re: RegExp; ask: string }

/** Accounting ideas, each with the words that count as saying it and Priya's follow-up when it's missing. */
const IDEAS: Idea[] = [
  { id: "tax rate", re: /\b(tax rate|enacted|rate in effect|(future|current|new|old|this year'?s?|next year'?s?|that year'?s?) rate|statutory|times the rate|× ?rate|x ?rate)/, ask: "Okay, but which tax rate should I use then?" },
  { id: "after tax", re: /\b(after[- ]tax|net of tax|1 ?[−-] ?(the )?(tax|t\b)|tax effect|less (the )?tax|apply (the )?tax|minus (the )?tax)/, ask: "Okay, but is that before or after tax?" },
  { id: "rate", re: /\b(rate|interest rate|effective|market rate|stated rate|coupon|yield|imputed)\b/, ask: "Okay, but which rate do I use?" },
  { id: "average", re: /\b(average|avg|mean|beginning (plus|\+|and) ending|weighted)/, ask: "Okay, but which balance do I divide by?" },
  { id: "time", re: /\b(months?|time[- ]weight|prorat|portion of the year|\d+ ?\/ ?12|partial year|days? outstanding|full year|half[- ]year|outstanding for)/, ask: "Okay, but for how much of the year?" },
  { id: "fair value", re: /\b(fair value|fv|market value|market price|quoted price)/, ask: "Okay, but what value do I measure it at?" },
  { id: "present value", re: /\b(present value|pv|discount(ed|ing)?|factor|annuity)/, ask: "Okay, but do I discount it?" },
  { id: "carrying amount", re: /\b(carrying (amount|value)|book value|net book|amortized cost|cv\b|ca\b|net of (the )?(allowance|discount|premium|accumulated))/, ask: "Okay, but compared to what balance?" },
  { id: "accumulated depreciation", re: /\b(accumulated depreciation|a\/d|accum)/, ask: "Okay, but what happens to accumulated depreciation?" },
  { id: "salvage", re: /\b(salvage|residual)/, ask: "Okay, but what about the salvage value?" },
  { id: "useful life", re: /\b(useful life|remaining life|life|years left|remaining years)/, ask: "Okay, but over how many years?" },
  { id: "nrv", re: /\b(nrv|net realizable|selling price less|lower of cost|lcnrv|lcm|market|replacement cost|ceiling|floor)/, ask: "Okay, but what do I compare cost to?" },
  { id: "cost", re: /\b(at cost|historical cost|original cost|purchase price|cost basis|its cost)/, ask: "Okay, but what's it recorded at then?" },
  { id: "capitalize", re: /\b(capitali[sz]|add(ed)? to (the )?(asset|cost|basis)|part of (the )?(asset|cost)|asset cost|inventor(y|iable) cost|include in (the )?cost)/, ask: "Okay, but does it go on the balance sheet or get expensed?" },
  { id: "expense", re: /\b(expens|period cost|cost of the period|hit(s)? (the )?(income|p&l)|income statement|p&l|profit or loss|charged? to)/, ask: "Okay, but where does it go then?" },
  { id: "operating", re: /\boperating\b/, ask: "Okay, but which section of the cash flow statement?" },
  { id: "investing", re: /\binvesting\b/, ask: "Okay, but which section of the cash flow statement?" },
  { id: "financing", re: /\bfinancing\b/, ask: "Okay, but which section of the cash flow statement?" },
  { id: "noncash", re: /\b(non-?cash|no cash|not cash|doesn'?t (use|involve|move) cash|supplemental|disclos)/, ask: "Okay, but did cash actually move?" },
  { id: "add back", re: /\b(add (it )?back|added back|plus back|reverse|back out|add)/, ask: "Okay, but do I add it or subtract it?" },
  { id: "subtract", re: /\b(subtract|less|minus|deduct|take (it )?out|remove|exclude|leave (it )?out|net (it )?(against|out)|offset|back out|don'?t (count|include))/, ask: "Okay, but what do I take out?" },
  { id: "include", re: /\b(include|count|add|plus|also|both|too|as well)\b/, ask: "Okay, but what am I leaving out?" },
  { id: "paid vs declared", re: /\b(paid\b|declared|cash paid|when paid|actually paid|declaration)/, ask: "Okay, but declared or paid?" },
  { id: "dividends", re: /\bdividend/, ask: "Okay, but what about the dividends?" },
  { id: "preferred", re: /\b(preferred|pref)\b/, ask: "Okay, but what about the preferred?" },
  { id: "cumulative", re: /\bcumulative/, ask: "Okay, but does it matter if they're cumulative?" },
  { id: "shares outstanding", re: /\b(weighted|outstanding|share count|shares)\b/, ask: "Okay, but how many shares do I divide by?" },
  { id: "retroactive", re: /\b(retroactiv|restate|all periods|as if|beginning of the (year|period)|from the start)/, ask: "Okay, but from when does it apply?" },
  { id: "prospective", re: /\b(prospective|going forward|current and future|future periods|no restat)/, ask: "Okay, but do I go back and change prior years?" },
  { id: "control", re: /\b(control|transfer(s|red)? (of )?(title|control)|title|fob|shipping point|destination|delivered|bill-and-hold)/, ask: "Okay, but when does the customer actually get control?" },
  { id: "earned", re: /\b(earned|satisf|performance obligation|deliver|perform|service (is )?(provided|done))/, ask: "Okay, but has it been earned yet?" },
  { id: "unearned", re: /\b(unearned|deferred revenue|contract liability|advance|received in advance|prepaid by)/, ask: "Okay, but what about cash collected before it's earned?" },
  { id: "accrue", re: /\b(accru|incurred|owed|liability now|record|recogni[sz]|book(ed)? (it|them)|this year'?s? expense|matching|in the period|realiz)/, ask: "Okay, but when does it get recorded?" },
  { id: "prepaid", re: /\b(prepaid|used up|expired|consumed|deferred (cost|expense))/, ask: "Okay, but how much of it is used up?" },
  { id: "probable", re: /\b(probable|likely|more likely|>? ?50|reasonably possible|remote|estimable|range|minimum|low end|best estimate)/, ask: "Okay, but how likely does it have to be, and how much do I book?" },
  { id: "disclose", re: /\b(disclos|footnote|note only|just (a )?note)/, ask: "Okay, but do I book it or just disclose it?" },
  { id: "adjust", re: /\b(adjust|book (it|an entry)|record (it|an entry)|recogni[sz]e)/, ask: "Okay, but do I change the numbers?" },
  { id: "year-end condition", re: /\b(existed|condition|at (the )?year[- ]end|balance sheet date|before (the )?year[- ]end|after (the )?year[- ]end|subsequent|type (1|2|i|ii)|recognized|nonrecognized)/, ask: "Okay, but did that condition exist at year-end?" },
  { id: "temporary", re: /\b(temporary|reverse|timing difference|deferred tax)/, ask: "Okay, but does that difference reverse later?" },
  { id: "permanent", re: /\b(permanent|never (reverse|taxed|deductible)|tax[- ]exempt|nondeductible|not deductible|municipal|fines?|life insurance)/, ask: "Okay, but does that difference ever reverse?" },
  { id: "noncurrent", re: /\b(noncurrent|non-current|long[- ]term|net (them|it|deferred))/, ask: "Okay, but how is it classified?" },
  { id: "current", re: /\b(current|within (a|one|1) year|12 months|next year|operating cycle)/, ask: "Okay, but is it current or not?" },
  { id: "valuation allowance", re: /\b(valuation allowance|more likely than not|realiz)/, ask: "Okay, but will we actually be able to use it?" },
  { id: "allowance", re: /\b(allowance|bad debt|uncollectible|write[- ]?off|net receivable|credit loss|cecl|expected loss)/, ask: "Okay, but what about the allowance?" },
  { id: "allocate", re: /\b(allocat|relative|standalone|proportion|pro rata|ratio|split|share of|percentage)/, ask: "Okay, but how do I split it?" },
  { id: "equity method", re: /\b(equity method|share of (net )?income|percent of (net )?income|investee|significant influence|20)/, ask: "Okay, but what's our share?" },
  { id: "eliminate", re: /\b(eliminat|intercompany|intra-?entity|unrealized profit|consolidat)/, ask: "Okay, but what happens to the intercompany piece?" },
  { id: "goodwill", re: /\b(goodwill|excess|bargain|purchase price over|consideration)/, ask: "Okay, but what about the excess?" },
  { id: "impairment", re: /\b(impair|recoverab|undiscounted|write[- ]?down)/, ask: "Okay, but how do I test it for impairment?" },
  { id: "no reversal", re: /\b(no reversal|can'?t (be )?reverse|never reverse|not reversed|cannot reverse|stays? written down)/, ask: "Okay, but can I reverse it later?" },
  { id: "oci", re: /\b(oci|other comprehensive|aoci|equity directly)/, ask: "Okay, but does it go through net income?" },
  { id: "net income", re: /\b(net income|earnings|ni\b|profit|income statement|p&l)/, ask: "Okay, but does it go through net income?" },
  { id: "apic", re: /\b(apic|additional paid|paid-in|excess over par|above par)/, ask: "Okay, but where does the amount over par go?" },
  { id: "par", re: /\b(par|stated value|legal capital)/, ask: "Okay, but what about par?" },
  { id: "retained earnings", re: /\b(retained earnings|\bre\b)/, ask: "Okay, but what about retained earnings?" },
  { id: "treasury", re: /\b(treasury|contra[- ]equity|no gain|no loss|never (a )?gain|not income)/, ask: "Okay, but can a company make a gain on its own stock?" },
  { id: "face", re: /\b(face|principal|maturity value|par value)/, ask: "Okay, but what amount is actually owed?" },
  { id: "premium discount", re: /\b(premium|discount|amortiz)/, ask: "Okay, but what about the premium or discount?" },
  { id: "effective interest", re: /\b(effective|carrying (amount|value) ×|cv ×|times (the )?carrying|market rate)/, ask: "Okay, but what balance do I multiply the rate by?" },
  { id: "fifo lifo", re: /\b(fifo|lifo|first[- ]in|last[- ]in|layer|oldest|newest|latest|earliest)/, ask: "Okay, but which costs come out first?" },
  { id: "foreign currency", re: /\b(spot|exchange rate|historical rate|remeasur|translat|functional currency|year-end rate|last (remeasured )?rate)/, ask: "Okay, but which exchange rate do I use?" },
  { id: "gross", re: /\b(gross|before (any )?(discount|deduction|allowance)|total|full amount|whole)/, ask: "Okay, but net or gross?" },
  { id: "net", re: /\b(net|after (the )?(discount|returns|deduction))/, ask: "Okay, but net or gross?" },
  { id: "lease", re: /\b(lease liability|right[- ]of[- ]use|rou|finance lease|operating lease|lease payments|guarantee)/, ask: "Okay, but what goes into the lease liability?" },
  { id: "proceeds", re: /\b(proceeds|cash received|sale price|selling price|sold for)/, ask: "Okay, but what did we actually get for it?" },
  { id: "gain loss", re: /\b(gain|loss)/, ask: "Okay, but is there a gain or loss?" },
  { id: "budget", re: /\b(budget|flexible|static|standard|actual (volume|quantity|units|hours)|favorable|unfavorable)/, ask: "Okay, but compared to which budget?" },
  { id: "partnership", re: /\b(capital account|ratio|interest on capital|salary allowance|bonus|goodwill method|remainder|residual)/, ask: "Okay, but how do the partners split it?" },
  { id: "sign", re: /\b(debit|credit|increase|decrease|side|negative|positive|outflow|inflow|backwards|reverse|opposite)/, ask: "Okay, but which direction does it go?" },
];

const byId = Object.fromEntries(IDEAS.map((i) => [i.id, i]));

/** Generic follow-ups when the mistake doesn't name a specific idea. */
const KIND_ASK: Record<TrapKind, string> = {
  flip: "Okay, but which side does it go on?",
  account: "Okay, but which account should it hit then?",
  class: "Okay, but how should it be classified then?",
  amount: "Okay, but what number should I use then?",
  raw: "Okay, but what do I do to that figure first?",
  carrying: "Okay, but compared to which balance?",
  allocate: "Okay, but how do I split it?",
  timing: "Okay, but when does it get recorded then?",
  treatment: "Okay, but do I adjust or just disclose?",
  shown: "Okay, so how would you explain it to me?",
};

const STOP = new Set("the a an of to and or is it in on for that this not be are as by at with from its it's only your you than but if so has have was were doesn't don't isn't into then each one any all what which when more less also use used they them their there here just like should would could need needs halden".split(" "));
const stems = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9%\s]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)).map((w) => w.slice(0, 6)));

/** Which ideas does a piece of text contain? (Most specific first.) */
export function ideasIn(text: string): Idea[] {
  const t = " " + text.toLowerCase() + " ";
  return IDEAS.filter((i) => i.re.test(t));
}

export interface Brief {
  /** Ideas the reply has to contain (at most two). */
  need: Idea[];
  /** When no idea can be named: content words the reply must share with the explanation. */
  words: string[];
  fallbackAsk: string;
}

/** What a good reply to Priya has to say, built from the mistake's message first, then the rule and explanation. */
export function brief(mistake: string | null, kind: TrapKind, note: string, why: string): Brief {
  const fromMistake = mistake ? ideasIn(mistake) : [];
  const fromRule = [...ideasIn(note), ...ideasIn(why)].filter((i, k, a) => !fromMistake.includes(i) && a.indexOf(i) === k);
  // generic words like include/subtract/add back only count when the mistake is specifically about them
  const generic = new Set(["include", "subtract", "add back", "gross", "net", "sign", "net income", "rate", "gain loss"]);
  const ranked = [...fromMistake.filter((i) => !generic.has(i.id)), ...fromMistake.filter((i) => generic.has(i.id)), ...fromRule.filter((i) => !generic.has(i.id) && i.re.test(" " + model(mistake, note, why).toLowerCase() + " "))];
  // one idea, or two when the mistake names two specific ones
  const specific = fromMistake.filter((i) => !generic.has(i.id));
  const need = specific.length >= 2 ? specific.slice(0, 2) : ranked.slice(0, 1);
  return { need, words: [...stems((mistake ?? "") + " " + note)], fallbackAsk: KIND_ASK[kind] };
}

/** The controller's version: what the reply should say. */
export function model(mistake: string | null, note: string, why: string): string {
  const base = mistake && !note.toLowerCase().includes(mistake.toLowerCase()) ? `${mistake} ${note}` : note;
  return base.split(/\s+/).length < 6 ? `${base} ${why}` : base;
}

export type Verdict = { ok: true } | { ok: false; ask: string };

export function judge(reply: string, b: Brief): Verdict {
  const r = reply.trim();
  if (r.split(/\s+/).length < 4) return { ok: false, ask: "Can you say a bit more? A full sentence, like you'd write in a review note." };
  if (b.need.length) {
    const t = " " + r.toLowerCase() + " ";
    const miss = b.need.find((i) => !i.re.test(t));
    return miss ? { ok: false, ask: miss.ask } : { ok: true };
  }
  const have = stems(r);
  const hits = b.words.filter((w) => have.has(w)).length;
  return hits >= Math.min(2, b.words.length) ? { ok: true } : { ok: false, ask: b.fallbackAsk };
}

export { byId as IDEA_BY_ID };
