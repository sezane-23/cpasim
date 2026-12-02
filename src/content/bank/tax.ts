import { $, T, at, idx, je, num, pct, pick, r0, rg } from "./_kit";

const ROUND = "Round to the nearest dollar.";

export default [
  // ---------- concepts ----------
  T("TAX-01", "TAX", "x", "What makes a difference temporary", [196], {}, () => ({
    text: "Halden's tax manager lists the gaps between book income and taxable income. Which description fits a temporary difference?",
    fields: [pick("A temporary difference is", "An item that hits book income and taxable income in different years, then reverses", [
      ["An item that is in book income but never in taxable income", "class", "That's a permanent difference. It never reverses, so it never creates deferred tax."],
      ["Any difference between the statutory rate and the effective rate", "class", "Rate gaps are caused by permanent differences, not the definition of a temporary one."],
      ["A difference that only exists in interim reports", "timing", "Temporary differences are about the year an item is recognized for book vs tax, not about interim periods."],
    ])],
    why: "Temporary differences reverse: the item is recognized in both book and tax income, just in different years. That reversal is what creates a future tax consequence (DTA or DTL).",
    note: "Temporary = same item, different years, reverses → deferred tax. Permanent = never reverses → no deferred tax.",
  })),

  T("TAX-02", "TAX", "x", "Which item creates a deferred tax asset", [206, 1365, 2398], { i: idx(4) }, (v) => {
    const right = at([
      "Warranty costs accrued for the books, deducted on the tax return when paid",
      "Cash collected in advance for service contracts, taxed when received",
      "Bad debt expense booked under CECL, deducted on the return when accounts are written off",
      "Rent collected in advance from a subtenant, taxed on receipt",
    ], v.i);
    return {
      text: "Halden's year-end tax package flags several book–tax differences. Which one creates a deferred tax asset?",
      fields: [pick("Creates a DTA", right, [
        ["Accelerated (MACRS) depreciation on the return, straight-line on the books", "flip", "Bigger deductions now mean more taxable income later: that's a deferred tax liability."],
        ["Installment sale: full gain on the books now, taxed as cash is collected", "flip", "Book income is ahead of taxable income, so tax is owed later: a DTL."],
        ["Interest earned on municipal bonds", "class", "Municipal interest is never taxed. It's a permanent difference, with no deferred tax."],
      ])],
      why: "A DTA arises when Halden pays tax before the expense or revenue hits the books in the same way: either an expense is booked now but deducted later, or revenue is taxed now but earned later. Either way, future taxable income will be lower.",
      note: "DTA = future deduction: expense booked first (warranties, bad debts) or revenue taxed first (prepaid rent, advance service fees).",
    };
  }),

  T("TAX-03", "TAX", "x", "Which item creates a deferred tax liability", [662, 1369, 2092], { i: idx(3) }, (v) => {
    const right = at([
      "Depreciation is faster on the tax return than on the books",
      "Gain on an installment sale is recognized in full on the books, taxed as collected",
      "Prepaid insurance is deducted for tax when paid, expensed on the books over the coverage period",
    ], v.i);
    return {
      text: "Which of these book–tax differences leaves Halden with a deferred tax liability?",
      fields: [pick("Creates a DTL", right, [
        ["Fines and penalties paid for a regulatory violation", "class", "Fines are never deductible: a permanent difference, so no deferred tax."],
        ["Life insurance proceeds on the death of a key officer", "class", "Never taxed: a permanent difference."],
        ["Warranty expense accrued on the books, deducted when paid", "flip", "Expense booked first, deducted later: that's a future deduction, a DTA."],
      ])],
      why: "A DTL means taxable income will be higher than book income when the difference reverses. That happens when the return takes a deduction early or the books recognize income early.",
      note: "DTL = future taxable amount: tax deduction first (accelerated depreciation, prepaid expenses) or book income first (installment sales, equity-method earnings).",
    };
  }),

  T("TAX-04", "TAX", "x", "Spot the permanent difference", [1593, 1161, 1615, 620], { i: idx(4) }, (v) => {
    const right = at([
      "Penalties paid to the IRS for late filing",
      "Interest received on municipal bonds",
      "Premiums on life insurance where Halden is the beneficiary",
      "The dividends-received deduction on dividends from another company",
    ], v.i);
    return {
      text: "Halden's tax provision workpaper needs every permanent difference pulled out before deferred taxes are computed. Which item is permanent?",
      fields: [pick("Permanent difference", right, [
        ["Change in the allowance for doubtful accounts", "class", "Bad debts are deducted later when written off, so this one reverses: temporary."],
        ["Excess of tax depreciation over book depreciation", "class", "Depreciation differences reverse over the asset's life: temporary."],
        ["Warranty costs accrued but not yet paid", "class", "Deducted when paid, so it reverses: temporary."],
      ])],
      why: "A permanent difference never reverses: it's in one income measure and never in the other. It changes the effective rate but creates no DTA or DTL.",
      note: "Permanent: muni interest, fines/penalties, officer life insurance premiums & proceeds, DRD. No deferred tax on these.",
    };
  }),

  T("TAX-05", "TAX", "x", "What is (and isn't) a tax position", [213], {}, () => ({
    text: "Halden's controller is building the list of tax positions to evaluate for uncertainty. Which item does NOT belong on that list?",
    fields: [pick("Not a tax position", "A change in an accounting estimate in the financial statements", [
      ["A decision not to file a return in a state", "class", "Deciding not to file is a tax position: it could be challenged."],
      ["Characterizing income as exempt from tax", "class", "That's a position taken on the return, so it's a tax position."],
      ["Treating a transfer between entities as tax-free", "class", "A filing decision that could be challenged is a tax position."],
    ])],
    why: "A tax position is a filing decision that affects current or deferred taxes: a deduction, an exclusion, a decision not to file, a characterization. A change in a book accounting estimate is a financial reporting matter.",
    note: "Tax position = anything taken (or not taken) on a return. Book estimate changes are not tax positions.",
  })),

  T("TAX-06", "TAX", "x", "Uncertain tax positions: the recognition test", [439, 851, 1028, 1089], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden took a research credit the IRS might challenge. In step 1, when can Halden recognize any benefit from the position?"
      : "Before measuring the benefit of a disputed deduction, Halden must decide whether to recognize it at all. What's the test?",
    fields: [pick("Recognize the benefit when", "It's more likely than not to be sustained on its technical merits, assuming the IRS examines it and it goes to the court of last resort", [
      ["It's probable the IRS won't audit the return", "account", "Audit risk is ignored. You assume the position will be examined."],
      ["The position is consistent with past settlements Halden has negotiated", "account", "Settlement history matters in step 2 (measurement), not in the recognition test."],
      ["There is at least a reasonable possibility it will be sustained", "amount", "The bar is higher: more likely than not, meaning a likelihood above 50%."],
    ])],
    why: "Step 1 (recognition): the position must be more likely than not (> 50%) to be sustained on technical merits, assuming full knowledge by the tax authority and resolution in the court of last resort.",
    note: "UTP step 1 = recognize? More likely than not, on technical merits, assume audited, court of last resort.",
  })),

  T("TAX-07", "TAX", "x", "Uncertain tax positions: measuring the benefit", [883, 602, 1856, 2002], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden's deduction passes the recognition test. How much of the benefit gets recognized?"
      : "Step 2 for one of Halden's uncertain positions: what amount goes on the books?",
    fields: [pick("Recognize", "The largest amount that is more than 50% likely to be realized on ultimate settlement with the tax authority", [
      ["The full amount claimed on the return, since it passed step 1", "raw", "Passing step 1 only gets you in the door. Step 2 can measure less than the full claim."],
      ["The single most likely outcome", "amount", "It's the largest amount with a cumulative probability above 50%, not the single most likely amount."],
      ["The probability-weighted expected value of all outcomes", "amount", "Not an expected value. Use the cumulative-probability cutoff at > 50%."],
    ])],
    why: "Step 2 (measurement): recognize the largest amount of benefit that has a cumulative probability greater than 50% of being realized when the position is settled.",
    note: "UTP step 2 = measure: largest amount with > 50% cumulative probability on settlement.",
  })),

  T("TAX-08", "TAX", "c", "Measure an uncertain tax benefit", [1417], { a: rg(40, 60, 5), b: rg(25, 35, 5), c: rg(15, 22, 1), p1: [15, 20, 25], p2: [20, 25, 30] }, (v) => {
    const A = v.a * 1000, B = v.b * 1000, C = v.c * 1000;
    const p3 = 100 - v.p1 - v.p2 - 10;
    // cumulative from largest: p1, p1+p2, p1+p2+p3 ...
    const cum1 = v.p1, cum2 = v.p1 + v.p2, cum3 = v.p1 + v.p2 + p3;
    const ans = cum1 > 50 ? A : cum2 > 50 ? B : cum3 > 50 ? C : 0;
    const ev = (A * v.p1 + B * v.p2 + C * p3) / 100;
    return {
      text: `Halden claimed a ${$(A)} deduction-related tax benefit that passed the recognition test. Possible settlement outcomes:\n• ${$(A)} benefit: ${v.p1}%\n• ${$(B)} benefit: ${v.p2}%\n• ${$(C)} benefit: ${p3}%\n• No benefit: 10%\nWhat benefit should Halden recognize?`,
      fields: [num("Benefit recognized", ans, [
        [A, "raw", "The full benefit only counts if its own probability is above 50%. Add up probabilities from the largest amount down."],
        [r0(ev), "amount", "Not an expected value. Find the largest amount where the cumulative probability first passes 50%."],
        [v.p2 >= v.p1 && v.p2 >= p3 ? B : C, "amount", "Not the single most likely outcome: use cumulative probability from the top."],
      ])],
      why: `Cumulative probability from the largest benefit: ${$(A)} ${cum1}%, ${$(B)} ${cum2}%, ${$(C)} ${cum3}%. The first amount above 50% is ${$(ans)}.`,
      note: "UTP measure: rank outcomes high → low, add probabilities, stop at the first amount > 50% cumulative.",
    };
  }, (v) => v.p1 + v.p2 + 10 < 100),

  T("TAX-09", "TAX", "x", "Unit of account for tax positions", [704], {}, () => ({
    text: "Halden has twelve uncertain positions across federal and state returns. How are they evaluated?",
    fields: [pick("Evaluate them", "Each position separately, without offsetting or aggregating with other positions", [
      ["As one group, netting strong positions against weak ones", "allocate", "No netting. A strong position doesn't prop up a weak one."],
      ["Only the ones that are material individually", "amount", "Every position is evaluated; materiality affects disclosure, not the evaluation itself."],
      ["Only those the IRS has already challenged", "timing", "You assume every position will be examined, challenged or not."],
    ])],
    why: "Each tax position is its own unit of account. It is evaluated for recognition and measurement separately from every other position.",
    note: "UTP: each position on its own. No offsetting, no aggregation.",
  })),

  // ---------- current tax ----------
  T("TAX-10", "TAX", "c", "Current tax expense", [402, 446, 471, 552, 1481, 1944, 2266], {
    book: rg(300000, 900000, 10000), temp: rg(-80000, 80000, 10000), perm: rg(0, 30000, 5000), r: [0.21, 0.25, 0.3], fut: [0.21, 0.25, 0.3, 0.35], est: rg(20000, 150000, 10000),
  }, (v) => {
    const taxable = v.book - v.perm - v.temp;
    const cur = r0(taxable * v.r);
    return {
      text: `Halden's pretax book income is ${$(v.book)}. It includes ${$(v.perm)} of municipal bond interest. Book income is ${v.temp >= 0 ? "higher" : "lower"} than taxable income by another ${$(Math.abs(v.temp))} because of depreciation timing. The current rate is ${pct(v.r)}; the enacted rate for future years is ${pct(v.fut)}. Halden paid ${$(v.est)} of estimated tax during the year. What is current income tax expense? ${ROUND}`,
      fields: [num("Current tax expense", cur, [
        [r0(v.book * v.r), "raw", "Current tax is taxable income × the current rate. Start from book income and remove the differences."],
        [r0(taxable * v.fut), "carrying", "The enacted future rate is for deferred taxes. Current tax uses this year's rate."],
        [cur - v.est, "raw", "Estimated payments reduce the payable, not the expense."],
        [r0((v.book - v.perm) * v.r), "raw", "You removed the municipal interest but not the depreciation difference."],
      ])],
      why: `Taxable income = ${$(v.book)} − ${$(v.perm)} muni interest ${v.temp >= 0 ? "−" : "+"} ${$(Math.abs(v.temp))} depreciation difference = ${$(taxable)}. × ${pct(v.r)} = ${$(cur)}. Payments affect the payable only.`,
      note: "Current tax expense = taxable income × current enacted rate. Estimated payments hit the payable, never the expense.",
    };
  }, (v) => v.temp !== 0 && v.fut !== v.r),

  T("TAX-11", "TAX", "c", "Income taxes payable at year-end", [2017, 559, 1519, 2292], {
    pre: rg(150000, 500000, 10000), muni: rg(5000, 30000, 5000), dep: rg(10000, 60000, 5000), fine: rg(2000, 10000, 1000), r: [0.21, 0.25, 0.3], est: rg(10000, 80000, 5000),
  }, (v) => {
    const taxable = v.pre - v.muni - v.dep + v.fine;
    const cur = r0(taxable * v.r);
    const pay = cur - v.est;
    return {
      text: `Halden's pretax income is ${$(v.pre)}. It includes ${$(v.muni)} of tax-exempt interest and ${$(v.fine)} of nondeductible fines. Tax depreciation exceeds book depreciation by ${$(v.dep)}. The rate is ${pct(v.r)}, and Halden made ${$(v.est)} of estimated payments. What is income taxes payable at year-end?`,
      fields: [num("Income taxes payable", pay, [
        [cur, "raw", "That's the year's current tax. Subtract the estimated payments already made."],
        [r0(v.pre * v.r) - v.est, "raw", "Start from taxable income, not pretax book income."],
        [r0((v.pre - v.muni - v.dep - v.fine) * v.r) - v.est, "flip", "Nondeductible fines are added back: they're in book expense but never deducted."],
      ])],
      why: `Taxable income = ${$(v.pre)} − ${$(v.muni)} + ${$(v.fine)} − ${$(v.dep)} = ${$(taxable)}. Current tax ${$(cur)} − payments ${$(v.est)} = ${$(pay)}.`,
      note: "Payable = (taxable income × rate) − estimated payments. Muni interest out, fines back in, extra tax depreciation out.",
    };
  }, (v) => (v.pre - v.muni - v.dep + v.fine) * v.r > v.est),

  // ---------- deferred tax ----------
  T("TAX-12", "TAX", "c", "Deferred tax liability at the enacted future rate", [217, 744, 1602, 1909, 873, 2092], {
    d: rg(40000, 400000, 10000), cur: [0.3, 0.35, 0.25], fut: [0.21, 0.25, 0.2], i: idx(3),
  }, (v) => {
    const what = at(["Tax depreciation has exceeded book depreciation by", "A condemnation gain deferred for tax (reinvested proceeds) leaves book income ahead of taxable income by", "An expense deducted on this year's return but booked next year creates a book–tax gap of"], v.i);
    const dtl = r0(v.d * v.fut);
    return {
      text: `${what} ${$(v.d)} at year-end. Halden's current tax rate is ${pct(v.cur)}; legislation already enacted sets the rate at ${pct(v.fut)} for the years the difference reverses. What deferred tax balance should Halden report?`,
      fields: [num("Deferred tax liability", dtl, [
        [r0(v.d * v.cur), "carrying", "Deferred taxes use the enacted rate for the reversal years, not today's rate."],
        [v.d, "raw", "Multiply the temporary difference by the rate."],
        [-dtl, "flip", "Future taxable amounts create a liability."],
      ])],
      why: `Future taxable amount ${$(v.d)} × enacted future rate ${pct(v.fut)} = ${$(dtl)} DTL.`,
      note: "DTL/DTA = temporary difference × ENACTED rate for the year it reverses.",
    };
  }, (v) => v.cur !== v.fut),

  T("TAX-13", "TAX", "c", "Deferred taxes with reversals at different rates", [690, 478, 1582], {
    l1: rg(40, 120, 10), l2: rg(60, 160, 10), a1: rg(10, 40, 5), a2: rg(20, 60, 5), r1: [0.3, 0.25], r2: [0.21, 0.2],
  }, (v) => {
    const k = 1000;
    const dtl = r0(v.l1 * k * v.r1 + v.l2 * k * v.r2), dta = r0(v.a1 * k * v.r1 + v.a2 * k * v.r2);
    const net = dtl - dta;
    return {
      text: `Halden's temporary differences reverse as follows (enacted rates: Year 2 ${pct(v.r1)}, Year 3 ${pct(v.r2)}):\n• Future taxable amounts: Year 2 ${$(v.l1 * k)}, Year 3 ${$(v.l2 * k)}\n• Future deductible amounts: Year 2 ${$(v.a1 * k)}, Year 3 ${$(v.a2 * k)}\nWhat net deferred tax liability does Halden report at the end of Year 1?`,
      fields: [num("Net deferred tax liability", net, [
        [r0(((v.l1 + v.l2) - (v.a1 + v.a2)) * k * v.r1), "carrying", "Each reversal uses the rate enacted for its own year."],
        [r0(((v.l1 + v.l2) - (v.a1 + v.a2)) * k * v.r2), "carrying", "Year 2 reversals use the Year 2 rate."],
        [dtl, "raw", "Net the deferred tax asset against the liability: both are noncurrent in the same jurisdiction."],
      ])],
      why: `DTL = ${$(v.l1 * k)} × ${pct(v.r1)} + ${$(v.l2 * k)} × ${pct(v.r2)} = ${$(dtl)}. DTA = ${$(v.a1 * k)} × ${pct(v.r1)} + ${$(v.a2 * k)} × ${pct(v.r2)} = ${$(dta)}. Net ${$(net)}.`,
      note: "Schedule reversals by year; apply each year's enacted rate; net DTA and DTL (same jurisdiction), all noncurrent.",
    };
  }, (v) => v.l1 + v.l2 > v.a1 + v.a2),

  T("TAX-14", "TAX", "c", "Balance sheet presentation of deferred taxes", [315, 398, 970, 2039, 2253], {
    dtl: rg(10, 90, 5), a1: rg(2, 20, 1), a2: rg(2, 20, 1), cur: [0, 1],
  }, (v) => {
    const k = 1000;
    const net = (v.dtl - v.a1 - v.a2) * k;
    return {
      text: `At year-end Halden has a deferred tax liability of ${$(v.dtl * k)} from depreciation, a deferred tax asset of ${$(v.a1 * k)} from ${v.cur ? "accrued vacation (a current liability)" : "warranty reserves"}, and a deferred tax asset of ${$(v.a2 * k)} from bad-debt allowances. All relate to the same tax jurisdiction. Under U.S. GAAP, what amount appears in the noncurrent section? Enter a liability as positive, an asset as negative.`,
      fields: [num("Net noncurrent deferred tax", net, [
        [v.dtl * k, "class", "Every deferred tax item is noncurrent now, including the ones tied to current assets or liabilities. Net them."],
        [(v.dtl - v.a2) * k, "class", "Even the DTA tied to a current liability is noncurrent. All deferred taxes go in one net noncurrent amount."],
        [-net, "flip", "Check the sign: a net liability is positive here."],
      ])],
      why: `U.S. GAAP: all deferred tax assets and liabilities are noncurrent, netted within a jurisdiction. ${$(v.dtl * k)} − ${$(v.a1 * k)} − ${$(v.a2 * k)} = ${$(Math.abs(net))} net ${net >= 0 ? "liability" : "asset"}.`,
      note: "Deferred taxes: always noncurrent; net DTA vs DTL per jurisdiction. Never split current/noncurrent.",
    };
  }, (v) => v.dtl !== v.a1 + v.a2),

  T("TAX-15", "TAX", "c", "Deferred tax expense from the change in balances", [470, 472, 1566], {
    tax: rg(80000, 400000, 10000), l0: rg(10, 60, 5), l1: rg(10, 80, 5), a0: rg(5, 30, 5), a1: rg(5, 40, 5), r: [0.21, 0.25, 0.3],
  }, (v) => {
    const k = 1000;
    const cur = r0(v.tax * v.r);
    const def = (v.l1 - v.l0) * k - (v.a1 - v.a0) * k;
    const total = cur + def;
    return {
      text: `Halden's taxable income is ${$(v.tax)} at ${pct(v.r)}. Its deferred tax liability went from ${$(v.l0 * k)} to ${$(v.l1 * k)} and its deferred tax asset from ${$(v.a0 * k)} to ${$(v.a1 * k)} (no valuation allowance). What is total income tax expense?`,
      fields: [num("Total income tax expense", total, [
        [cur + (v.l1 - v.l0) * k + (v.a1 - v.a0) * k, "flip", "A bigger DTA is a future benefit: it reduces tax expense."],
        [cur, "raw", "Add the deferred piece: the net change in the deferred balances."],
        [cur + v.l1 * k - v.a1 * k, "carrying", "Deferred expense is the change in the balances, not the ending balances."],
      ])],
      why: `Current ${$(cur)} + deferred (DTL change ${$((v.l1 - v.l0) * k)} − DTA change ${$((v.a1 - v.a0) * k)}) = ${$(total)}.`,
      note: "Tax expense = current (taxable × rate) + deferred (ΔDTL − ΔDTA).",
    };
  }, (v) => v.l1 !== v.l0 && v.a1 !== v.a0),

  T("TAX-16", "TAX", "c", "Effective tax rate with permanent differences", [327], {
    pre: rg(100000, 400000, 10000), muni: rg(5000, 40000, 5000), prem: rg(2000, 20000, 1000), r: [0.21, 0.25, 0.3],
  }, (v) => {
    const taxable = v.pre - v.muni + v.prem;
    const exp = taxable * v.r;
    const eff = Math.round((exp / v.pre) * 10000) / 100;
    return {
      text: `Halden's pretax book income is ${$(v.pre)}. It includes ${$(v.muni)} of municipal bond interest and is net of ${$(v.prem)} of nondeductible life insurance premiums on officers. No other differences; the rate is ${pct(v.r)}. What is Halden's effective tax rate, in percent? (two decimals)`,
      fields: [num("Effective tax rate (%)", eff, [
        [v.r * 100, "raw", "Permanent differences move the effective rate away from the statutory rate."],
        [Math.round(((v.pre - v.muni - v.prem) * v.r / v.pre) * 10000) / 100, "flip", "Nondeductible premiums increase taxable income: add them back."],
      ], 0.06)],
      why: `Taxable income = ${$(v.pre)} − ${$(v.muni)} + ${$(v.prem)} = ${$(taxable)}; tax ${$(exp)} ÷ pretax ${$(v.pre)} = ${eff}%.`,
      note: "Effective rate = total tax expense ÷ pretax book income. Only permanent differences make it differ from statutory.",
    };
  }),

  T("TAX-17", "TAX", "c", "Deferred taxes on advance payments and prepaid costs", [766, 1420], {
    mo: rg(2, 10, 1), amt: rg(1000, 4000, 250), i: idx(2), r: [0.21, 0.25], c: [0.3, 0.35],
  }, (v) => {
    const total = v.amt * 12;
    const unearned = v.amt * v.mo;
    const d = r0(unearned * v.r);
    const rent = v.i === 0;
    return {
      text: rent
        ? `On Oct 1 Halden collected ${$(total)}, a year's rent in advance from a subtenant (${$(v.amt)} a month), and taxes it all this year. At year-end ${v.mo} months remain unearned. The current rate is ${pct(v.c)}; the enacted rate next year is ${pct(v.r)}. What deferred tax balance does this create?`
        : `Halden paid ${$(total)} for a year of insurance and deducts it all on this year's return; on the books ${v.mo} months (${$(v.amt)} a month) are still prepaid at year-end. The current rate is ${pct(v.c)}; the enacted rate next year is ${pct(v.r)}. What deferred tax balance does this create?`,
      fields: [num(rent ? "Deferred tax asset" : "Deferred tax liability", d, [
        [r0(unearned * v.c), "carrying", "Use the rate enacted for next year, when the difference reverses."],
        [r0(total * v.r), "raw", "Only the part still unearned/prepaid at year-end is a temporary difference."],
        [unearned, "raw", "Multiply the temporary difference by the tax rate."],
      ])],
      why: `Temporary difference = ${v.mo} × ${$(v.amt)} = ${$(unearned)}; × ${pct(v.r)} = ${$(d)}. ${rent ? "Taxed before it's earned → future deduction → DTA." : "Deducted before it's expensed → future taxable amount → DTL."}`,
      note: "Rent received in advance → DTA. Prepaid expense deducted early → DTL. Use next year's enacted rate.",
    };
  }),

  T("TAX-18", "TAX", "c", "Rate change and a valuation allowance", [805], {
    dta: rg(1000, 8000, 500), r0_: [0.4, 0.35, 0.3], r1: [0.25, 0.21], va: rg(10, 50, 10),
  }, (v) => {
    const diff = v.dta / v.r0_;
    const newDta = diff * v.r1;
    const shrink = v.dta - newDta;
    const allowance = newDta * (v.va / 100);
    const ans = r0(shrink + allowance);
    return {
      text: `Halden's DTA was ${$(v.dta)} at the old enacted rate of ${pct(v.r0_)}. During the year a new rate of ${pct(v.r1)} is enacted for all future years, and Halden now concludes ${v.va}% of the remaining DTA will not be realized. How much do these two changes add to deferred tax expense?`,
      fields: [num("Increase in deferred tax expense", ans, [
        [r0(shrink), "raw", "Also record the valuation allowance for the part not expected to be realized."],
        [r0(allowance), "raw", "The rate cut shrinks the DTA too. That remeasurement also hits expense."],
        [r0(shrink + v.dta * v.va / 100), "carrying", "Apply the allowance to the DTA after remeasuring it at the new rate."],
      ])],
      why: `Temporary difference ${$(diff)}. Remeasured DTA ${$(newDta)}: a ${$(shrink)} cut. Allowance ${v.va}% × ${$(newDta)} = ${$(allowance)}. Both go through continuing operations: ${$(ans)}.`,
      note: "Rate change: remeasure DTA/DTL in the enactment year, through continuing ops. Valuation allowance: more likely than not won't be realized.",
    };
  }),

  T("TAX-19", "TAX", "x", "Where valuation-allowance changes and later NOL benefits land", [585, 537], { i: idx(2) }, (v) => ({
    text: v.i === 0
      ? "Halden's outlook improves, so it reverses part of the valuation allowance on its DTA. Where does that change show up?"
      : "Halden couldn't recognize the benefit of last year's operating loss carryforward. This year it uses the NOL to cut its tax bill. Where is the benefit reported?",
    fields: [pick("Report it in", "Income tax expense from continuing operations in the current year", [
      ["Prior-period adjustment to opening retained earnings", "timing", "Nothing was wrong last year; this is a change in judgment, reported now."],
      ["Discontinued operations", "class", "It's tied to Halden's ongoing business, so continuing operations."],
      ["Other comprehensive income", "class", "Tax effects follow the item that created them. These are continuing-operations items."],
    ])],
    why: "Changes in judgment about realizing deferred tax assets, and later realization of unrecognized NOL benefits, flow through continuing operations in the period they happen.",
    note: "Valuation-allowance changes & later NOL benefits → current-year continuing ops tax expense.",
  })),

  T("TAX-20", "TAX", "c", "Operating loss carryforward: the 80% limit", [1454, 1939], {
    nol: rg(20000, 120000, 5000), ti: rg(40000, 200000, 10000), r: [0.21, 0.2, 0.25],
  }, (v) => {
    const used = Math.min(v.nol, 0.8 * v.ti);
    const ben = r0(used * v.r);
    return {
      text: `Halden carries forward a ${$(v.nol)} net operating loss from a post-2017 year. This year's taxable income before the NOL is ${$(v.ti)} at ${pct(v.r)}. What tax benefit can Halden realize from the carryforward this year?`,
      fields: [num("Tax benefit realized", ben, [
        [r0(v.nol * v.r), "raw", "Post-2017 NOLs can offset only 80% of taxable income."],
        [r0(v.ti * v.r), "raw", "The benefit is limited by both the NOL and the 80% cap."],
        [r0(used), "raw", "Multiply the NOL used by the tax rate."],
      ])],
      why: `Limit = 80% × ${$(v.ti)} = ${$(0.8 * v.ti)}. NOL used = lesser of that and ${$(v.nol)} = ${$(used)}. × ${pct(v.r)} = ${$(ben)}.`,
      note: "NOL (post-2017): carry forward indefinitely, no carryback, offsets max 80% of taxable income.",
    };
  }, (v) => v.nol > 0.8 * v.ti || v.nol < 0.8 * v.ti),

  T("TAX-21", "TAX", "e", "Record tax expense when a DTA reverses", [1208], { ti: rg(100000, 400000, 10000), r: [0.21, 0.25, 0.3], d: rg(4000, 20000, 1000) }, (v) => {
    const cur = r0(v.ti * v.r), rev = r0(v.d * v.r);
    return {
      text: `Halden's taxable income is ${$(v.ti)} at ${pct(v.r)}. Warranty costs accrued last year (${$(v.d)}) were paid and deducted this year, so the related deferred tax asset reverses in full. No new differences. Record the year's income tax entry.`,
      key: je(["Income tax expense", cur + rev, 0], ["Income taxes payable", 0, cur], ["Deferred tax asset", 0, rev]),
      traps: [
        { v: v.d, kind: "raw", msg: "The DTA reverses at the tax effect of the difference, not the difference itself." },
        { v: cur - rev, kind: "flip", msg: "Using up a DTA increases tax expense: the deduction was already counted as a benefit last year." },
      ],
      why: `Current tax ${$(cur)} goes to the payable. The DTA (${$(v.d)} × ${pct(v.r)} = ${$(rev)}) reverses with a credit, and expense = ${$(cur + rev)}.`,
      note: "DTA reversal: Cr DTA, Dr tax expense. Expense = current + decrease in DTA.",
    };
  }),

  T("TAX-22", "TAX", "c", "DTL on undistributed equity-method earnings", [1080], {
    inc: rg(100000, 300000, 10000), div: rg(10000, 60000, 5000), drd: [0.65, 0.5], r: [0.21],
  }, (v) => {
    const und = v.inc - v.div;
    const taxable = und * (1 - v.drd);
    const dtl = r0(taxable * v.r);
    return {
      text: `Halden owns 30% of Copperline and uses the equity method. This year it recorded ${$(v.inc)} of equity income and received ${$(v.div)} of dividends. Halden expects to receive the undistributed earnings as future dividends, which qualify for a ${pct(v.drd)} dividends-received deduction. At ${pct(v.r)}, what DTL arises this year?`,
      fields: [num("Deferred tax liability", dtl, [
        [r0(und * v.r), "allocate", "Only the part of the future dividend that will be taxed counts: apply the DRD first."],
        [r0(v.inc * (1 - v.drd) * v.r), "raw", "Dividends already received are taxed now. Only undistributed earnings create the DTL."],
      ])],
      why: `Undistributed ${$(und)} × taxable portion ${pct(1 - v.drd)} = ${$(taxable)} × ${pct(v.r)} = ${$(dtl)}.`,
      note: "Equity-method DTL = undistributed earnings × (1 − DRD) × rate.",
    };
  }),

  T("TAX-23", "TAX", "c", "DTL on installment sales", [1276, 1779], {
    book: rg(1500, 5000, 100), col: rg(500, 1400, 100), r: [0.2, 0.21, 0.3], cur: [0.25, 0.35],
  }, (v) => {
    const k = 1000;
    const dtl = r0((v.book - v.col) * k * v.r);
    return {
      text: `Since starting installment sales, Halden has recognized ${$(v.book * k)} of gross profit on the books but only ${$(v.col * k)} on its tax returns (as cash came in). This year's rate is ${pct(v.cur)}; the enacted rate when the rest is collected is ${pct(v.r)}. What DTL does Halden report at year-end?`,
      fields: [num("Deferred tax liability", dtl, [
        [r0((v.book - v.col) * k * v.cur), "carrying", "Use the enacted rate for the years the gross profit will be taxed."],
        [r0(v.book * k * v.r), "raw", "Only the gross profit not yet taxed is a temporary difference."],
      ])],
      why: `Cumulative difference ${$((v.book - v.col) * k)} × enacted ${pct(v.r)} = ${$(dtl)}.`,
      note: "Installment sales DTL = cumulative (book GP − tax GP) × enacted future rate.",
    };
  }, (v) => v.col < v.book),

  T("TAX-24", "TAX", "x", "Long-term contract: profit then a partial loss", [592], {}, () => ({
    text: "Halden's construction arm recognizes contract profit over time for the books but at completion for tax. Year 1 showed book profit; in Year 2 the contract shows a loss, but cumulative book profit is still positive. What deferred tax position does Halden have at the end of Year 2?",
    fields: [pick("At end of Year 2", "A smaller deferred tax liability, and no deferred tax asset", [
      ["A deferred tax asset, because Year 2 had a loss", "flip", "Look at the cumulative difference, not one year: book income is still ahead of tax income."],
      ["Both a deferred tax asset and a deferred tax liability", "account", "There's one cumulative difference on one contract: a single, smaller DTL."],
      ["Nothing, since the loss reversed the profit", "amount", "Cumulative book profit is still positive, so a DTL remains."],
    ])],
    why: "Deferred tax tracks the cumulative difference. Book profit to date still exceeds tax profit (zero until completion), so a DTL remains, just smaller.",
    note: "Deferred tax = cumulative temporary difference, not this year's change in direction.",
  })),

  T("TAX-25", "TAX", "x", "Switching from DDB to straight-line", [902], {}, () => ({
    text: "Halden switches its machinery from double-declining-balance to straight-line for the books. Tax still uses MACRS. How is the switch, and the related deferred tax, handled?",
    fields: [pick("Handle it as", "A change in estimate made prospectively, with deferred taxes following the new book depreciation", [
      ["A retrospective change in principle, restating the old DTA/DTL", "timing", "A depreciation-method change is a change in estimate effected by a change in principle: prospective."],
      ["A prior-period adjustment to retained earnings", "timing", "No error was made: it's prospective."],
      ["No effect on deferred taxes, since tax depreciation didn't change", "amount", "Book depreciation changes, so the temporary difference and deferred taxes change going forward."],
    ])],
    why: "A depreciation-method change is a change in accounting estimate effected by a change in principle: apply it prospectively. Deferred taxes adjust as the temporary difference changes from here on.",
    note: "Depreciation method change = estimate (prospective). Deferred taxes just follow the new difference.",
  })),

  T("TAX-26", "TAX", "x", "Required deferred tax disclosures", [1371], {}, () => ({
    text: "Which items must Halden disclose in its income tax footnote?\nI. The types of temporary differences and carryforwards that create significant DTAs and DTLs\nII. The tax effect of every permanent difference, line by line\nIII. Amounts and expiration dates of operating loss and tax credit carryforwards",
    fields: [pick("Required", "I and III", [
      ["I, II, and III", "amount", "Permanent differences are reflected in the rate reconciliation, not listed item by item with tax effects."],
      ["I only", "amount", "NOL and credit carryforwards must also be disclosed with amounts and expiration dates."],
      ["II and III", "amount", "The kinds of temporary differences behind the deferred balances must be disclosed."],
    ])],
    why: "The footnote covers the kinds of temporary differences and carryforwards behind deferred tax items, plus amounts and expiration dates of NOL and credit carryforwards.",
    note: "Tax footnote: types of temp differences, carryforward amounts & expiration, rate reconciliation, valuation allowance changes.",
  })),

  T("TAX-27", "TAX", "x", "Intraperiod tax allocation", [2104], { i: idx(2) }, (v) => ({
    text: "Halden allocates income tax across the parts of its statements. Which item does NOT get its own allocated tax?",
    fields: [pick("Not allocated", at(["Operating income", "Gross profit"], v.i), [
      ["Discontinued operations", "class", "Discontinued operations are shown net of their own tax: allocated."],
      ["Items of other comprehensive income", "class", "Each OCI item is reported net of tax: allocated."],
      ["Retrospective adjustments to opening retained earnings", "class", "Those are shown net of tax too: allocated."],
    ])],
    why: "Intraperiod allocation splits tax among continuing operations, discontinued operations, OCI and direct equity adjustments. Subtotals inside continuing operations (operating income, gross profit) are pretax.",
    note: "Intraperiod allocation: continuing ops, disc ops, OCI, retrospective/equity items. Not subtotals.",
  })),

  T("TAX-28", "TAX", "c", "Interim income tax expense", [719, 1110, 2045], {
    q1: rg(10000, 60000, 5000), q2: rg(10000, 80000, 5000), r1: [0.2, 0.22, 0.24], r2: [0.25, 0.26, 0.28],
  }, (v) => {
    const q1tax = r0(v.q1 * v.r1);
    const ytd = r0((v.q1 + v.q2) * v.r2);
    const ans = ytd - q1tax;
    return {
      text: `Halden reported pretax income of ${$(v.q1)} in Q1 and recorded tax of ${$(q1tax)} using its estimated annual effective rate of ${pct(v.r1)}. Q2 pretax income is ${$(v.q2)}, and at the end of Q2 the estimated annual effective rate is revised to ${pct(v.r2)}. What is Q2 income tax expense?`,
      fields: [num("Q2 tax expense", ans, [
        [r0(v.q2 * v.r2), "carrying", "Apply the new rate to year-to-date income, then subtract tax already booked. The catch-up lands in Q2."],
        [ytd, "raw", "Subtract the tax already recorded in Q1."],
        [r0(v.q2 * v.r1), "carrying", "Use the latest estimate of the annual effective rate."],
      ])],
      why: `Year-to-date ${$(v.q1 + v.q2)} × ${pct(v.r2)} = ${$(ytd)} − Q1 ${$(q1tax)} = ${$(ans)}.`,
      note: "Interim tax = YTD income × current estimate of annual effective rate − tax booked in earlier quarters.",
    };
  }),

  T("TAX-29", "TAX", "x", "The approach behind income tax accounting", [2291, 472, 2002], { i: idx(3) }, (v) => {
    const q = at([
      ["Which approach does U.S. GAAP use to account for income taxes?", "The asset and liability approach", [["The deferred (income statement) approach", "account", "The old deferred method was replaced; GAAP measures balance-sheet DTAs/DTLs first."], ["The net-of-tax approach", "account", "Net-of-tax isn't how income taxes are accounted for in GAAP."], ["The flow-through (taxes payable) approach", "account", "Flow-through ignores deferred taxes entirely."]]],
      ["Deferred tax expense (benefit) is best described as", "The net change during the year in deferred tax assets and liabilities", [["Taxes payable on this year's return", "account", "That's current tax expense."], ["Temporary differences × the current rate", "carrying", "It's the change in the deferred balances, each measured at enacted future rates."], ["The ending DTL balance", "carrying", "Expense is the change in the balance, not the balance."]]],
      ["A primary objective of accounting for income taxes is to", "Recognize deferred tax assets and liabilities for the future tax consequences of events already in the statements", [["Compare federal and state tax liabilities", "account", "Not an objective of the standard."], ["List every permanent and temporary difference", "account", "Identifying differences is a step, not the objective."], ["Estimate the tax effect of future events", "timing", "Only events already recognized count, not future events."]]],
    ] as const, v.i);
    return {
      text: `Halden's audit committee wants the basics. ${q[0]}`,
      fields: [pick("Answer", q[1], q[2].map((x) => [x[0], x[1], x[2]]))],
      why: "GAAP uses the asset and liability approach: measure DTAs and DTLs for future tax consequences of past events; deferred expense is their change.",
      note: "Asset-liability approach: balance sheet first (DTA/DTL), then expense = current + change in deferred.",
    };
  }),

  T("TAX-30", "TAX", "x", "Valuation allowance and an unrealized gain", [2127, 620], {}, () => ({
    text: "At year-end Halden has a $180,000 operating loss carryforward but doubts it will be profitable soon. It also holds a $200,000 offer for a patent carried at $100,000, which it hasn't accepted. How do these change this year's net income?",
    fields: [pick("Effect on net income", "No increase: a full valuation allowance against the NOL benefit, and the patent gain isn't recognized", [
      ["Increase by the NOL tax benefit", "amount", "If realization is doubtful (not more likely than not), a valuation allowance offsets the DTA."],
      ["Increase by the after-tax patent gain", "timing", "An offer isn't a sale. Gain contingencies aren't recognized."],
      ["Increase by both", "amount", "Neither gets recognized."],
    ])],
    why: "The DTA from the NOL needs a valuation allowance when realization is not more likely than not. The patent gain is a gain contingency, not realized.",
    note: "Doubtful NOL → valuation allowance. Offers and gain contingencies → no recognition.",
  })),

  T("TAX-31", "TAX", "x", "LIFO, rising prices and taxes", [448], {}, () => ({
    text: "Prices are rising, and Halden switches its inventory from FIFO to LIFO for both books and tax. Compared with FIFO, what happens to cost of goods sold and current income taxes?",
    fields: [pick("Under LIFO", "Cost of goods sold is higher and current income taxes are lower", [
      ["Cost of goods sold is lower and taxes are higher", "flip", "LIFO expenses the newest, most expensive layers first when prices rise."],
      ["Both are higher", "flip", "Higher COGS means lower taxable income, so less tax."],
      ["No change in taxes, since it's only a cost-flow assumption", "amount", "The LIFO conformity rule means the tax return uses LIFO too, so taxes fall."],
    ])],
    why: "Rising prices + LIFO: the latest, most expensive costs go to COGS, so income and taxes are lower.",
    note: "Rising prices: LIFO → higher COGS, lower income, lower tax, lower ending inventory.",
  })),

  T("TAX-32", "TAX", "c", "Back into the deferred piece from total tax expense", [1354], {
    total: rg(120000, 300000, 5000), ti: rg(300000, 700000, 10000), r: [0.3, 0.35, 0.25],
  }, (v) => {
    const cur = r0(v.ti * v.r);
    const def = v.total - cur;
    return {
      text: `Halden's total income tax expense is ${$(v.total)}. Taxable income is ${$(v.ti)} at ${pct(v.r)}, and there's no beginning deferred balance. What deferred tax amount does Halden report? (Liability positive, asset negative.)`,
      fields: [num("Deferred tax balance", def, [
        [-def, "flip", "Total exceeds current, so the extra is a deferred tax liability (positive)."],
        [cur, "raw", "That's current tax. Deferred = total − current."],
      ])],
      why: `Current = ${$(v.ti)} × ${pct(v.r)} = ${$(cur)}. Deferred = ${$(v.total)} − ${$(cur)} = ${$(def)}.`,
      note: "Deferred tax expense = total tax expense − current tax expense.",
    };
  }, (v) => Math.abs(v.total - v.ti * v.r) > 2000),
];
