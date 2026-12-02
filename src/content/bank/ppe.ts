import { $, MONTHS, T, at, idx, je, num, pct, pick, r0, rg } from "./_kit";

export default [
  // ---------- cost ----------
  T("PPE-01", "PPE", "c", "What goes into the cost of land", [932, 353, 1279, 2050, 208], {
    price: rg(100, 900, 10), demo: rg(5, 60, 1), salv: rg(1, 10, 1), legal: rg(1, 15, 1), title: rg(1, 15, 1), back: rg(0, 20, 1), exc: rg(5, 40, 1), pave: rg(5, 40, 1),
  }, (v) => {
    const k = 1000;
    const ans = (v.price + v.demo - v.salv + v.legal + v.title + v.back) * k;
    return {
      text: `Halden buys a lot with an old building to tear down. Costs: purchase price ${$(v.price * k)}; demolition of the old building ${$(v.demo * k)}, less ${$(v.salv * k)} from salvaged materials; legal fees for the purchase ${$(v.legal * k)}; title insurance ${$(v.title * k)}; ${v.back ? `back property taxes assumed ${$(v.back * k)}; ` : ""}excavation for the new building's foundation ${$(v.exc * k)}; paving the parking lot ${$(v.pave * k)}. What is the cost of the land?`,
      fields: [num("Land", ans, [
        [ans + v.exc * k, "account", "Excavation for the foundation is a building cost."],
        [ans + v.pave * k, "account", "Paving is a land improvement (depreciable), not land."],
        [ans + 2 * v.salv * k, "flip", "Salvage proceeds reduce the cost of land."],
      ])],
      why: `Price + demolition − salvage + legal + title${v.back ? " + back taxes" : ""} = ${$(ans)}. Excavation → building; paving → land improvements.`,
      note: "Land: price, closing costs, title, back taxes, demolition (net of salvage), grading. Building: excavation. Land improvements: paving, fences, lights.",
    };
  }),

  T("PPE-02", "PPE", "c", "What goes into the cost of equipment", [306, 297, 566, 1551, 1809], {
    price: rg(50, 400, 5), freight: rg(1, 10, 1), ins: rg(1, 5, 1), inst: rg(2, 20, 1), test: rg(1, 10, 1), repair: rg(1, 8, 1), train: rg(1, 8, 1),
  }, (v) => {
    const k = 1000;
    const ans = (v.price + v.freight + v.ins + v.inst + v.test) * k;
    return {
      text: `Halden buys a packaging machine: price ${$(v.price * k)}; freight ${$(v.freight * k)}; insurance in transit ${$(v.ins * k)}; installation and rearranging the line ${$(v.inst * k)}; test runs before use ${$(v.test * k)}; repair of damage caused by Halden's crew after installation ${$(v.repair * k)}; training operators ${$(v.train * k)}. What's the machine's cost?`,
      fields: [num("Equipment cost", ans, [
        [ans + v.repair * k, "account", "Damage caused after the asset was ready isn't a cost of acquiring it: expense."],
        [ans + v.train * k, "account", "Training is expensed."],
        [ans - v.test * k, "account", "Testing before use is needed to get the machine ready: capitalize."],
      ])],
      why: `Everything needed to get it ready for use: price + freight + transit insurance + installation + testing = ${$(ans)}.`,
      note: "Equipment cost: price, freight, transit insurance, installation, testing. Not: training, repairs from mishandling, post-ready costs.",
    };
  }),

  T("PPE-03", "PPE", "c", "Allocate a lump-sum purchase", [968, 208], {
    price: rg(150, 600, 10), fee: rg(0, 10, 1), a: rg(40, 160, 5), b: rg(20, 120, 5), c: rg(10, 60, 5), ask: idx(3),
  }, (v) => {
    const k = 1000;
    const cost = (v.price + v.fee) * k;
    const tot = v.a + v.b + v.c;
    const parts = [v.a, v.b, v.c].map((x) => r0(cost * x / tot));
    const ans = parts[v.ask];
    const name = at(["land", "building", "equipment"], v.ask);
    return {
      text: `Halden pays ${$(v.price * k)} for land, a building and equipment together${v.fee ? `, plus a ${$(v.fee * k)} appraisal fee` : ""}. Appraised fair values: land ${$(v.a * k)}, building ${$(v.b * k)}, equipment ${$(v.c * k)}. What cost is assigned to the ${name}?`,
      fields: [num(`Cost of ${name}`, ans, [
        [[v.a, v.b, v.c][v.ask] * k, "raw", "Allocate the actual cost by relative fair values; don't record fair value."],
        [r0(v.price * k * [v.a, v.b, v.c][v.ask] / tot), "allocate", "The appraisal fee is part of the total cost to allocate."],
      ])],
      why: `${$(cost)} × ${[v.a, v.b, v.c][v.ask]}/${tot} = ${$(ans)}.`,
      note: "Basket purchase: total cost (incl. related fees) × each asset's share of total fair value.",
    };
  }, (v) => v.fee > 0 || v.price !== v.a + v.b + v.c),

  T("PPE-04", "PPE", "c", "Capitalized interest: avoidable interest", [870, 960, 456, 917, 589, 1544, 1097, 803, 1022], {
    spec: rg(1, 8, 1), sr: [0.05, 0.06, 0.08], gen1: rg(2, 10, 1), r1: [0.07, 0.09], gen2: rg(2, 10, 1), r2: [0.1, 0.12], avg: rg(2, 14, 1),
  }, (v) => {
    const M = 1_000_000;
    const genRate = (v.gen1 * v.r1 + v.gen2 * v.r2) / (v.gen1 + v.gen2);
    const excess = Math.max(0, v.avg - v.spec);
    const avoid = r0(Math.min(v.avg, v.spec) * M * v.sr + excess * M * genRate);
    const actual = r0(v.spec * M * v.sr + v.gen1 * M * v.r1 + v.gen2 * M * v.r2);
    const ans = Math.min(avoid, actual);
    return {
      text: `Halden is building a new warehouse. Weighted-average accumulated expenditures for the year are ${$(v.avg * M)}. Debt outstanding all year: a ${$(v.spec * M)} construction loan at ${pct(v.sr)}; general notes of ${$(v.gen1 * M)} at ${pct(v.r1)} and ${$(v.gen2 * M)} at ${pct(v.r2)}. How much interest is capitalized?`,
      fields: [num("Capitalized interest", ans, [
        [r0(v.avg * M * genRate), "allocate", "Use the specific construction loan's rate first, then the weighted general rate on the excess."],
        [r0(Math.min(v.avg, v.spec) * M * v.sr + excess * M * (v.r1 + v.r2) / 2), "allocate", "Weight the general rate by the amount of each note, not a simple average."],
        [actual, "raw", "Capitalize avoidable interest only, capped at interest actually incurred."],
      ])],
      why: `Specific: ${$(Math.min(v.avg, v.spec) * M)} × ${pct(v.sr)}${excess ? `; excess ${$(excess * M)} × weighted ${pct(genRate)}` : ""} = ${$(avoid)} (cap: actual interest ${$(actual)}).`,
      note: "Capitalized interest = avoidable interest on weighted-average accumulated expenditures: specific rate first, then weighted general rate; capped at actual interest.",
    };
  }),

  T("PPE-05", "PPE", "c", "Cost of an asset bought on deferred payment", [978, 334], { cash: rg(50, 200, 5), sal: rg(0, 20, 5), life: [5, 8, 10], pay: rg(10, 30, 1), n: [6, 8, 10] }, (v) => {
    const k = 1000;
    const ans = r0((v.cash - v.sal) * k / v.life);
    return {
      text: `Halden buys equipment with a cash price of ${$(v.cash * k)}, paying instead with ${v.n} annual installments of ${$(v.pay * k)}. Salvage is ${$(v.sal * k)} and life ${v.life} years, straight-line. What is annual depreciation?`,
      fields: [num("Annual depreciation", ans, [
        [r0((v.pay * v.n - v.sal) * k / v.life), "raw", "Cost is the cash price (PV), not the total of the payments; the extra is interest."],
        [r0(v.cash * k / v.life), "raw", "Subtract salvage under straight-line."],
      ])],
      why: `(${$(v.cash * k)} − ${$(v.sal * k)}) ÷ ${v.life} = ${$(ans)}.`,
      note: "Deferred-payment purchase: cost = cash price (or PV of payments). Interest is separate.",
    };
  }, (v) => v.pay * v.n > v.cash),

  // ---------- depreciation ----------
  T("PPE-06", "PPE", "c", "Depreciation by method", [241, 1086, 1004, 1282, 572, 429, 291], {
    cost: rg(20, 200, 5), sal: rg(0, 30, 2), life: [4, 5, 8, 10], yr: [1, 2, 3], m: idx(3), ask: idx(2),
  }, (v) => {
    const k = 1000;
    const C = v.cost * k, S = v.sal * k, n = v.life;
    let book = C, acc = 0, exp = 0;
    const syd = (n * (n + 1)) / 2;
    for (let y = 1; y <= v.yr; y++) {
      exp = v.m === 0 ? (C - S) / n : v.m === 1 ? Math.max(0, Math.min(book * 2 / n, book - S)) : (C - S) * (n - y + 1) / syd;
      acc += exp; book -= exp;
    }
    const name = at(["straight-line", "double-declining balance", "sum-of-the-years'-digits"], v.m);
    const ans = r0(v.ask ? book : exp);
    return {
      text: `Halden's forklift cost ${$(C)}, has a ${n}-year life and ${$(S)} salvage value. Using ${name}, what is ${v.ask ? `the carrying amount at the end of Year ${v.yr}` : `depreciation expense for Year ${v.yr}`}?`,
      fields: [num(v.ask ? "Carrying amount" : "Depreciation expense", ans, [
        ...(v.m === 1 ? [[r0(v.ask ? C - (C - S) * (1 - Math.pow(1 - 2 / n, v.yr)) : (C - S) * 2 / n * Math.pow(1 - 2 / n, v.yr - 1)), "raw", "Double-declining ignores salvage in the rate base; salvage only stops depreciation from going below it."] as [number, "raw", string]] : []),
        ...(v.m === 2 ? [[r0(v.ask ? C - C * (n * v.yr - (v.yr * (v.yr - 1)) / 2) / syd : C * (n - v.yr + 1) / syd), "raw", "SYD uses cost minus salvage."] as [number, "raw", string]] : []),
        [v.ask ? r0(book + S) : r0(exp * 2), v.ask ? "carrying" : "amount", v.ask ? "Carrying amount includes the salvage value that's never depreciated." : "Check the rate for the method."],
      ])],
      why: `${name}: Year ${v.yr} expense ${$(exp)}; accumulated ${$(acc)}; carrying amount ${$(book)}.`,
      note: "SL (C − S)/n. DDB: 2/n × book value (ignore salvage, but don't go below it). SYD: (C − S) × remaining years / sum of years.",
    };
  }, (v) => v.yr < v.life),

  T("PPE-07", "PPE", "c", "Change in useful life or salvage", [283, 1197, 1334, 953], {
    cost: rg(100, 400, 10), sal: rg(0, 40, 5), life: [8, 10, 12], used: [2, 3, 4, 5], nl: [-2, -1, 2, 3], ns: rg(0, 40, 5),
  }, (v) => {
    const k = 1000;
    const C = v.cost * k, S = v.sal * k;
    const accum = (C - S) / v.life * v.used;
    const bv = C - accum;
    const rem = v.life + v.nl - v.used;
    const ans = r0((bv - v.ns * k) / rem);
    return {
      text: `Halden's truck fleet cost ${$(C)}: ${v.life}-year life, ${$(S)} salvage, straight-line. At the start of Year ${v.used + 1}, Halden revises the total life to ${v.life + v.nl} years and salvage to ${$(v.ns * k)}. What is depreciation for Year ${v.used + 1}?`,
      fields: [num("Depreciation", ans, [
        [r0((C - v.ns * k) / (v.life + v.nl)), "carrying", "A change in estimate is prospective: spread the remaining book value over the remaining life."],
        [r0((bv - v.ns * k) / (v.life + v.nl)), "timing", `Remaining life = ${v.life + v.nl} − ${v.used} used.`],
        [r0((C - S) / v.life), "timing", "Update for the new estimates."],
      ])],
      why: `Book value ${$(C)} − ${$(accum)} = ${$(bv)}; less new salvage ${$(v.ns * k)}; ÷ ${rem} remaining years = ${$(ans)}.`,
      note: "Change in life/salvage: (current BV − new salvage) ÷ remaining life. No catch-up of prior years.",
    };
  }, (v) => v.life + v.nl - v.used > 0 && v.cost * 1000 - (v.cost - v.sal) * 1000 / v.life * v.used > v.ns * 1000),

  T("PPE-08", "PPE", "c", "Gain or loss on disposal", [1423, 844, 1809, 603, 1629, 1082], {
    cost: rg(20, 200, 5), sal: rg(0, 20, 2), life: [5, 8, 10, 12], yrs: rg(2, 6, 1), mo: [0, 3, 6, 9], pct_: rg(30, 90, 5),
  }, (v) => {
    const k = 1000;
    const C = v.cost * k;
    const per = (C - v.sal * k) / v.life;
    const used = v.yrs + v.mo / 12;
    const bv = C - per * used;
    const proceeds = r0(C * v.pct_ / 100);
    const gl = r0(proceeds - bv);
    return {
      text: `Halden bought a machine on Jan 1, Year 1 for ${$(C)} (${v.life}-year life, ${$(v.sal * k)} salvage, straight-line). It sells it on ${MONTHS[v.mo]} 1, Year ${v.yrs + 1} for ${$(proceeds)}. What gain (loss) is reported? (loss negative)`,
      fields: [num("Gain (loss)", gl, [
        [r0(proceeds - (C - per * v.yrs)), "timing", "Record depreciation for the part of the year before the sale."],
        [r0(proceeds - (C - per * (v.yrs + 1))), "timing", "Depreciate only up to the sale date."],
        [r0(proceeds - C), "carrying", "Compare proceeds with the carrying amount, not cost."],
      ])],
      why: `Depreciation ${$(per)}/yr × ${used.toFixed(2)} years = ${$(per * used)}; book value ${$(bv)}; proceeds ${$(proceeds)} → ${gl >= 0 ? "gain" : "loss"} ${$(Math.abs(gl))}.`,
      note: "Disposal: depreciate to the sale date, then proceeds − book value = gain/loss (continuing ops).",
    };
  }, (v) => v.yrs + v.mo / 12 < v.life && v.mo > 0),

  T("PPE-09", "PPE", "e", "Record the sale of equipment", [844], { cost: rg(40, 200, 5), ad: rg(10, 120, 5), cash: rg(10, 150, 1) }, (v) => {
    const k = 1000;
    const bv = (v.cost - v.ad) * k;
    const g = v.cash * k - bv;
    return {
      text: `Halden sells printing equipment that cost ${$(v.cost * k)} with accumulated depreciation of ${$(v.ad * k)} (depreciation is current) for ${$(v.cash * k)} cash. Record the sale.`,
      key: je(["Cash", v.cash * k, 0], ["Accumulated depreciation", v.ad * k, 0], [g < 0 ? "Loss on sale of equipment" : "Gain on sale of equipment", g < 0 ? -g : 0, g > 0 ? g : 0], ["Equipment", 0, v.cost * k]),
      traps: [{ v: bv, kind: "carrying", msg: "Remove the asset at cost and its accumulated depreciation separately." }],
      why: `Book value ${$(bv)}; cash ${$(v.cash * k)} → ${g >= 0 ? "gain" : "loss"} ${$(Math.abs(g))}.`,
      note: "Disposal JE: Dr Cash, Dr Accumulated depreciation, Cr Asset (cost), plug gain/loss.",
    };
  }, (v) => v.ad < v.cost && v.cash * 1000 !== (v.cost - v.ad) * 1000),

  T("PPE-10", "PPE", "x", "Depreciation concepts", [2338, 753, 1447, 366, 1158, 900, 2022, 450], { i: idx(6) }, (v) => {
    const q = at([
      ["When is units-of-production depreciation the best fit?", "When the asset's service potential declines with use", [["When it declines with the passage of time", "account", "That's straight-line."], ["When it's subject to rapid obsolescence", "account", "An accelerated method fits."], ["When repairs rise with use", "account", "That argues for declining charges, not activity-based."]]],
      ["What must Halden be able to estimate to use units-of-production?", "Total units the asset will produce over its life", [["Constant production each year", "account", "Production can vary: that's the point."], ["Rising repair costs", "account", "Not needed."], ["Obsolescence", "account", "Not needed."]]],
      ["If Halden forgets salvage value under straight-line and units-of-production, net income is", "Understated under both methods", [["Overstated under both", "flip", "Ignoring salvage increases depreciation, lowering income."], ["Understated only under straight-line", "amount", "Both methods subtract salvage in their base."], ["Unaffected", "amount", "Depreciation is higher."]]],
      ["Can accumulated depreciation ever equal cost when there's salvage value, under SL or DDB?", "No under both: neither depreciates below salvage", [["Yes under DDB, since DDB ignores salvage", "raw", "DDB ignores salvage in the rate, but you stop at salvage."], ["Yes under SL", "raw", "SL depreciates cost minus salvage."], ["Yes under both", "raw", "Book value never goes below salvage."]]],
      ["Halden buys display cabinets for customers' stores (5-year life). How are they reported in Year 1's income statement?", "One-fifth of the cost as depreciation in selling, general & administrative expense", [["All of the cost in COGS", "class", "They're long-lived assets used to sell: depreciate."], ["All in SG&A", "timing", "Depreciate over 5 years."], ["One-fifth in COGS", "class", "Selling assets → selling expense."]]],
      ["Halden's composite depreciation: depreciable base $620,000; annual straight-line depreciation $100,000. What's the composite life?", "6.2 years", [["7.0 years, using cost instead of depreciable base", "raw", "Use cost minus salvage (the depreciable base)."], ["5.0 years", "amount", "Base ÷ annual depreciation."], ["10.0 years", "amount", "Divide the depreciable base by annual depreciation."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Match the method to how the asset is consumed: time (SL), use (UOP), early-heavy (DDB/SYD). Salvage limits depreciation under every method.",
      note: "UOP needs total units. Salvage: subtracted in SL/UOP/SYD base; DDB stops at salvage. Composite life = depreciable base ÷ annual depreciation.",
    };
  }),

  T("PPE-11", "PPE", "c", "Correct a missed or overstated depreciation", [862, 1206, 1358, 1458, 631, 725, 252], {
    dep: rg(10, 80, 2), r: [0.21, 0.25, 0.3], i: idx(2),
  }, (v) => {
    const k = 1000;
    const D = v.dep * k;
    return {
      text: v.i === 0
        ? `Halden discovers in Year 2 that it forgot to record ${$(D)} of depreciation in Year 1. Annual depreciation is ${$(D)}. What depreciation expense goes in the Year 2 income statement?`
        : `Halden finds that prior years' depreciation was overstated by ${$(D)} because of a math error. The same error was on its tax returns, which it will amend. At ${pct(v.r)}, by how much does opening retained earnings increase?`,
      fields: [num(v.i === 0 ? "Year 2 depreciation expense" : "Increase to opening RE", v.i === 0 ? D : r0(D * (1 - v.r)), v.i === 0 ? [
        [2 * D, "timing", "The Year 1 miss is a prior-period adjustment to retained earnings, not Year 2 expense."],
      ] : [
        [D, "raw", "Prior-period adjustments are net of tax."],
      ])],
      why: v.i === 0 ? `Year 2 shows its normal ${$(D)}. The missed Year 1 amount is corrected through opening retained earnings (net of tax).` : `${$(D)} × (1 − ${pct(v.r)}) = ${$(D * (1 - v.r))} increase to opening RE.`,
      note: "Depreciation errors (including math mistakes) = error corrections → prior-period adjustment, net of tax. Current year shows its normal charge.",
    };
  }),

  T("PPE-12", "PPE", "c", "Depletion of a natural resource", [771, 2049, 330], {
    buy: rg(1000, 4000, 100), dev: rg(100, 800, 50), aro: rg(0, 300, 20), res: rg(0, 400, 50), tons: rg(500, 2000, 100), mined: rg(20, 200, 10),
  }, (v) => {
    const k = 1000;
    const base = (v.buy + v.dev + v.aro - v.res) * k;
    const rate = base / (v.tons * k);
    const ans = r0(rate * v.mined * k);
    return {
      text: `Halden buys a quarry for ${$(v.buy * k)}, spends ${$(v.dev * k)} preparing it, and records an asset retirement obligation of ${$(v.aro * k)} for restoration. The land will be worth ${$(v.res * k)} afterwards. Estimated reserves: ${(v.tons * k).toLocaleString()} tons; ${(v.mined * k).toLocaleString()} tons were extracted and sold this year. What is depletion?`,
      fields: [num("Depletion", ans, [
        [r0((v.buy + v.dev - v.res) * k / (v.tons * k) * v.mined * k), "account", "The ARO is capitalized into the depletion base."],
        [r0((v.buy + v.dev + v.aro) * k / (v.tons * k) * v.mined * k), "raw", "Subtract the residual land value."],
        [r0(v.buy * k / (v.tons * k) * v.mined * k), "raw", "Development costs are part of the base."],
      ])],
      why: `Base ${$(base)} ÷ ${(v.tons * k).toLocaleString()} tons = $${rate.toFixed(4)}/ton × ${(v.mined * k).toLocaleString()} = ${$(ans)}.`,
      note: "Depletion base = acquisition + development + ARO − residual. Rate = base ÷ total units.",
    };
  }),

  // ---------- intangibles ----------
  T("PPE-13", "PPE", "c", "What can be capitalized as an intangible", [374, 761, 1655, 1413, 396, 735, 1771, 1516, 1128], {
    legal: rg(10, 90, 2), rd: rg(50, 400, 10), def: rg(0, 80, 5), win: idx(2), copy: rg(0, 40, 5), org: rg(5, 30, 1),
  }, (v) => {
    const k = 1000;
    const ans = (v.legal + (v.win ? v.def : 0) + v.copy) * k;
    return {
      text: `Halden's intangible-related costs this year: research and development ${$(v.rd * k)}; legal fees to register a patent from that research ${$(v.legal * k)}; ${v.def ? `legal costs defending the patent ${$(v.def * k)} (Halden ${v.win ? "won" : "lost"}); ` : ""}purchase of a copyright from an author ${$(v.copy * k)}; organization and start-up costs ${$(v.org * k)}. What total is capitalized as intangible assets?`,
      fields: [num("Capitalized intangibles", ans, [
        [ans + v.rd * k, "account", "R&D is expensed as incurred, even when it produces a patent."],
        [ans + v.org * k, "account", "Organization and start-up costs are expensed."],
        [v.win ? ans - v.def * k : ans + v.def * k, "timing", v.win ? "A successful defense is capitalized." : "An unsuccessful defense is expensed (and the patent may be impaired)."],
      ])],
      why: `Registration ${$(v.legal * k)}${v.win && v.def ? ` + successful defense ${$(v.def * k)}` : ""} + purchased copyright ${$(v.copy * k)} = ${$(ans)}.`,
      note: "Capitalize: purchased intangibles, legal/registration costs, successful defense. Expense: R&D, start-up/organization, unsuccessful defense.",
    };
  }),

  T("PPE-14", "PPE", "c", "Amortizing intangibles", [244, 419, 1932, 380, 2094, 534, 341, 1471], {
    cost: rg(50, 900, 10), legal: [10, 15, 17, 20], econ: [4, 5, 6, 8], res: rg(0, 20, 5), ext: rg(0, 60, 10), yr: [1, 2, 3],
  }, (v) => {
    const k = 1000;
    const life = Math.min(v.legal, v.econ);
    const ans = r0((v.cost - v.res) * k / life);
    return {
      text: `Halden acquires a patent for ${$(v.cost * k)}. Remaining legal life is ${v.legal} years, but Halden expects to benefit for only ${v.econ} years. ${v.res ? `A buyer has committed to purchase it at the end of that period for ${$(v.res * k)}. ` : ""}What is annual amortization (straight-line)?`,
      fields: [num("Annual amortization", ans, [
        [r0((v.cost - v.res) * k / v.legal), "account", "Use the shorter of legal and economic life."],
        [r0(v.cost * k / life), "raw", "A residual value is subtracted when a third party has committed to buy the asset."],
      ])],
      why: `(${$(v.cost * k)} − ${$(v.res * k)}) ÷ ${life} years = ${$(ans)}.`,
      note: "Finite-life intangibles: amortize over the SHORTER of legal or useful life; residual usually 0 unless committed. Indefinite-life: no amortization, test for impairment.",
    };
  }, (v) => v.res < v.cost),

  T("PPE-15", "PPE", "c", "Cloud computing implementation costs", [335, 401, 991, 1308, 1680], {
    impl: rg(200, 900, 50), anal: rg(20, 150, 10), train: rg(10, 80, 10), conv: rg(10, 60, 10), term: [3, 4, 5], mo: [3, 6, 9, 12],
  }, (v) => {
    const k = 1000;
    const ans = r0(v.impl * k / v.term * v.mo / 12);
    return {
      text: `Halden signs a ${v.term}-year cloud ERP hosting arrangement (a service contract). Costs: preliminary project analysis ${$(v.anal * k)}; application development/implementation ${$(v.impl * k)}; data conversion ${$(v.conv * k)}; employee training ${$(v.train * k)}. The system goes live on ${MONTHS[12 - v.mo]} 1. What amortization expense does Halden record this year?`,
      fields: [num("Amortization", ans, [
        [r0((v.impl + v.anal + v.train + v.conv) * k / v.term * v.mo / 12), "account", "Capitalize only development/implementation costs; analysis, conversion and training are expensed."],
        [r0(v.impl * k / v.term), "timing", `Amortize from the go-live date: ${v.mo} months this year.`],
      ])],
      why: `Capitalized ${$(v.impl * k)} ÷ ${v.term} years × ${v.mo}/12 = ${$(ans)}.`,
      note: "Cloud computing (CCA): capitalize application-development implementation costs like internal-use software; expense preliminary, training, data conversion; amortize over the term from go-live.",
    };
  }),

  T("PPE-16", "PPE", "x", "Intangibles: special cases", [2082, 341, 1471, 995, 363], { i: idx(3) }, (v) => {
    const q = at([
      ["Which feature would keep a crypto asset Halden holds OUT of the fair-value crypto guidance?", "It gives the holder enforceable rights to an underlying good or service", [["It exists on a blockchain", "account", "That's one of the criteria for being in scope."], ["It isn't issued by Halden or its related parties", "account", "Also a scope criterion."], ["It's secured through cryptography", "account", "Also a scope criterion."]]],
      ["Halden buys a trademark that can be renewed indefinitely at little cost and expects to keep using it. How is it amortized?", "Not amortized: indefinite life, tested for impairment at least annually", [["Over 40 years", "account", "No arbitrary maximum: indefinite-life intangibles aren't amortized."], ["Over its legal registration period", "account", "Renewal makes its life indefinite."], ["Over 15 years like tax", "account", "Tax rules don't drive book amortization."]]],
      ["After Halden writes down an impaired intangible held for use, its value recovers. What's allowed under U.S. GAAP?", "No reversal of the impairment loss", [["Reverse up to the original carrying amount", "timing", "Reversals are prohibited for assets held and used."], ["Reverse in OCI", "class", "No reversal at all."], ["Reverse fully to fair value", "timing", "Not allowed."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Indefinite-life intangibles aren't amortized but are tested for impairment. Impairment losses on assets held and used can't be reversed under U.S. GAAP.",
      note: "Indefinite life → no amortization, annual impairment test. No impairment reversals (held & used).",
    };
  }),

  // ---------- impairment ----------
  T("PPE-17", "PPE", "c", "Impairment of an asset held and used", [355, 733, 1814, 590, 1207, 433, 350, 228], {
    cv: rg(200, 900, 10), und: rg(150, 1000, 10), fv: rg(100, 800, 10), r: [0, 0.21, 0.3, 0.35], ask: idx(2),
  }, (v) => {
    const k = 1000;
    const impaired = v.und < v.cv;
    const loss = impaired ? (v.cv - v.fv) * k : 0;
    const ans = v.r ? r0(loss * (1 - v.r)) : loss;
    return {
      text: `Halden's packaging line has a carrying amount of ${$(v.cv * k)}. Its expected undiscounted future cash flows are ${$(v.und * k)} and its fair value is ${$(v.fv * k)}.${v.r ? ` The tax rate is ${pct(v.r)}.` : ""} What ${v.r ? "after-tax " : ""}impairment loss does Halden recognize?`,
      fields: [num(v.r ? "After-tax impairment loss" : "Impairment loss", ans, [
        [impaired ? (v.cv - v.und) * k * (v.r ? 1 - v.r : 1) : (v.cv - v.fv) * k * (v.r ? 1 - v.r : 1), impaired ? "raw" : "timing", impaired ? "Undiscounted cash flows are only the recoverability test. Measure the loss to fair value." : "Test recoverability first: undiscounted cash flows cover the carrying amount, so no impairment."],
        [loss, "raw", "Apply the tax effect."],
      ])],
      why: impaired ? `Undiscounted ${$(v.und * k)} < carrying ${$(v.cv * k)} → impaired. Loss = ${$(v.cv * k)} − FV ${$(v.fv * k)} = ${$(loss)}${v.r ? `; after tax ${$(ans)}` : ""}.` : `Undiscounted ${$(v.und * k)} ≥ carrying ${$(v.cv * k)} → recoverable, no loss.`,
      note: "Held & used: (1) recoverable? undiscounted CF vs CV; (2) if not, loss = CV − fair value. New cost basis; no reversals.",
    };
  }, (v) => v.fv < v.cv && v.fv <= v.und),

  T("PPE-18", "PPE", "c", "Held-for-sale measurement and later changes", [1233, 269, 498, 1304, 1325, 1330, 1445, 1912, 1554, 1584, 906, 1478, 321, 998, 267], {
    cv: rg(300, 900, 10), fv: rg(200, 950, 10), cts: rg(10, 60, 5), r: [0, 0.25, 0.3, 0.4], reloc: rg(5, 40, 5),
  }, (v) => {
    const k = 1000;
    const net = (v.fv - v.cts) * k;
    const loss = Math.max(0, v.cv * k - net);
    const ans = v.r ? r0(loss * (1 - v.r)) : loss;
    return {
      text: `Halden's board commits to sell a regional depot (carrying amount ${$(v.cv * k)}); all held-for-sale criteria are met. Fair value is ${$(v.fv * k)}. Selling costs: broker commission and title fees ${$(v.cts * k)}; Halden will also spend ${$(v.reloc * k)} relocating staff.${v.r ? ` Tax rate ${pct(v.r)}.` : ""} What ${v.r ? "after-tax " : ""}loss does Halden recognize on classification?`,
      fields: [num(v.r ? "After-tax loss" : "Loss on classification", ans, [
        [Math.max(0, v.cv - v.fv) * k * (v.r ? 1 - v.r : 1), "raw", "Measure at fair value LESS costs to sell."],
        [Math.max(0, v.cv * k - net + v.reloc * k) * (v.r ? 1 - v.r : 1), "allocate", "Relocation isn't a cost to sell (it's not incremental to the sale)."],
        [loss, "raw", "Apply the tax effect."],
      ])],
      why: `Lower of carrying ${$(v.cv * k)} and FV − costs to sell ${$(net)}: loss ${$(loss)}${v.r ? `, after tax ${$(ans)}` : ""}. Depreciation stops.`,
      note: "Held for sale: lower of CV or FV − costs to sell (incremental direct costs only). Stop depreciation.",
    };
  }, (v) => v.cv * 1000 > (v.fv - v.cts) * 1000),

  T("PPE-19", "PPE", "c", "Held for sale: recoveries after a write-down", [261, 379, 558, 687, 713, 1057, 1402, 1849, 632], {
    cv: rg(300, 900, 10), w: rg(20, 200, 10), up: rg(10, 300, 10),
  }, (v) => {
    const k = 1000;
    const after = (v.cv - v.w) * k;
    const newNet = after + v.up * k;
    const ans = Math.min(newNet, v.cv * k);
    const gain = ans - after;
    return {
      text: `When Halden classified a building as held for sale, it wrote it down from ${$(v.cv * k)} to fair value less costs to sell of ${$(after)}. At the next quarter-end, fair value less costs to sell has risen to ${$(newNet)}. What is the building's new carrying amount?`,
      fields: [num("Carrying amount", ans, [
        [newNet, "allocate", "Gains are capped at the cumulative losses previously recognized."],
        [after, "timing", "Held-for-sale assets can be written back up, up to previous losses."],
        [gain, "raw", "That's the gain. The question asks for the carrying amount."],
      ])],
      why: `Gain is limited to the earlier ${$(v.w * k)} write-down. New carrying amount = ${$(ans)} (gain ${$(gain)}).`,
      note: "Held for sale: later increases in FV − CTS → gain, but only up to cumulative losses already recognized (never above original CV).",
    };
  }),

  T("PPE-20", "PPE", "x", "Held-for-sale criteria", [220, 258, 260, 329, 531, 1101, 1245, 1686, 2115, 1480, 1646, 251, 393, 798, 1359, 2250, 638], { i: idx(6) }, (v) => {
    const q = at([
      ["Halden's board approved selling a warehouse, but it still needs significant repairs before a buyer would take it. How is it classified?", "Held and used: it isn't available for immediate sale in its present condition", [["Held for sale", "account", "Available for immediate sale in present condition is required."], ["Discontinued operations", "class", "Not a strategic shift."], ["Held for sale once repairs start", "timing", "Only when it's available for sale as is."]]],
      ["Halden lists a building at a price well above market and expects the sale to take 14 months. Does it qualify as held for sale?", "No: it must be marketed at a reasonable price and the sale expected within one year", [["Yes, since the board approved the sale", "account", "Approval is one of several criteria."], ["Yes, if it's being advertised", "account", "The price must be reasonable and the sale expected within a year."], ["Only if it's fully depreciated", "account", "Depreciation status doesn't matter."]]],
      ["Management wants to sell a plant, but the board hasn't approved it and big changes to the plan are likely. Classification?", "Held and used until a committed plan exists that's unlikely to change", [["Held for sale", "account", "Commitment by someone with authority, and an unlikely-to-change plan, are required."], ["Discontinued operations", "class", "Not yet."], ["Impaired automatically", "account", "Classification and impairment are separate questions."]]],
      ["Once an asset qualifies as held for sale, what happens to depreciation?", "It stops", [["It continues until the sale closes", "timing", "Depreciation stops on classification."], ["It's accelerated to the sale date", "timing", "No acceleration."], ["It continues at half the rate", "amount", "It stops."]]],
      ["Which item is NOT a cost to sell when measuring a held-for-sale asset?", "Property taxes and maintenance while waiting to sell", [["Broker commission", "account", "That's a cost to sell."], ["Legal and title transfer fees", "account", "Costs to sell."], ["Closing costs", "account", "Costs to sell."]]],
      ["Which statement about held-for-sale assets is FALSE?", "They're carried at historical cost", [["They're reported at the lower of carrying amount or fair value less costs to sell", "account", "True."], ["They're not depreciated", "account", "True."], ["Later recoveries can be recognized up to prior losses", "account", "True."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Held-for-sale criteria: committed plan by authorized management; available for immediate sale as is; active program to find a buyer; sale probable within one year; reasonable price; plan unlikely to change.",
      note: "HFS: committed plan, available now as is, actively marketed at reasonable price, sale within 1 year, plan unlikely to change. Stop depreciation.",
    };
  }),

  T("PPE-21", "PPE", "c", "Gain on an involuntary conversion", [1739], { proc: rg(300, 1500, 50), cv: rg(100, 900, 50), dem: rg(5, 50, 5) }, (v) => {
    const k = 1000;
    const ans = (v.proc - v.cv - v.dem) * k;
    return {
      text: `A fire destroys a Halden warehouse with a carrying amount of ${$(v.cv * k)}. Halden pays ${$(v.dem * k)} to clear the debris, and insurance pays ${$(v.proc * k)}. Halden reinvests in a new warehouse. What gain is recognized?`,
      fields: [num("Gain", ans, [
        [(v.proc - v.cv) * k, "raw", "Removal costs reduce the gain."],
        [0, "timing", "Under GAAP the gain is recognized even if the proceeds are reinvested (unlike tax)."],
      ])],
      why: `${$(v.proc * k)} − ${$(v.cv * k)} − ${$(v.dem * k)} = ${$(ans)}.`,
      note: "Involuntary conversion: recognize gain/loss = proceeds − CV − removal costs, even if reinvested.",
    };
  }, (v) => v.proc > v.cv + v.dem),

  T("PPE-22", "PPE", "x", "Capital vs revenue expenditures", [566, 1551, 297, 1809], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden overhauls a machine. The work doesn't extend its life but makes it produce 20% more per hour. How is the cost treated?", "Capitalized: it increases efficiency (future benefit)", [["Expensed as repairs", "account", "Improvements that add efficiency or capacity are capitalized."], ["Capitalized only if life is extended", "account", "More efficiency is enough."], ["Split 50/50", "allocate", "No such rule."]]],
      ["Halden replaces a van's engine with a new, larger one, extending its life. How is it treated?", "Capitalized (and the old engine's carrying amount removed if known)", [["Expensed as maintenance", "account", "Extending life → capitalize."], ["Expensed, then depreciated", "account", "Capitalize, then depreciate."], ["Recorded as a separate asset only", "account", "It's a component of the van."]]],
      ["Halden pays for routine oil changes and minor repairs on its fleet. Treatment?", "Expensed as incurred", [["Capitalized", "account", "Ordinary maintenance only keeps the asset running."], ["Capitalized if over $1,000", "amount", "Not a GAAP rule."], ["Deferred and amortized", "timing", "Expensed."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Capitalize costs that extend life, increase capacity or efficiency, or improve quality. Expense ordinary repairs and maintenance.",
      note: "Capitalize: longer life, more capacity/efficiency/quality. Expense: routine maintenance.",
    };
  }),

  T("PPE-23", "PPE", "c", "Depreciation backsolve from the PP&E roll-forward", [1629, 1082], {
    beg: rg(80, 300, 5), sold: rg(5, 30, 1), cvs: rg(2, 25, 1), end: rg(90, 330, 5),
  }, (v) => {
    const k = 1000;
    const adSold = (v.sold - v.cvs) * k;
    const dep = v.end * k - v.beg * k + adSold;
    return {
      text: `Halden's accumulated depreciation was ${$(v.beg * k)} at Jan 1 and ${$(v.end * k)} at Dec 31. During the year it sold equipment that cost ${$(v.sold * k)} with a carrying amount of ${$(v.cvs * k)}. What was depreciation expense?`,
      fields: [num("Depreciation expense", dep, [
        [(v.end - v.beg) * k, "carrying", "The sale removed accumulated depreciation too: add it back."],
        [(v.end - v.beg) * k + v.cvs * k, "carrying", "Accumulated depreciation removed = cost − carrying amount of what was sold."],
      ])],
      why: `AD removed = ${$(v.sold * k)} − ${$(v.cvs * k)} = ${$(adSold)}. ${$(v.beg * k)} + D − ${$(adSold)} = ${$(v.end * k)} → D = ${$(dep)}.`,
      note: "AD roll-forward: beginning + depreciation − AD on disposals = ending.",
    };
  }, (v) => v.cvs < v.sold && v.end * 1000 - v.beg * 1000 + (v.sold - v.cvs) * 1000 > 0),
];
