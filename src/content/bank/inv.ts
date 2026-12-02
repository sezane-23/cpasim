import { $, T, at, idx, num, pct, pick, r0, rg } from "./_kit";

export default [
  T("INV-01", "INV", "c", "Dollar-value LIFO ending inventory", [268, 426, 468, 882, 901, 1054, 792], {
    base: rg(100, 500, 10), idx1: [1.05, 1.1, 1.2, 1.25], grow1: rg(10, 80, 5), idx2: [1.15, 1.2, 1.3, 1.35], grow2: rg(-30, 80, 5), y2: idx(2),
  }, (v) => {
    const k = 1000;
    const B = v.base * k;
    const L1 = v.grow1 * k;
    const y1Cur = r0((B + L1) * v.idx1);
    const y1DV = B + r0(L1 * v.idx1);
    const L2 = v.grow2 * k;
    const baseY2 = B + L1 + L2;
    const y2Cur = r0(baseY2 * v.idx2);
    const y2DV = L2 >= 0 ? B + r0(L1 * v.idx1) + r0(L2 * v.idx2) : B + r0((L1 + L2) * v.idx1);
    const ans = v.y2 ? y2DV : y1DV;
    return {
      text: v.y2
        ? `Halden adopted dollar-value LIFO when inventory was ${$(B)} (base year, index 1.00). End of Year 1: inventory at current cost ${$(y1Cur)}, index ${v.idx1}. End of Year 2: inventory at current cost ${$(y2Cur)}, index ${v.idx2}. What is Year 2 ending inventory under dollar-value LIFO?`
        : `Halden adopted dollar-value LIFO when inventory was ${$(B)} (base year, index 1.00). At the end of Year 1 inventory at current-year cost is ${$(y1Cur)} and the price index is ${v.idx1}. What is ending inventory under dollar-value LIFO?`,
      fields: [num("DV LIFO inventory", ans, [
        [v.y2 ? y2Cur : y1Cur, "raw", "That's current cost. Convert to base-year dollars, find the layers, then price each layer at its own year's index."],
        [v.y2 ? r0(baseY2 * v.idx2) : r0((B + L1) * v.idx1), "allocate", "Only the new layer is priced at the current index; the base layer stays at 1.00."],
        [v.y2 ? B + r0((L1 + Math.max(0, L2)) * v.idx2) : B + L1, v.y2 ? "allocate" : "raw", v.y2 ? "Each layer keeps the index of the year it was added." : "The new layer is priced at the Year 1 index."],
      ])],
      why: v.y2
        ? `Year 2 at base: ${$(y2Cur)} ÷ ${v.idx2} = ${$(baseY2)}. Layers: base ${$(B)}, Year 1 ${$(L1)} × ${v.idx1}${L2 >= 0 ? `, Year 2 ${$(L2)} × ${v.idx2}` : ` (reduced by ${$(-L2)} from the latest layer)`} → ${$(y2DV)}.`
        : `${$(y1Cur)} ÷ ${v.idx1} = ${$(B + L1)} at base; new layer ${$(L1)} × ${v.idx1} = ${$(r0(L1 * v.idx1))}; + base ${$(B)} = ${$(y1DV)}.`,
      note: "DV LIFO: deflate ending inventory to base $ → find layer increase → price each layer at the index of the year it was added. Decreases peel off the latest layers.",
    };
  }, (v) => v.grow1 + v.grow2 > 0),

  T("INV-02", "INV", "x", "Dollar-value LIFO concepts", [280, 1111, 1127, 1860, 194, 1017, 1061], { i: idx(5) }, (v) => {
    const q = at([
      ["Under the double-extension method, Halden's price index is computed as", "Ending inventory at current-year cost ÷ ending inventory at base-year cost", [["Base-year cost ÷ current-year cost", "flip", "Current over base, not the reverse."], ["Ending inventory ÷ beginning inventory", "account", "That compares quantities and prices together, not price level only."], ["Current cost ÷ last year's cost", "account", "Link-chain compares to last year; double-extension compares to the base year."]]],
      ["Which statement about dollar-value LIFO is FALSE?", "Ending inventory under DV LIFO must be greater than ending inventory at base-year cost", [["A price index converts inventory to base-year dollars", "account", "That's true."], ["Inventory is measured in dollars adjusted for price levels", "account", "That's true."], ["Beginning inventory at base-year cost equals the DV LIFO amount for the base year", "account", "True in the base year."]]],
      ["Which information does Halden NOT need to apply dollar-value LIFO?", "The number of units in ending inventory", [["Ending inventory at current-year cost", "account", "You need it to compute the index and base-year amount."], ["The price index for each year a layer was added", "account", "Needed to price each layer."], ["Base-year cost of the original pool", "account", "Needed."]]],
      ["Which inventory method requires a price-level index?", "Dollar-value LIFO", [["Specific-goods LIFO", "account", "Specific-goods LIFO tracks units, not indexes."], ["FIFO", "account", "No index."], ["Weighted average", "account", "No index."]]],
      ["To best approximate current cost on both statements in a period of rising prices, Halden would want", "LIFO for cost of goods sold and FIFO for ending inventory", [["FIFO for cost of goods sold and LIFO for inventory", "flip", "FIFO leaves old costs in COGS."], ["Weighted average for both", "account", "Average lags current cost on both."], ["Specific identification for both", "account", "Doesn't target current cost."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "DV LIFO groups inventory in dollar pools. Index = current-year cost ÷ base-year cost. Layers are priced at the index of the year added. Units aren't tracked.",
      note: "DV LIFO index = ending at current cost ÷ ending at base cost. Pools in dollars, not units.",
    };
  }),

  T("INV-03", "INV", "c", "Lower of cost or net realizable value", [1091, 1160, 2257, 484, 465], {
    cost: rg(20, 60, 1), sell: rg(30, 80, 1), comp: rg(2, 15, 1), rc: rg(10, 50, 1), units: rg(1, 10, 1),
  }, (v) => {
    const nrv = v.sell - v.comp;
    const per = Math.min(v.cost, nrv);
    const ans = per * v.units * 1000;
    return {
      text: `Halden uses FIFO. One product line has ${(v.units * 1000).toLocaleString()} units costing $${v.cost} each. Selling price is $${v.sell}; costs to complete and sell are $${v.comp}; replacement cost is $${v.rc}. At what amount is the line reported?`,
      fields: [num("Inventory", ans, [
        [Math.min(v.cost, v.rc) * v.units * 1000, "account", "FIFO uses lower of cost or NRV. Replacement cost only matters under LIFO/retail (LCM)."],
        [nrv * v.units * 1000, "amount", "Lower of cost OR NRV: pick the smaller."],
        [v.sell * v.units * 1000, "raw", "Subtract completion and selling costs to get NRV."],
      ])],
      why: `NRV = $${v.sell} − $${v.comp} = $${nrv}; lower of cost $${v.cost} and NRV = $${per} × ${(v.units * 1000).toLocaleString()} = ${$(ans)}.`,
      note: "FIFO/average: lower of cost or NRV. LIFO/retail: lower of cost or market (RC with NRV ceiling, NRV − normal profit floor).",
    };
  }, (v) => v.sell - v.comp !== v.cost && v.rc !== v.cost),

  T("INV-04", "INV", "c", "Lower of cost or market (LIFO): ceiling and floor", [1149, 675, 1069, 233, 464, 1193, 1160], {
    cost: rg(40, 100, 1), sell: rg(60, 140, 1), comp: rg(3, 20, 1), np: [0.1, 0.15, 0.2], rc: rg(30, 110, 1),
  }, (v) => {
    const ceil = v.sell - v.comp;
    const floor = r0(ceil - v.sell * v.np);
    const market = Math.min(ceil, Math.max(floor, v.rc));
    const ans = Math.min(v.cost, market);
    return {
      text: `Halden uses LIFO for one item. Cost $${v.cost}; replacement cost $${v.rc}; selling price $${v.sell}; costs to sell $${v.comp}; normal profit margin ${pct(v.np)} of selling price. At what unit value is the item reported under lower of cost or market?`,
      fields: [num("Unit value", ans, [
        [Math.min(v.cost, v.rc), "account", "Market is replacement cost, but limited to between the floor (NRV − normal profit) and the ceiling (NRV)."],
        [Math.min(v.cost, ceil), "account", "LIFO uses LCM, not LCNRV. Bound replacement cost by the ceiling and floor."],
        [market, "amount", "Compare market with cost and take the lower."],
      ])],
      why: `Ceiling (NRV) $${ceil}; floor $${ceil} − $${r0(v.sell * v.np)} = $${floor}; RC $${v.rc} → market $${market}. Lower of cost $${v.cost} and market = $${ans}.`,
      note: "LCM: market = middle of (ceiling NRV, RC, floor NRV − normal profit). Then lower of cost or market.",
    };
  }, (v) => v.sell - v.comp - v.sell * v.np > 0 && v.rc !== v.cost),

  T("INV-05", "INV", "c", "Cost flow: periodic vs perpetual", [463, 617, 950, 742, 1418, 1977, 705], {
    b: rg(100, 400, 10), bc: rg(10, 20, 1), p1: rg(100, 400, 10), c1: rg(12, 24, 1), s: rg(150, 500, 10), p2: rg(100, 300, 10), c2: rg(14, 28, 1), m: idx(3),
  }, (v) => {
    const B = v.b * 10, P1 = v.p1 * 10, S = v.s * 10, P2 = v.p2 * 10;
    const method = at(["FIFO (periodic)", "LIFO (periodic)", "moving average (perpetual)"], v.m);
    // sale happens after purchase 1, before purchase 2
    let cogs = 0;
    if (v.m === 0) { const fromB = Math.min(B, S); cogs = fromB * v.bc + (S - fromB) * v.c1; }
    else if (v.m === 1) { // periodic LIFO uses all purchases incl. P2
      let left = S; const layers: [number, number][] = [[P2, v.c2], [P1, v.c1], [B, v.bc]];
      for (const [q, c] of layers) { const t = Math.min(q, left); cogs += t * c; left -= t; }
    } else { const avg = (B * v.bc + P1 * v.c1) / (B + P1); cogs = r0(S * avg); }
    const perpLifo = (() => { let left = S, c = 0; for (const [q, cc] of [[P1, v.c1], [B, v.bc]] as [number, number][]) { const t = Math.min(q, left); c += t * cc; left -= t; } return c; })();
    const wAvg = r0(S * (B * v.bc + P1 * v.c1 + P2 * v.c2) / (B + P1 + P2));
    return {
      text: `Halden's records for one SKU:\n• Beginning: ${B.toLocaleString()} units at $${v.bc}\n• Purchase 1: ${P1.toLocaleString()} units at $${v.c1}\n• Sale: ${S.toLocaleString()} units\n• Purchase 2 (after the sale): ${P2.toLocaleString()} units at $${v.c2}\nWhat is cost of goods sold under ${method}?`,
      fields: [num("Cost of goods sold", cogs, [
        [v.m === 1 ? perpLifo : wAvg, "timing", v.m === 1 ? "Periodic LIFO looks at all purchases in the period, including the one after the sale." : v.m === 2 ? "Moving average uses the average at the time of the sale; later purchases don't count." : "Check your layers."],
        [v.m === 0 ? Math.min(P2, S) * v.c2 + Math.max(0, S - P2) * v.c1 : v.m === 1 ? Math.min(B, S) * v.bc + Math.max(0, S - B) * v.c1 : wAvg, "flip", v.m === 0 ? "FIFO sells the OLDEST units first." : v.m === 1 ? "LIFO sells the NEWEST units first." : "Periodic weighted average would include the later purchase; this is perpetual."],
      ])],
      why: v.m === 0 ? "FIFO: oldest layers first; timing doesn't matter, so periodic = perpetual." : v.m === 1 ? "Periodic LIFO: at period end, take the latest purchases first (including the one after the sale)." : "Moving average: recompute the average after each purchase; the sale uses the average on that date.",
      note: "FIFO: periodic = perpetual. LIFO & average: timing matters (perpetual uses layers at each sale date).",
    };
  }, (v) => v.s * 10 <= v.b * 10 + v.p1 * 10 && v.s > v.b && v.c1 !== v.bc && v.c2 !== v.c1),

  T("INV-06", "INV", "c", "Estimate inventory lost in a casualty (gross profit method)", [282, 294, 1498], {
    beg: rg(50, 200, 5), pur: rg(150, 600, 10), sales: rg(200, 800, 10), gp: [0.25, 0.3, 0.4], keep: rg(0, 40, 5), mk: idx(2), ins: [0, 0.7, 0.8],
  }, (v) => {
    const k = 1000;
    const cogs = v.mk ? r0(v.sales * k / (1 + v.gp)) : r0(v.sales * k * (1 - v.gp));
    const est = (v.beg + v.pur) * k - cogs;
    const lost = est - v.keep * k;
    const loss = r0(lost * (1 - v.ins));
    return {
      text: `A flood destroys most of Halden's warehouse inventory. Since Jan 1: beginning inventory ${$(v.beg * k)}, purchases ${$(v.pur * k)}, sales ${$(v.sales * k)}. Halden's gross profit is ${v.mk ? `a ${pct(v.gp)} markup on cost` : `${pct(v.gp)} of sales`}. Undamaged goods worth ${$(v.keep * k)} at cost were saved.${v.ins ? ` Insurance covers ${pct(v.ins)} of the loss.` : ""} What ${v.ins ? "uninsured loss" : "cost of inventory lost"} does Halden report?`,
      fields: [num(v.ins ? "Uninsured loss" : "Inventory lost", v.ins ? loss : lost, [
        [v.ins ? r0(est * (1 - v.ins)) : est, "carrying", "Subtract the undamaged goods."],
        [v.mk ? r0(((v.beg + v.pur) * k - v.sales * k * (1 - v.gp) - v.keep * k) * (1 - v.ins)) : r0(((v.beg + v.pur) * k - v.sales * k / (1 + v.gp) - v.keep * k) * (1 - v.ins)), "allocate", v.mk ? "A markup on cost: COGS = sales ÷ (1 + markup)." : "Gross profit as a % of sales: COGS = sales × (1 − GP%)."],
        [v.ins ? lost : r0(lost * 0.7), v.ins ? "raw" : "raw", v.ins ? "Insurance covers part of it." : "Report the full cost of goods lost."],
      ])],
      why: `COGS ≈ ${$(cogs)}. Estimated inventory ${$((v.beg + v.pur) * k)} − ${$(cogs)} = ${$(est)}; − undamaged ${$(v.keep * k)} = ${$(lost)}${v.ins ? `; uninsured ${pct(1 - v.ins)} = ${$(loss)}` : ""}.`,
      note: "Gross profit method: goods available − estimated COGS (sales × cost %) = estimated ending inventory.",
    };
  }, (v) => (v.beg + v.pur) * 1000 - (v.mk ? v.sales * 1000 / (1 + v.gp) : v.sales * 1000 * (1 - v.gp)) > v.keep * 1000 + 5000),

  T("INV-07", "INV", "c", "What goes into inventory cost", [573, 1832, 1913, 333, 794], {
    price: rg(100, 500, 10), fin: rg(2, 15, 1), duty: rg(1, 10, 1), ins: rg(1, 5, 1), ret: rg(1, 10, 1), fout: rg(2, 15, 1), stor: rg(1, 8, 1), int: rg(1, 8, 1),
  }, (v) => {
    const k = 1000;
    const ans = (v.price + v.fin + v.duty + v.ins - v.ret) * k;
    return {
      text: `Halden's purchases this year: invoice price ${$(v.price * k)}; freight-in ${$(v.fin * k)}; import duties ${$(v.duty * k)}; insurance in transit ${$(v.ins * k)}; purchase returns ${$(v.ret * k)}; freight-out to customers ${$(v.fout * k)}; storage after the goods were ready for sale ${$(v.stor * k)}; interest on the inventory loan ${$(v.int * k)}. What cost is added to inventory?`,
      fields: [num("Inventory cost", ans, [
        [ans + v.fout * k, "class", "Freight-out is a selling expense."],
        [ans + v.stor * k, "class", "Storage after goods are ready for sale is a period cost."],
        [ans + v.int * k, "class", "Interest on routine inventory isn't capitalized."],
        [ans + 2 * v.ret * k, "flip", "Returns reduce cost."],
      ])],
      why: `Price + freight-in + duties + transit insurance − returns = ${$(ans)}. Freight-out, storage and interest are period costs.`,
      note: "Inventory cost = everything to get goods to saleable condition and location (freight-in, duties, transit insurance), less returns/discounts.",
    };
  }),

  T("INV-08", "INV", "c", "Inventory errors and cost of goods sold", [1163, 1013, 369], {
    cogs: rg(500, 1500, 10), beg: rg(-40, 40, 2), end: rg(-40, 40, 2),
  }, (v) => {
    const k = 1000;
    const ans = (v.cogs + v.beg + v.end) * k;
    const desc = (x: number) => `${x >= 0 ? "understated" : "overstated"} by ${$(Math.abs(x) * k)}`;
    return {
      text: `Halden reported cost of goods sold of ${$(v.cogs * k)}. An audit finds beginning inventory was ${desc(v.beg)} and ending inventory was ${v.end >= 0 ? "overstated" : "understated"} by ${$(Math.abs(v.end) * k)}. What is the correct cost of goods sold?`,
      fields: [num("Correct COGS", ans, [
        [(v.cogs - v.beg - v.end) * k, "flip", "Beginning inventory adds to COGS; ending inventory subtracts from it."],
        [(v.cogs + v.beg - v.end) * k, "flip", "An overstated ending inventory understated COGS: add it back."],
      ])],
      why: `COGS = beginning + purchases − ending. Fix beginning (${v.beg >= 0 ? "+" : "−"}${$(Math.abs(v.beg) * k)}) and ending (${v.end >= 0 ? "+" : "−"}${$(Math.abs(v.end) * k)}): ${$(ans)}.`,
      note: "Ending inventory overstated → COGS understated → NI overstated (reverses next year). Beginning overstated → COGS overstated.",
    };
  }, (v) => v.beg !== 0 && v.end !== 0),

  T("INV-09", "INV", "x", "Effects of inventory errors and cost-flow choices", [681, 1384, 1578, 437, 1347, 1627, 448, 494, 1324], { i: idx(6) }, (v) => {
    const q = at([
      ["Halden overstated ending inventory. What are the effects this year?", "COGS understated; net income and retained earnings overstated", [["COGS overstated; net income understated", "flip", "Higher ending inventory means lower COGS."], ["No effect on net income", "amount", "COGS changes, so income changes."], ["Assets understated", "flip", "Inventory is overstated, so assets are overstated."]]],
      ["Purchases in transit (FOB shipping point) were left out of both purchases and ending inventory. Effect?", "Assets and liabilities understated; net income and retained earnings unaffected", [["Net income overstated", "amount", "Purchases and ending inventory are both understated by the same amount: COGS is right."], ["Assets overstated", "flip", "The goods are missing: understated."], ["Retained earnings understated", "amount", "Income isn't affected, so neither is RE."]]],
      ["Prices are rising. Which method gives Halden the highest net income?", "FIFO", [["LIFO", "flip", "LIFO puts the newest, highest costs into COGS."], ["Weighted average", "amount", "Average is between FIFO and LIFO."], ["They're all the same", "amount", "Not when prices change."]]],
      ["During inflation, which method keeps the most cash in Halden (because of taxes)?", "LIFO", [["FIFO", "flip", "FIFO gives higher income and higher taxes."], ["Weighted average", "amount", "LIFO lowers taxes the most."], ["Specific identification", "amount", "Not systematically lower."]]],
      ["Under which method is ending inventory the same under periodic and perpetual systems?", "FIFO", [["LIFO", "timing", "Under LIFO the sale dates change which layers are used."], ["Moving average", "timing", "Averages change with each purchase."], ["All methods", "timing", "Only FIFO is timing-proof."]]],
      ["Which statement about Halden's inventory systems is true?", "Under a periodic system, cost of goods sold includes both goods sold and shrinkage", [["A perpetual system needs very little record keeping", "account", "Perpetual tracks every unit: more records."], ["A periodic system gives a continuous inventory balance", "account", "That's perpetual."], ["Perpetual interim inventory amounts are estimates", "account", "Perpetual has actual balances at any time."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Ending inventory and income move together. Rising prices: FIFO → higher income; LIFO → lower income and taxes. Periodic COGS is a plug, so shrinkage hides inside it.",
      note: "EI overstated → NI overstated. Rising prices: FIFO high NI, LIFO low tax. FIFO periodic = perpetual.",
    };
  }),

  T("INV-10", "INV", "c", "Cost of goods sold for a manufacturer", [276, 794, 1170], {
    fgb: rg(20, 80, 2), cgm: rg(100, 400, 5), fge: rg(20, 80, 2), fin: rg(2, 15, 1), fout: rg(2, 15, 1), adm: rg(10, 60, 5),
  }, (v) => {
    const k = 1000;
    const ans = (v.fgb + v.cgm - v.fge) * k;
    return {
      text: `Halden's manufacturing arm: finished goods Jan 1 ${$(v.fgb * k)}; cost of goods manufactured ${$(v.cgm * k)} (already includes freight-in on materials of ${$(v.fin * k)}); finished goods Dec 31 ${$(v.fge * k)}; freight-out to customers ${$(v.fout * k)}; administrative salaries ${$(v.adm * k)}. What is cost of goods sold?`,
      fields: [num("COGS", ans, [
        [ans + v.fout * k, "class", "Freight-out is a selling expense."],
        [ans + v.fin * k, "raw", "Freight-in is already inside cost of goods manufactured."],
        [ans + v.adm * k, "class", "Administrative salaries are period costs."],
      ])],
      why: `${$(v.fgb * k)} + ${$(v.cgm * k)} − ${$(v.fge * k)} = ${$(ans)}.`,
      note: "COGS = beginning FG + cost of goods manufactured − ending FG. Selling/admin costs are period costs.",
    };
  }),

  T("INV-11", "INV", "c", "Selling vs administrative expenses", [316, 287], {
    adv: rg(50, 200, 10), fout: rg(30, 120, 5), ssal: rg(60, 200, 10), rent: rg(100, 300, 10), legal: rg(10, 60, 5), off: rg(80, 250, 10), fin: rg(10, 60, 5), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const sell = (v.adv + v.fout + v.ssal) * k + r0(v.rent * k / 2);
    const ga = (v.legal + v.off) * k + r0(v.rent * k / 2);
    return {
      text: `Halden's expenses: advertising ${$(v.adv * k)}; freight-out ${$(v.fout * k)}; sales salaries ${$(v.ssal * k)}; building rent ${$(v.rent * k)} (half for the sales floor, half for offices); legal and accounting ${$(v.legal * k)}; officers' salaries ${$(v.off * k)}; freight-in ${$(v.fin * k)}. What are ${v.ask ? "general and administrative" : "selling"} expenses?`,
      fields: [num(v.ask ? "G&A expenses" : "Selling expenses", v.ask ? ga : sell, [
        [v.ask ? ga + r0(v.rent * k / 2) : sell + r0(v.rent * k / 2), "allocate", "Split the rent between selling and administrative."],
        [v.ask ? ga + v.fin * k : sell + v.fin * k, "class", "Freight-in is an inventory cost."],
        [v.ask ? sell : ga, "class", v.ask ? "That's selling expense." : "That's G&A."],
      ])],
      why: v.ask ? `Legal/accounting + officers + ½ rent = ${$(ga)}.` : `Advertising + freight-out + sales salaries + ½ rent = ${$(sell)}.`,
      note: "Selling: advertising, freight-out, sales salaries/commissions, sales space. G&A: officers, legal/accounting, office space. Freight-in: inventory.",
    };
  }),

  T("INV-12", "INV", "x", "Changing inventory methods", [1029, 565, 1617, 317, 1020], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden changes from FIFO to weighted average for its main product. How is the change reported?"
      : "Halden changes from FIFO to weighted average this year and shows only the current year (no comparatives). As of what date is the cumulative effect measured?",
    fields: [pick("Answer", v.i === 0 ? "Retrospectively: restate prior periods presented and adjust opening retained earnings of the earliest period" : "The beginning of the year of change (Jan 1)", [
      [v.i === 0 ? "Prospectively, from the date of change" : "The end of the year of change", "timing", v.i === 0 ? "Inventory method changes (other than to LIFO) are changes in principle: retrospective." : "The adjustment goes to opening retained earnings, as of the start of the year."],
      [v.i === 0 ? "As a cumulative-effect line in this year's income" : "The date the change is approved", "timing", v.i === 0 ? "No cumulative-effect line in income: adjust opening retained earnings." : "Measure at the beginning of the earliest period presented."],
      [v.i === 0 ? "As a change in estimate" : "The beginning of the previous year", "timing", v.i === 0 ? "It's a change in principle." : "Only the current year is presented, so its beginning."],
    ])],
    why: "A change in inventory method (except a change to LIFO) is a change in accounting principle: apply retrospectively, with the cumulative effect in opening retained earnings of the earliest period presented.",
    note: "Change in principle → retrospective. Change to LIFO → prospective (base year = year of change).",
  })),

  T("INV-13", "INV", "x", "Purchase commitments and interim inventory write-downs", [307, 611, 1996, 2350], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden expects to buy between $50,000 and $70,000 of fabric next year from a supplier, but hasn't committed to any fixed quantity. Fabric prices fall below Halden's expected cost. What entry is required?"
      : "In Q2 Halden's inventory market value drops $360,000 and the decline isn't expected to recover this year. How is it reported in the interim statements?",
    fields: [pick("Answer", v.i === 0 ? "No entry: only firm, noncancelable commitments create a recognizable loss" : "Recognize the full loss in Q2", [
      [v.i === 0 ? "Accrue a loss for the price decline" : "Spread the loss over Q2–Q4", "timing", v.i === 0 ? "No firm commitment, no obligation." : "Permanent declines are recognized in the quarter they occur."],
      [v.i === 0 ? "Disclose a loss contingency" : "Recognize it in Q4 only", "timing", v.i === 0 ? "There's no obligation to disclose as a loss." : "Interim periods recognize permanent declines immediately."],
      [v.i === 0 ? "Reduce current inventory" : "Don't recognize it in interim statements", "account", v.i === 0 ? "Nothing has been bought." : "Only temporary declines expected to recover within the year are skipped."],
    ])],
    why: v.i === 0 ? "Losses are recognized only on firm, noncancelable purchase commitments when prices fall." : "Interim: permanent declines → recognize in that quarter; temporary declines expected to recover by year-end → don't.",
    note: v.i === 0 ? "Purchase commitment loss only for firm commitments." : "Interim inventory: permanent loss now; temporary decline ignored; later recoveries up to prior losses.",
  })),

  T("INV-14", "INV", "c", "Gross profit", [1170, 1679], { sales: rg(300, 900, 10), beg: rg(20, 100, 5), pur: rg(100, 400, 10), end: rg(20, 100, 5) }, (v) => {
    const k = 1000;
    const cogs = (v.beg + v.pur - v.end) * k;
    const ans = v.sales * k - cogs;
    return {
      text: `Halden's year: net sales ${$(v.sales * k)}; beginning inventory ${$(v.beg * k)}; net purchases ${$(v.pur * k)}; ending inventory ${$(v.end * k)}. What is gross profit?`,
      fields: [num("Gross profit", ans, [[v.sales * k - v.pur * k, "raw", "COGS = beginning + purchases − ending."], [v.sales * k - (v.beg + v.pur + v.end) * k, "flip", "Ending inventory is subtracted from goods available."]])],
      why: `COGS = ${$(v.beg * k)} + ${$(v.pur * k)} − ${$(v.end * k)} = ${$(cogs)}; GP = ${$(v.sales * k)} − ${$(cogs)} = ${$(ans)}.`,
      note: "Gross profit = net sales − COGS (beginning + purchases − ending).",
    };
  }, (v) => (v.beg + v.pur - v.end) < v.sales),
];
