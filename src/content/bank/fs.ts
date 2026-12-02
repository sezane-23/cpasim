import { $, MONTHS, T, at, idx, je, num, pct, pick, r0, rg } from "./_kit";

export default [
  // ---------- fair value ----------
  T("FS-01", "FS", "x", "Fair value basics", [198, 808, 910, 928, 2125, 594, 1555], { i: idx(5) }, (v) => {
    const q = at([
      ["Fair value, as Halden measures it, is", "The price received to sell an asset (or paid to transfer a liability) in an orderly transaction between market participants at the measurement date", [["The price Halden paid to acquire the asset", "carrying", "That's an entry price. Fair value is an exit price."], ["The value of the asset to Halden specifically", "account", "Fair value is market-based, not entity-specific."], ["The price in a forced sale", "account", "Orderly transactions only, not forced sales."]]],
      ["Which inputs sit in Level 3 of the fair value hierarchy?", "Unobservable inputs, such as Halden's own cash flow projections", [["Quoted prices for identical assets in active markets", "class", "That's Level 1."], ["Quoted prices for similar assets", "class", "That's Level 2."], ["Interest rates and yield curves observable at common intervals", "class", "Observable market inputs are Level 2."]]],
      ["Which valuation approaches may Halden use to measure fair value?", "Market, income and cost approaches", [["Market approach only", "amount", "The income and cost approaches are allowed too."], ["Historical cost and replacement cost", "account", "Historical cost isn't a fair value approach."], ["Income approach only, using Halden's own discount rate", "account", "All three approaches are available, using market-participant assumptions."]]],
      ["Fair value is best described as", "A market-based measurement, not an entity-specific one", [["An entity-specific measurement", "flip", "It's based on what market participants would assume."], ["Book value adjusted for inflation", "account", "No: fair value is an exit price."], ["The present value of Halden's planned use", "account", "Use market participants' assumptions, not Halden's plans."]]],
      ["Which of these is a transaction between market participants?", "Halden buying land zoned for recreation from an unrelated seller", [["A court-ordered sale of equipment in bankruptcy", "account", "A forced sale isn't orderly."], ["Selling land to a government agency to settle a tax lien", "account", "A forced transaction."], ["Buying a building from a company owned by Halden's shareholders", "account", "Related parties aren't market participants."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Fair value = exit price in an orderly transaction between independent, knowledgeable, able and willing market participants. Hierarchy: Level 1 quoted identical, Level 2 other observable, Level 3 unobservable.",
      note: "FV = exit price, market participants, orderly. L1 identical quoted · L2 observable · L3 unobservable.",
    };
  }),

  T("FS-02", "FS", "c", "Principal vs most advantageous market", [888, 1278, 2101, 373, 443, 1093, 1119, 1906, 1464], {
    pA: rg(40, 60, 1), cA: rg(1, 6, 1), tA: rg(0, 3, 1), pB: rg(40, 60, 1), cB: rg(1, 6, 1), tB: rg(0, 3, 1), principal: [0, 1],
  }, (v) => {
    const netA = v.pA - v.cA - v.tA, netB = v.pB - v.cB - v.tB;
    const best = netA >= netB ? "A" : "B";
    const ans = v.principal ? v.pA - v.tA : best === "A" ? v.pA - v.tA : v.pB - v.tB;
    return {
      text: `Halden holds shares that trade on two exchanges.\n• Exchange A: price $${v.pA}, transaction costs $${v.cA}, transport costs $${v.tA}\n• Exchange B: price $${v.pB}, transaction costs $${v.cB}, transport costs $${v.tB}\n${v.principal ? "Exchange A is the principal market for these shares." : "Neither exchange is a principal market."} What is fair value per share?`,
      fields: [num("Fair value per share", ans, [
        [v.principal ? netA : best === "A" ? netA : netB, "raw", "Transaction costs pick the market but aren't deducted from fair value. Transport costs are."],
        [v.principal ? (best === "A" ? v.pB - v.tB : v.pA - v.tA) : best === "A" ? v.pB - v.tB : v.pA - v.tA, "account", v.principal ? "If there's a principal market, use it, even if another is more advantageous." : "Use the market with the best net amount after transaction and transport costs."],
        [v.principal ? v.pA : best === "A" ? v.pA : v.pB, "raw", "Transport costs are deducted from fair value."],
      ])],
      why: v.principal ? `Principal market A: price $${v.pA} − transport $${v.tA} = $${ans}.` : `Net amounts: A $${netA}, B $${netB}. Most advantageous: ${best}. FV = price − transport = $${ans}.`,
      note: "FV market: principal market if one exists, else the most advantageous (net of transaction + transport). FV = price − transport (not transaction costs).",
    };
  }, (v) => (v.pA - v.cA - v.tA) !== (v.pB - v.cB - v.tB) && v.pA !== v.pB),

  T("FS-03", "FS", "c", "Highest and best use", [935], { a: rg(100, 250, 10), b: rg(100, 250, 10), c: rg(20, 60, 5) }, (v) => {
    const alt = (v.b - v.c) * 1000;
    const ans = Math.max(v.a * 1000, alt);
    return {
      text: `Halden owns land used as a parking lot, worth ${$(v.a * 1000)} in that use. Zoning allows residential development; a buyer would pay ${$(v.b * 1000)} for the land as a residential site, but would first have to spend ${$(v.c * 1000)} demolishing the lot. What is the land's fair value?`,
      fields: [num("Fair value", ans, [
        [v.a * 1000, "account", "Fair value assumes the highest and best use by market participants, not Halden's current use."],
        [v.b * 1000, "raw", "Market participants would deduct the conversion costs."],
      ])],
      why: `Residential use nets ${$(alt)} vs current use ${$(v.a * 1000)}. Highest and best use → ${$(ans)}.`,
      note: "Nonfinancial assets: FV at highest and best use (physically possible, legal, financially feasible), net of conversion costs.",
    };
  }, (v) => v.b - v.c !== v.a),

  // ---------- cash ----------
  T("FS-04", "FS", "c", "What counts as cash and cash equivalents", [249, 451, 1246, 1407, 1638, 1776, 1611], {
    chk: rg(10, 400, 5), petty: rg(1, 5, 1), mm: rg(20, 200, 10), tb3: rg(50, 800, 50), tb6: rg(50, 300, 50), comp: rg(10, 80, 5), post: rg(1, 10, 1), nsf: rg(1, 5, 1),
  }, (v) => {
    const k = 1000;
    const ans = (v.chk - v.nsf + v.petty + v.mm + v.tb3) * k;
    return {
      text: `Halden's Dec 31 items:\n• Checking account: ${$(v.chk * k)} (includes a ${$(v.nsf * k)} customer check returned NSF on Dec 30)\n• Petty cash: ${$(v.petty * k)}\n• Money market fund: ${$(v.mm * k)}\n• Treasury bill bought Dec 1, maturing Feb 28: ${$(v.tb3 * k)}\n• Treasury bill bought Jul 1, maturing Jan 31: ${$(v.tb6 * k)}\n• Legally restricted compensating balance for a 5-year loan: ${$(v.comp * k)}\n• Customer's postdated check dated Jan 10: ${$(v.post * k)}\nWhat is cash and cash equivalents?`,
      fields: [num("Cash and cash equivalents", ans, [
        [ans + v.tb6 * k, "timing", "The 3-month test runs from the date Halden bought the security, not from year-end."],
        [ans + v.comp * k, "class", "A legally restricted balance for long-term debt isn't cash available for current use."],
        [ans + v.nsf * k, "carrying", "The NSF check bounced: it's a receivable again."],
        [ans + v.post * k, "timing", "A postdated check is a receivable until its date."],
      ])],
      why: `Checking ${$((v.chk - v.nsf) * k)} (net of NSF) + petty ${$(v.petty * k)} + money market ${$(v.mm * k)} + 3-month T-bill ${$(v.tb3 * k)} = ${$(ans)}.`,
      note: "Cash equivalent = original maturity ≤ 3 months from PURCHASE. Exclude restricted (LT) balances, NSF and postdated checks.",
    };
  }),

  T("FS-05", "FS", "x", "Overdrafts, sinking funds and cash in the notes", [955, 1092, 361, 790, 1142, 1597], { i: idx(3) }, (v) => {
    const q = at([
      ["Halden has $450,000 in one account at First Bank and a $75,000 overdraft in another account at First Bank; it also has a $50,000 overdraft at City Bank. How are these reported?", "Cash $375,000; a $50,000 current liability for the City Bank overdraft", [["Cash $325,000", "class", "Only overdrafts at the same bank can be offset."], ["Cash $450,000 and current liabilities $125,000", "class", "Same-bank accounts are netted."], ["Cash $450,000 with both overdrafts disclosed only", "class", "Overdrafts at a different bank are liabilities."]]],
      ["Which item belongs in Halden's summary of significant accounting policies?", "The criteria for deciding which investments are cash equivalents", [["Maturity dates of long-term debt", "class", "Those go in the debt footnote."], ["Composition of inventory", "class", "Composition is detail, not a policy."], ["Concentrations of credit risk by region", "class", "A separate disclosure, not a policy."]]],
      ["Halden uses cash to buy a 60-day Treasury bill classified as a cash equivalent. How does the purchase appear in the cash flow statement?", "It isn't reported: it's an exchange between cash and a cash equivalent", [["Investing outflow", "class", "Cash equivalents are part of 'cash', so the swap isn't a flow."], ["Operating outflow", "class", "Not a flow at all."], ["Supplemental noncash disclosure", "class", "Nothing to disclose; it stays inside cash and equivalents."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Offset overdrafts only within the same bank. Cash-equivalent policy goes in the accounting policies note. Moving between cash and cash equivalents isn't a cash flow.",
      note: "Overdraft: net within same bank, else current liability. Cash ↔ equivalents: not a cash flow. Policy note: cash-equivalent criteria.",
    };
  }),

  T("FS-06", "FS", "c", "Bank reconciliation: book disbursements", [1191, 641], { bank: rg(15, 60, 1), oBeg: rg(2, 9, 1), oEnd: rg(2, 9, 1) }, (v) => {
    const k = 1000;
    const ans = (v.bank - v.oBeg + v.oEnd) * k;
    return {
      text: `Halden's April bank statement shows ${$(v.bank * k)} of checks cleared. Checks outstanding were ${$(v.oBeg * k)} at Mar 31 (all cleared in April) and ${$(v.oEnd * k)} at Apr 30. What were cash disbursements per Halden's books in April?`,
      fields: [num("Book disbursements", ans, [
        [(v.bank + v.oBeg - v.oEnd) * k, "flip", "Checks outstanding at Mar 31 were recorded in March: subtract them. April's outstanding checks were recorded in April: add them."],
        [v.bank * k, "raw", "Adjust bank clearings for outstanding checks at both ends."],
      ])],
      why: `${$(v.bank * k)} cleared − ${$(v.oBeg * k)} (March checks) + ${$(v.oEnd * k)} (April checks not yet cleared) = ${$(ans)}.`,
      note: "Book disbursements = bank clearings − beginning outstanding + ending outstanding.",
    };
  }),

  // ---------- accounting changes & errors ----------
  T("FS-07", "FS", "x", "Changes in estimate vs principle vs errors", [304, 479, 899, 424, 768, 1449, 2019, 1961, 2140, 879, 475, 728], { i: idx(4) }, (v) => {
    const q = at([
      ["Halden shortens the remaining useful life of its trucks. How is the change reported?", "In the current and future periods, with no restatement", [["By restating prior years", "timing", "Estimate changes are prospective."], ["As a cumulative-effect line in income", "amount", "No cumulative effect line for estimates."], ["As a prior-period adjustment", "timing", "No error was made."]]],
      ["Halden finds that a prior-year error affects the Year 1 and Year 2 statements, both shown comparatively this year. How is it reported?", "Restate Years 1 and 2; put the cumulative effect on earlier years into the opening balances of the earliest year shown", [["Correct it in current-year income", "timing", "Errors are corrected retrospectively."], ["Disclose only", "amount", "Material errors require restatement."], ["Restate, with the cumulative effect in current-year OCI", "class", "The cumulative effect adjusts opening retained earnings."]]],
      ["Halden switches from the cash basis to accrual accounting for its records. How is the switch treated?", "As the correction of an error, adjusting beginning retained earnings", [["As a change in accounting principle", "class", "The cash basis isn't GAAP, so moving to GAAP corrects an error."], ["As a change in estimate", "class", "It's not an estimate."], ["Prospectively, with no adjustment", "timing", "Error corrections are retrospective."]]],
      ["A change in estimate — how is its cumulative effect shown?", "It isn't shown separately; the change affects current and future periods", [["As a separate line after income from continuing operations", "class", "No cumulative-effect line exists for estimates."], ["As an adjustment to opening retained earnings", "timing", "That's for errors and principle changes."], ["In other comprehensive income", "class", "Estimates flow through normal income."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Estimate: prospective. Principle: retrospective. Error (including non-GAAP → GAAP): retrospective restatement, cumulative effect in opening retained earnings.",
      note: "Estimate → prospective. Principle → retrospective. Error → restate + adjust opening RE (net of tax).",
    };
  }),

  T("FS-08", "FS", "c", "Prior-period adjustment for an expensed asset", [500, 945, 860], {
    cost: rg(100, 400, 10), life: [5, 8, 10], yrs: [1, 2, 3], r: [0.21, 0.25, 0.3],
  }, (v) => {
    const C = v.cost * 1000;
    const dep = C / v.life;
    const pre = C - dep * v.yrs;
    const ans = r0(pre * (1 - v.r));
    return {
      text: `In Year ${v.yrs + 1}, Halden finds that a machine bought at the start of Year 1 for ${$(C)} was expensed. It has a ${v.life}-year life, no salvage, straight-line. The tax rate is ${pct(v.r)} and the original tax treatment was correct (the error is book-only). What adjustment does Halden make to opening retained earnings for Year ${v.yrs + 1}?`,
      fields: [num("Increase to opening retained earnings", ans, [
        [r0(pre), "raw", "Prior-period adjustments are net of tax."],
        [r0(C * (1 - v.r)), "carrying", `Take off the depreciation that should have been recorded in ${v.yrs} year(s).`],
        [r0((C - dep * (v.yrs + 1)) * (1 - v.r)), "timing", `Only Years 1 to ${v.yrs} are before the opening balance.`],
      ])],
      why: `Cost ${$(C)} − depreciation ${v.yrs} × ${$(dep)} = ${$(pre)} understatement; × (1 − ${pct(v.r)}) = ${$(ans)}.`,
      note: "Prior-period adjustment = cumulative pretax effect on prior years × (1 − tax rate), to opening RE.",
    };
  }),

  T("FS-09", "FS", "e", "Fix an amount that was expensed but is still prepaid", [266, 325, 911, 937, 723], {
    amt: rg(6, 120, 2), mo: [6, 12], used: [2, 3, 4], i: idx(3),
  }, (v) => {
    const total = v.amt * 1000 / (v.i === 2 ? 1000 / 10 : 1);
    const what = at(["insurance", "rent", "supplies"], v.i);
    const unused = r0(v.i === 2 ? total * (1 - v.used / v.mo) : total * (v.mo - v.used) / v.mo);
    const acct = at(["Prepaid insurance", "Prepaid rent", "Supplies"], v.i);
    const exp = at(["Insurance expense", "Rent expense", "Supplies expense"], v.i);
    return {
      text: v.i === 2
        ? `Halden bought ${$(total)} of packing supplies late in the year and charged it all to supplies expense. A year-end count shows ${$(unused)} still on hand. Record the adjustment.`
        : `On ${MONTHS[12 - v.used]} 1, Halden paid ${$(total)} for ${v.mo} months of ${what} and expensed it all. By Dec 31, ${v.used} months have been used. Record the year-end adjustment.`,
      key: je([acct, unused, 0], [exp, 0, unused]),
      traps: [{ v: total - unused, kind: "allocate", msg: "Move only the unused part back to an asset." }, { v: total, kind: "raw", msg: "Some of it was used this year: that part stays in expense." }],
      why: `Unused ${$(unused)} is an asset at year-end: Dr ${acct}, Cr ${exp}.`,
      note: "Expensed-then-unused: Dr asset (prepaid/supplies) / Cr expense for the unused part.",
    };
  }, (v) => v.i === 2 || v.used < v.mo),

  T("FS-10", "FS", "c", "Correct a year's expenses for several errors", [693, 812], {
    ins: rg(50, 250, 10), sal: rg(10, 60, 5), util: rg(10, 60, 5), int: rg(100, 900, 20),
  }, (v) => {
    const k = 1000;
    const net = (v.ins - v.sal - v.util) * k;
    return {
      text: `Reviewing Halden's Year 2 expenses you find:\n• Year 2 insurance of ${$(v.ins * k)} was never recorded.\n• Year 1 salaries of ${$(v.sal * k)} were paid and expensed in Year 2 (never accrued in Year 1).\n• A ${$(v.util * k)} Year 1 utility bill was expensed in Year 2.\n• Advertising of ${$(v.int * k)} was recorded in the wrong expense account.\nBy what net amount are Year 2 expenses understated? (Overstated = negative.)`,
      fields: [num("Net understatement of Year 2 expenses", net, [
        [(v.ins + v.sal + v.util) * k, "flip", "Year 1 costs recorded in Year 2 overstate Year 2 expense."],
        [(v.ins - v.sal - v.util + v.int) * k, "class", "A misclassification between expense accounts doesn't change total expense."],
      ])],
      why: `+${$(v.ins * k)} missing insurance − ${$(v.sal * k)} − ${$(v.util * k)} prior-year items = ${$(net)}. Advertising: reclass only.`,
      note: "Error analysis: what belongs in this year? Prior-year items recorded now overstate; omissions understate; misclassifications don't change totals.",
    };
  }),

  // ---------- income statement presentation ----------
  T("FS-11", "FS", "x", "Unusual or infrequent items and gains on asset sales", [245, 510, 2201, 587, 1694], { i: idx(3) }, (v) => {
    const q = at([
      ["A hurricane — rare in Halden's region — damages a warehouse. How is the loss presented?", "As a separate line within income from continuing operations, before tax", [["Net of tax, below continuing operations", "class", "Extraordinary items no longer exist; unusual or infrequent items stay in continuing operations."], ["In other comprehensive income", "class", "It's a loss in net income."], ["Only in the footnotes", "amount", "It's recognized in income."]]],
      ["Halden sells a delivery van used in operations for more than its carrying amount. How is it shown?", "As a gain within continuing operations (net amount, pretax)", [["Gross: proceeds in revenue, carrying amount in expenses", "account", "Incidental asset sales are shown net."], ["In discontinued operations", "class", "Selling one van isn't a strategic shift."], ["In other comprehensive income", "class", "Realized gains go to net income."]]],
      ["Hail damages Halden's vans almost every year; Halden doesn't insure them. How is this year's actual loss reported?", "In continuing operations, with no separate disclosure", [["The expected average annual loss, with separate disclosure", "amount", "Report the actual loss; you can't accrue for a self-insured future event."], ["As an unusual item, presented separately", "class", "It happens most years, so it's neither unusual nor infrequent."], ["Net of tax after discontinued operations", "class", "Not a discontinued operation."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Presentation", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "There are no extraordinary items. Unusual or infrequent items are shown separately within continuing operations, pretax; routine gains and losses are netted in continuing operations.",
      note: "Unusual OR infrequent → separate line in continuing ops, pretax. No net-of-tax treatment except disc ops.",
    };
  }),

  T("FS-12", "FS", "c", "Loss from discontinued operations", [921, 555, 412, 348, 1001, 265, 203], {
    op: rg(100, 600, 25), bookedImp: rg(0, 400, 50), saleLoss: rg(0, 300, 25), r: [0.21, 0.25, 0.3],
  }, (v) => {
    const k = 1000;
    const pre = (v.op + v.saleLoss) * k;
    const ans = r0(pre * (1 - v.r));
    return {
      text: `In Year 2 Halden sells its catering division, a strategic shift that qualifies as a discontinued operation. The division's operating loss for Year 2 (through the sale date) is ${$(v.op * k)}. ${v.bookedImp ? `At the end of Year 1, Halden had already written the division down by ${$(v.bookedImp * k)} when it was classified as held for sale. ` : ""}The sale itself produced a further loss of ${$(v.saleLoss * k)}. Expected future losses of the buyer aren't Halden's. At ${pct(v.r)}, what loss from discontinued operations does Halden report for Year 2?`,
      fields: [num("Loss from discontinued operations (net of tax)", ans, [
        [pre, "raw", "Discontinued operations are reported net of tax."],
        [r0((pre + v.bookedImp * k) * (1 - v.r)), "timing", "The Year 1 write-down was already reported in Year 1."],
        [r0(v.op * k * (1 - v.r)), "allocate", "Include the loss on disposal with the operating loss."],
      ])],
      why: `Year 2: operating loss ${$(v.op * k)} + loss on sale ${$(v.saleLoss * k)} = ${$(pre)}; × (1 − ${pct(v.r)}) = ${$(ans)}.`,
      note: "Disc ops = component's operating results for the WHOLE period + gain/loss on disposal (and impairment), net of tax, in the period incurred.",
    };
  }, (v) => v.saleLoss > 0),

  T("FS-13", "FS", "c", "Net income from a full income statement", [1713, 2057, 1430], {
    sales: rg(2000, 5000, 100), cogs: rg(800, 1800, 50), opex: rg(300, 700, 25), int: rg(10, 60, 5), oci: rg(5, 40, 5), disc: rg(10, 80, 5), ppa: rg(20, 100, 10), r: [0.21, 0.25, 0.3],
  }, (v) => {
    const k = 1000;
    const cont = (v.sales - v.cogs - v.opex - v.int) * k;
    const ni = r0(cont * (1 - v.r) - v.disc * k * (1 - v.r));
    return {
      text: `Halden's Year 2 data (pretax): sales ${$(v.sales * k)}; cost of sales ${$(v.cogs * k)}; operating expenses ${$(v.opex * k)}; interest expense ${$(v.int * k)}; loss from discontinued operations ${$(v.disc * k)}. Also: an unrealized gain on available-for-sale debt securities of ${$(v.oci * k)} and a prior-period adjustment correcting Year 1 depreciation (${$(v.ppa * k)} credit). Tax rate ${pct(v.r)} on everything. What is net income?`,
      fields: [num("Net income", ni, [
        [r0(ni + v.oci * k * (1 - v.r)), "class", "Unrealized AFS gains go to OCI, not net income."],
        [r0(ni + v.ppa * k * (1 - v.r)), "class", "Prior-period adjustments go straight to retained earnings."],
        [r0(cont * (1 - v.r)), "allocate", "Discontinued operations are part of net income (shown net of tax)."],
        [r0(cont - v.disc * k), "raw", "Apply the tax rate."],
      ])],
      why: `Continuing pretax ${$(cont)} × (1 − ${pct(v.r)}) = ${$(cont * (1 - v.r))}; less disc ops net ${$(v.disc * k * (1 - v.r))} = ${$(ni)}. OCI and prior-period adjustments stay out of NI.`,
      note: "NI = continuing ops (net) ± disc ops (net). OCI → comprehensive income. Prior-period adjustments → retained earnings.",
    };
  }),

  T("FS-14", "FS", "c", "General and administrative expenses", [743, 1441, 1918], {
    legal: rg(50, 250, 10), rent: rg(100, 400, 20), share: [0.25, 0.5], freight: rg(20, 200, 10), interest: rg(20, 100, 10), sales: rg(5, 20, 1), comm: [0.02, 0.03],
  }, (v) => {
    const k = 1000;
    const ans = v.legal * k + r0(v.rent * k * v.share);
    return {
      text: `Halden's office occupies ${pct(v.share)} of a leased building (rent ${$(v.rent * k)}); the rest is a warehouse. Other costs: legal and audit fees ${$(v.legal * k)}; freight-out ${$(v.freight * k)}; interest ${$(v.interest * k)}; sales commissions at ${pct(v.comm)} of ${$(v.sales * 1_000_000)} sales. What are general and administrative expenses?`,
      fields: [num("G&A expenses", ans, [
        [(v.legal + v.rent) * k, "allocate", "Only the office share of rent is G&A; the warehouse share belongs elsewhere."],
        [ans + v.freight * k, "class", "Freight-out is a selling expense."],
        [ans + v.interest * k, "class", "Interest is a nonoperating financing cost."],
        [ans + r0(v.sales * 1_000_000 * v.comm), "class", "Commissions are selling expenses."],
      ])],
      why: `Legal/audit ${$(v.legal * k)} + office rent ${pct(v.share)} × ${$(v.rent * k)} = ${$(ans)}.`,
      note: "G&A: office rent share, legal/audit, executive salaries. Selling: commissions, freight-out, advertising. Interest: nonoperating.",
    };
  }),

  T("FS-15", "FS", "c", "A bonus based on income after the bonus", [1430], { inc: rg(200, 800, 10), b: [0.1, 0.15, 0.2], i: idx(2) }, (v) => {
    const k = 1000;
    const pre = v.inc * k;
    const after = r0(pre * v.b / (1 + v.b));
    const before = r0(pre * v.b);
    return {
      text: `Halden's managers get a ${pct(v.b)} bonus. Income before the bonus (and before tax) is ${$(pre)}. The bonus is computed on ${v.i ? "income before the bonus" : "income after deducting the bonus"}. What is the bonus?`,
      fields: [num("Bonus", v.i ? before : after, [[v.i ? after : before, "allocate", v.i ? "The base here is income before the bonus." : "The base is income after the bonus: B = rate × (income − B)."]])],
      why: v.i ? `${pct(v.b)} × ${$(pre)} = ${$(before)}.` : `B = ${v.b} × (${$(pre)} − B) → B = ${$(pre)} × ${v.b} / ${1 + v.b} = ${$(after)}.`,
      note: "Bonus after bonus: B = r(I − B) → B = rI / (1 + r).",
    };
  }),

  // ---------- comprehensive income ----------
  T("FS-16", "FS", "x", "Comprehensive income and AOCI", [625, 874, 1131, 1181, 1215, 2270, 474, 614, 984, 1919, 635, 370, 457, 583, 619, 1011, 1026, 1251, 691, 295, 1845], { i: idx(6) }, (v) => {
    const q = at([
      ["Which item is part of Halden's other comprehensive income?", "Gains and losses on its defined benefit pension plan not yet in pension cost", [["Gain on early extinguishment of debt", "class", "That's net income."], ["Unrealized gains on trading securities", "class", "Trading gains go through net income."], ["Loss from discontinued operations", "class", "That's in net income (so it's in comprehensive income, but not OCI)."]]],
      ["Must Halden show comprehensive income on the face of the income statement?", "No: it may use one continuous statement or two consecutive statements, with tax effects of OCI items shown or disclosed", [["Yes, always at the bottom of the income statement", "class", "A separate statement right after the income statement is also allowed."], ["Only in the statement of changes in equity", "class", "That option was eliminated."], ["Only in the notes", "class", "It must be presented in a statement."]]],
      ["What changes the balance of accumulated other comprehensive income from one year to the next?", "Other comprehensive income only", [["Net income and OCI", "class", "Net income closes to retained earnings, not AOCI."], ["Net income only", "class", "Net income never touches AOCI."], ["Dividends", "class", "Dividends reduce retained earnings."]]],
      ["Why does Halden report reclassification adjustments in OCI?", "To avoid double-counting items in comprehensive income when they move from OCI into net income", [["To correct prior-period errors", "class", "Errors are restated, not reclassified."], ["To move gains from net income into OCI", "flip", "It's the other direction: from OCI into net income when realized."], ["To present taxes separately", "class", "Tax effects are a separate disclosure."]]],
      ["Which relationship is correct?", "Net income is to retained earnings as OCI is to accumulated OCI", [["OCI is closed to retained earnings each year", "class", "OCI accumulates in AOCI, not retained earnings."], ["Comprehensive income must be at least net income", "amount", "OCI can be negative."], ["Discontinued operations are the last item in OCI", "class", "Disc ops are part of net income."]]],
      ["Halden's total comprehensive income includes", "Net income (including discontinued operations) plus OCI", [["Only OCI", "amount", "Comprehensive income = NI + OCI."], ["Net income excluding discontinued operations, plus OCI", "class", "Disc ops are part of NI."], ["Net income plus dividends", "class", "Owner transactions are excluded."]]],
    ] as const, v.i);
    return {
      text: q[0],
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "Comprehensive income = net income + OCI. OCI items (AFS debt gains, pension items, translation adjustments, cash-flow hedges) accumulate in AOCI and are reclassified into NI when realized.",
      note: "OCI: AFS debt unrealized, pension G/L & prior service cost, FX translation, effective cash-flow hedges. Reclassify on realization.",
    };
  }),

  T("FS-17", "FS", "c", "Comprehensive income for the year", [2057, 1181], {
    op: rg(50, 200, 5), int: rg(10, 50, 5), r: [0.21, 0.25, 0.3, 0.4], disc: rg(5, 40, 5), oci: rg(-20, 30, 1),
  }, (v) => {
    const M = 1_000_000;
    const ni = (v.op - v.int) * (1 - v.r) - v.disc;
    const ci = r2m(ni + v.oci / 10);
    return {
      text: `Halden's operating income is ${$(v.op * M / 10)}; net interest expense ${$(v.int * M / 10)}; tax rate ${pct(v.r)}. It also reports a loss from discontinued operations of ${$(v.disc * M / 10)}, net of tax, and other comprehensive income of ${$(v.oci * M / 100)} (net of tax). What is comprehensive income?`,
      fields: [num("Comprehensive income", r0(ci * M / 10), [
        [r0((ni) * M / 10), "raw", "Comprehensive income adds OCI to net income."],
        [r0(((v.op - v.int) * (1 - v.r) + v.oci / 10) * M / 10), "allocate", "Discontinued operations are part of net income, so they're in comprehensive income too."],
        [r0(((v.op - v.int) - v.disc + v.oci / 10) * M / 10), "raw", "Tax continuing operations first."],
      ])],
      why: `NI = (${$(v.op * M / 10)} − ${$(v.int * M / 10)}) × (1 − ${pct(v.r)}) − ${$(v.disc * M / 10)} = ${$(ni * M / 10)}; + OCI ${$(v.oci * M / 100)} = ${$(ci * M / 10)}.`,
      note: "Comprehensive income = net income (incl. disc ops) + OCI.",
    };
  }),

  // ---------- cash ↔ accrual ----------
  T("FS-18", "FS", "c", "Convert cash collections to accrual revenue", [441, 551, 643, 967, 2086, 985, 1309], {
    cash: rg(100, 600, 5), ar0: rg(20, 120, 5), ar1: rg(20, 120, 5), ul0: rg(0, 40, 5), ul1: rg(0, 40, 5),
  }, (v) => {
    const k = 1000;
    const rev = (v.cash + v.ar1 - v.ar0 + v.ul0 - v.ul1) * k;
    return {
      text: `Halden's service unit keeps cash-basis records. This year it collected ${$(v.cash * k)} from customers. Accounts receivable went from ${$(v.ar0 * k)} to ${$(v.ar1 * k)}; unearned service fees went from ${$(v.ul0 * k)} to ${$(v.ul1 * k)}. What is accrual-basis service revenue?`,
      fields: [num("Accrual revenue", rev, [
        [(v.cash - v.ar1 + v.ar0 + v.ul0 - v.ul1) * k, "flip", "An increase in receivables means revenue was earned but not yet collected: add it."],
        [(v.cash + v.ar1 - v.ar0 - v.ul0 + v.ul1) * k, "flip", "An increase in unearned fees means cash came in before it was earned: subtract it."],
        [(v.cash + v.ar1 - v.ar0) * k, "allocate", "Adjust for the change in unearned fees too."],
      ])],
      why: `${$(v.cash * k)} + ΔAR ${$((v.ar1 - v.ar0) * k)} − Δunearned ${$((v.ul1 - v.ul0) * k)} = ${$(rev)}.`,
      note: "Accrual revenue = cash collected + ↑AR − ↓AR − ↑unearned + ↓unearned.",
    };
  }, (v) => v.ar0 !== v.ar1 && v.ul0 !== v.ul1),

  T("FS-19", "FS", "c", "Convert cash paid to accrual expense", [512, 1453, 1439], {
    cash: rg(30, 200, 1), p0: rg(1, 10, 1), p1: rg(1, 10, 1), a0: rg(1, 10, 1), a1: rg(1, 10, 1), i: idx(2),
  }, (v) => {
    const k = 1000;
    const exp = (v.cash + v.p0 - v.p1 + v.a1 - v.a0) * k;
    const paid = (v.cash) * k;
    const askPaid = v.i === 1;
    const opex = (v.cash + v.p0 - v.p1 + v.a1 - v.a0) * k;
    return {
      text: askPaid
        ? `Halden's accrual-basis operating expenses are ${$(opex)}. Prepaid expenses went from ${$(v.p0 * k)} to ${$(v.p1 * k)} and accrued liabilities from ${$(v.a0 * k)} to ${$(v.a1 * k)}. How much cash did Halden pay for operating expenses?`
        : `Halden paid ${$(paid)} in cash for operating expenses this year. Prepaid expenses went from ${$(v.p0 * k)} to ${$(v.p1 * k)}; accrued expenses payable went from ${$(v.a0 * k)} to ${$(v.a1 * k)}. What is accrual-basis operating expense?`,
      fields: [num(askPaid ? "Cash paid" : "Accrual expense", askPaid ? paid : exp, askPaid ? [
        [(v.cash + 2 * (v.p0 - v.p1) + 2 * (v.a1 - v.a0)) * k, "flip", "Going from expense to cash, reverse the signs: a prepaid increase means more cash paid; an accrual increase means less."],
        [opex, "raw", "Adjust expense for the prepaid and accrual changes."],
      ] : [
        [(v.cash - v.p0 + v.p1 - v.a1 + v.a0) * k, "flip", "A prepaid decrease means last year's payment was used up this year: add it. An accrual increase means expense not yet paid: add it."],
        [(v.cash + v.p0 - v.p1) * k, "allocate", "Adjust for the accrued expenses too."],
      ])],
      why: askPaid ? `Cash = expense + ↑prepaid − ↑accrued: ${$(opex)} + ${$((v.p1 - v.p0) * k)} − ${$((v.a1 - v.a0) * k)} = ${$(paid)}.` : `${$(paid)} + ${$((v.p0 - v.p1) * k)} (prepaid change) + ${$((v.a1 - v.a0) * k)} (accrual change) = ${$(exp)}.`,
      note: "Accrual expense = cash paid − ↑prepaid + ↓prepaid + ↑accrued − ↓accrued.",
    };
  }, (v) => v.p0 !== v.p1 && v.a0 !== v.a1),

  T("FS-20", "FS", "c", "Cash-basis vs accrual-basis income", [929, 1273, 1982, 699, 2031], {
    ni: rg(50, 300, 5), ar: rg(-30, 30, 5), ap: rg(-20, 20, 2), pp: rg(-6, 6, 1), dir: idx(2),
  }, (v) => {
    const k = 1000;
    // accrual NI from cash: + ΔAR − ΔAP − ... ; we ask either direction
    const fromCash = (v.ni + v.ar - v.ap + v.pp) * k;
    const fromAccr = (v.ni - v.ar + v.ap - v.pp) * k;
    const toAccrual = v.dir === 0;
    return {
      text: toAccrual
        ? `Halden's consulting unit reports cash-basis income of ${$(v.ni * k)}. During the year accounts receivable ${v.ar >= 0 ? "rose" : "fell"} ${$(Math.abs(v.ar) * k)}, accounts payable for expenses ${v.ap >= 0 ? "rose" : "fell"} ${$(Math.abs(v.ap) * k)}, and prepaid expenses ${v.pp >= 0 ? "rose" : "fell"} ${$(Math.abs(v.pp) * k)}. What is accrual-basis net income?`
        : `Halden's accrual net income is ${$(v.ni * k)}. Accounts receivable ${v.ar >= 0 ? "rose" : "fell"} ${$(Math.abs(v.ar) * k)}, accounts payable ${v.ap >= 0 ? "rose" : "fell"} ${$(Math.abs(v.ap) * k)}, and prepaid expenses ${v.pp >= 0 ? "rose" : "fell"} ${$(Math.abs(v.pp) * k)}. What is cash-basis income?`,
      fields: [num(toAccrual ? "Accrual net income" : "Cash-basis income", toAccrual ? fromCash : fromAccr, [
        [toAccrual ? fromAccr : fromCash, "flip", toAccrual ? "Receivables up = revenue earned but not collected → add. Payables up = expense incurred but not paid → subtract." : "Going to cash basis, reverse: receivables up → subtract; payables up → add."],
        [toAccrual ? (v.ni + v.ar - v.ap) * k : (v.ni - v.ar + v.ap) * k, "allocate", "Adjust for prepaid expenses too."],
      ])],
      why: toAccrual ? `${$(v.ni * k)} + ΔAR ${$(v.ar * k)} − ΔAP ${$(v.ap * k)} + Δprepaid ${$(v.pp * k)} = ${$(fromCash)}.` : `${$(v.ni * k)} − ΔAR ${$(v.ar * k)} + ΔAP ${$(v.ap * k)} − Δprepaid ${$(v.pp * k)} = ${$(fromAccr)}.`,
      note: "Cash → accrual: + ↑AR, − ↑AP, + ↑prepaid, − ↑accrued liabilities (reverse for decreases, and for accrual → cash).",
    };
  }, (v) => v.ar !== 0 && v.ap !== 0 && v.pp !== 0),

  T("FS-21", "FS", "c", "Roll forward accrued interest", [2295, 1234, 299], {
    beg: rg(5, 40, 1), exp: rg(40, 150, 5), paid: rg(30, 140, 5),
  }, (v) => {
    const k = 1000;
    const ans = (v.beg + v.exp - v.paid) * k;
    return {
      text: `Halden reported interest expense of ${$(v.exp * k)} and cash paid for interest of ${$(v.paid * k)}. There was no capitalized or prepaid interest. Accrued interest payable was ${$(v.beg * k)} at the start of the year. What is accrued interest payable at year-end?`,
      fields: [num("Accrued interest payable", ans, [
        [(v.exp - v.paid) * k, "carrying", "Start from the beginning balance."],
        [(v.beg - v.exp + v.paid) * k, "flip", "Expense increases the payable; payments reduce it."],
      ])],
      why: `${$(v.beg * k)} + ${$(v.exp * k)} − ${$(v.paid * k)} = ${$(ans)}.`,
      note: "Payable roll-forward: beginning + expense accrued − cash paid = ending.",
    };
  }, (v) => v.beg + v.exp > v.paid),

  T("FS-22", "FS", "c", "Prepaid expenses at year-end", [723, 2355, 1970], {
    ins: rg(12, 96, 12), insMo: [3, 6, 9], tax: rg(12, 48, 12), taxMo: [3, 6, 9],
  }, (v) => {
    const k = 1000;
    const ans = r0(v.ins * k * (12 - v.insMo) / 12 + v.tax * k * (12 - v.taxMo) / 12);
    return {
      text: `Halden paid ${$(v.ins * k)} for a one-year insurance policy on ${MONTHS[12 - v.insMo]} 1, and ${$(v.tax * k)} for a year of property taxes covering ${MONTHS[12 - v.taxMo]} 1 through next ${MONTHS[(12 - v.taxMo + 11) % 12]}. Both were debited to prepaid accounts. What are prepaid expenses at Dec 31?`,
      fields: [num("Prepaid expenses", ans, [
        [r0(v.ins * k * v.insMo / 12 + v.tax * k * v.taxMo / 12), "flip", "Prepaid = the months not yet used, after Dec 31."],
        [(v.ins + v.tax) * k, "timing", "Part of each payment has been used up this year."],
      ])],
      why: `Insurance: ${12 - v.insMo} unused months × ${$(v.ins * k / 12)} + taxes: ${12 - v.taxMo} months × ${$(v.tax * k / 12)} = ${$(ans)}.`,
      note: "Prepaid at year-end = payment × months remaining after year-end ÷ months covered.",
    };
  }),

  T("FS-23", "FS", "x", "Interim reporting principles", [770, 1211, 2264], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "How should Halden prepare its quarterly (interim) statements?"
      : "Halden pays a $48,000 annual bonus in December. How is it reported in the quarterly statements?",
    fields: [pick("Answer", v.i === 0 ? "Using the same accounting principles as the most recent annual statements, with each quarter an integral part of the year" : "Accrue it across the quarters as the year's work is done ($12,000 a quarter)", [
      [v.i === 0 ? "Each quarter as a completely separate period, ignoring the year" : "All in Q4, when it's paid", "timing", v.i === 0 ? "GAAP treats interim periods as part of the annual period." : "Costs benefiting the whole year are allocated across the quarters."],
      [v.i === 0 ? "On the cash basis to save time" : "All in Q1, when it's planned", "timing", v.i === 0 ? "Same GAAP basis as the annual statements." : "Spread it over the periods that benefit."],
      [v.i === 0 ? "Using any principles, as long as they're disclosed" : "Only in the annual statements", "class", v.i === 0 ? "Principles must match the annual statements." : "Interim statements reflect a share of annual costs."],
    ])],
    why: "Interim periods are integral parts of the year: same principles as the annual statements, with annual costs allocated across quarters that benefit.",
    note: "Interim = integral view: same GAAP as annual; allocate annual costs (bonuses, property tax) across quarters; gains/losses recognized in the quarter they occur.",
  })),
];

function r2m(x: number) { return Math.round(x * 1000) / 1000; }
