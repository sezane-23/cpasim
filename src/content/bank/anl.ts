import { $, T, at, idx, n0, num, pick, r0, rg } from "./_kit";

const R = (x: number) => Math.round(x * 100) / 100;

export default [
  T("ANL-01", "ANL", "c", "Liquidity ratios", [202, 415, 815, 1823, 2040], {
    cash: rg(20, 200, 5), ms: rg(0, 150, 5), ar: rg(50, 400, 10), all: rg(0, 20, 2), inv: rg(50, 500, 10), pre: rg(0, 40, 5), cl: rg(150, 800, 10), q: idx(2),
  }, (v) => {
    const k = 1000;
    const quick = R((v.cash + v.ms + v.ar - v.all) / v.cl);
    const cur = R((v.cash + v.ms + v.ar - v.all + v.inv + v.pre) / v.cl);
    return {
      text: `Halden's year-end balance sheet: cash ${$(v.cash * k)}; marketable securities ${$(v.ms * k)}; accounts receivable ${$(v.ar * k)} less an allowance of ${$(v.all * k)}; inventory ${$(v.inv * k)}; prepaid expenses ${$(v.pre * k)}; current liabilities ${$(v.cl * k)}. What is the ${v.q ? "quick (acid-test)" : "current"} ratio? (two decimals)`,
      fields: [num(v.q ? "Quick ratio" : "Current ratio", v.q ? quick : cur, v.q ? [
        [R((v.cash + v.ms + v.ar - v.all + v.inv) / v.cl), "class", "Inventory isn't a quick asset."],
        [R((v.cash + v.ms + v.ar - v.all + v.pre) / v.cl), "class", "Prepaid expenses aren't quick assets."],
        [R((v.cash + v.ms + v.ar) / v.cl), "carrying", "Use receivables net of the allowance."],
      ] : [
        [quick, "class", "The current ratio includes inventory and prepaids."],
        [R((v.cash + v.ms + v.ar + v.inv + v.pre) / v.cl), "carrying", "Use receivables net of the allowance."],
      ], 0.006)],
      why: v.q ? `(${$(v.cash * k)} + ${$(v.ms * k)} + ${$((v.ar - v.all) * k)}) ÷ ${$(v.cl * k)} = ${quick.toFixed(2)}.` : `All current assets ${$((v.cash + v.ms + v.ar - v.all + v.inv + v.pre) * k)} ÷ ${$(v.cl * k)} = ${cur.toFixed(2)}.`,
      note: "Current = CA ÷ CL. Quick = (cash + marketable securities + net receivables) ÷ CL.",
    };
  }),

  T("ANL-02", "ANL", "c", "Receivable and inventory turnover", [777, 709, 1344, 1960, 2100, 927, 1203, 2364, 680], {
    sales: rg(500, 5000, 50), gm: [0.3, 0.35, 0.4, 0.45], ar0: rg(40, 500, 10), ar1: rg(40, 500, 10), i0: rg(50, 600, 10), i1: rg(50, 600, 10), m: idx(4),
  }, (v) => {
    const k = 1000;
    const cogs = v.sales * (1 - v.gm);
    const arT = R(v.sales / ((v.ar0 + v.ar1) / 2));
    const invT = R(cogs / ((v.i0 + v.i1) / 2));
    const dso = R(v.ar1 / (v.sales / 365));
    const dio = R(v.i1 / (cogs / 365));
    const [label, ans, traps] = at([
      ["Receivable turnover", arT, [[R(v.sales / v.ar1), "carrying", "Use AVERAGE receivables."], [R(cogs / ((v.ar0 + v.ar1) / 2)), "raw", "Receivable turnover uses net credit sales, not COGS."]]],
      ["Inventory turnover", invT, [[R(v.sales / ((v.i0 + v.i1) / 2)), "raw", "Inventory turnover uses COGS, not sales."], [R(cogs / v.i1), "carrying", "Use AVERAGE inventory."]]],
      ["Days sales in receivables (using year-end receivables)", dso, [[R(((v.ar0 + v.ar1) / 2) / (v.sales / 365)), "carrying", "This one uses year-end receivables, as stated."], [R(v.ar1 / (cogs / 365)), "raw", "Use sales per day."]]],
      ["Days in inventory (using year-end inventory)", dio, [[R(v.i1 / (v.sales / 365)), "raw", "Use COGS per day."], [R(((v.i0 + v.i1) / 2) / (cogs / 365)), "carrying", "This one uses year-end inventory, as stated."]]],
    ] as const, v.m);
    return {
      text: `Halden's year: credit sales ${$(v.sales * k)}; gross margin ${(v.gm * 100).toFixed(0)}% (so COGS ${$(cogs * k)}); receivables ${$(v.ar0 * k)} at Jan 1 and ${$(v.ar1 * k)} at Dec 31; inventory ${$(v.i0 * k)} at Jan 1 and ${$(v.i1 * k)} at Dec 31. What is ${label.toLowerCase()}? (two decimals, 365-day year)`,
      fields: [num(label, ans, traps.map((t) => [t[0], t[1], t[2]] as [number, "carrying" | "raw", string]), 0.006)],
      why: "AR turnover = sales ÷ average AR. Inventory turnover = COGS ÷ average inventory. Days = balance ÷ (annual amount ÷ 365).",
      note: "AR turnover: sales/avg AR. Inventory turnover: COGS/avg inventory. Days = 365 ÷ turnover (or balance ÷ daily amount).",
    };
  }),

  T("ANL-03", "ANL", "c", "Asset turnover and return on assets", [193, 250, 378, 897, 1217, 1854, 595, 1560], {
    sales: rg(10, 60, 1), ni: rg(1, 8, 0.5), a0: rg(10, 80, 1), a1: rg(10, 80, 1), ask: idx(2),
  }, (v) => {
    const M = 1_000_000;
    const avg = (v.a0 + v.a1) / 2;
    const at_ = R(v.sales / avg);
    const roa = R(v.ni / avg * 100);
    return {
      text: `Halden's sales are ${$(v.sales * M)} and net income ${$(v.ni * M)}. Total assets were ${$(v.a0 * M)} at the start of the year and ${$(v.a1 * M)} at the end. What is ${v.ask ? "return on assets (%)" : "asset turnover"}? (two decimals)`,
      fields: [num(v.ask ? "ROA (%)" : "Asset turnover", v.ask ? roa : at_, v.ask ? [
        [R(v.ni / v.a1 * 100), "carrying", "Use average total assets."],
        [R(v.sales / avg * 100), "raw", "ROA uses net income."],
      ] : [
        [R(v.sales / v.a1), "carrying", "Use average total assets."],
        [R(v.ni / avg), "raw", "Asset turnover uses sales."],
      ], 0.006)],
      why: v.ask ? `${$(v.ni * M)} ÷ average assets ${$(avg * M)} = ${roa.toFixed(2)}%. (DuPont: profit margin × asset turnover.)` : `${$(v.sales * M)} ÷ average assets ${$(avg * M)} = ${at_.toFixed(2)}.`,
      note: "Asset turnover = sales ÷ avg total assets. ROA = NI ÷ avg total assets = profit margin × asset turnover.",
    };
  }, (v) => v.a0 !== v.a1),

  T("ANL-04", "ANL", "c", "Coverage and leverage", [1250, 1426, 577, 783, 1490, 2132, 2315], {
    ni: rg(1, 10, 0.5), tax: rg(0.3, 3, 0.1), int: rg(0.2, 2, 0.1), debt: rg(5, 60, 1), eq: rg(10, 80, 1), m: idx(3),
  }, (v) => {
    const M = 1_000_000;
    const ebit = v.ni + v.tax + v.int;
    const [label, ans, traps] = at([
      ["Times interest earned", R(ebit / v.int), [[R(v.ni / v.int), "raw", "Use EBIT: add back both interest and taxes."], [R((v.ni + v.int) / v.int), "raw", "Add back income taxes too."]]],
      ["Debt-to-equity ratio", R(v.debt / v.eq), [[R(v.debt / (v.debt + v.eq)), "account", "That's the debt ratio (debt ÷ total assets)."], [R(v.eq / v.debt), "flip", "Debt over equity."]]],
      ["Equity multiplier", R((v.debt + v.eq) / v.eq), [[R(v.debt / v.eq), "account", "Equity multiplier = total assets ÷ equity."], [R(v.ni / v.eq), "account", "That's ROE."]]],
    ] as const, v.m);
    return {
      text: `Halden's net income is ${$(v.ni * M)}, after income tax expense of ${$(v.tax * M)} and interest expense of ${$(v.int * M)}. Total liabilities are ${$(v.debt * M)} and equity is ${$(v.eq * M)}. What is the ${label.toLowerCase()}? (two decimals)`,
      fields: [num(label, ans, traps.map((t) => [t[0], t[1], t[2]] as [number, "raw" | "account" | "flip", string]), 0.006)],
      why: "TIE = EBIT ÷ interest. D/E = total liabilities ÷ equity. Equity multiplier = total assets ÷ equity.",
      note: "TIE = (NI + tax + interest) ÷ interest. Debt ratio = liabilities ÷ assets. D/E = liabilities ÷ equity. Equity multiplier = assets ÷ equity.",
    };
  }),

  T("ANL-05", "ANL", "c", "EBITDA", [651, 1748, 1870, 2269], { ni: rg(500, 5000, 100), tax: rg(100, 1500, 50), int: rg(50, 1000, 50), dep: rg(100, 1500, 50), am: rg(0, 400, 25), m: idx(2) }, (v) => {
    const k = 1000;
    const e = (v.ni + v.tax + v.int + v.dep + v.am) * k;
    return {
      text: `Halden's net income is ${$(v.ni * k)}; income tax expense ${$(v.tax * k)}; interest expense ${$(v.int * k)}; depreciation ${$(v.dep * k)}; amortization ${$(v.am * k)}. What is EBITDA?`,
      fields: [num("EBITDA", e, [[(v.ni + v.int + v.dep + v.am) * k, "raw", "Add back income taxes."], [(v.ni + v.tax + v.int + v.dep) * k, "raw", "Add back amortization too."], [(v.ni + v.tax + v.int) * k, "raw", "That's EBIT. Add depreciation and amortization."]])],
      why: `${$(v.ni * k)} + ${$(v.tax * k)} + ${$(v.int * k)} + ${$(v.dep * k)} + ${$(v.am * k)} = ${$(e)}.`,
      note: "EBITDA = NI + interest + taxes + depreciation + amortization (operating performance before financing, tax and noncash charges).",
    };
  }),

  T("ANL-06", "ANL", "c", "Market ratios", [326, 455, 1037, 1248, 219, 1027], {
    ni: rg(1, 10, 0.5), sh: rg(100, 2000, 50), div: rg(0.1, 4, 0.1), px: rg(10, 120, 1), eqv: rg(5, 60, 1), ts: rg(0, 200, 10), sm: [5, 6, 8, 10, 12], m: idx(4),
  }, (v) => {
    const M = 1_000_000;
    const out = v.sh * 1000 - v.ts * 100;
    const eps = v.ni * M / out;
    const [label, ans, traps] = at([
      ["Price-earnings ratio", R(v.px / eps), [[R(eps / v.px), "flip", "P/E = price ÷ EPS."], [R(v.px / (v.ni * M / (v.sh * 1000))), "account", "EPS uses outstanding shares (exclude treasury)."]]],
      ["Dividend payout ratio (%)", R(v.div * out / (v.ni * M) * 100), [[R(v.div / v.px * 100), "account", "That's dividend yield. Payout = dividends ÷ net income."], [R(v.ni * M / (v.div * out) * 100), "flip", "Dividends over earnings."]]],
      ["Book value per share", R(v.eqv * M / out), [[R(v.eqv * M / (v.sh * 1000)), "account", "Use outstanding shares, not issued."], [R(v.px), "account", "Book value uses equity, not market price."]]],
      ["Net profit margin (%)", R(v.ni / (v.ni * v.sm) * 100), [[R(v.ni / (v.ni * v.sm * 0.6) * 100), "raw", "Use net sales."]]],
    ] as const, v.m);
    return {
      text: `Halden: net income ${$(v.ni * M)}; ${n0(v.sh * 1000)} shares issued, ${n0(v.ts * 100)} held in treasury; dividends of $${v.div.toFixed(2)} per outstanding share; market price $${v.px}; total equity ${$(v.eqv * M)}; net sales ${$(v.ni * v.sm * M)}. What is the ${label.toLowerCase()}? (two decimals)`,
      fields: [num(label, ans, traps.map((t) => [t[0], t[1], t[2]] as [number, "flip" | "account" | "raw", string]), 0.006)],
      why: `Outstanding shares ${n0(out)}; EPS $${eps.toFixed(2)}.`,
      note: "P/E = price ÷ EPS. Payout = dividends ÷ NI (or DPS ÷ EPS). BVPS = common equity ÷ outstanding shares. Net margin = NI ÷ sales.",
    };
  }),

  T("ANL-07", "ANL", "x", "Which ratio answers the question", [848, 595, 1560, 577, 783, 1490, 644, 1930, 1774], { i: idx(6) }, (v) => {
    const q = at([
      ["Which measure best reflects Halden's pricing and production efficiency?", "Gross margin", [["Current ratio", "account", "Liquidity, not pricing."], ["Times interest earned", "account", "Coverage."], ["Debt ratio", "account", "Leverage."]]],
      ["The DuPont formula breaks ROA into", "Profit margin × asset turnover", [["Equity multiplier × ROE", "account", "ROE = ROA × equity multiplier."], ["Current ratio × quick ratio", "account", "No."], ["Gross margin × inventory turnover", "account", "No."]]],
      ["Which ratio shows how efficiently Halden uses its assets to generate sales?", "Asset turnover", [["Return on equity", "account", "Profitability to owners."], ["Debt-to-equity", "account", "Leverage."], ["Quick ratio", "account", "Liquidity."]]],
      ["What share of Halden's assets is financed by creditors?", "Debt ratio (total liabilities ÷ total assets)", [["Debt-to-equity", "account", "That compares debt with equity, not assets."], ["Equity multiplier", "account", "Assets ÷ equity."], ["Times interest earned", "account", "Coverage."]]],
      ["Halden's gross margin fell from 80% to 75% with flat sales. What happened to COGS?", "It rose 25% (from 20% to 25% of sales)", [["It rose 5%", "raw", "5 percentage points on a 20% base is a 25% increase."], ["It fell", "flip", "Lower margin means higher COGS."], ["No change", "amount", "Margin changed, so COGS changed."]]],
      ["Which metric tracks how long cash is tied up from paying suppliers to collecting from customers?", "Cash conversion cycle", [["Quick ratio", "account", "A point-in-time liquidity ratio."], ["Asset turnover", "account", "Efficiency, not timing of cash."], ["Payout ratio", "account", "Dividends."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Liquidity: current, quick. Activity: turnovers, days, cash conversion cycle. Profitability: margins, ROA, ROE. Leverage/coverage: debt ratio, D/E, TIE.",
      note: "Know which family a ratio belongs to: liquidity, activity, profitability, leverage, market.",
    };
  }),

  T("ANL-08", "ANL", "x", "Concentrations and risk disclosures", [188, 1500, 1817, 2191, 1107], { i: idx(3) }, (v) => {
    const q = at([
      ["Concentration-of-credit-risk disclosures apply to", "All of Halden's financial instruments (with some exceptions)", [["Only receivables", "amount", "All financial instruments."], ["Only derivatives", "amount", "All financial instruments."], ["Only instruments over $1 million", "amount", "No threshold like that."]]],
      ["Which is NOT a feature that defines a group concentration of credit risk?", "Pertaining to a specific geographic region", [["Similar economic characteristics", "account", "That's how a group concentration is identified."], ["Being affected similarly by changes in conditions", "account", "Also part of it."], ["Shared activity or industry", "account", "Also part of it."]]],
      ["Halden values bonds by comparing them with similar bonds' yields (matrix pricing). Which approach is that?", "Market approach", [["Income approach", "account", "Matrix pricing relies on market data for comparable securities."], ["Cost approach", "account", "No."], ["Level 3 only", "class", "Matrix pricing is usually Level 2."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Financial instrument disclosures cover fair value, concentrations of credit risk and market risk. Matrix pricing is a market approach.",
      note: "Disclose concentrations of credit risk for all financial instruments (notes).",
    };
  }),

  T("ANL-09", "ANL", "c", "Purchases from a gross margin", [281], { sales: rg(100, 800, 5), gm: [0.2, 0.25, 0.3, 0.4], i0: rg(10, 80, 2), i1: rg(10, 80, 2) }, (v) => {
    const k = 1000;
    const cogs = r0(v.sales * k * (1 - v.gm));
    const ans = cogs + v.i1 * k - v.i0 * k;
    return {
      text: `Halden's sales are ${$(v.sales * k)} with a ${(v.gm * 100).toFixed(0)}% gross margin. Inventory went from ${$(v.i0 * k)} to ${$(v.i1 * k)}. What were purchases?`,
      fields: [num("Purchases", ans, [[cogs - v.i1 * k + v.i0 * k, "flip", "Purchases = COGS + ending − beginning inventory."], [cogs, "raw", "Adjust COGS for the inventory change."]])],
      why: `COGS ${$(cogs)} + ending ${$(v.i1 * k)} − beginning ${$(v.i0 * k)} = ${$(ans)}.`,
      note: "Purchases = COGS + ending inventory − beginning inventory.",
    };
  }, (v) => v.i0 !== v.i1),

  T("ANL-10", "ANL", "x", "Dividend dates and accruals", [234, 292, 414, 720, 438, 636], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden's board declares a dividend on Jan 15 for holders of record Feb 1, payable Feb 20. When does retained earnings decrease (and a liability arise)?", "Jan 15, the declaration date", [["Feb 1, the record date", "timing", "The record date only fixes who gets paid."], ["Feb 20, the payment date", "timing", "The liability is settled then."], ["Dec 31 of the prior year", "timing", "No obligation before declaration."]]],
      ["Halden declares a 5% cash dividend on $10-par stock: 10,000 shares issued, 2,000 in treasury. What's the entry?", "Dr Retained earnings $4,000 / Cr Dividends payable $4,000", [["$5,000, using issued shares", "raw", "Treasury shares don't get dividends."], ["No entry until paid", "timing", "Record at declaration."], ["Dr Retained earnings / Cr Cash at declaration", "timing", "Cash moves on the payment date."]]],
      ["Halden declares a scrip dividend (a note to shareholders) on Apr 1, payable with 10% interest next year. At Dec 31, how is the interest treated?", "Accrued as interest expense for Apr–Dec, not as part of the dividend", [["Added to the dividend in retained earnings", "account", "Interest on a scrip dividend is interest expense."], ["Ignored until paid", "timing", "Accrue it."], ["Charged to APIC", "account", "Interest expense."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Dividends are recorded when declared (on outstanding shares). Scrip dividends create a note payable; its interest is interest expense.",
      note: "Dividend: declaration → liability & RE down. Record date → who. Payment → cash. Scrip interest → interest expense.",
    };
  }),

  T("ANL-11", "INVST", "x", "Becoming an equity-method investor", [187, 758], {}, () => ({
    text: "Halden owned 10% of Ridgeway (fair value method) and buys another 20% on Aug 1, gaining significant influence. How does it apply the equity method?",
    fields: [pick("Apply it", "Prospectively from Aug 1: add the new cost to the existing basis; no retroactive restatement", [
      ["Retroactively to the original purchase date", "timing", "Since ASU 2016-07, the switch is prospective."], ["Starting next year", "timing", "From the date influence is obtained."], ["Only to the new 20%", "allocate", "The whole 30% is under the equity method from Aug 1."],
    ])],
    why: "When an investment qualifies for the equity method, add the cost of the new interest to the current basis and apply the equity method prospectively, from the date influence is obtained.",
    note: "Step-up to equity method: prospective, no retroactive adjustment.",
  })),

  T("ANL-12", "DEBT", "c", "Accrued salaries at year-end", [775, 1914], { week: rg(20, 200, 5), days: [1, 2, 3, 4], vac: rg(0, 40, 5) }, (v) => {
    const k = 1000;
    const ans = r0(v.week * k * v.days / 5) + v.vac * k;
    return {
      text: `Halden's weekly payroll (5 working days, paid each Friday for that week) is ${$(v.week * k)}. Dec 31 falls ${v.days} working day${v.days > 1 ? "s" : ""} into a payroll week. Employees also have ${$(v.vac * k)} of vested, unused vacation. What accrued salaries and vacation does Halden report?`,
      fields: [num("Accrued liability", ans, [[r0(v.week * k * v.days / 5), "account", "Vested vacation is accrued too."], [v.week * k + v.vac * k, "timing", `Only ${v.days} of the week's 5 days fall in this year.`]])],
      why: `${$(v.week * k)} × ${v.days}/5 + ${$(v.vac * k)} = ${$(ans)}.`,
      note: "Accrue wages for days worked but unpaid at year-end, plus vested/accumulated compensated absences.",
    };
  }),
];
