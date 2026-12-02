import { $, T, at, idx, je, num, pct, pick, pv1, pvA, r0, rg, f4, ftol, fvA } from "./_kit";

export default [
  T("MISC-01", "REV", "e", "Month-end service billing entries", [218], { prior: rg(5, 30, 1), cur: rg(5, 30, 1) }, (v) => {
    const k = 1000;
    return {
      text: `Halden services equipment for a customer under a monthly contract, billed and collected the following month. At Mar 31, it received ${$(v.prior * k)} for February's service (accrued at Feb 28) and has completed ${$(v.cur * k)} of March service, not yet billed. Record both March 31 entries as one compound entry.`,
      key: je(["Cash", v.prior * k, 0], ["Accounts receivable", v.cur * k, 0], ["Accounts receivable", 0, v.prior * k], ["Service revenue", 0, v.cur * k]),
      traps: [{ v: (v.prior + v.cur) * k, kind: "timing", msg: "February's revenue was already recognized in February; the cash just settles the receivable." }],
      why: `Collect February: Dr Cash / Cr AR ${$(v.prior * k)}. Accrue March: Dr AR / Cr Service revenue ${$(v.cur * k)}.`,
      note: "Accrual: revenue in the month earned; later cash just clears the receivable.",
    };
  }, (v) => v.prior !== v.cur),

  T("MISC-02", "EQ", "c", "Treasury stock under the par value method", [257], { sh: rg(10, 40, 2), par: [1, 5, 10], iss: [12, 15, 20], buy: rg(2, 8, 1), bpx: [14, 17, 19, 22] }, (v) => {
    const k = 1000;
    const n = v.buy * k;
    const apicOrig = (v.iss - v.par) * n;
    const excess = (v.bpx - v.iss) * n;
    return {
      text: `Halden issued ${(v.sh * k).toLocaleString()} shares of $${v.par}-par stock at $${v.iss}. It later buys back ${n.toLocaleString()} shares at $${v.bpx} and uses the par value (legal) method. When it records the buyback, by how much does APIC (from the original issue) decrease?`,
      fields: [num("Decrease in APIC", apicOrig, [[(v.bpx - v.par) * n, "allocate", v.bpx > v.iss ? "Only the original APIC on those shares is removed; the extra price paid goes to retained earnings." : "Remove the original APIC on those shares; the price below issue goes to APIC–treasury stock."], [0, "account", "The par method retires the original APIC on the shares bought."]])],
      why: `Par method: Dr Treasury stock at par ${$(v.par * n)}, Dr APIC ${$(apicOrig)} (original excess), ${excess > 0 ? `Dr RE ${$(excess)}` : `Cr APIC–TS ${$(-excess)}`}; Cr Cash ${$(v.bpx * n)}.`,
      note: "Par method: treat buyback like retirement: TS at par, remove original APIC, extra paid → RE (or APIC–TS); less paid → APIC–TS.",
    };
  }, (v) => v.bpx !== v.iss),

  T("MISC-03", "FS", "c", "Owner's capital and equity changes", [313, 629], { paid: rg(100, 600, 10), inc: rg(-40, 150, 5), draw: rg(5, 60, 5), da: rg(-60, 60, 5), dl: rg(-60, 60, 5), i: idx(2) }, (v) => {
    const k = 1000;
    const cap = (v.paid + v.inc - v.draw) * k;
    const dE = (v.da - v.dl) * k;
    return {
      text: v.i === 0
        ? `Halden's founder bought a small shop for ${$(v.paid * k)} cash as a sole proprietorship. In its first year it had ${v.inc >= 0 ? "income" : "a loss"} of ${$(Math.abs(v.inc) * k)}, and she drew ${$(v.draw * k)}. What is her capital balance at year-end?`
        : `During the year Halden's total assets ${v.da >= 0 ? "increased" : "decreased"} ${$(Math.abs(v.da) * k)} and total liabilities ${v.dl >= 0 ? "increased" : "decreased"} ${$(Math.abs(v.dl) * k)}. What was the change in equity? (decrease negative)`,
      fields: [num(v.i === 0 ? "Capital balance" : "Change in equity", v.i === 0 ? cap : dE, v.i === 0 ? [[(v.paid + v.inc) * k, "raw", "Subtract drawings."], [(v.paid + v.inc + v.draw) * k, "flip", "Drawings reduce capital."]] : [[(v.da + v.dl) * k, "flip", "Equity = assets − liabilities: subtract the liability change."]])],
      why: v.i === 0 ? `${$(v.paid * k)} + ${$(v.inc * k)} − ${$(v.draw * k)} = ${$(cap)}.` : `ΔE = ΔA − ΔL = ${$(v.da * k)} − ${$(v.dl * k)} = ${$(dE)}.`,
      note: "Capital = contributions + income − drawings. ΔEquity = ΔAssets − ΔLiabilities.",
    };
  }, (v) => v.i === 0 || (v.da !== 0 && v.dl !== 0)),

  T("MISC-04", "REV", "c", "Note received after its issue date", [328], { face: rg(20, 200, 5), r: [0.06, 0.08, 0.1, 0.12], gap: [1, 2, 3] }, (v) => {
    const k = 1000;
    const acc = r0(v.face * k * v.r * v.gap / 12);
    return {
      text: `Halden accepts a customer's ${$(v.face * k)}, ${pct(v.r)} note dated ${v.gap} month${v.gap > 1 ? "s" : ""} earlier (Halden takes it over from another holder), paying face plus interest accrued since the note's date. Principal and all interest are due at maturity. When Halden records the note, which amount increases interest receivable?`,
      fields: [num("Interest receivable recorded", acc, [[0, "timing", "Halden paid for the interest already accrued: it's a receivable, not revenue."], [r0(v.face * k * v.r), "timing", `Only ${v.gap} month(s) have accrued.`]])],
      why: `${$(v.face * k)} × ${pct(v.r)} × ${v.gap}/12 = ${$(acc)} → Dr Notes receivable, Dr Interest receivable, Cr Cash.`,
      note: "Buying a note between interest dates: pay for accrued interest → interest receivable (not revenue).",
    };
  }),

  T("MISC-05", "DEBT", "c", "Annual deposits to reach a target", [406, 2330], { target: rg(100, 2000, 50), r: [0.06, 0.08, 0.1], n: [3, 4, 5, 6], adv: idx(2), single: idx(2) }, (v) => {
    const F = v.target * 1000;
    const fvOrd = f4(fvA(v.r, v.n));
    const fvDue = f4(fvA(v.r, v.n) * (1 + v.r));
    const pmt = r0(F / (v.adv ? fvDue : fvOrd));
    const pv = r0(F * f4(pv1(v.r, v.n)));
    const tab = `\nFactors at ${pct(v.r)}, ${v.n} periods: PV of 1 ${f4(pv1(v.r, v.n))}; FV of 1 ${f4(Math.pow(1 + v.r, v.n))}; FV ordinary annuity ${fvOrd}; FV annuity due ${fvDue}; PV ordinary annuity ${f4(pvA(v.r, v.n))}.`;
    return {
      text: v.single
        ? `Halden must pay ${$(F)} in ${v.n} years. How much must it set aside today at ${pct(v.r)} compounded annually?${tab}`
        : `Halden must have ${$(F)} in a sinking fund in ${v.n} years. It will make ${v.n} equal annual deposits at ${pct(v.r)}, ${v.adv ? "the first one today (the last one a year before the target date)" : "the first one a year from now (the last one on the target date)"}. What's each deposit?${tab}`,
      fields: [num(v.single ? "Amount today" : "Annual deposit", v.single ? pv : pmt, v.single ? [[r0(F / (1 + v.r * v.n)), "raw", "Use compound interest: PV of 1."], [r0(F * f4(pvA(v.r, v.n)) / v.n), "account", "It's a single sum: PV of 1, not an annuity."]] : [[r0(F / (v.adv ? fvOrd : fvDue)), "timing", v.adv ? "Deposits at the start of each year: future value of an annuity due." : "Deposits at the end of each year: ordinary annuity."], [r0(F / v.n), "raw", "Interest earned reduces the deposits needed."]], ftol(v.single ? pv : pmt))],
      why: v.single ? `${$(F)} × 1/(1 + ${pct(v.r)})^${v.n} = ${$(pv)}.` : `FV factor ${v.adv ? fvDue : fvOrd}; ${$(F)} ÷ factor = ${$(pmt)}.`,
      note: "Single sum today → PV of 1. Equal deposits to a future target → FV of annuity (due if deposits start now).",
    };
  }),

  T("MISC-06", "FS", "e", "Fix a prepaid that was expensed in a prior year", [654], { amt: rg(60, 300, 12), yrs: [3, 4], used: [1, 2] }, (v) => {
    const k = 1000;
    const total = v.amt * k;
    const per = total / v.yrs;
    const prep = r0(total - per * (v.used + 1));
    return {
      text: `At the start of Year 1 Halden paid ${$(total)} for a ${v.yrs}-year insurance policy and expensed it all. The error is found at the end of Year ${v.used + 1}, before closing. Ignoring taxes, record the correcting entry (Year ${v.used + 1}'s expense still needs recording).`,
      key: je(["Insurance expense", r0(per), 0], ["Prepaid insurance", prep, 0], ["Retained earnings", 0, r0(per) + prep]),
      traps: [{ v: total, kind: "raw", msg: "Only the unexpired part (and this year's share) should be moved out of retained earnings." }],
      why: `Retained earnings is overstated in expense terms by ${$(per * v.yrs - per * v.used)}: Dr Insurance expense ${$(per)} (this year), Dr Prepaid ${$(prep)} (future years), Cr RE ${$(r0(per) + prep)}.`,
      note: "Prior-year error correction: fix this year's expense, set up the right balance sheet amount, plug opening RE.",
    };
  }, (v) => v.used + 1 < v.yrs),

  T("MISC-07", "PPE", "c", "Depreciable base of used equipment", [973], { paid: rg(50, 300, 5), sal: rg(0, 30, 5), sellerCost: rg(100, 500, 10) }, (v) => {
    const k = 1000;
    const ans = (v.paid - v.sal) * k;
    return {
      text: `Halden buys used equipment for ${$(v.paid * k)}. The seller originally paid ${$(v.sellerCost * k)} and had depreciated it to a carrying amount of ${$(v.paid * k * 0.8)}. Halden estimates salvage of ${$(v.sal * k)}. What is Halden's depreciable base?`,
      fields: [num("Depreciable base", ans, [[(v.sellerCost - v.sal) * k, "carrying", "Halden's cost is what it paid, not the seller's cost."], [v.paid * k, "raw", "Subtract salvage."]])],
      why: `${$(v.paid * k)} − ${$(v.sal * k)} = ${$(ans)}.`,
      note: "Used asset: cost = price paid (+ costs to ready it). Seller's history is irrelevant.",
    };
  }),

  T("MISC-08", "CF", "c", "Supplemental cash flow disclosures", [1003], { tax: rg(50, 500, 5), int: rg(20, 300, 5), divp: rg(10, 200, 5) }, (v) => {
    const k = 1000;
    const ans = (v.tax + v.int) * k;
    return {
      text: `Halden uses the indirect method. This year it paid income taxes of ${$(v.tax * k)}, interest of ${$(v.int * k)}, and dividends of ${$(v.divp * k)}. What total of these must be disclosed as supplemental information (outside the statement body)?`,
      fields: [num("Supplemental disclosure total", ans, [[(v.tax + v.int + v.divp) * k, "class", "Dividends paid are already in the financing section."]])],
      why: `Interest paid ${$(v.int * k)} + income taxes paid ${$(v.tax * k)} = ${$(ans)}.`,
      note: "Indirect method: disclose interest paid (net of capitalized) and income taxes paid, plus noncash investing/financing.",
    };
  }),

  T("MISC-09", "EQ", "c", "Paying off a scrip dividend", [1095], { amt: rg(1, 10, 0.5), r: [0.08, 0.1, 0.12], yrs: [1, 2, 3, 5] }, (v) => {
    const M = 1_000_000;
    const ans = r0(v.amt * M * (1 + v.r * v.yrs));
    return {
      text: `Halden declared a ${$(v.amt * M)} scrip dividend: notes to shareholders paying ${pct(v.r)} simple interest, due in ${v.yrs} year${v.yrs > 1 ? "s" : ""}. How much cash will Halden pay at maturity?`,
      fields: [num("Total payment", ans, [[v.amt * M, "raw", "Add the interest."], [r0(v.amt * M * Math.pow(1 + v.r, v.yrs)), "account", "Simple interest, not compound."]])],
      why: `${$(v.amt * M)} × (1 + ${pct(v.r)} × ${v.yrs}) = ${$(ans)}. The interest is interest expense, not part of the dividend.`,
      note: "Scrip dividend: Dr RE / Cr Scrip dividend payable at declaration; interest → interest expense.",
    };
  }),

  T("MISC-10", "DEBT", "x", "Note and bond rate puzzles", [1520, 1644, 1737, 1803], { i: idx(4) }, (v) => {
    const q = at([
      ["Halden borrows on a 1-year note at 12% and the bank deducts a 0.5% fee up front. The effective annual rate is", "More than 12.5%", [["Exactly 12.5%", "amount", "The fee is taken up front, so Halden has less money to use: the rate is higher than 12% + 0.5%."], ["12%", "raw", "The fee raises the cost."], ["Less than 12.5%", "flip", "Higher, not lower."]]],
      ["Halden pays $12,000 of interest every six months on a $200,000 bond issued at face. What's the stated annual rate?", "12%", [["6%", "timing", "That's the semiannual rate: double it."], ["24%", "timing", "Semiannual payments: 6% × 2."], ["Can't tell without the market rate", "account", "Cash interest = face × stated rate."]]],
      ["Halden refunds old bonds by issuing new bonds at face. Long-term liabilities increase by", "The new bonds' face minus the old bonds' carrying amount", [["The new face minus the old face", "carrying", "The old bonds come off at carrying amount."], ["Nothing", "amount", "Unless they're equal, liabilities change."], ["The loss on refunding", "account", "The loss goes to income."]]],
      ["Halden used straight-line amortization instead of effective interest on a bond that has now matured. Effect on carrying amount and retained earnings at maturity?", "No effect: both methods fully amortize by maturity", [["Retained earnings overstated", "timing", "Differences reverse completely by maturity."], ["Carrying amount understated", "timing", "At maturity it's face either way."], ["Both overstated", "timing", "No effect."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Up-front fees raise the effective rate above stated + fee. Cash interest reflects the stated rate on face. Amortization method differences are timing-only.",
      note: "Effective rate with discount/fee > stated. Stated rate = annual cash interest ÷ face.",
    };
  }),

  T("MISC-11", "DEBT", "c", "Settling debts in bankruptcy with cash and stock", [2126], { debt: rg(500, 3000, 50), cash: rg(100, 800, 50), sh: rg(20, 200, 10), par: [1], px: [1.25, 2, 3, 5] }, (v) => {
    const k = 1000;
    const stock = v.sh * k * v.px;
    const gain = v.debt * k - v.cash * k - stock;
    const ans = gain + stock;
    return {
      text: `Under a Chapter 11 plan, Halden's subsidiary pays unsecured creditors ${$(v.cash * k)} cash and issues ${(v.sh * k).toLocaleString()} shares of $1-par stock trading at $${v.px} to settle ${$(v.debt * k)} of debt. Ignoring taxes, by how much does stockholders' equity increase?`,
      fields: [num("Increase in equity", ans, [[gain, "allocate", "Equity also rises by the stock issued."], [stock, "allocate", "The gain on settlement also increases equity."], [v.debt * k - v.cash * k, "raw", "Value the stock at fair value; it's part of what's given up."]])],
      why: `Gain = ${$(v.debt * k)} − ${$(v.cash * k)} − stock FV ${$(stock)} = ${$(gain)}. Equity up by gain + stock ${$(stock)} = ${$(ans)}.`,
      note: "Debt settled with cash + stock: gain = debt − (cash + FV of stock); equity rises by gain + stock issued.",
    };
  }, (v) => v.debt * 1000 > v.cash * 1000 + v.sh * 1000 * v.px),

  T("MISC-12", "DEBT", "c", "Installment note after the first payment", [2290], { p: rg(200, 2000, 50), r: [0.08, 0.09, 0.1, 0.12], n: [4, 8] }, (v) => {
    const k = 1000;
    const per = v.r / 4;
    const pmt = r0(v.p * k / pvA(per, v.n));
    const int = r0(v.p * k * per);
    const ans = v.p * k - (pmt - int);
    return {
      text: `On Sep 30 Halden borrows ${$(v.p * k)} at ${pct(v.r)}, repaid in ${v.n} equal quarterly payments of ${$(pmt)}, the first on Dec 30. What is the note payable at Dec 31?`,
      fields: [num("Note payable", ans, [[v.p * k - pmt, "raw", "Part of the payment is interest; only the rest reduces principal."], [r0(v.p * k * (1 - 1 / v.n)), "allocate", "Principal reduction = payment − interest, not an equal share."]])],
      why: `Interest ${$(v.p * k)} × ${pct(v.r)} × 3/12 = ${$(int)}; principal ${$(pmt - int)}; balance ${$(ans)}.`,
      note: "Installment note: payment = interest (balance × rate × time) + principal.",
    };
  }),

  T("MISC-13", "INVST", "c", "Pushdown accounting: subsidiary's new equity", [232], { cons: rg(100, 400, 10), fa: rg(150, 500, 10), fl: rg(20, 150, 10) }, (v) => {
    const M = 1_000_000;
    const na = v.fa - v.fl;
    const gw = Math.max(0, v.cons - na);
    return {
      text: `Halden buys 100% of Ridgeway for ${$(v.cons * M)}. Ridgeway's identifiable assets are worth ${$(v.fa * M)} and its liabilities ${$(v.fl * M)}. Ridgeway elects pushdown accounting. What goodwill does Ridgeway record on its own books?`,
      fields: [num("Goodwill pushed down", gw * M, [[v.cons * M, "raw", "Goodwill = consideration − fair value of net assets."], [(v.cons - v.fa) * M, "raw", "Subtract liabilities to get net assets."]])],
      why: `Net assets ${$(na * M)}; goodwill ${$(gw * M)}${v.cons < na ? " (a bargain purchase: the gain stays with Halden; Ridgeway records the difference in APIC)" : ""}.`,
      note: "Pushdown: sub records acquirer's basis (FV + goodwill); bargain purchase gains are NOT pushed down (go to sub's APIC).",
    };
  }, (v) => v.fa > v.fl && v.cons > v.fa - v.fl),
];
